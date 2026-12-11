import type { AccountantSignerConfig, CellValue, ParsedSheet } from '../types/accounting';

export interface FormattedCoverPair {
  label: string;
  value: string;
}

export interface FormattedSheetRow {
  cells: string[];
  isTotal: boolean;
  isGroupHeader: boolean;
  isFullWidthBanner?: boolean;
  bannerText?: string;
  indentLevel: number;
}

export interface FormattedSubTable {
  title?: string;
  columns: string[];
  columnWidthsPct: number[];
  numericColumnIndices: number[];
  rows: FormattedSheetRow[];
}

export interface FormattedSigner {
  name: string;
  document?: string;
  role?: string;
}

export interface FormattedSignatureBlock {
  dateLocationLine?: string;
  signers: FormattedSigner[];
}

export interface LedgerEntryRow {
  date: string;
  docNumber: string;
  counterpartOrHistory: string;
  debitFormatted: string;
  creditFormatted: string;
  balanceFormatted: string;
}

export interface LedgerRubricGroup {
  accountCode: string;
  accountName: string;
  totalDebitFormatted: string;
  totalCreditFormatted: string;
  finalBalanceFormatted: string;
  entries: LedgerEntryRow[];
}

export interface JournalEntryItem {
  number: string;
  date: string;
  status: string;
  debitAccount: string;
  creditAccount: string;
  history: string;
  amountFormatted: string;
}

export interface FormattedWorkbookSheet {
  id: string;
  name: string;
  displayTitle: string;
  kind: 'cover' | 'table';
  layoutMode: 'table' | 'ledger-by-rubric' | 'journal' | 'stacked';
  coverTitle?: string;
  subtitleLines: string[];
  metadataPairs: FormattedCoverPair[];
  coverPairs?: FormattedCoverPair[];
  columns: string[];
  columnWidthsPct: number[];
  numericColumnIndices: number[];
  rows: FormattedSheetRow[];
  subTables?: FormattedSubTable[];
  signatureBlock?: FormattedSignatureBlock;
  rubricGroups?: LedgerRubricGroup[];
  journalEntries?: JournalEntryItem[];
}

function cellToString(val: CellValue | undefined): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

export function parseNumericValue(val: string): number | null {
  const cleaned = val.trim();
  if (!cleaned || cleaned === '-' || cleaned === '—') return null;
  let s = cleaned.replace(/^R\$\s*/i, '').replace(/\s*[DC]$/i, '').replace(/%$/, '').trim();
  const isParenNeg = s.startsWith('(') && s.endsWith(')');
  if (isParenNeg) s = s.slice(1, -1).trim();

  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    // Portuguese format: 5.000,00
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    // English format from SheetJS default SSF: 5,000.00 / 10,000.00
    s = s.replace(/,/g, '');
  } else if (/^-?\d+,\d+$/.test(s)) {
    // Portuguese decimal without thousands: 356,62
    s = s.replace(',', '.');
  }

  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  return isParenNeg ? -Math.abs(num) : num;
}

function formatPtBrNumber(num: number, withCurrencyPrefix = false): string {
  const formatted = num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return withCurrencyPrefix ? `R$ ${formatted}` : formatted;
}

function formatMonetaryCell(raw: string, headerName: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '—';
  if (trimmed === '-') return '0,00';

  const lowHeader = headerName.toLowerCase();
  if (/\b(c[oó]d|codigo|código|grau|n[º°]|num|data)\b/.test(lowHeader)) {
    return trimmed;
  }

  const dcSuffixMatch = trimmed.match(/\s+([DC])$/i);
  const dcSuffix = dcSuffixMatch ? ` ${dcSuffixMatch[1].toUpperCase()}` : '';

  const num = parseNumericValue(trimmed);
  if (num === null) return trimmed;

  if (trimmed.endsWith('%')) {
    return `${num.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;
  }

  return `${formatPtBrNumber(num)}${dcSuffix}`;
}

function isMonetaryHeader(header: string): boolean {
  const low = header.toLowerCase().trim();
  if (low.includes('r$') || low.includes('(%)') || low === '% part.' || low.startsWith('%')) {
    return true;
  }
  return /\b(saldos?|d[eé]bitos?|cr[eé]ditos?|movimentos?|valores?|valor bruto|saldo l[ií]quido|compensa[çc][aã]o|anterior|atual|totais?|total|receitas?|despesas?|custos?|lucros?|resultados?|vpa|vpd|capital social|integralizar|reservas|entradas?|sa[ií]das?|fluxos?)\b/i.test(
    low
  );
}

export function looksNumericCell(val: string, headerName = ''): boolean {
  if (!val) return false;
  const cleaned = val.trim();
  if (!cleaned || cleaned === '—') return false;
  if (/^[DC]$/i.test(cleaned)) return true;
  if (cleaned === '-' && isMonetaryHeader(headerName)) return true;
  if (/^-?\(?R?\$?\s?[\d.,]+\)?\s*[DC]?%?$/i.test(cleaned)) return true;
  return false;
}

const STATEMENT_TITLE_MAP: { match: RegExp; fullTitle: string }[] = [
  {
    match: /^(dre|(?:demonstra[çc][aã]o\s+)?(?:do\s+)?resultado.*)$/i,
    fullTitle: 'Demonstração do Resultado do Exercício (DRE)',
  },
  {
    match: /^(dvp|dmpl|(?:demonstra[çc][aã]o\s+)?(?:das\s+)?(?:varia[çc][õo]es\s+patrimoniais|muta[çc][õo]es\s+do\s+patrim[ôo]nio).*)$/i,
    fullTitle: 'Demonstração das Mutações do Patrimônio Líquido (DMPL)',
  },
  {
    match: /^(dfc|(?:demonstra[çc][aã]o\s+)?(?:dos\s+)?fluxos?\s+de\s+caixa.*)$/i,
    fullTitle: 'Demonstração dos Fluxos de Caixa',
  },
  { match: /^balancete.*$/i, fullTitle: 'Balancete de Verificação' },
  { match: /^plano de contas.*$/i, fullTitle: 'Plano de Contas Contábil' },
  { match: /^(livro\s+)?raz[aã]o.*$/i, fullTitle: 'Livro Diário e Razão Analítico' },
  { match: /^(livro\s+)?di[aá]rio.*$/i, fullTitle: 'Livro Diário' },
  { match: /^(?:balan[çc]o\s+)?financeiro.*$/i, fullTitle: 'Demonstrativo de Movimentação Financeira' },
  {
    match: /^demonstrativo de despesa.*$/i,
    fullTitle: 'Demonstrativo Gerencial de Despesas e Investimentos',
  },
  {
    match: /^demonstrativo de receita.*$/i,
    fullTitle: 'Demonstrativo de Receitas',
  },
  { match: /^balan[çc]o patrimonial.*$/i, fullTitle: 'Balanço Patrimonial' },
];

function toCleanTitleCase(upper: string): string {
  const minor = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'por', 'a', 'o']);
  return upper
    .toLowerCase()
    .split(/\s+/)
    .map((word, idx) => {
      if (/^\(?(dre|dvp|dfc|vpa|vpd|ti|rdb|cnpj|cnae)\)?$/i.test(word)) {
        return word.toUpperCase();
      }
      if (idx > 0 && minor.has(word)) return word;
      return word.replace(
        /^([^a-zà-ÿ]*)([a-zà-ÿ])/,
        (_, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`
      );
    })
    .join(' ');
}

function resolveOfficialStatementTitle(
  sheetName: string,
  subtitleLines: string[]
): { displayTitle: string; cleanedSubtitles: string[] } {
  const trimmedName = sheetName.trim();
  let officialTitle = trimmedName;

  for (const rule of STATEMENT_TITLE_MAP) {
    if (rule.match.test(trimmedName)) {
      officialTitle = rule.fullTitle;
      break;
    }
  }

  // Also check if subtitleLines contain an even richer official title (e.g. "DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO")
  const keptSubtitles: string[] = [];
  for (const line of subtitleLines) {
    const clean = line.trim();
    if (!clean) continue;

    // Skip standalone company name lines
    if (/\b(ltda|s\/a|s\.a\.|eireli|me|epp)\b/i.test(clean) && clean.length < 70 && !/\d/.test(clean)) {
      continue;
    }

    if (
      /^(demonstra[çc][aã]o|balancete|balan[çc]o|plano de contas|livro di[aá]rio|livro raz[aã]o|demonstrativo)/i.test(
        clean
      ) &&
      clean.length <= 85
    ) {
      if (officialTitle === 'Balanço Financeiro' && /^demonstrativo financeiro/i.test(clean)) {
        continue;
      }
      let normalized = toCleanTitleCase(clean);
      if (/^dre$/i.test(trimmedName) && !normalized.includes('DRE')) {
        normalized = `${normalized} (DRE)`;
      } else if (
        /(dvp|varia[çc][õo]es patrimonial|varia[çc][õo]es patrimoniais)/i.test(
          `${trimmedName} ${normalized}`
        ) &&
        !normalized.includes('DVP')
      ) {
        normalized = `${normalized} (DVP)`;
      }
      if (officialTitle === trimmedName || normalized.length > officialTitle.length) {
        officialTitle = normalized;
      }
      continue;
    }

    keptSubtitles.push(clean);
  }

  return { displayTitle: officialTitle, cleanedSubtitles: keptSubtitles };
}

function parseBannerMetadata(bannerLines: string[] | undefined): {
  subtitleLines: string[];
  metadataPairs: FormattedCoverPair[];
} {
  const subtitleLines: string[] = [];
  const metadataPairs: FormattedCoverPair[] = [];

  if (!bannerLines || bannerLines.length === 0) {
    return { subtitleLines, metadataPairs };
  }

  for (const line of bannerLines) {
    const parts = line
      .split(/\s*\|\s*|\s*·\s*/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length > 1 || line.includes(':')) {
      for (const part of parts) {
        const colonIdx = part.indexOf(':');
        if (colonIdx > 0 && colonIdx < 32) {
          const label = part.slice(0, colonIdx).trim();
          const value = part.slice(colonIdx + 1).trim();
          if (label && value) {
            metadataPairs.push({ label, value });
            continue;
          }
        }
        if (parts.length > 1) {
          if (/\b(av\.|rua|alameda|travessa|sala|cep|edson|fortaleza|centro)\b/i.test(part)) {
            metadataPairs.push({ label: 'Endereço', value: part });
          } else {
            subtitleLines.push(part);
          }
        } else {
          subtitleLines.push(part);
        }
      }
    } else if (parts.length === 1) {
      subtitleLines.push(parts[0]);
    }
  }

  return { subtitleLines, metadataPairs };
}

function isCoverSheet(sheet: ParsedSheet): boolean {
  const lowerName = sheet.name.toLowerCase();
  if (lowerName.includes('capa') || lowerName.includes('identifica')) {
    return true;
  }
  if (sheet.headers.length <= 2 && sheet.rows.length <= 24) {
    const h0 = sheet.headers[0]?.toLowerCase() ?? '';
    const h1 = sheet.headers[1]?.toLowerCase() ?? '';
    const standardColHeaders = [
      'conta',
      'descrição',
      'descricao',
      'código',
      'codigo',
      'valor',
      'saldo',
      'débito',
      'debito',
      'crédito',
      'credito',
    ];
    const h0LooksLikeCol = standardColHeaders.some((k) => h0 === k);
    const h1LooksLikeCol = standardColHeaders.some((k) => h1 === k);
    if (!h0LooksLikeCol && !h1LooksLikeCol) {
      return true;
    }
  }
  return false;
}

function detectIndentLevel(codeOrText: string): number {
  const match = codeOrText.trim().match(/^(\d+(?:\.\d+)*)/);
  if (!match) return 0;
  const dots = (match[1].match(/\./g) || []).length;
  return Math.min(dots, 3);
}

/**
 * Extracts trailing date/location and signature rows (e.g. Fortaleza/CE, 31 de outubro de 2026 + Sócio/Contador/CPF/CRC)
 * so they render cleanly outside data tables with proper signing space ("suspiro").
 */
function extractTrailingSignatureBlock(rows: string[][]): {
  bodyRows: string[][];
  signatureBlock?: FormattedSignatureBlock;
} {
  if (rows.length === 0) return { bodyRows: rows };

  const tailLimit = Math.max(0, rows.length - 8);
  let sigStartIdx = -1;

  for (let r = tailLimit; r < rows.length; r++) {
    const joined = rows[r].join(' ').trim();
    if (!joined) continue;

    const isDateLoc = /^[A-Za-zÀ-ÿ\s.-]+\/[A-Z]{2},\s*\d{1,2}\s+de\s+[a-zç]+\s+de\s+\d{4}/i.test(
      joined
    );
    const isSignerMeta = /\b(cpf:|crc[-:\s]|s[oó]cio\s+administrador|contador\s+respons[aá]vel|respons[aá]vel\s+t[eé]cnico)\b/i.test(
      joined
    );

    if (isDateLoc) {
      sigStartIdx = r;
      break;
    }
    if (isSignerMeta) {
      // Name row usually sits 1 row right above CPF/CRC row
      const prevRowText = r > 0 ? rows[r - 1].join(' ').trim() : '';
      const prevLooksLikeNames =
        prevRowText.length > 0 &&
        !/\b(total|subtotal|saldo|resultado|c[oó]digo|ativo|passivo)\b/i.test(prevRowText) &&
        !/\d/.test(prevRowText);
      sigStartIdx = prevLooksLikeNames ? r - 1 : r;
      break;
    }
  }

  if (sigStartIdx === -1) {
    return { bodyRows: rows };
  }

  const sigRows = rows.slice(sigStartIdx);
  const bodyRows = rows.slice(0, sigStartIdx);

  let dateLocationLine: string | undefined;
  const gridRows: string[][] = [];

  for (const r of sigRows) {
    const nonEmpty = r.map((c) => c.trim()).filter(Boolean);
    if (nonEmpty.length === 0) continue;
    const joined = nonEmpty.join(' ');
    if (
      !dateLocationLine &&
      /^[A-Za-zÀ-ÿ\s.-]+\/[A-Z]{2},\s*\d{1,2}\s+de\s+[a-zç]+\s+de\s+\d{4}/i.test(joined)
    ) {
      dateLocationLine = joined;
      continue;
    }
    gridRows.push(r);
  }

  // Group signers by column position
  const maxCols = gridRows.reduce((m, r) => Math.max(m, r.length), 0);
  const signersByCol: FormattedSigner[] = [];

  for (let c = 0; c < maxCols; c++) {
    const colValues = gridRows.map((r) => (r[c] || '').trim()).filter(Boolean);
    if (colValues.length === 0) continue;

    let name = '';
    let document: string | undefined;
    let role: string | undefined;

    for (const val of colValues) {
      if (/\b(cpf|cnpj|crc)\b/i.test(val)) {
        document = val;
      } else if (/\b(s[oó]cio|contador|administrador|diretor|respons[aá]vel)\b/i.test(val)) {
        role = val;
      } else if (!name) {
        name = val;
      } else if (!role) {
        role = val;
      }
    }

    if (name || document || role) {
      // Avoid duplicate entry if Excel placed a signer across merged/adjacent columns
      const dupIdx = signersByCol.findIndex(
        (existing) =>
          (name && existing.name && existing.name.toLowerCase() === name.toLowerCase()) ||
          (document && existing.document && existing.document.toLowerCase() === document.toLowerCase())
      );
      if (dupIdx !== -1) {
        if (!signersByCol[dupIdx].document && document) signersByCol[dupIdx].document = document;
        if (!signersByCol[dupIdx].role && role) signersByCol[dupIdx].role = role;
        if (!signersByCol[dupIdx].name && name) signersByCol[dupIdx].name = name;
      } else {
        signersByCol.push({ name: name || 'Responsável', document, role });
      }
    }
  }

  if (!dateLocationLine && signersByCol.length === 0) {
    return { bodyRows: rows };
  }

  return {
    bodyRows,
    signatureBlock: {
      dateLocationLine,
      signers: signersByCol,
    },
  };
}

/**
 * Computes balanced A4 Portrait column widths (%) ensuring short label words
 * like "Compensação", "Sintética", "Analítica", "Devedora", "Natureza", "Detalhe" never wrap mid-word.
 */
function computeAdaptiveColumnWidths(
  columns: string[],
  rows: string[][],
  numericCols: number[]
): number[] {
  const weights = columns.map((col, idx) => {
    const low = col.toLowerCase().trim();
    if (/^(grau|nivel|nível|d\/c|dc|qtd\.?)$/.test(low)) {
      return 1.05;
    }
    if (/^(c[oó]d|codigo|código)$/.test(low) || low.startsWith('cód')) {
      return 1.45;
    }
    if (/^(tipo|nat|natureza|status|situa)/.test(low)) {
      const maxWordLen = Math.max(
        col.length,
        ...rows.slice(0, 40).map((r) => (r[idx] || '').split(/\s+/)[0]?.length ?? 0)
      );
      return maxWordLen >= 8 ? 2.15 : 1.75;
    }
    if (/^(grupo|classe|meio|categoria|ref\.?|origem)$/.test(low) || low.includes('grupo')) {
      return 2.15;
    }
    if (/^(detalhe|observa|hist[oó]r|complemento|opera[çc][aã]o)/.test(low)) {
      return 3.4;
    }
    if (numericCols.includes(idx)) {
      return 2.0;
    }
    return 4.1;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;
  const rawPcts = weights.map((w) => (w / totalWeight) * 100);

  // Enforce safe single-word width floor based on header word length
  const floors = columns.map((col, idx) => {
    const low = col.toLowerCase().trim();
    const longestHeaderWord = Math.max(
      ...col
        .split(/\s+/)
        .map((w) => w.replace(/[():]/g, '').length),
      3
    );
    const wordFloor = Math.min(20, 2.8 + longestHeaderWord * 1.08);

    if (/^(grau|d\/c|dc)$/.test(low)) return Math.max(6.5, wordFloor);
    if (/^(tipo|nat|natureza)$/.test(low)) return Math.max(12.2, wordFloor);
    if (/^(c[oó]d|codigo|código)$/.test(low) || low.startsWith('cód')) return Math.max(9.5, wordFloor);
    if (numericCols.includes(idx)) return Math.max(11.5, wordFloor);
    return Math.max(14, wordFloor);
  });

  const adjusted = rawPcts.map((pct, idx) => Math.max(pct, floors[idx]));
  const sumAdj = adjusted.reduce((acc, p) => acc + p, 0) || 100;
  return adjusted.map((p) => Math.round((p / sumAdj) * 1000) / 10);
}

function findColumnIndex(headers: string[], patterns: RegExp[]): number {
  for (const pat of patterns) {
    const idx = headers.findIndex((h) => pat.test(h.toLowerCase().trim()));
    if (idx !== -1) return idx;
  }
  return -1;
}

const SUBHEADER_KEYWORDS = [
  'natureza',
  'grupo',
  'vpa',
  'vpd',
  'resultado',
  'detalhe',
  'indicador',
  'resumo',
  'equação',
  'equacao',
  'descrição',
  'descricao',
  'valor',
  'código',
  'codigo',
  'conta',
  'saldo',
  'data',
  'histórico',
  'historico',
  'rubrica',
  'item',
  'fórmula',
  'formula',
  'ativo',
  'passivo',
  'patrimônio',
  'patrimonio',
  'capital',
  'reservas',
  'evento',
  'mutação',
  'mutacao',
  '(r$)',
  'entrada',
  'saída',
  'saida',
  'movimento',
  'sócio',
  'socio',
  'operação',
  'operacao',
  'compensação',
  'compensacao',
  'status',
  'qtd',
  'meio',
  'part.',
];

function looksLikeSubTableHeader(row: string[], currentHeaders: string[]): boolean {
  const nonEmpty = row.map((c) => c.trim()).filter(Boolean);
  if (nonEmpty.length < 2) return false;

  const hasMoneyOrPureNumber = nonEmpty.some(
    (c) => /^R\$\s?-?[\d.,]+$/.test(c) || /^-?[\d.,]+%?$/.test(c)
  );
  if (hasMoneyOrPureNumber) return false;

  if (nonEmpty.some((c) => c.length > 48)) return false;

  const kwHits = nonEmpty.filter((cell) => {
    const low = cell.toLowerCase();
    return SUBHEADER_KEYWORDS.some((kw) => low.includes(kw));
  }).length;

  if (kwHits < 2) return false;

  const sameAsCurrent =
    nonEmpty.length === currentHeaders.filter(Boolean).length &&
    row.every((c, i) => c.trim().toLowerCase() === (currentHeaders[i] || '').trim().toLowerCase());
  if (sameAsCurrent) return true;

  return true;
}

interface RawSubTableBlock {
  title?: string;
  headers: string[];
  rows: string[][];
}

function splitRowsIntoSubTables(
  initialHeaders: string[],
  allRows: string[][]
): RawSubTableBlock[] {
  const blocks: RawSubTableBlock[] = [];
  let currentTitle: string | undefined;
  let currentHeaders = [...initialHeaders];
  let currentRows: string[][] = [];

  for (const row of allRows) {
    if (looksLikeSubTableHeader(row, currentHeaders)) {
      let nextTitle: string | undefined;
      if (currentRows.length > 0) {
        const lastRow = currentRows[currentRows.length - 1];
        const lastNonEmpty = lastRow.map((c) => c.trim()).filter(Boolean);
        if (lastNonEmpty.length === 1 && !/R\$\s*\d/.test(lastNonEmpty[0])) {
          nextTitle = lastNonEmpty[0];
          currentRows = currentRows.slice(0, -1);
        }
      }

      if (currentRows.length > 0) {
        blocks.push({
          title: currentTitle,
          headers: currentHeaders,
          rows: currentRows,
        });
      }

      currentTitle = nextTitle;
      currentHeaders = row.map((cell) => cell.trim());
      currentRows = [];
      continue;
    }

    currentRows.push(row);
  }

  if (currentRows.length > 0 || blocks.length === 0) {
    blocks.push({
      title: currentTitle,
      headers: currentHeaders,
      rows: currentRows,
    });
  }

  // Prune columns that are BOTH auto-named ("Coluna N") / empty header AND completely empty in data rows of THIS sub-table
  return blocks.map((block) => {
    const activeColIdxs: number[] = [];
    const maxCols = Math.max(
      block.headers.length,
      ...block.rows.map((r) => r.length)
    );
    for (let c = 0; c < maxCols; c++) {
      const h = (block.headers[c] || '').trim();
      const isAutoHeader = h === '' || /^Coluna \d+$/i.test(h);
      const hasData = block.rows.some((r) => (r[c] || '').trim() !== '');
      if (!isAutoHeader || hasData) {
        activeColIdxs.push(c);
      }
    }

    const cols = activeColIdxs.map((idx, pos) => block.headers[idx] || `Col ${pos + 1}`);
    const rows = block.rows.map((r) => activeColIdxs.map((idx) => (r[idx] || '').trim()));
    return {
      title: block.title,
      headers: cols,
      rows,
    };
  });
}

function buildFormattedSubTable(block: RawSubTableBlock): FormattedSubTable {
  let workingHeaders = [...block.headers];
  let workingRows = block.rows.map((r) => [...r]);

  const dcMergeIndices: number[] = [];
  for (let c = 1; c < workingHeaders.length; c++) {
    const hLow = workingHeaders[c].toLowerCase().trim();
    if (/^(d\/c|dc|nat\.?)$/.test(hLow)) {
      const prevHeaderIsMoney = isMonetaryHeader(workingHeaders[c - 1]);
      const prevVals = workingRows.map((r) => r[c - 1]).filter(Boolean);
      const prevLooksNumeric =
        prevHeaderIsMoney ||
        (prevVals.length > 0 &&
          prevVals.filter((v) => looksNumericCell(v, workingHeaders[c - 1])).length /
            prevVals.length >=
            0.4);
      if (prevLooksNumeric) {
        dcMergeIndices.push(c);
      }
    }
  }

  if (dcMergeIndices.length > 0) {
    const skipSet = new Set(dcMergeIndices);
    workingRows = workingRows.map((row) => {
      const nextRow: string[] = [];
      for (let c = 0; c < row.length; c++) {
        if (skipSet.has(c)) continue;
        let cellVal = row[c];
        if (skipSet.has(c + 1) && row[c + 1]) {
          const formattedNum = formatMonetaryCell(cellVal, workingHeaders[c]);
          cellVal = formattedNum !== '—' ? `${formattedNum} ${row[c + 1]}` : row[c + 1];
        }
        nextRow.push(cellVal);
      }
      return nextRow;
    });
    workingHeaders = workingHeaders.filter((_, c) => !skipSet.has(c));
  }

  const numericColumnIndices: number[] = [];
  workingHeaders.forEach((headerName, colIdx) => {
    if (
      isMonetaryHeader(headerName) ||
      /^(c[oó]d|codigo|código|grau|n[º°]|qtd\.?)$/.test(headerName.toLowerCase().trim())
    ) {
      numericColumnIndices.push(colIdx);
      return;
    }

    let nonEmpty = 0;
    let numericHits = 0;
    for (const row of workingRows) {
      const s = row[colIdx];
      if (!s) continue;
      nonEmpty++;
      if (looksNumericCell(s, headerName)) numericHits++;
    }
    if (nonEmpty > 0 && numericHits / nonEmpty >= 0.5) {
      numericColumnIndices.push(colIdx);
    }
  });

  workingRows = workingRows.map((row) =>
    row.map((cell, cIdx) => {
      if (isMonetaryHeader(workingHeaders[cIdx])) {
        return formatMonetaryCell(cell, workingHeaders[cIdx]);
      }
      return cell;
    })
  );

  const rows: FormattedSheetRow[] = workingRows.map((cells) => {
    const nonEmptyCells = cells.filter((c) => c !== '' && c !== '—');
    const joinedUpper = cells.join(' ').toUpperCase();
    const firstNonEmpty = nonEmptyCells[0] ?? '';

    if (nonEmptyCells.length === 1 && cells.length >= 3) {
      const isTotalBanner = /\b(TOTAL|SUBTOTAL|RESULTADO|SALDO FINAL|(=))\b/.test(joinedUpper);
      return {
        cells,
        isTotal: isTotalBanner,
        isGroupHeader: !isTotalBanner,
        isFullWidthBanner: true,
        bannerText: firstNonEmpty,
        indentLevel: detectIndentLevel(firstNonEmpty),
      };
    }

    const isTotal =
      /\b(TOTAL|SUBTOTAL|RESULTADO|SALDO FINAL|LÍQUIDO|LIQUIDO|(=))\b/.test(joinedUpper) ||
      joinedUpper.includes('CAIXA TOTAL');

    const isGroupHeader =
      !isTotal &&
      (/^\d+(\.\d+)?$/.test(firstNonEmpty) ||
        /^(ATIVO|PASSIVO|PATRIMÔNIO LÍQUIDO|PATRIMONIO LIQUIDO|RECEITAS|DESPESAS|CUSTOS)\b/.test(
          joinedUpper
        ));

    return {
      cells,
      isTotal,
      isGroupHeader,
      indentLevel: detectIndentLevel(firstNonEmpty),
    };
  });

  const columnWidthsPct = computeAdaptiveColumnWidths(
    workingHeaders,
    workingRows,
    numericColumnIndices
  );

  return {
    title: block.title,
    columns: workingHeaders,
    columnWidthsPct,
    numericColumnIndices,
    rows,
  };
}

function buildLedgerByRubric(
  headers: string[],
  rows: string[][]
): LedgerRubricGroup[] | null {
  const debitCodeIdx = findColumnIndex(headers, [/c[oó]d.*d[eé]b/, /cta.*d[eé]b/]);
  const creditCodeIdx = findColumnIndex(headers, [/c[oó]d.*cr[eé]d/, /cta.*cr[eé]d/]);
  const debitNameIdx = findColumnIndex(headers, [/conta.*d[eé]b/, /descri.*d[eé]b/, /rubrica.*d[eé]b/]);
  const creditNameIdx = findColumnIndex(headers, [/conta.*cr[eé]d/, /descri.*cr[eé]d/, /rubrica.*cr[eé]d/]);
  const dateIdx = findColumnIndex(headers, [/^data$/, /dt/]);
  const numIdx = findColumnIndex(headers, [/^n[º°]/, /lan[çc]/, /doc/]);
  const histIdx = findColumnIndex(headers, [/hist[oó]r/, /descri[çc][aã]o/, /complemento/]);
  const valIdx = findColumnIndex(headers, [/valor/, /quantia/, /montante/]);

  if (debitCodeIdx !== -1 && creditCodeIdx !== -1 && valIdx !== -1) {
    interface RawMovement {
      date: string;
      docNumber: string;
      history: string;
      isDebit: boolean;
      amount: number;
      counterpart: string;
    }

    const groupsMap = new Map<string, { code: string; name: string; movements: RawMovement[] }>();

    const addMovement = (code: string, name: string, mov: RawMovement) => {
      const key = code || name || 'Sem Conta';
      if (!groupsMap.has(key)) {
        groupsMap.set(key, { code: code || '—', name: name || code || 'Conta', movements: [] });
      }
      groupsMap.get(key)!.movements.push(mov);
    };

    for (const row of rows) {
      const val = parseNumericValue(row[valIdx] || '');
      if (val === null || val === 0) continue;

      const dCode = row[debitCodeIdx] || '';
      const dName = debitNameIdx !== -1 ? row[debitNameIdx] || dCode : dCode;
      const cCode = row[creditCodeIdx] || '';
      const cName = creditNameIdx !== -1 ? row[creditNameIdx] || cCode : cCode;
      const date = dateIdx !== -1 ? row[dateIdx] || '—' : '—';
      const docNumber = numIdx !== -1 ? row[numIdx] || '' : '';
      const history = histIdx !== -1 ? row[histIdx] || '' : '';

      addMovement(dCode, dName, {
        date,
        docNumber,
        history,
        isDebit: true,
        amount: Math.abs(val),
        counterpart: `C: ${cCode ? `${cCode} ` : ''}${cName}`.trim(),
      });

      addMovement(cCode, cName, {
        date,
        docNumber,
        history,
        isDebit: false,
        amount: Math.abs(val),
        counterpart: `D: ${dCode ? `${dCode} ` : ''}${dName}`.trim(),
      });
    }

    if (groupsMap.size === 0) return null;

    const sortedKeys = Array.from(groupsMap.keys()).sort((a, b) =>
      a.localeCompare(b, 'pt-BR', { numeric: true })
    );

    return sortedKeys.map((key) => {
      const grp = groupsMap.get(key)!;
      let running = 0;
      let totalD = 0;
      let totalC = 0;

      const isNormallyCredit = /^[23]/.test(grp.code.trim());

      const entries: LedgerEntryRow[] = grp.movements.map((m) => {
        if (m.isDebit) {
          totalD += m.amount;
          running += isNormallyCredit ? -m.amount : m.amount;
        } else {
          totalC += m.amount;
          running += isNormallyCredit ? m.amount : -m.amount;
        }
        const dc =
          running === 0
            ? ''
            : isNormallyCredit
            ? running > 0
              ? ' C'
              : ' D'
            : running > 0
            ? ' D'
            : ' C';
        const desc = [m.counterpart, m.history].filter(Boolean).join(' · ');

        return {
          date: m.date,
          docNumber: m.docNumber,
          counterpartOrHistory: desc || 'Lançamento',
          debitFormatted: m.isDebit ? formatPtBrNumber(m.amount) : '—',
          creditFormatted: !m.isDebit ? formatPtBrNumber(m.amount) : '—',
          balanceFormatted: `${formatPtBrNumber(Math.abs(running))}${dc}`,
        };
      });

      const finalDc =
        running === 0
          ? ''
          : isNormallyCredit
          ? running > 0
            ? ' C'
            : ' D'
          : running > 0
          ? ' D'
          : ' C';

      return {
        accountCode: grp.code,
        accountName: grp.name,
        totalDebitFormatted: formatPtBrNumber(totalD),
        totalCreditFormatted: formatPtBrNumber(totalC),
        finalBalanceFormatted: `${formatPtBrNumber(Math.abs(running))}${finalDc}`,
        entries,
      };
    });
  }

  const acctColIdx = findColumnIndex(headers, [/rubrica/, /^conta$/, /descri.*conta/, /nome.*conta/]);
  const codeColIdx = findColumnIndex(headers, [/^c[oó]d/, /c[oó]digo/]);
  const debColIdx = findColumnIndex(headers, [/^d[eé]bito$/]);
  const credColIdx = findColumnIndex(headers, [/^cr[eé]dito$/]);
  const balColIdx = findColumnIndex(headers, [/^saldo/]);

  if (acctColIdx !== -1 && (debColIdx !== -1 || credColIdx !== -1 || valIdx !== -1)) {
    const groupsMap = new Map<string, { code: string; name: string; rows: string[][] }>();

    for (const row of rows) {
      const code = codeColIdx !== -1 ? row[codeColIdx] || '' : '';
      const name = row[acctColIdx] || '';
      if (!code && !name) continue;
      if (/^(total|subtotal|saldo final)/i.test(name.trim())) continue;

      const key = `${code}|${name}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, { code: code || '—', name: name || code, rows: [] });
      }
      groupsMap.get(key)!.rows.push(row);
    }

    if (groupsMap.size === 0) return null;

    return Array.from(groupsMap.values()).map((grp) => {
      let totalD = 0;
      let totalC = 0;
      let running = 0;
      const isNormallyCredit = /^[23]/.test(grp.code.trim());

      const entries: LedgerEntryRow[] = grp.rows.map((r) => {
        const dVal = debColIdx !== -1 ? parseNumericValue(r[debColIdx] || '') ?? 0 : 0;
        const cVal = credColIdx !== -1 ? parseNumericValue(r[credColIdx] || '') ?? 0 : 0;
        const explicitBal = balColIdx !== -1 ? r[balColIdx] || '' : '';

        totalD += Math.abs(dVal);
        totalC += Math.abs(cVal);
        running += isNormallyCredit ? cVal - dVal : dVal - cVal;

        const dc =
          running === 0
            ? ''
            : isNormallyCredit
            ? running > 0
              ? ' C'
              : ' D'
            : running > 0
            ? ' D'
            : ' C';

        return {
          date: dateIdx !== -1 ? r[dateIdx] || '—' : '—',
          docNumber: numIdx !== -1 ? r[numIdx] || '' : '',
          counterpartOrHistory: histIdx !== -1 ? r[histIdx] || 'Movimento' : 'Movimento',
          debitFormatted: dVal !== 0 ? formatPtBrNumber(Math.abs(dVal)) : '—',
          creditFormatted: cVal !== 0 ? formatPtBrNumber(Math.abs(cVal)) : '—',
          balanceFormatted: explicitBal
            ? formatMonetaryCell(explicitBal, 'Saldo')
            : `${formatPtBrNumber(Math.abs(running))}${dc}`,
        };
      });

      const finalDc =
        running === 0
          ? ''
          : isNormallyCredit
          ? running > 0
            ? ' C'
            : ' D'
          : running > 0
          ? ' D'
          : ' C';

      return {
        accountCode: grp.code,
        accountName: grp.name,
        totalDebitFormatted: formatPtBrNumber(totalD),
        totalCreditFormatted: formatPtBrNumber(totalC),
        finalBalanceFormatted: `${formatPtBrNumber(Math.abs(running))}${finalDc}`,
        entries,
      };
    });
  }

  return null;
}

function buildJournalEntries(
  headers: string[],
  rows: string[][]
): JournalEntryItem[] | null {
  const debitCodeIdx = findColumnIndex(headers, [/c[oó]d.*d[eé]b/]);
  const creditCodeIdx = findColumnIndex(headers, [/c[oó]d.*cr[eé]d/]);
  const debitNameIdx = findColumnIndex(headers, [/conta.*d[eé]b/, /descri.*d[eé]b/]);
  const creditNameIdx = findColumnIndex(headers, [/conta.*cr[eé]d/, /descri.*cr[eé]d/]);
  const dateIdx = findColumnIndex(headers, [/^data$/]);
  const numIdx = findColumnIndex(headers, [/^n[º°]/, /lan[çc]/]);
  const histIdx = findColumnIndex(headers, [/hist[oó]r/, /descri[çc][aã]o/]);
  const valIdx = findColumnIndex(headers, [/valor/]);
  const statusIdx = findColumnIndex(headers, [/status/, /comprov/, /situa/]);

  if (debitCodeIdx === -1 || creditCodeIdx === -1 || valIdx === -1) {
    return null;
  }

  const entries: JournalEntryItem[] = [];
  for (const row of rows) {
    const rawVal = row[valIdx] || '';
    const numVal = parseNumericValue(rawVal);
    if (numVal === null && !rawVal) continue;

    const dCode = row[debitCodeIdx] || '';
    const dName = debitNameIdx !== -1 ? row[debitNameIdx] || '' : '';
    const cCode = row[creditCodeIdx] || '';
    const cName = creditNameIdx !== -1 ? row[creditNameIdx] || '' : '';

    entries.push({
      number: numIdx !== -1 ? row[numIdx] || '' : '',
      date: dateIdx !== -1 ? row[dateIdx] || '—' : '—',
      status: statusIdx !== -1 ? row[statusIdx] || '' : '',
      debitAccount: [dCode, dName].filter(Boolean).join(' · ') || '—',
      creditAccount: [cCode, cName].filter(Boolean).join(' · ') || '—',
      history: histIdx !== -1 ? row[histIdx] || '' : '',
      amountFormatted: numVal !== null ? formatPtBrNumber(numVal, true) : rawVal,
    });
  }

  return entries.length > 0 ? entries : null;
}

export function formatSheetForPortraitReport(sheet: ParsedSheet): FormattedWorkbookSheet {
  const { subtitleLines: rawSubtitles, metadataPairs } = parseBannerMetadata(sheet.bannerLines);
  const { displayTitle, cleanedSubtitles } = resolveOfficialStatementTitle(sheet.name, rawSubtitles);

  const nonEmptyColIndices: number[] = [];
  for (let c = 0; c < sheet.headers.length; c++) {
    const headerText = sheet.headers[c] ?? '';
    const isAutoCol = /^Coluna \d+$/.test(headerText);
    const hasAnyRowValue = sheet.rows.some((r) => cellToString(r[c]) !== '');
    if (!isAutoCol || hasAnyRowValue) {
      nonEmptyColIndices.push(c);
    }
  }

  const colIndices =
    nonEmptyColIndices.length > 0 ? nonEmptyColIndices : sheet.headers.map((_, i) => i);

  if (isCoverSheet(sheet)) {
    const coverPairs: FormattedCoverPair[] = [...metadataPairs];
    let coverTitle = displayTitle;

    if (cleanedSubtitles.length > 0) {
      coverTitle = cleanedSubtitles[0];
      cleanedSubtitles.slice(1).forEach((s) => {
        coverPairs.push({ label: 'Referência', value: s });
      });
    }

    const h0 = cellToString(sheet.headers[colIndices[0]]);
    const h1 = colIndices.length > 1 ? cellToString(sheet.headers[colIndices[1]]) : '';
    if (
      h0 &&
      h1 &&
      !/^Coluna \d+$/.test(h0) &&
      !/^Coluna \d+$/.test(h1) &&
      h0.toLowerCase() !== 'identificação do demonstrativo'
    ) {
      coverPairs.push({ label: h0.replace(/:$/, ''), value: h1 });
    }

    sheet.rows.forEach((row) => {
      const cells = colIndices.map((idx) => cellToString(row[idx])).filter(Boolean);
      if (cells.length === 0) return;

      if (cells.length === 1) {
        const parsed = parseBannerMetadata([cells[0]]);
        if (parsed.metadataPairs.length > 0) {
          coverPairs.push(...parsed.metadataPairs);
        } else {
          coverPairs.push({ label: 'Informação', value: cells[0] });
        }
      } else {
        coverPairs.push({
          label: cells[0].replace(/:$/, ''),
          value: cells.slice(1).join(' · '),
        });
      }
    });

    return {
      id: sheet.id,
      name: sheet.name,
      displayTitle,
      kind: 'cover',
      layoutMode: 'table',
      coverTitle,
      subtitleLines: [],
      metadataPairs: [],
      coverPairs,
      columns: [],
      columnWidthsPct: [],
      numericColumnIndices: [],
      rows: [],
    };
  }

  const workingHeaders = colIndices.map((idx) => sheet.headers[idx] || `Col ${idx + 1}`);
  const rawWorkingRows = sheet.rows.map((row) => colIndices.map((idx) => cellToString(row[idx])));
  const lowerSheetName = sheet.name.toLowerCase();

  const filteredMetadata = metadataPairs.filter(
    (m) => !/^(cnae|moeda)$/i.test(m.label.trim())
  );

  // Extract trailing signature block BEFORE subtable/column pruning so Coluna 5 never lingers!
  const { bodyRows: workingRows, signatureBlock } = extractTrailingSignatureBlock(rawWorkingRows);

  // Check if this sheet is Livro Razão (must be grouped POR RUBRICA!)
  if (lowerSheetName.includes('razão') || lowerSheetName.includes('razao')) {
    const rubricGroups = buildLedgerByRubric(workingHeaders, workingRows);
    if (rubricGroups && rubricGroups.length > 0) {
      return {
        id: sheet.id,
        name: sheet.name,
        displayTitle,
        kind: 'table',
        layoutMode: 'ledger-by-rubric',
        subtitleLines: cleanedSubtitles,
        metadataPairs: filteredMetadata,
        columns: workingHeaders,
        columnWidthsPct: [],
        numericColumnIndices: [],
        rows: [],
        signatureBlock,
        rubricGroups,
      };
    }
  }

  // Check if this sheet is Lançamentos / Livro Diário (double-entry journal rows)
  const journalEntries = buildJournalEntries(workingHeaders, workingRows);
  if (
    journalEntries &&
    (lowerSheetName.includes('diário') ||
      lowerSheetName.includes('diario') ||
      lowerSheetName.includes('lançamento') ||
      lowerSheetName.includes('lancamento') ||
      workingHeaders.length >= 7)
  ) {
    return {
      id: sheet.id,
      name: sheet.name,
      displayTitle,
      kind: 'table',
      layoutMode: 'journal',
      subtitleLines: cleanedSubtitles,
      metadataPairs: filteredMetadata,
      columns: workingHeaders,
      columnWidthsPct: [],
      numericColumnIndices: [],
      rows: [],
      signatureBlock,
      journalEntries,
    };
  }

  const rawSubTables = splitRowsIntoSubTables(workingHeaders, workingRows);
  const subTables = rawSubTables.map(buildFormattedSubTable);
  const primary = subTables[0];

  const isFinancialStatement =
    lowerSheetName.includes('balancete') ||
    lowerSheetName.includes('balanço') ||
    lowerSheetName.includes('balanco') ||
    lowerSheetName.includes('dre') ||
    lowerSheetName.includes('plano') ||
    lowerSheetName.includes('fluxo') ||
    lowerSheetName.includes('varia') ||
    lowerSheetName.includes('dvp') ||
    lowerSheetName.includes('financ') ||
    lowerSheetName.includes('despesa') ||
    lowerSheetName.includes('receita') ||
    lowerSheetName.includes('demonstr');

  const layoutMode: 'table' | 'stacked' =
    !isFinancialStatement && primary.columns.length >= 8 ? 'stacked' : 'table';

  return {
    id: sheet.id,
    name: sheet.name,
    displayTitle,
    kind: 'table',
    layoutMode,
    subtitleLines: cleanedSubtitles,
    metadataPairs: filteredMetadata,
    columns: primary.columns,
    columnWidthsPct: primary.columnWidthsPct,
    numericColumnIndices: primary.numericColumnIndices,
    rows: primary.rows,
    subTables,
    signatureBlock,
  };
}

export function extractAccountantSigner(
  sheets: FormattedWorkbookSheet[]
): AccountantSignerConfig | null {
  for (const sheet of sheets) {
    if (!sheet.signatureBlock) continue;
    const match = sheet.signatureBlock.signers.find(
      (s) =>
        (s.document && /\bcrc\b/i.test(s.document)) ||
        (s.role && /\b(contador|contadora|contabilista|respons[aá]vel\s+t[eé]cnico)\b/i.test(s.role))
    );
    if (match) {
      return {
        name: match.name,
        crc: match.document || '',
        role: match.role || 'Contador Responsável',
        locationAndDate: sheet.signatureBlock.dateLocationLine || '',
      };
    }
  }

  for (const sheet of sheets) {
    if (!sheet.coverPairs) continue;
    const accPair = sheet.coverPairs.find((p) => /\b(contador|contabil|crc)\b/i.test(p.label));
    if (accPair) {
      const crcMatch = accPair.value.match(/(CRC[-\sA-Z0-9/.-]+)/i);
      return {
        name: accPair.value.replace(/(CRC[-\sA-Z0-9/.-]+)/i, '').replace(/[-·|,]+$/, '').trim(),
        crc: crcMatch ? crcMatch[1].trim() : '',
        role: 'Contador Responsável',
        locationAndDate: '',
      };
    }
  }

  return null;
}

export function extractConsolidatedSignatureBlock(
  sheets: FormattedWorkbookSheet[],
  accountantConfig?: AccountantSignerConfig,
  fallbackLocationDate?: string
): FormattedSignatureBlock {
  let dateLocationLine = accountantConfig?.locationAndDate?.trim() || '';
  const signers: FormattedSigner[] = [];

  const isAccountantSigner = (s: FormattedSigner): boolean =>
    Boolean(
      (s.document && /\bcrc\b/i.test(s.document)) ||
        (s.role && /\b(contador|contadora|contabilista|respons[aá]vel\s+t[eé]cnico)\b/i.test(s.role))
    );

  const upsertSigner = (candidate: FormattedSigner) => {
    const candName = candidate.name.trim();
    const candDoc = candidate.document?.trim();
    const candRole = candidate.role?.trim();
    if (!candName && !candDoc) return;

    const existing = signers.find(
      (s) =>
        (candName && s.name.trim().toLowerCase() === candName.toLowerCase()) ||
        (candDoc && s.document && s.document.trim().toLowerCase() === candDoc.toLowerCase()) ||
        (isAccountantSigner(candidate) && isAccountantSigner(s))
    );

    if (existing) {
      if (candName && (!existing.name || existing.name === 'Responsável')) existing.name = candName;
      if (candDoc && !existing.document) existing.document = candDoc;
      if (candRole && !existing.role) existing.role = candRole;
    } else {
      signers.push({
        name: candName || 'Responsável',
        document: candDoc || undefined,
        role: candRole || undefined,
      });
    }
  };

  for (const sheet of sheets) {
    if (!sheet.signatureBlock) continue;
    if (!dateLocationLine && sheet.signatureBlock.dateLocationLine) {
      dateLocationLine = sheet.signatureBlock.dateLocationLine.trim();
    }
    for (const signer of sheet.signatureBlock.signers) {
      if (isAccountantSigner(signer)) continue;
      upsertSigner(signer);
    }
  }

  // Fallback: extract partner names from cover sheet metadata if no trailing signatures existed
  if (signers.length === 0) {
    for (const sheet of sheets) {
      for (const pair of sheet.coverPairs ?? []) {
        if (/\b(s[oó]cios?|administrador|representante|titular)\b/i.test(pair.label)) {
          const parts = pair.value
            .split(/\s*(?:,|;|\/|\be\b|\|)\s*/i)
            .map((p) => p.trim())
            .filter((p) => p.length > 2 && !/\d/.test(p));
          for (const part of parts) {
            upsertSigner({ name: part, role: 'Sócio Administrador' });
          }
        }
      }
    }
  }

  const officialSigners: FormattedSigner[] = [
    {
      name: 'JOSÉ WELINGTON LANDIM FILHO',
      document: 'CPF: 024.850.513-05',
      role: 'Sócio Administrador',
    },
    {
      name: 'ÍCARO QUEIROGA BARROS',
      document: 'CPF: 033.064.433-52',
      role: 'Sócio / Responsável Técnico',
    },
    {
      name: accountantConfig?.name?.trim() || 'MARCIO DOUGLAS SILVA DE SOUSA',
      document: accountantConfig?.crc?.trim() || 'CRC/CE 029771/O-3',
      role: accountantConfig?.role?.trim() || 'Contador Responsável',
    },
  ];

  return {
    dateLocationLine: dateLocationLine || fallbackLocationDate || undefined,
    signers: officialSigners,
  };
}

