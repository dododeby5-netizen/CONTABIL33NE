import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type {
  AccountantOpinionSection,
  AccountantSignerConfig,
  FormalCoverConfig,
  LaymanReport,
  ParsedSheet,
  PdfTheme,
  ReportSectionsConfig,
} from '../types/accounting';
import {
  extractConsolidatedSignatureBlock,
  formatSheetForPortraitReport,
  looksNumericCell,
  type FormattedSubTable,
} from './sheetReportFormatter';
import { loadCleanLogoDataUrl } from './logoHelper';
import { formatBrl, formatPtBrNumber } from './numberFormat';

interface ThemePalette {
  primary: [number, number, number];
  accent: [number, number, number];
  ink: [number, number, number];
  muted: [number, number, number];
  surface: [number, number, number];
  border: [number, number, number];
  headerBg: [number, number, number];
  headerText: [number, number, number];
}

const THEME_PALETTES: Record<PdfTheme, ThemePalette> = {
  editorial: {
    primary: [28, 25, 23],
    accent: [154, 52, 18],
    ink: [28, 25, 23],
    muted: [115, 115, 115],
    surface: [251, 249, 245],
    border: [224, 219, 210],
    headerBg: [251, 249, 245],
    headerText: [28, 25, 23],
  },
  executive: {
    primary: [27, 54, 93],
    accent: [27, 54, 93],
    ink: [24, 24, 27],
    muted: [100, 116, 139],
    surface: [248, 250, 252],
    border: [226, 232, 240],
    headerBg: [255, 255, 255],
    headerText: [24, 24, 27],
  },
  corporate: {
    primary: [20, 83, 45],
    accent: [20, 83, 45],
    ink: [24, 24, 27],
    muted: [82, 82, 91],
    surface: [244, 247, 245],
    border: [212, 224, 216],
    headerBg: [24, 24, 27],
    headerText: [255, 255, 255],
  },
};

const SENTIMENT_COLORS: Record<string, [number, number, number]> = {
  positive: [21, 128, 61],
  attention: [180, 83, 9],
  critical: [185, 28, 28],
  negative: [185, 28, 28],
  neutral: [63, 63, 70],
};

function sanitizeFilename(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

export async function exportPortraitReportPdf(
  report: LaymanReport,
  selectedSheets: ParsedSheet[],
  theme: PdfTheme,
  sections: ReportSectionsConfig,
  coverConfig: FormalCoverConfig,
  accountantConfig?: AccountantSignerConfig,
  options?: { skipSave?: boolean; insertedPdfBytes?: ArrayBuffer | null }
): Promise<jsPDF> {
  const JsPdfCtor = (jsPDF as unknown as { jsPDF?: typeof jsPDF }).jsPDF ?? jsPDF;
  const doc = new JsPdfCtor({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const palette = THEME_PALETTES[theme];
  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2; // 180mm
  const bottomLimit = pageHeight - 18;

  let cursorY = 20;
  let hasPrintedAnything = false;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > bottomLimit) {
      doc.addPage();
      cursorY = 20;
    }
  };

  const drawHeaderBanner = (kicker: string, title: string) => {
    const centerX = pageWidth / 2;
    if (theme === 'corporate') {
      doc.setFont('times', 'bold');
      doc.setFontSize(17.5);
      const titleLines = doc.splitTextToSize(title, contentWidth);
      const headerH = Math.max(40, 27 + (titleLines.length - 1) * 6.8 + 5);

      doc.setFillColor(...palette.headerBg);
      doc.rect(0, 0, pageWidth, headerH, 'F');
      doc.setTextColor(210, 214, 218);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(kicker.toUpperCase(), centerX, 13, { align: 'center' });

      doc.setTextColor(...palette.headerText);
      doc.setFont('times', 'bold');
      doc.setFontSize(17.5);
      doc.text(titleLines, centerX, 27, { align: 'center' });
      cursorY = headerH + 6;
    } else {
      doc.setTextColor(...palette.muted);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(kicker, centerX, cursorY, { align: 'center' });
      cursorY += 10.5;

      doc.setTextColor(...palette.ink);
      doc.setFont(theme === 'editorial' ? 'times' : 'helvetica', 'bold');
      doc.setFontSize(17.5);
      const titleLines = doc.splitTextToSize(title, contentWidth);
      doc.text(titleLines, centerX, cursorY, { align: 'center' });
      cursorY += (titleLines.length - 1) * 6.8 + 3.2;

      doc.setDrawColor(...palette.border);
      doc.setLineWidth(0.4);
      doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
      cursorY += 6;
    }
  };

  const drawAccountantSignatureBlock = (locDate: string) => {
    ensureSpace(45);
    cursorY += 3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(...palette.ink);
    doc.text(locDate, pageWidth - marginX, cursorY, { align: 'right' });
    cursorY += 20;

    const sigW = 84;
    const sigX = (pageWidth - sigW) / 2;
    const centerX = pageWidth / 2;

    doc.setDrawColor(...palette.ink);
    doc.setLineWidth(0.35);
    doc.line(sigX, cursorY, sigX + sigW, cursorY);

    let ty = cursorY + 4.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...palette.ink);
    const signerName = 'MARCIO DOUGLAS SILVA DE SOUSA';
    const nameLines = doc.splitTextToSize(signerName, sigW);
    doc.text(nameLines, centerX, ty, { align: 'center' });
    ty += nameLines.length * 3.6;

    const signerCrc = 'CE-029771/O-3';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...palette.muted);
    doc.text(signerCrc, centerX, ty + 0.3, { align: 'center' });
    ty += 3.6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...palette.muted);
    doc.text(accountantConfig?.role?.trim() || 'Contador Responsável', centerX, ty + 0.3, {
      align: 'center',
    });
    cursorY = ty + 6;
  };

  const formattedSheets = sections.includeAllWorkbookReports
    ? selectedSheets.map(formatSheetForPortraitReport)
    : [];

  // =========================================================================
  // PAGE 1: FORMAL COVER SHEET (CAPA DO BALANCETE)
  // =========================================================================
  if (sections.includeFormalCoverPage) {
    hasPrintedAnything = true;

    const navy: [number, number, number] = [10, 30, 92];
    const ox = 10;
    const oy = 10;
    const ow = pageWidth - ox * 2; // 190
    const oh = pageHeight - oy * 2; // 277
    const gap = 2.2;
    const ix = ox + gap;
    const iy = oy + gap;
    const iw = ow - gap * 2;
    const ih = oh - gap * 2;

    // Outer thick navy frame + inner thin navy frame
    doc.setDrawColor(...navy);
    doc.setLineWidth(0.9);
    doc.rect(ox, oy, ow, oh, 'S');
    doc.setLineWidth(0.42);
    doc.rect(ix, iy, iw, ih, 'S');

    // Classic geometric corner squares matching the Capa model
    const sq = 4.6;
    doc.setLineWidth(0.45);
    doc.rect(ox, oy, sq, sq, 'S');
    doc.rect(ox + ow - sq, oy, sq, sq, 'S');
    doc.rect(ox, oy + oh - sq, sq, sq, 'S');
    doc.rect(ox + ow - sq, oy + oh - sq, sq, sq, 'S');

    let coverTopY = 30;
    if (coverConfig.logoUrl) {
      try {
        let imgDataUrl = coverConfig.logoUrl;
        let aspect = 285 / 435;
        if (typeof Image !== 'undefined') {
          const logoRes = await loadCleanLogoDataUrl(coverConfig.logoUrl);
          imgDataUrl = logoRes.dataUrl;
          aspect = logoRes.aspectRatio;
        }
        if (imgDataUrl.startsWith('data:image/')) {
          let drawW = 46;
          let drawH = drawW / Math.max(aspect, 0.2);
          if (drawH > 48) {
            drawH = 48;
            drawW = drawH * aspect;
          }
          const drawX = (pageWidth - drawW) / 2;
          doc.addImage(imgDataUrl, 'PNG', drawX, coverTopY, drawW, drawH);
          coverTopY += drawH + 12;
        } else {
          coverTopY += 16;
        }
      } catch {
        coverTopY += 16;
      }
    }

    // Extract CNPJ if present in workbook metadata
    let extractedCnpj = '';
    for (const s of formattedSheets) {
      const found =
        s.metadataPairs.find((m) => /cnpj/i.test(m.label)) ??
        s.coverPairs?.find((m) => /cnpj/i.test(m.label));
      if (found) {
        extractedCnpj = found.value;
        break;
      }
    }

    doc.setTextColor(24, 24, 27);
    if (extractedCnpj) {
      doc.setFont('times', 'normal');
      doc.setFontSize(12);
      doc.text(`CNPJ ${extractedCnpj}`, pageWidth / 2, coverTopY, { align: 'center' });
      coverTopY += 10;
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(17);
    const compLines = doc.splitTextToSize(report.companyName, 145);
    doc.text(compLines, pageWidth / 2, coverTopY, { align: 'center' });

    // Center BALANCETE + Period in classic italic serif
    const midY = 160;
    doc.setFont('times', 'italic');
    doc.setFontSize(23);
    doc.setTextColor(15, 23, 42);
    doc.text(coverConfig.documentTitle || 'BALANCETE', pageWidth / 2, midY, { align: 'center' });

    doc.setFont('times', 'bolditalic');
    doc.setFontSize(17.5);
    doc.setTextColor(24, 24, 27);
    doc.text(report.periodLabel, pageWidth / 2, midY + 12, { align: 'center' });

    // Footer city/state
    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    doc.text(coverConfig.cityState || 'Fortaleza - CE', pageWidth / 2, pageHeight - 36, {
      align: 'center',
    });
  }

  // =========================================================================
  // PART 1: ALL ACCOUNTING WORKBOOK REPORTS (Plano de Contas, Balancete, Razão...)
  // =========================================================================
  if (sections.includeAllWorkbookReports && formattedSheets.length > 0) {
    formattedSheets.forEach((sheet, idx) => {
      if (hasPrintedAnything) {
        doc.addPage();
        cursorY = 20;
      }
      hasPrintedAnything = true;

      drawHeaderBanner(
        `${report.companyName}  ·  ${report.periodLabel}  ·  Demonstrativo ${idx + 1} de ${formattedSheets.length}`,
        sheet.kind === 'cover' ? sheet.coverTitle || sheet.displayTitle : sheet.displayTitle
      );

      if (sheet.kind === 'cover' && sheet.coverPairs) {
        autoTable(doc, {
          startY: cursorY,
          margin: { left: marginX, right: marginX },
          head: [['Campo / Identificação', 'Informação Registrada']],
          body: sheet.coverPairs.map((pair) => [pair.label, pair.value]),
          theme: 'grid',
          styles: {
            font: 'helvetica',
            fontSize: 9,
            cellPadding: 3.5,
            textColor: palette.ink,
            lineColor: palette.border,
            lineWidth: 0.25,
          },
          headStyles: {
            fillColor: palette.primary,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
          },
          columnStyles: {
            0: { cellWidth: 64, fontStyle: 'bold', fillColor: palette.surface },
            1: { cellWidth: contentWidth - 64 },
          },
        });
        const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
        cursorY = (lastAutoTable?.finalY ?? cursorY) + 8;
      } else {
        // Render extracted sheet metadata header block in a clean 2-column grid
        if (sheet.subtitleLines.length > 0 || sheet.metadataPairs.length > 0) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);

          const innerW = contentWidth - 8;
          const subtitleText = sheet.subtitleLines.join(' · ');
          const subtitleWrapped = subtitleText
            ? doc.splitTextToSize(subtitleText, innerW)
            : [];

          const fullWidthPairs = sheet.metadataPairs.filter(
            (m) => /endere[çc]o|raz[ãa]o|nome/i.test(m.label) || m.value.length > 46
          );
          const compactPairs = sheet.metadataPairs.filter(
            (m) => !(/endere[çc]o|raz[ãa]o|nome/i.test(m.label) || m.value.length > 46)
          );

          const colGap = 6;
          const colW = (innerW - colGap) / 2;

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.8);

          const compactRows: Array<{
            left: { label: string; value: string; lines: string[] };
            right?: { label: string; value: string; lines: string[] };
            height: number;
          }> = [];

          for (let i = 0; i < compactPairs.length; i += 2) {
            const l = compactPairs[i];
            const r = compactPairs[i + 1];
            const lLines = doc.splitTextToSize(`${l.label}: ${l.value}`, colW);
            const rLines = r ? doc.splitTextToSize(`${r.label}: ${r.value}`, colW) : [];
            const rowH = Math.max(lLines.length, rLines.length, 1) * 3.8 + 1.1;
            compactRows.push({
              left: { ...l, lines: lLines },
              right: r ? { ...r, lines: rLines } : undefined,
              height: rowH,
            });
          }

          const fullRows = fullWidthPairs.map((m) => {
            const lines = doc.splitTextToSize(`${m.label}: ${m.value}`, innerW);
            return {
              ...m,
              lines,
              height: Math.max(lines.length, 1) * 3.8 + 1.1,
            };
          });

          const subtitleH = subtitleWrapped.length > 0 ? subtitleWrapped.length * 3.8 + 3.2 : 0;
          const gridH =
            compactRows.reduce((s, r) => s + r.height, 0) +
            fullRows.reduce((s, r) => s + r.height, 0);
          const boxH = 5.5 + subtitleH + gridH + 1.5;

          ensureSpace(boxH + 4);
          doc.setFillColor(...palette.surface);
          doc.setDrawColor(...palette.border);
          doc.setLineWidth(0.25);
          doc.roundedRect(marginX, cursorY, contentWidth, boxH, 1.2, 1.2, 'FD');

          let metaY = cursorY + 4.8;
          if (subtitleWrapped.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(...palette.ink);
            doc.text(subtitleWrapped, marginX + 4, metaY);
            metaY += subtitleWrapped.length * 3.8 + 0.8;
            if (compactRows.length > 0 || fullRows.length > 0) {
              doc.setDrawColor(...palette.border);
              doc.setLineWidth(0.18);
              doc.line(marginX + 4, metaY, pageWidth - marginX - 4, metaY);
              metaY += 3.2;
            }
          }

          const drawMetaField = (
            label: string,
            value: string,
            lines: string[],
            x: number,
            y: number
          ) => {
            if (lines.length <= 1) {
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(7.8);
              doc.setTextColor(...palette.muted);
              const prefix = `${label}: `;
              doc.text(prefix, x, y);
              const prefixW = doc.getTextWidth(prefix);
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(...palette.ink);
              doc.text(value, x + prefixW, y);
            } else {
              doc.setFont('helvetica', 'normal');
              doc.setFontSize(7.8);
              doc.setTextColor(...palette.ink);
              doc.text(lines, x, y);
            }
          };

          for (const row of compactRows) {
            drawMetaField(row.left.label, row.left.value, row.left.lines, marginX + 4, metaY);
            if (row.right) {
              drawMetaField(
                row.right.label,
                row.right.value,
                row.right.lines,
                marginX + 4 + colW + colGap,
                metaY
              );
            }
            metaY += row.height;
          }

          for (const row of fullRows) {
            drawMetaField(row.label, row.value, row.lines, marginX + 4, metaY);
            metaY += row.height;
          }

          cursorY += boxH + 5;
        }

        if (sheet.layoutMode === 'ledger-by-rubric' && sheet.rubricGroups) {
          for (const group of sheet.rubricGroups) {
            ensureSpace(26);
            doc.setFillColor(...palette.surface);
            doc.setDrawColor(...palette.border);
            doc.setLineWidth(0.25);
            doc.roundedRect(marginX, cursorY, contentWidth, 8, 1, 1, 'FD');

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.2);
            doc.setTextColor(...palette.primary);
            doc.text(`${group.accountCode} — ${group.accountName}`, marginX + 3, cursorY + 5.2);

            doc.setTextColor(...palette.ink);
            doc.text(`Saldo: ${group.finalBalanceFormatted}`, pageWidth - marginX - 3, cursorY + 5.2, {
              align: 'right',
            });
            cursorY += 9.5;

            autoTable(doc, {
              startY: cursorY,
              margin: { left: marginX, right: marginX },
              head: [['Data', 'Histórico / Contrapartida', 'Débito', 'Crédito', 'Saldo']],
              body: [
                ...group.entries.map((e) => [
                  e.date,
                  e.docNumber ? `#${e.docNumber} ${e.counterpartOrHistory}` : e.counterpartOrHistory,
                  e.debitFormatted,
                  e.creditFormatted,
                  e.balanceFormatted,
                ]),
                [
                  {
                    content: 'Totais da Rubrica',
                    colSpan: 2,
                    styles: { fontStyle: 'bold' as const, fillColor: palette.surface },
                  },
                  {
                    content: group.totalDebitFormatted,
                    styles: { fontStyle: 'bold' as const, fillColor: palette.surface, halign: 'right' as const },
                  },
                  {
                    content: group.totalCreditFormatted,
                    styles: { fontStyle: 'bold' as const, fillColor: palette.surface, halign: 'right' as const },
                  },
                  {
                    content: group.finalBalanceFormatted,
                    styles: { fontStyle: 'bold' as const, fillColor: palette.surface, halign: 'right' as const },
                  },
                ],
              ],
              theme: 'plain',
              styles: {
                font: 'helvetica',
                fontSize: 7.4,
                cellPadding: 1.8,
                textColor: palette.ink,
                lineColor: palette.border,
                lineWidth: { bottom: 0.12 },
                overflow: 'linebreak',
              },
              headStyles: {
                fillColor: palette.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 7.5,
              },
              columnStyles: {
                0: { cellWidth: 20 },
                1: { cellWidth: contentWidth - 20 - 25 - 25 - 28 },
                2: { cellWidth: 25, halign: 'right' },
                3: { cellWidth: 25, halign: 'right' },
                4: { cellWidth: 28, halign: 'right' },
              },
            });

            const afterGroup = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
            cursorY = (afterGroup?.finalY ?? cursorY) + 5;
          }
          cursorY += 3;
        } else if (sheet.layoutMode === 'journal' && sheet.journalEntries) {
          autoTable(doc, {
            startY: cursorY,
            margin: { left: marginX, right: marginX },
            head: [['Nº / Data', 'Débito e Crédito', 'Histórico', 'Valor']],
            body: sheet.journalEntries.map((e) => [
              `${e.number ? `#${e.number}\n` : ''}${e.date}${e.status ? `\n${e.status}` : ''}`,
              `D: ${e.debitAccount}\nC: ${e.creditAccount}`,
              e.history || '—',
              e.amountFormatted,
            ]),
            theme: 'plain',
            styles: {
              font: 'helvetica',
              fontSize: 7.5,
              cellPadding: 2.2,
              textColor: palette.ink,
              lineColor: palette.border,
              lineWidth: { bottom: 0.15 },
              overflow: 'linebreak',
            },
            headStyles: {
              fillColor: palette.primary,
              textColor: [255, 255, 255],
              fontStyle: 'bold',
            },
            columnStyles: {
              0: { cellWidth: 24 },
              1: { cellWidth: 62 },
              2: { cellWidth: contentWidth - 24 - 62 - 26 },
              3: { cellWidth: 26, halign: 'right' },
            },
          });
          const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
          cursorY = (lastAutoTable?.finalY ?? cursorY) + 8;
        } else if (sheet.layoutMode === 'stacked') {
          const stackedBody = sheet.rows.map((row) => {
            if (row.isFullWidthBanner) {
              return [row.bannerText || '', ''];
            }
            const textPart = sheet.columns
              .map((col, cIdx) => ({
                col,
                val: row.cells[cIdx],
                isNum: sheet.numericColumnIndices.includes(cIdx),
              }))
              .filter((item) => !item.isNum && item.val)
              .map((item) => item.val)
              .join(' — ');

            const numPart = sheet.columns
              .map((col, cIdx) => ({
                col,
                val: row.cells[cIdx],
                isNum: sheet.numericColumnIndices.includes(cIdx),
              }))
              .filter((item) => item.isNum && item.val)
              .map((item) => `${item.col}: ${item.val}`)
              .join('  |  ');

            return [textPart || '—', numPart || '—'];
          });

          autoTable(doc, {
            startY: cursorY,
            margin: { left: marginX, right: marginX },
            head: [['Conta / Descrição', 'Valores do Período']],
            body: stackedBody,
            theme: 'plain',
            styles: {
              font: 'helvetica',
              fontSize: 7.8,
              cellPadding: 2.4,
              textColor: palette.ink,
              lineColor: palette.border,
              lineWidth: { bottom: 0.15 },
              overflow: 'linebreak',
            },
            headStyles: {
              fillColor: palette.primary,
              textColor: [255, 255, 255],
              fontStyle: 'bold',
            },
            columnStyles: {
              0: { cellWidth: 74 },
              1: { cellWidth: contentWidth - 74, halign: 'right' },
            },
            didParseCell: (data) => {
              if (data.section === 'body') {
                const rowMeta = sheet.rows[data.row.index];
                if (rowMeta?.isTotal) {
                  data.cell.styles.fontStyle = 'bold';
                  data.cell.styles.fillColor = palette.surface;
                } else if (rowMeta?.isGroupHeader) {
                  data.cell.styles.fontStyle = 'bold';
                  data.cell.styles.textColor = palette.primary;
                }
              }
            },
          });
          const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
          cursorY = (lastAutoTable?.finalY ?? cursorY) + 8;
        } else {
          const subTables: FormattedSubTable[] =
            sheet.subTables && sheet.subTables.length > 0
              ? sheet.subTables
              : [
                  {
                    columns: sheet.columns,
                    columnWidthsPct: sheet.columnWidthsPct,
                    numericColumnIndices: sheet.numericColumnIndices,
                    rows: sheet.rows,
                  },
                ];

          for (const sub of subTables) {
            if (sub.title) {
              ensureSpace(18);
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(9);
              doc.setTextColor(...palette.primary);
              doc.text(sub.title, marginX, cursorY);
              cursorY += 4.5;
            }

            const colStyles: Record<
              number,
              { halign?: 'left' | 'right' | 'center'; cellWidth?: number }
            > = {};
            sub.columns.forEach((_, colIdx) => {
              const pct = sub.columnWidthsPct[colIdx] ?? 100 / Math.max(sub.columns.length, 1);
              colStyles[colIdx] = {
                cellWidth: (pct / 100) * contentWidth,
                ...(sub.numericColumnIndices.includes(colIdx) ? { halign: 'right' } : {}),
              };
            });

            const bodyRows = sub.rows.map((r) =>
              r.isFullWidthBanner
                ? [
                    {
                      content: r.bannerText || '',
                      colSpan: sub.columns.length,
                      styles: {
                        fontStyle: 'bold' as const,
                        fillColor: r.isTotal
                          ? palette.surface
                          : ([250, 249, 247] as [number, number, number]),
                        textColor: r.isTotal ? palette.ink : palette.primary,
                      },
                    },
                  ]
                : r.cells
            );

            autoTable(doc, {
              startY: cursorY,
              margin: { left: marginX, right: marginX },
              head: [sub.columns],
              body: bodyRows,
              theme: 'plain',
              styles: {
                font: 'helvetica',
                fontSize: sub.columns.length >= 6 ? 7.0 : sub.columns.length >= 5 ? 7.4 : 8.2,
                cellPadding: { top: 2, right: 1.8, bottom: 2, left: 1.8 },
                textColor: palette.ink,
                lineColor: palette.border,
                lineWidth: { bottom: 0.15 },
                overflow: 'linebreak',
              },
              headStyles: {
                fillColor: palette.primary,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: sub.columns.length >= 6 ? 7.1 : sub.columns.length >= 5 ? 7.5 : 8.2,
              },
              columnStyles: colStyles,
              didParseCell: (data) => {
                if (data.section === 'body') {
                  const rowMeta = sub.rows[data.row.index];
                  if (rowMeta && !rowMeta.isFullWidthBanner) {
                    if (
                      sub.numericColumnIndices.includes(data.column.index) &&
                      !looksNumericCell(
                        String(data.cell.raw ?? ''),
                        sub.columns[data.column.index] || ''
                      ) &&
                      String(data.cell.raw ?? '') !== '—'
                    ) {
                      data.cell.styles.halign = 'left';
                    }
                    if (rowMeta.isTotal) {
                      data.cell.styles.fontStyle = 'bold';
                      data.cell.styles.fillColor = palette.surface;
                    } else if (rowMeta.isGroupHeader) {
                      data.cell.styles.fontStyle = 'bold';
                      data.cell.styles.textColor = palette.primary;
                    }
                  }
                }
              },
            });

            const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } })
              .lastAutoTable;
            cursorY = (lastAutoTable?.finalY ?? cursorY) + 7;
          }
          cursorY += 2;
        }
      }
    });


  }

  const part1EndPage = hasPrintedAnything ? doc.getNumberOfPages() : 0;

  // =========================================================================
  // PART 2: RELATÓRIO EXECUTIVO PARA LEIGOS (AT THE END)
  // =========================================================================
  if (hasPrintedAnything) {
    doc.addPage();
    cursorY = 20;
  }
  hasPrintedAnything = true;

  const sanitizedTitle =
    !report.reportTitle || /para leigos/i.test(report.reportTitle)
      ? 'Relatório Executivo Financeiro — Fase de Estruturação'
      : report.reportTitle;

  drawHeaderBanner(
    `${report.companyName}  ·  ${report.periodLabel}  ·  Relatório Executivo Financeiro`,
    sanitizedTitle
  );

  // --- HEALTH VERDICT ---
  const verdictColor = SENTIMENT_COLORS[report.healthLevel] || palette.primary;
  const healthLabel =
    report.healthLevel === 'positive'
      ? 'Leitura geral: Saudável'
      : report.healthLevel === 'critical'
      ? 'Leitura geral: Ponto crítico'
      : 'Leitura geral: Requer atenção';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const verdictLines = doc.splitTextToSize(report.healthVerdict, contentWidth - 12);
  const verdictLineH = 4.6;
  const verdictBoxHeight = 16.5 + (verdictLines.length - 1) * verdictLineH;
  ensureSpace(verdictBoxHeight + 6);

  doc.setFillColor(...palette.surface);
  doc.setDrawColor(...palette.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, cursorY, contentWidth, verdictBoxHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...verdictColor);
  doc.text(healthLabel, marginX + 6, cursorY + 6.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...palette.ink);
  doc.text(verdictLines, marginX + 6, cursorY + 11.6, { lineHeightFactor: 1.25 });
  cursorY += verdictBoxHeight + 7.5;

  // --- 4 KPI GRID (2x2) ---
  if (report.kpis.length > 0) {
    ensureSpace(52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text('Principais Números do Período', marginX, cursorY);
    cursorY += 5;

    const colGap = 5;
    const cardW = (contentWidth - colGap) / 2;
    const items = report.kpis.slice(0, 4);

    for (let i = 0; i < items.length; i += 2) {
      const pair = items.slice(i, i + 2);
      const pairHeights = pair.map((kpi) => {
        const expLines = doc.splitTextToSize(kpi.laymanExplanation, cardW - 8);
        return 19 + expLines.length * 4.1;
      });
      const rowH = Math.max(...pairHeights, 27);
      ensureSpace(rowH + 4);

      pair.forEach((kpi, idx) => {
        const x = marginX + idx * (cardW + colGap);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...palette.border);
        doc.setLineWidth(0.3);
        doc.roundedRect(x, cursorY, cardW, rowH, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...palette.muted);
        doc.text(kpi.label, x + 4, cursorY + 5.5);

        const valColor = SENTIMENT_COLORS[kpi.sentiment] || palette.ink;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13.5);
        doc.setTextColor(...valColor);
        doc.text(kpi.valueFormatted, x + 4, cursorY + 12);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...palette.muted);
        doc.text(kpi.variationLabel, x + 4, cursorY + 16.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(...palette.ink);
        const expLines = doc.splitTextToSize(kpi.laymanExplanation, cardW - 8);
        doc.text(expLines, x + 4, cursorY + 21.5);
      });

      cursorY += rowH + 4.5;
    }
    cursorY += 3;
  }

  // --- EXECUTIVE SUMMARY FOR LAYPEOPLE ---
  if (sections.includeExecutiveSummary && report.executiveSummary.length > 0) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text('O que esses números significam na prática', marginX, cursorY);
    cursorY += 5.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(...palette.ink);

    for (const para of report.executiveSummary) {
      const lines = doc.splitTextToSize(para, contentWidth);
      ensureSpace(lines.length * 4.6 + 4);
      doc.text(lines, marginX, cursorY);
      cursorY += lines.length * 4.6 + 3.5;
    }
    cursorY += 3;
  }

  // --- CAIXA TOTAL DISPONÍVEL (CAIXA/BANCOS VS LIQUIDEZ IMEDIATA) + OBRIGAÇÕES COM SÓCIOS ---
  if (sections.includeCashAndPartners) {
    ensureSpace(36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text(
      `Caixa Total Disponível: ${report.cashBreakdown.totalAvailableFormatted}`,
      marginX,
      cursorY
    );
    cursorY += 4.5;

    const cashNoteLines = doc.splitTextToSize(report.cashBreakdown.summaryNote, contentWidth);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...palette.muted);
    doc.text(cashNoteLines, marginX, cursorY);
    cursorY += cashNoteLines.length * 4 + 3;

    const cashRows: string[][] = [];
    report.cashBreakdown.immediateCashItems.forEach((item) => {
      cashRows.push(['Disponível em Caixa / Bancos', `${item.label} — ${item.note}`, item.amountFormatted]);
    });
    cashRows.push([
      'Subtotal Caixa / Bancos',
      'Dinheiro de movimentação imediata em conta ou espécie',
      report.cashBreakdown.immediateCashSubtotalFormatted,
    ]);
    report.cashBreakdown.immediateLiquidityItems.forEach((item) => {
      cashRows.push(['Liquidez Imediata', `${item.label} — ${item.note}`, item.amountFormatted]);
    });
    cashRows.push([
      'Subtotal Liquidez Imediata',
      'Aplicações financeiras resgatáveis no mesmo dia',
      report.cashBreakdown.immediateLiquiditySubtotalFormatted,
    ]);
    cashRows.push([
      'CAIXA TOTAL DISPONÍVEL',
      'Soma de Caixa/Bancos + Aplicações de Liquidez Imediata',
      report.cashBreakdown.totalAvailableFormatted,
    ]);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [['Grupo', 'Conta / Detalhamento', 'Saldo']],
      body: cashRows,
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8.2,
        cellPadding: 2.4,
        textColor: palette.ink,
        lineColor: palette.border,
        lineWidth: { bottom: 0.15 },
      },
      headStyles: {
        fillColor: palette.primary,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 46 },
        1: { cellWidth: contentWidth - 46 - 34 },
        2: { cellWidth: 34, halign: 'right' },
      },
      didParseCell: (data) => {
        if (data.section === 'body') {
          const groupLabel = String(cashRows[data.row.index]?.[0] ?? '');
          if (groupLabel.startsWith('Subtotal') || groupLabel.startsWith('CAIXA TOTAL')) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fillColor = palette.surface;
          }
        }
      },
    });
    const afterCash = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    cursorY = (afterCash?.finalY ?? cursorY) + 8;

    // Passivo Circulante Breakdown (Sócios + Cartão PJ)
    ensureSpace(34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text(
      `Composição do Passivo Circulante (Sócios + Cartão PJ): ${report.partnerObligations.totalFormatted}`,
      marginX,
      cursorY
    );
    cursorY += 4.5;

    const partnerNoteLines = doc.splitTextToSize(
      report.partnerObligations.summaryNote,
      contentWidth
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...palette.muted);
    doc.text(partnerNoteLines, marginX, cursorY);
    cursorY += partnerNoteLines.length * 4 + 3;

    if (report.partnerObligations.items.length > 0) {
      const partnerBody: string[][] = report.partnerObligations.items.map((p) => [
        p.partnerOrRubric,
        p.rubricCategory,
        p.plainExplanation,
        p.amountFormatted,
      ]);
      const subtotalStartIdx = partnerBody.length;
      if (report.partnerObligations.shareholderGrossFormatted) {
        partnerBody.push([
          'Subtotal Obrigações Brutas com Sócios (2.1.1)',
          report.partnerObligations.shareholderAdvanceFormatted
            ? `Líq: ${report.partnerObligations.shareholderNetFormatted}`
            : 'Sócios',
          report.partnerObligations.shareholderAdvanceFormatted
            ? `Abatendo adiantamento no Ativo (${report.partnerObligations.shareholderAdvanceFormatted}), saldo líquido = ${report.partnerObligations.shareholderNetFormatted}`
            : 'Reembolsos + Mútuo com sócios',
          report.partnerObligations.shareholderGrossFormatted,
        ]);
      }
      const totalRowIdx = partnerBody.length;
      partnerBody.push([
        'Total do Passivo Circulante (Sócios + Cartão PJ)',
        '100,0%',
        'Soma das obrigações com sócios + cartão empresarial',
        report.partnerObligations.totalFormatted,
      ]);

      autoTable(doc, {
        startY: cursorY,
        margin: { left: marginX, right: marginX },
        head: [['Sócio / Rubrica', 'Tipo da Rubrica', 'Explicação Prática', 'Valor']],
        body: partnerBody,
        theme: 'plain',
        styles: {
          font: 'helvetica',
          fontSize: 8.2,
          cellPadding: 2.4,
          textColor: palette.ink,
          lineColor: palette.border,
          lineWidth: { bottom: 0.15 },
        },
        headStyles: {
          fillColor: palette.primary,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        columnStyles: {
          0: { cellWidth: 48 },
          1: { cellWidth: 34 },
          2: { cellWidth: contentWidth - 48 - 34 - 30 },
          3: { cellWidth: 30, halign: 'right' },
        },
        didParseCell: (data) => {
          if (data.section === 'body' && (data.row.index === totalRowIdx || data.row.index === subtotalStartIdx)) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fillColor = palette.surface;
          }
        },
      });
      const afterPartners = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
      cursorY = (afterPartners?.finalY ?? cursorY) + 8;
    }
  }

  // --- MONEY BREAKDOWN VISUAL BARS ---
  if (sections.includeMoneyBreakdown && report.moneyFlow.length > 0) {
    ensureSpace(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text('Para onde foi o dinheiro no período', marginX, cursorY);
    cursorY += 6;

    const totalAmt = report.moneyFlow.reduce(
      (sum, m) => sum + Math.max(0, m.numericAmount || 0),
      0
    );
    const allTinyPct = report.moneyFlow.every((m) => (m.percentageOfRevenue || 0) <= 0.1);
    const normalizedItems = report.moneyFlow.map((item) => {
      const amt = Math.max(0, item.numericAmount || 0);
      const useExpenseShare =
        (allTinyPct || ((item.percentageOfRevenue || 0) <= 0.1 && amt > 0)) && totalAmt > 0;
      const displayPct = useExpenseShare ? (amt / totalAmt) * 100 : item.percentageOfRevenue || 0;
      const baseLabel = useExpenseShare
        ? 'dos gastos do período'
        : item.shareBaseLabel || 'da receita';
      return { item, displayPct, baseLabel };
    });
    const maxPct = Math.max(...normalizedItems.map((n) => n.displayPct), 1);

    for (const { item, displayPct, baseLabel } of normalizedItems) {
      const noteLines = doc.splitTextToSize(item.simpleNote, contentWidth);
      const itemH = 12 + noteLines.length * 4;
      ensureSpace(itemH + 3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...palette.ink);
      doc.text(item.category, marginX, cursorY);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(
        `${item.amountFormatted}  (${displayPct.toFixed(1).replace('.', ',')}% ${baseLabel})`,
        pageWidth - marginX,
        cursorY,
        { align: 'right' }
      );
      cursorY += 2.5;

      doc.setFillColor(...palette.surface);
      doc.roundedRect(marginX, cursorY, contentWidth, 3, 1, 1, 'F');
      const fillW = Math.max(4, (displayPct / Math.max(maxPct, 1)) * contentWidth);
      doc.setFillColor(...palette.accent);
      doc.roundedRect(marginX, cursorY, fillW, 3, 1, 1, 'F');
      cursorY += 6.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...palette.muted);
      doc.text(noteLines, marginX, cursorY);
      cursorY += noteLines.length * 4 + 3.5;
    }
    cursorY += 3;
  }

  // --- INDICADORES DE LIQUIDEZ, ENDIVIDAMENTO E PROJEÇÃO ---
  if (sections.includeLiquidityDebt && report.liquidityAndDebtIndicators.length > 0) {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text('Indicadores de Liquidez, Endividamento e Projeção', marginX, cursorY);
    cursorY += 5.5;

    const colGap = 5;
    const cardW = (contentWidth - colGap) / 2;
    const items = report.liquidityAndDebtIndicators;

    for (let i = 0; i < items.length; i += 2) {
      const pair = items.slice(i, i + 2);
      const cardMeta = pair.map((ind) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11.0);
        const valueWidth = doc.getTextWidth(ind.valueFormatted || '');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        const maxNameWidth = Math.max(24, cardW - valueWidth - 11);
        const nameLines = doc.splitTextToSize(ind.name, maxNameWidth);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        const ctxLines = doc.splitTextToSize(ind.formulaContext, cardW - 8);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        const expLines = doc.splitTextToSize(ind.laymanExplanation, cardW - 8);

        const height =
          11.5 + nameLines.length * 4.0 + ctxLines.length * 3.6 + expLines.length * 4 + 4.5;
        return { ind, nameLines, ctxLines, expLines, height };
      });
      const rowH = Math.max(...cardMeta.map((c) => c.height), 32);
      ensureSpace(rowH + 4);

      cardMeta.forEach(({ ind, nameLines, ctxLines, expLines }, idx) => {
        const x = marginX + idx * (cardW + colGap);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...palette.border);
        doc.setLineWidth(0.3);
        doc.roundedRect(x, cursorY, cardW, rowH, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.8);
        doc.setTextColor(...palette.muted);
        const catLabel =
          ind.category === 'liquidez'
            ? 'Liquidez'
            : ind.category === 'projecao'
            ? 'Projeção'
            : 'Endividamento';
        doc.text(`${catLabel} · ${ind.statusLabel}`, x + 4, cursorY + 5.2);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...palette.ink);
        doc.text(nameLines, x + 4, cursorY + 10.4);

        const statusColor = SENTIMENT_COLORS[ind.status] || palette.primary;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11.0);
        doc.setTextColor(...statusColor);
        doc.text(ind.valueFormatted, x + cardW - 4, cursorY + 10.5, { align: 'right' });

        const ctxStartY = cursorY + 10.4 + nameLines.length * 4.0 + 1.4;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(...palette.muted);
        doc.text(ctxLines, x + 4, ctxStartY);

        const expStartY = ctxStartY + ctxLines.length * 3.6 + 1.6;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...palette.ink);
        doc.text(expLines, x + 4, expStartY);
      });

      cursorY += rowH + 4.5;
    }
    cursorY += 3;
  }

  // --- LEITURA EXECUTIVA E RECOMENDAÇÕES ---
  if (sections.includePracticalPoints) {
    const groups = [
      { title: 'O que funcionou bem', items: report.whatWentWell.slice(0, 3), color: SENTIMENT_COLORS.positive },
      { title: 'Pontos de atenção', items: report.attentionPoints.slice(0, 3), color: SENTIMENT_COLORS.attention },
      { title: 'Próximos passos práticos', items: report.nextSteps.slice(0, 3), color: palette.primary },
    ].filter((g) => g.items.length > 0);

    if (groups.length > 0) {
      ensureSpace(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(...palette.primary);
      doc.text('Leitura Executiva e Recomendações', marginX, cursorY);
      cursorY += 5;

      for (const group of groups) {
        const firstLines = doc.splitTextToSize(`•  ${group.items[0]}`, contentWidth - 2);
        ensureSpace(5 + firstLines.length * 3.9 + 2);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.0);
        doc.setTextColor(...group.color);
        doc.text(group.title, marginX, cursorY);
        cursorY += 4.0;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(...palette.ink);

        for (const bullet of group.items) {
          const bLines = doc.splitTextToSize(`•  ${bullet}`, contentWidth - 2);
          ensureSpace(bLines.length * 3.9 + 1.5);
          doc.text(bLines, marginX + 1, cursorY);
          cursorY += bLines.length * 3.9 + 1.2;
        }
        cursorY += 2.2;
      }
    }
  }

  // --- GLOSSARY ---
  if (sections.includeGlossary && report.glossary.length > 0) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...palette.primary);
    doc.text('Dicionário Rápido (Termos da Planilha)', marginX, cursorY);
    cursorY += 5;

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [['Termo na Planilha', 'Tradução para o dia a dia']],
      body: report.glossary.map((g) => [g.term, g.plainTranslation]),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 3,
        textColor: palette.ink,
        lineColor: palette.border,
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: palette.surface,
        textColor: palette.primary,
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 52, fontStyle: 'bold' },
        1: { cellWidth: contentWidth - 52 },
      },
    });
    const afterGlossary = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    cursorY = (afterGlossary?.finalY ?? cursorY) + 8;
  }

  // =========================================================================
  // PART 3: PARECER TÉCNICO DO CONTADOR + ASSINATURA FINAL DO CONTADOR
  // =========================================================================
  const fallbackLocDate =
    accountantConfig?.locationAndDate ||
    report.accountantOpinion?.locationAndDate ||
    `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}`;

  if (sections.includeAccountantOpinion) {
    const opinion: AccountantOpinionSection = report.accountantOpinion ?? {
      title: 'Parecer Técnico do Contador sobre a Regularidade das Contas',
      statusBadge: 'Contas Regulares',
      openingDeclaration: `Na qualidade de responsável técnico pela escrituração contábil de ${report.companyName}, examinamos o Plano de Contas, Livro Diário, Razão Analítico, Balancete de Verificação, Balanço Financeiro, DRE, Balanço Patrimonial, DVP e DFC referentes ao período de ${report.periodLabel}.`,
      technicalParagraphs: [
        'A escrituração seguiu integralmente as Normas Brasileiras de Contabilidade (ITG 1000 e NBC TG 1000) e o método das partidas dobradas, com plena igualdade entre débitos e créditos e equilíbrio patrimonial (Ativo = Passivo + Patrimônio Líquido).',
        'As disponibilidades em caixa, conta corrente e aplicações financeiras de liquidez imediata estão conciliadas com os extratos bancários, e as movimentações com sócios (capital, mútuos, adiantamentos e reembolsos) encontram-se devidamente segregadas em observância ao Princípio da Entidade.',
      ],
      verificationChecklist: [
        'Partidas dobradas e igualdade entre débitos e créditos conferidas no Balancete.',
        'Equilíbrio patrimonial e conciliação bancária integralmente validados.',
        'Obrigações fiscais, previdenciárias e movimentações com sócios devidamente segregadas.',
      ],
      closingConclusion: `Certificamos que as contas contábeis de ${report.companyName} no período de ${report.periodLabel} encontram-se REGULARES e aptas para aprovação societária.`,
      locationAndDate: fallbackLocDate,
    };

    doc.addPage();
    cursorY = 20;

    drawHeaderBanner(
      `${report.companyName}  ·  ${report.periodLabel}  ·  Parecer Contábil`,
      opinion.title
    );

    // Status Badge + Opening Declaration Box (compact for 1-page Parecer)
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const openLines = doc.splitTextToSize(opinion.openingDeclaration, contentWidth - 10);
    const openBoxH = 10.5 + openLines.length * 4.0 + 2.5;
    ensureSpace(openBoxH + 4);

    doc.setFillColor(...palette.surface);
    doc.setDrawColor(...palette.border);
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX, cursorY, contentWidth, openBoxH, 1.5, 1.5, 'FD');

    const badgeText = (opinion.statusBadge || 'Contas Regulares').toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    const badgeW = doc.getTextWidth(badgeText) + 6;
    doc.setFillColor(...SENTIMENT_COLORS.positive);
    doc.roundedRect(marginX + 5, cursorY + 3.2, badgeW, 5, 1, 1, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(badgeText, marginX + 8, cursorY + 6.7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...palette.ink);
    doc.text(openLines, marginX + 5, cursorY + 12);
    cursorY += openBoxH + 5;

    // Technical Paragraphs (max 3 concise paragraphs)
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...palette.primary);
    doc.text('Fundamentação Técnica e Exame das Contas', marginX, cursorY);
    cursorY += 4.8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(...palette.ink);
    for (const para of opinion.technicalParagraphs.slice(0, 3)) {
      const pLines = doc.splitTextToSize(para, contentWidth);
      ensureSpace(pLines.length * 4.1 + 3);
      doc.text(pLines, marginX, cursorY);
      cursorY += pLines.length * 4.1 + 2.5;
    }
    cursorY += 2;

    // Verification Checklist Box (max 4 compact items)
    const checklistItems = opinion.verificationChecklist.slice(0, 4);
    if (checklistItems.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      const checkLinesList = checklistItems.map((item) =>
        doc.splitTextToSize(`•  ${item}`, contentWidth - 10)
      );
      const totalCheckH =
        9.5 + checkLinesList.reduce((sum, lines) => sum + lines.length * 3.8 + 1.2, 0) + 2;
      ensureSpace(totalCheckH + 4);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...palette.border);
      doc.setLineWidth(0.3);
      doc.roundedRect(marginX, cursorY, contentWidth, totalCheckH, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.0);
      doc.setTextColor(...palette.primary);
      doc.text('Verificações Contábeis Realizadas', marginX + 5, cursorY + 5.8);

      let cy = cursorY + 10.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(...palette.ink);
      for (const lines of checkLinesList) {
        doc.text(lines, marginX + 5, cy);
        cy += lines.length * 3.8 + 1.2;
      }
      cursorY += totalCheckH + 4.5;
    }

    // Closing Conclusion Highlight Box
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    const closeLines = doc.splitTextToSize(opinion.closingConclusion, contentWidth - 10);
    const closeBoxH = 9 + closeLines.length * 4.1 + 2.5;
    ensureSpace(closeBoxH + 5);

    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(...SENTIMENT_COLORS.positive);
    doc.setLineWidth(0.35);
    doc.roundedRect(marginX, cursorY, contentWidth, closeBoxH, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(...SENTIMENT_COLORS.positive);
    doc.text('CONCLUSÃO DO PARECER', marginX + 5, cursorY + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...palette.ink);
    doc.text(closeLines, marginX + 5, cursorY + 9.8);
    cursorY += closeBoxH + 4;

    const emissionDate = new Date().toLocaleDateString('pt-BR');
    drawAccountantSignatureBlock(
      `${fallbackLocDate}`
    );
  } else {
    const emissionDate = new Date().toLocaleDateString('pt-BR');
    drawAccountantSignatureBlock(
      `${fallbackLocDate}`
    );
  }

  // =========================================================================
  // PART 4: TERMO DE RESPONSABILIDADE E ASSINATURAS (AT THE VERY END)
  // =========================================================================
  if (hasPrintedAnything) {
    doc.addPage();
    cursorY = 20;
  }
  hasPrintedAnything = true;

  drawHeaderBanner(
    `${report.companyName}  ·  ${report.periodLabel}  ·  Encerramento das Demonstrações Contábeis`,
    'TERMO DE RESPONSABILIDADE E ASSINATURAS'
  );

  cursorY += 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const badgeLabel = 'DEMONSTRAÇÕES CONTÁBEIS';
  const badgeW = doc.getTextWidth(badgeLabel) + 12;
  const badgeX = (pageWidth - badgeW) / 2;
  doc.setFillColor(...palette.surface);
  doc.setDrawColor(...palette.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(badgeX, cursorY, badgeW, 7.5, 1, 1, 'FD');
  doc.setTextColor(...palette.primary);
  doc.text(badgeLabel, pageWidth / 2, cursorY + 5.1, { align: 'center' });
  cursorY += 13;

  // Identification Box
  let termCnpj = '';
  for (const s of formattedSheets) {
    const found =
      s.metadataPairs.find((m) => /cnpj/i.test(m.label)) ??
      s.coverPairs?.find((m) => /cnpj/i.test(m.label));
    if (found) {
      termCnpj = found.value;
      break;
    }
  }

  const termIdBoxH = termCnpj ? 20 : 14.5;
  doc.setFillColor(...palette.surface);
  doc.setDrawColor(...palette.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(marginX, cursorY, contentWidth, termIdBoxH, 1.2, 1.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...palette.muted);
  doc.text('Entidade:', marginX + 5, cursorY + 5.8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...palette.ink);
  doc.text(report.companyName, marginX + 22, cursorY + 5.8);

  if (termCnpj) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...palette.muted);
    doc.text('CNPJ:', marginX + 5, cursorY + 11.4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...palette.ink);
    doc.text(termCnpj, marginX + 22, cursorY + 11.4);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...palette.muted);
    doc.text('Período:', marginX + 5, cursorY + 17.0);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...palette.ink);
    doc.text(report.periodLabel, marginX + 22, cursorY + 17.0);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...palette.muted);
    doc.text('Período:', marginX + 5, cursorY + 11.4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...palette.ink);
    doc.text(report.periodLabel, marginX + 22, cursorY + 11.4);
  }
  cursorY += termIdBoxH + 10;

  // Formal Responsibility Text Box
  const termDeclText =
    'Declaramos, para os devidos fins, que as demonstrações contábeis apresentadas neste documento refletem os registros contábeis da entidade, observadas as responsabilidades legais e profissionais de cada signatário.';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.8);
  const termDeclLines = doc.splitTextToSize(termDeclText, contentWidth - 16);
  const termDeclBoxH = 14 + termDeclLines.length * 5.6;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...palette.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, cursorY, contentWidth, termDeclBoxH, 1.5, 1.5, 'FD');

  doc.setTextColor(...palette.ink);
  doc.text(termDeclLines, marginX + 8, cursorY + 9.5, { lineHeightFactor: 1.35 });
  cursorY += termDeclBoxH + 14;

  // Consolidated Signers at the bottom of the Termo
  const termConsolidated = extractConsolidatedSignatureBlock(
    formattedSheets,
    accountantConfig,
    fallbackLocDate
  );

  if (termConsolidated.dateLocationLine) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(...palette.ink);
    doc.text(termConsolidated.dateLocationLine, pageWidth - marginX, cursorY, {
      align: 'right',
    });
    cursorY += 7;
  }

  const termSignersList =
    report.signers && report.signers.length > 0
      ? report.signers.map((s) =>
          /contador|crc/i.test(`${s.role} ${s.document}`) && accountantConfig?.name
            ? {
                name: accountantConfig.name,
                document: accountantConfig.crc || s.document,
                role: accountantConfig.role || s.role,
              }
            : s
        )
      : termConsolidated.signers;
  const colsPerRow = termSignersList.length === 4 ? 2 : Math.min(3, Math.max(1, termSignersList.length));

  for (let sIdx = 0; sIdx < termSignersList.length; sIdx += colsPerRow) {
    const rowSigners = termSignersList.slice(sIdx, sIdx + colsPerRow);
    ensureSpace(34);
    cursorY += 16;

    const sigGap = rowSigners.length === 2 ? 16 : 8;
    const sigW =
      rowSigners.length === 1
        ? 78
        : (contentWidth - sigGap * (rowSigners.length - 1)) / rowSigners.length;
    const rowStartX =
      rowSigners.length === 1 ? marginX + (contentWidth - sigW) / 2 : marginX;

    let maxRowBottomY = cursorY + 12;

    rowSigners.forEach((signer, colIdx) => {
      const sx = rowStartX + colIdx * (sigW + sigGap);
      const centerX = sx + sigW / 2;

      doc.setDrawColor(...palette.ink);
      doc.setLineWidth(0.35);
      doc.line(sx + 2, cursorY, sx + sigW - 2, cursorY);

      let ty = cursorY + 4.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.ink);
      const nameLines = doc.splitTextToSize(signer.name.toUpperCase(), sigW - 2);
      doc.text(nameLines, centerX, ty, { align: 'center' });
      ty += nameLines.length * 3.5;

      if (signer.document) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(...palette.muted);
        doc.text(signer.document, centerX, ty + 0.3, { align: 'center' });
        ty += 3.5;
      }

      if (signer.role) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.3);
        doc.setTextColor(...palette.muted);
        const roleLines = doc.splitTextToSize(signer.role, sigW - 2);
        doc.text(roleLines, centerX, ty + 0.3, { align: 'center' });
        ty += roleLines.length * 3.4;
      }

      if (ty > maxRowBottomY) {
        maxRowBottomY = ty;
      }
    });

    cursorY = maxRowBottomY + 6;
  }

  // =========================================================================
  // PART 5: CONTRACHEQUES (PRÓ-LABORE) DOS SÓCIOS (DINÂMICO PELO RAZÃO)
  // =========================================================================
  for (const slip of ([] as NonNullable<typeof report.payrollSlips>)) {
    if (hasPrintedAnything) {
      doc.addPage();
      cursorY = 20;
    }
    hasPrintedAnything = true;

    drawHeaderBanner(
      `${report.companyName}  ·  ${slip.competence || report.periodLabel}  ·  Demonstrativo de Pagamento`,
      'RECIBO DE PRÓ-LABORE (CONTRACHEQUE)'
    );

    cursorY += 4;

    doc.setFillColor(...palette.surface);
    doc.setDrawColor(...palette.border);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, cursorY, contentWidth, 24, 1.2, 1.2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...palette.muted);
    doc.text('Sócio / Beneficiário:', marginX + 5, cursorY + 6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...palette.ink);
    doc.text(slip.beneficiary, marginX + 38, cursorY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...palette.muted);
    doc.text('Cargo / Função:', marginX + 5, cursorY + 12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...palette.ink);
    doc.text(slip.role, marginX + 38, cursorY + 12);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...palette.muted);
    doc.text('Documento:', marginX + 5, cursorY + 18);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...palette.ink);
    doc.text(slip.cpf ? `CPF: ${slip.cpf}` : 'Conferido no Razão', marginX + 38, cursorY + 18);

    cursorY += 30;

    const slipBody: (string | { content: string; colSpan?: number; styles?: Record<string, unknown> })[][] = [
      ['001', 'Pró-Labore Bruto Mensal (Remuneração da Gestão)', '1,00', formatPtBrNumber(slip.grossAmount), '—'],
      ['201', `${slip.inssRateLabel} (GPS / DARF)`, '11,0%', '—', formatPtBrNumber(slip.inssDeducted)],
    ];
    if (slip.irrfDeducted > 0) {
      slipBody.push(['202', 'IRRF Retido na Fonte', 'Tabela RFB', '—', formatPtBrNumber(slip.irrfDeducted)]);
    }
    slipBody.push(['', '', '', '', '']);
    slipBody.push([
      { content: 'TOTAL LÍQUIDO A RECEBER (CREDITADO EM CONTA)', colSpan: 3, styles: { fontStyle: 'bold' as const, fillColor: palette.surface } },
      { content: formatBrl(slip.netAmount), colSpan: 2, styles: { fontStyle: 'bold' as const, fillColor: palette.surface, halign: 'right' as const } },
    ]);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [['Código', 'Descrição do Evento / Rubrica', 'Referência', 'Proventos (R$)', 'Descontos (R$)']],
      body: slipBody,
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8.2,
        cellPadding: 2.8,
        textColor: palette.ink,
        lineColor: palette.border,
        lineWidth: { bottom: 0.15 },
      },
      headStyles: {
        fillColor: palette.primary,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: contentWidth - 20 - 24 - 34 - 34 },
        2: { cellWidth: 24, halign: 'center' },
        3: { cellWidth: 34, halign: 'right' },
        4: { cellWidth: 34, halign: 'right' },
      },
    });

    const afterPay = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    cursorY = (afterPay?.finalY ?? cursorY) + 8;

    if (slip.sourceNote) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.muted);
      doc.text(slip.sourceNote, marginX, cursorY);
      cursorY += 10;
    } else {
      cursorY += 8;
    }

    const emissionDate = new Date().toLocaleDateString('pt-BR');
    drawAccountantSignatureBlock(
      `${fallbackLocDate}`
    );
  }

  // --- PAGE NUMBERS FOOTER (skip formal cover page 1) ---
  const totalPages = doc.getNumberOfPages();
  const startPageForFooter = sections.includeFormalCoverPage ? 2 : 1;
  for (let p = startPageForFooter; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...palette.border);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...palette.muted);
    doc.text(`${report.companyName}  ·  ${report.periodLabel}`, marginX, pageHeight - 8.5);
    if (!options?.insertedPdfBytes) {
      doc.text(`Página ${p} de ${totalPages}`, pageWidth - marginX, pageHeight - 8.5, {
        align: 'right',
      });
    }
  }

  const safeCompany = sanitizeFilename(report.companyName || 'empresa');
  const safePeriod = sanitizeFilename(report.periodLabel || 'periodo');
  const fileName = `relatorio_${safeCompany}_${safePeriod}.pdf`;

  if (!options?.skipSave) {
    if (options?.insertedPdfBytes) {
      const mainPdf = await PDFDocument.load(doc.output('arraybuffer'));
      const extPdf = await PDFDocument.load(options.insertedPdfBytes);
      const copiedPages = await mainPdf.copyPages(extPdf, extPdf.getPageIndices());
      copiedPages.forEach((extPage, idx) => {
        mainPdf.insertPage(part1EndPage + idx, extPage);
      });

      const mergedTotalPages = mainPdf.getPageCount();
      const font = await mainPdf.embedFont(StandardFonts.Helvetica);
      const [mr, mg, mb] = palette.muted;
      const textColor = rgb(mr / 255, mg / 255, mb / 255);
      const mmToPt = 2.83464567;
      const marginXPt = marginX * mmToPt;
      const footerYFromBottomPt = 8.5 * mmToPt;
      const fontSizePt = 7.8;

      for (let i = startPageForFooter - 1; i < mergedTotalPages; i++) {
        const page = mainPdf.getPage(i);
        const { width } = page.getSize();
        const label = `Página ${i + 1} de ${mergedTotalPages}`;
        const labelWidth = font.widthOfTextAtSize(label, fontSizePt);
        page.drawText(label, {
          x: width - marginXPt - labelWidth,
          y: footerYFromBottomPt,
          size: fontSizePt,
          font,
          color: textColor,
        });
      }

      const mergedBytes = await mainPdf.save();
      const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } else {
      doc.save(fileName);
    }
  }
  return doc;
}
