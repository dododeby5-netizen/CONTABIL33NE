import * as XLSX from 'xlsx';
import type { CellValue, ParsedSheet, WorkbookData } from '../types/accounting';
import { evaluateUncachedFormulas } from './excelFormulaEvaluator';
import { reconcileWorkbookSheets } from './accountingWorkbookReconciler';
import { computeAccountingTruth } from '../engine/accountingTruth';
import { runAccountingAudit } from '../engine/accountingAuditor';

function shiftFormulaRef(formula: string, baseAddr: string, targetAddr: string): string {
  const base = XLSX.utils.decode_cell(baseAddr);
  const target = XLSX.utils.decode_cell(targetAddr);
  const dRow = target.r - base.r;
  const dCol = target.c - base.c;
  if (dRow === 0 && dCol === 0) return formula;

  return formula.replace(/(\$?)([A-Z]{1,3})(\$?)(\d+)/g, (full, absC, colStr, absR, rowStr) => {
    const colIdx = XLSX.utils.decode_col(colStr);
    const rowIdx = parseInt(rowStr, 10) - 1;
    const nextCol = absC ? colIdx : colIdx + dCol;
    const nextRow = absR ? rowIdx : rowIdx + dRow;
    if (nextCol < 0 || nextRow < 0) return full;
    return `${absC}${XLSX.utils.encode_col(nextCol)}${absR}${nextRow + 1}`;
  });
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'");
}

function recoverXmlFormulasFromXlsx(buffer: ArrayBuffer, workbook: XLSX.WorkBook): void {
  try {
    const cfb = (XLSX as unknown as { CFB?: { read: Function; find: Function } }).CFB;
    if (!cfb) return;
    const pkg = cfb.read(new Uint8Array(buffer), { type: 'array' });
    const decoder = new TextDecoder('utf-8');

    const assignFormula = (ws: XLSX.WorkSheet, addr: string, formula: string) => {
      const cleanFormula = decodeXmlEntities(formula.trim());
      if (!cleanFormula) return;
      if (!ws[addr]) {
        ws[addr] = { t: 'n', v: 0, f: cleanFormula };
      } else if (!ws[addr].f) {
        ws[addr].f = cleanFormula;
      }
      const pos = XLSX.utils.decode_cell(addr);
      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref']);
        if (pos.r > range.e.r) range.e.r = pos.r;
        if (pos.c > range.e.c) range.e.c = pos.c;
        ws['!ref'] = XLSX.utils.encode_range(range);
      }
    };

    workbook.SheetNames.forEach((sheetName, idx) => {
      const ws = workbook.Sheets[sheetName];
      if (!ws) return;
      const entry = cfb.find(pkg, `/xl/worksheets/sheet${idx + 1}.xml`);
      if (!entry?.content) return;
      const xml = decoder.decode(entry.content);

      const regularRegex = /<c[^>]*\sr="([A-Z]+\d+)"[^>]*>[\s\S]*?<f(?:\s+[^>]*)?>([^<]+)<\/f>/g;
      let m: RegExpExecArray | null;
      while ((m = regularRegex.exec(xml)) !== null) {
        assignFormula(ws, m[1], m[2]);
      }

      if (xml.includes('t="shared"')) {
        const masters = new Map<string, { formula: string; baseAddr: string }>();
        const masterRegex = /<c[^>]*\sr="([A-Z]+\d+)"[^>]*>[\s\S]*?<f[^>]*t="shared"[^>]*si="(\d+)"[^>]*>([^<]+)<\/f>/g;
        while ((m = masterRegex.exec(xml)) !== null) {
          masters.set(m[2], { baseAddr: m[1], formula: decodeXmlEntities(m[3]) });
        }

        const childRegex = /<c[^>]*\sr="([A-Z]+\d+)"[^>]*>[\s\S]*?<f[^>]*t="shared"[^>]*si="(\d+)"[^>]*>(?:\s*<\/f>|\/>)/g;
        while ((m = childRegex.exec(xml)) !== null) {
          const master = masters.get(m[2]);
          if (!master) continue;
          assignFormula(ws, m[1], shiftFormulaRef(master.formula, master.baseAddr, m[1]));
        }
      }
    });
  } catch {
    // Non-xlsx or unsupported zip layout: ignore silently
  }
}

function normalizeCell(val: unknown): CellValue {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === 'boolean') return val;
  const trimmed = String(val).replace(/\s+/g, ' ').trim();
  return trimmed.length > 0 ? trimmed : null;
}

const KNOWN_HEADER_KEYWORDS = [
  'código',
  'codigo',
  'cod',
  'cód',
  'conta',
  'descrição',
  'descricao',
  'histórico',
  'historico',
  'classificação',
  'classificacao',
  'natureza',
  'tipo',
  'grau',
  'saldo',
  'débito',
  'debito',
  'crédito',
  'credito',
  'movimento',
  'valor',
  'data',
  'rubrica',
  'd/c',
  'grupo',
  'observação',
  'observacao',
  'anterior',
  'atual',
  'receita',
  'despesa',
  'nº',
  'lanc',
  'status',
  'comprov',
];

function isBannerLikeRow(row: CellValue[]): boolean {
  const nonNull = row.filter((c) => c !== null).map((c) => String(c));
  if (nonNull.length === 0) return true;

  const joined = nonNull.join(' ');
  const lower = joined.toLowerCase();

  if (joined.includes('|') && nonNull.length <= 3) return true;
  if (
    nonNull.length <= 2 &&
    /\b(cnpj|cnae|abertura|período|periodo|moeda|razão social|razao social|endereço|endereco)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  if (nonNull.length === 1) return true;

  return false;
}

function looksLikeTableHeaderRow(row: CellValue[]): boolean {
  const nonNull = row.filter((c) => c !== null).map((c) => String(c).trim());
  if (nonNull.length < 2) return false;
  if (isBannerLikeRow(row)) return false;

  const hasCurrencyValue = nonNull.some((text) => /^R\$\s?-?[\d.,]+$/.test(text));
  if (hasCurrencyValue) return false;

  if (nonNull.some((text) => text.length > 52 || text.includes('|'))) return false;

  const keywordMatches = nonNull.filter((text) => {
    const low = text.toLowerCase();
    return KNOWN_HEADER_KEYWORDS.some((kw) => low.includes(kw));
  }).length;

  if (keywordMatches >= 2) return true;

  const nonNumericLabels = nonNull.filter(
    (text) => text.length <= 32 && !/^-?[\d.,]+%?$/.test(text)
  ).length;
  return nonNull.length >= 3 && nonNumericLabels === nonNull.length;
}

function sheetRowsToParsedSheet(
  name: string,
  rawMatrix: unknown[][],
  index: number
): ParsedSheet | null {
  const cleanedMatrix = rawMatrix
    .map((row) => (Array.isArray(row) ? row.map(normalizeCell) : []))
    .filter((row) => row.some((cell) => cell !== null));

  if (cleanedMatrix.length === 0) {
    return null;
  }

  const lowerSheetName = name.toLowerCase();
  const isExplicitCover =
    lowerSheetName.includes('capa') || lowerSheetName.includes('identifica');

  let headerRowIdx = -1;
  const bannerLines: string[] = [];

  if (!isExplicitCover) {
    const scanLimit = Math.min(cleanedMatrix.length, 20);
    for (let r = 0; r < scanLimit; r++) {
      if (looksLikeTableHeaderRow(cleanedMatrix[r])) {
        headerRowIdx = r;
        break;
      }
    }

    if (headerRowIdx === -1) {
      for (let r = 0; r < scanLimit; r++) {
        const nonNullCount = cleanedMatrix[r].filter((c) => c !== null).length;
        if (nonNullCount >= 2 && !isBannerLikeRow(cleanedMatrix[r])) {
          headerRowIdx = r;
          break;
        }
      }
    }
  }

  if (headerRowIdx === -1) {
    headerRowIdx = 0;
  }

  for (let r = 0; r < headerRowIdx; r++) {
    const rowTexts = cleanedMatrix[r]
      .filter((c) => c !== null)
      .map((c) => String(c).trim())
      .filter(Boolean);
    if (rowTexts.length > 0) {
      bannerLines.push(rowTexts.join(' · '));
    }
  }

  const tableSlice = cleanedMatrix.slice(headerRowIdx);
  const rawMaxCols = tableSlice.reduce((max, row) => Math.max(max, row.length), 0);
  if (rawMaxCols === 0) return null;

  // Keep any column that has a non-empty header OR any non-empty data cell
  const activeColIndices: number[] = [];
  for (let c = 0; c < rawMaxCols; c++) {
    const hasDataInCol = tableSlice.some((row) => row[c] !== null && String(row[c]).trim() !== '');
    if (hasDataInCol) {
      activeColIndices.push(c);
    }
  }

  if (activeColIndices.length === 0) return null;

  const rawHeaders = cleanedMatrix[headerRowIdx] || [];
  const headers: string[] = activeColIndices.map((origCol, mappedIdx) => {
    const cell = rawHeaders[origCol];
    return cell !== null && String(cell).trim() !== ''
      ? String(cell).trim()
      : `Coluna ${mappedIdx + 1}`;
  });

  const dataRows = cleanedMatrix
    .slice(headerRowIdx + 1)
    .map((row) => activeColIndices.map((origCol) => (origCol < row.length ? row[origCol] : null)))
    .filter((row) => row.some((c) => c !== null && String(c).trim() !== ''));

  return {
    id: `sheet-${index}-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    name,
    bannerLines: bannerLines.length > 0 ? bannerLines : undefined,
    headers,
    rows: dataRows,
    totalRows: dataRows.length,
    selected: true,
  };
}

export async function parseSpreadsheetFile(file: File): Promise<WorkbookData> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });

  recoverXmlFormulasFromXlsx(buffer, workbook);

  // Evaluate any Excel formulas whose cached value was left blank by export scripts
  evaluateUncachedFormulas(workbook);

  const rawSheets: ParsedSheet[] = [];
  workbook.SheetNames.forEach((sheetName, idx) => {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return;
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
      header: 1,
      raw: false,
      defval: null,
    });
    const parsed = sheetRowsToParsedSheet(sheetName, matrix, idx);
    if (parsed) {
      rawSheets.push({
        ...parsed,
        rawRowsBeforeReconciliation: parsed.rows.map((r) => [...r]),
      });
    }
  });

  if (rawSheets.length === 0) {
    throw new Error('Não encontramos tabelas ou valores preenchidos dentro desta planilha.');
  }

  const sheets = reconcileWorkbookSheets(rawSheets, file.name);
  const truth = computeAccountingTruth(sheets, file.name);
  const auditSummary = runAccountingAudit(sheets, truth);

  return {
    fileName: file.name,
    sourceType: 'file',
    sheets,
    parsedAt: new Date().toISOString(),
    auditSummary,
    companyMetadata: truth.company,
  };
}

export function parsePastedTabularText(text: string): WorkbookData {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('Cole os dados da planilha antes de continuar.');
  }

  const lines = trimmed.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('Cole pelo menos o cabeçalho e uma linha de valores da planilha.');
  }

  const firstLine = lines[0];
  let delimiter = '\t';
  if (!firstLine.includes('\t')) {
    const semicolonCount = (firstLine.match(/;/g) || []).length;
    const commaCount = (firstLine.match(/,/g) || []).length;
    delimiter = semicolonCount >= commaCount && semicolonCount > 0 ? ';' : ',';
  }

  const matrix = lines.map((line) =>
    line.split(delimiter).map((cell) => cell.replace(/^"(.*)"$/, '$1').trim())
  );

  const parsed = sheetRowsToParsedSheet('Dados Colados', matrix, 0);
  if (!parsed) {
    throw new Error('Não foi possível identificar colunas válidas no texto colado.');
  }

  return {
    fileName: 'Planilha Colada.csv',
    sourceType: 'paste',
    sheets: [parsed],
  };
}
