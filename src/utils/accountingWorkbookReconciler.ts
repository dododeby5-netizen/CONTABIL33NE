import type { CellValue, ParsedSheet } from '../types/accounting';
import { AccountingTruth, computeAccountingTruth } from '../engine/accountingTruth';
import { formatBrl, formatPtBrNumber, parseFlexNumber, round2 } from './numberFormat';

const CODE_REGEX = /^\d+(?:\.\d+)*$/;

function fmtMoney(val: number): string {
  return formatPtBrNumber(val, 2);
}

function fmtPct(ratio: number): string {
  return `${formatPtBrNumber(ratio * 100, 1)}%`;
}

function reconcileBalancete(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const code = String(next[0] ?? '').trim();

    if (CODE_REGEX.test(code)) {
      const acc = truth.accountBalances.get(code);
      if (acc) {
        if (next[3] !== null && next[3] !== undefined && String(next[3]).trim() !== '') {
          next[3] = fmtMoney(0);
        }
        next[4] = fmtMoney(acc.debits);
        next[5] = fmtMoney(acc.credits);
        next[6] = fmtMoney(Math.abs(acc.balance));
        if (next.length >= 8) next[7] = acc.side;
      }
      return next;
    }

    const joined = next.map((c) => String(c ?? '')).join(' ').toUpperCase();
    if (joined.includes('TOTAL GERAL') || joined.includes('TOTAIS DO BALANCETE')) {
      next[4] = fmtMoney(truth.ledgerTotalDebits);
      next[5] = fmtMoney(truth.ledgerTotalCredits);
      if (next[6] !== undefined) next[6] = fmtMoney(0);
      if (next[7] !== undefined) next[7] = 'FECHADO';
    }
    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileDespesas(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  let activeSection: 'operacional' | 'ativada' = 'operacional';

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const col0 = String(next[0] ?? '').trim();
    const joined = next.map((c) => String(c ?? '')).join(' ').toUpperCase();

    if (joined.includes('AQUISIÇÕES PATRIMONIAIS') || joined.includes('AQUISICOES PATRIMONIAIS')) {
      activeSection = 'ativada';
      return next;
    }

    if (CODE_REGEX.test(col0)) {
      const item =
        activeSection === 'operacional'
          ? truth.dre.expensesByAccount.find((e) => e.code === col0)
          : truth.activatedAcquisitions.find((a) => a.code === col0);
      const fallbackBal = truth.accountBalances.get(col0);
      const val = item ? item.amount : fallbackBal ? Math.max(0, fallbackBal.balance) : 0;
      const count = item ? item.count : fallbackBal?.debitCount ?? 0;
      const denom =
        activeSection === 'operacional'
          ? truth.dre.totalOperatingExpenses
          : truth.totalActivatedAcquisitions;

      if (next.length > 3) next[3] = count;
      if (next.length > 5) next[5] = fmtMoney(val);
      if (next.length > 6) next[6] = denom > 0 ? fmtPct(val / denom) : '0,0%';
      return next;
    }

    if (/TOTAL\s+DESPESAS\s+OPERACIONAIS/i.test(col0) || /TOTAL\s+DESPESAS/i.test(joined)) {
      if (next.length > 3 && next[3] !== null) {
        next[3] = truth.dre.expensesByAccount.reduce((s, e) => s + e.count, 0);
      }
      if (next.length > 5) next[5] = fmtMoney(truth.dre.totalOperatingExpenses);
      if (next.length > 6 && next[6] !== null) next[6] = '100,0%';
      activeSection = 'ativada';
      return next;
    }

    if (/TOTAL\s+AQUISI[ÇC][ÕO]ES\s+ATIVADAS/i.test(col0) || /TOTAL\s+AQUISI[ÇC][ÕO]ES/i.test(joined)) {
      if (next.length > 3 && next[3] !== null) {
        next[3] = truth.activatedAcquisitions.reduce((s, a) => s + a.count, 0);
      }
      if (next.length > 5) next[5] = fmtMoney(truth.totalActivatedAcquisitions);
      if (next.length > 6) next[6] = '100,0%';
      return next;
    }

    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileReceitas(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const code = String(next[0] ?? '').trim();
    const joined = next.map((c) => String(c ?? '')).join(' ').toUpperCase();

    if (CODE_REGEX.test(code)) {
      const acc = truth.accountBalances.get(code);
      if (acc) {
        const valCol = next.length >= 5 ? 4 : next.length - 1;
        next[valCol] = fmtMoney(acc.balance);
      }
    } else if (joined.includes('TOTAL') && next.length >= 5) {
      next[4] = fmtMoney(truth.dre.grossRevenue + truth.dre.financialResult);
    }
    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileDre(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const valCol = Math.min(3, Math.max(0, sheet.headers.length - 1));
  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const code = String(next[0] ?? '').trim();
    const label = String(next[1] ?? next[0] ?? '').trim().toUpperCase();

    if (/^3\.1(\.|$)/.test(code)) {
      const val = code === '3.1' ? truth.dre.grossRevenue : (truth.accountBalances.get(code)?.balance ?? 0);
      next[valCol] = fmtMoney(val);
    } else if (/DEDU[ÇC][ÕO]ES/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.deductions);
    } else if (/RECEITA\s+OPERACIONAL\s+L[ÍI]QUIDA/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.netRevenue);
    } else if (/CUSTO\s+DOS\s+SERVI[ÇC]OS/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.costs);
    } else if (/LUCRO\s+BRUTO/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.grossProfit);
    } else if (code === '4' || (/DESPESAS\s+OPERACIONAIS/.test(label) && !code.includes('.'))) {
      next[valCol] = fmtMoney(-truth.dre.totalOperatingExpenses);
    } else if (/^4\.\d+/.test(code)) {
      const accVal = truth.accountBalances.get(code)?.balance ?? 0;
      next[valCol] = fmtMoney(accVal === 0 ? 0 : -accVal);
    } else if (/RESULTADO\s+OPERACIONAL|EBIT/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.ebit);
    } else if (/^3\.2/.test(code) || /RESULTADO\s+FINANCEIRO/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.financialResult);
    } else if (/RESULTADO\s+ANTES|LAIR/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.ebt);
    } else if (/IRPJ|CSLL/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.taxes);
    } else if (/LUCRO.*L[ÍI]QUIDO|PREJU[ÍI]ZO.*L[ÍI]QUIDO|RESULTADO\s+L[ÍI]QUIDO/.test(label)) {
      next[valCol] = fmtMoney(truth.dre.netIncome);
    }

    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileBalancoPatrimonial(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const isChartStubRow = (row: CellValue[]) => {
    const col0 = String(row[0] ?? '').trim();
    const col3 = row[3];
    const col4 = row[4];
    const isChartLabel = /^(Ativo Circulante|Ativo N[ãa]o Circulante|Passivo Circulante|Patrim[ôo]nio L[íi]quido)$/i.test(col0);
    // Chart data rows carry the label in col 0 and a value in col 1, with no
    // account code/name on the right panel. Real balance rows start with an
    // account code, so a bare label row is always chart data.
    return isChartLabel && (col3 === null || col3 === '') && (col4 === null || col4 === '');
  };

  const resolveAccountVal = (code: string): number | null => {
    if (!CODE_REGEX.test(code)) return null;
    if (code === '1') return truth.totalAssets;
    if (code === '1.1') return truth.currentAssets;
    if (code === '1.1.1') return truth.totalCash;
    if (code === '1.2') return truth.nonCurrentAssets;
    if (code === '2') return truth.totalLiabilitiesAndEquity;
    if (code === '2.1') return truth.currentLiabilities;
    if (code === '2.1.2') return truth.socialLiabilitiesTotal;
    if (code === '2.3') return truth.totalEquity;
    if (code === '2.3.1' || code === '2.3.1.01') return truth.shareCapital;
    if (code === '2.3.2' || code === '2.3.2.01') {
      // Accumulated results: prior periods carried in the opening balance
      // plus the current period result, not the current result alone.
      return round2(truth.accumulatedResults + truth.netIncome);
    }
    return truth.accountBalances.get(code)?.balance ?? 0;
  };

  const newRows: CellValue[][] = [];
  for (const row of sheet.rows) {
    if (isChartStubRow(row)) continue;
    const next = [...row];

    // Left panel: Ativo (cols 0, 1, 2)
    const leftCode = String(next[0] ?? '').trim();
    const leftVal = resolveAccountVal(leftCode);
    if (leftVal !== null) {
      next[2] = fmtMoney(leftVal);
    } else if (
      leftCode !== '' &&
      /^[-R$\d.,\s]+$/.test(leftCode) &&
      (next[1] === null || next[1] === undefined || String(next[1]).trim() === '')
    ) {
      // Stray chart value leaked into the code column (e.g. -5814.33 with no
      // account name beside it). Blank it instead of rendering raw numbers.
      next[0] = null;
    } else if (next[2] !== null && next[2] !== undefined && String(next[2]).trim() !== '') {
      const parsed = parseFlexNumber(next[2]);
      if (Number.isFinite(parsed) && /^[-R$\d.,\s]+$/.test(String(next[2]).trim())) {
        next[2] = fmtMoney(parsed);
      }
    }

    // Right panel: Passivo & PL (cols 3, 4, 5)
    if (next.length >= 6) {
      const rightCode = String(next[3] ?? '').trim();
      const rightVal = resolveAccountVal(rightCode);
      if (rightVal !== null) {
        next[5] = fmtMoney(rightVal);
      } else if (next[5] !== null && next[5] !== undefined && String(next[5]).trim() !== '') {
        const parsed = parseFlexNumber(next[5]);
        if (Number.isFinite(parsed) && /^[-R$\d.,\s]+$/.test(String(next[5]).trim())) {
          next[5] = fmtMoney(parsed);
        }
      }
    }

    // Update balance check banner if present
    const col0Str = String(next[0] ?? '');
    if (/CONFER[ÊE]NCIA|DIVERG[ÊE]NCIA/i.test(col0Str)) {
      const diff = round2(truth.totalAssets - truth.totalLiabilitiesAndEquity);
      next[0] =
        Math.abs(diff) < 0.01
          ? `CONFERÊNCIA: ATIVO = PASSIVO + PL (DIFERENÇA R$ 0,00)`
          : `DIVERGÊNCIA NO BALANÇO (${formatBrl(diff)})`;
      // Drop stray chart values sitting beside the banner label.
      next[1] = null;
      next[2] = null;
    }

    newRows.push(next);
  }

  return { ...sheet, rows: newRows, totalRows: newRows.length };
}

function reconcileDvp(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const netIncomeFmt = fmtMoney(truth.dre.netIncome);
  const equityFmt = fmtMoney(truth.totalEquity);
  const capitalFmt = fmtMoney(truth.shareCapital);
  const revFmt = fmtMoney(truth.dre.grossRevenue + truth.dre.financialResult);
  const expFmt = fmtMoney(truth.dre.totalOperatingExpenses);

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const col0 = String(next[0] ?? '').toUpperCase();

    if (/SALDO\s+FINAL\s+DO\s+PATRIM[ÔO]NIO/i.test(col0)) {
      next[1] = capitalFmt;
      next[4] = netIncomeFmt;
      next[5] = equityFmt;
    } else if (/RESULTADO\s+PATRIMONIAL/i.test(col0)) {
      next[2] = revFmt;
      next[3] = expFmt;
      next[4] = netIncomeFmt;
    } else if (/INTEGRALIZA[ÇC][ÃA]O\s+DE\s+CAPITAL/i.test(col0)) {
      next[1] = capitalFmt;
      next[5] = capitalFmt;
    } else if (/RESULTADO\s+L[ÍI]QUIDO\s+DO\s+PER[ÍI]ODO/i.test(col0)) {
      next[4] = netIncomeFmt;
      next[5] = netIncomeFmt;
    } else if (/^VPA\s*-/i.test(col0)) {
      next[2] = revFmt;
      next[4] = revFmt;
    } else if (/^VPD\s*-/i.test(col0)) {
      next[3] = expFmt;
      next[4] = fmtMoney(-truth.dre.totalOperatingExpenses);
    }
    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileDfc(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  const valCol = Math.min(3, Math.max(0, sheet.headers.length - 1));
  const d = truth.dfc;

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const code = String(next[0] ?? '').trim();
    const desc = String(next[1] ?? next[0] ?? '').trim();
    const upperDesc = desc.toUpperCase();

    if (code === '1' || /ATIVIDADES\s+OPERACIONAIS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.operatingTotal);
    } else if (code === '1.1' || /RECEBIMENTOS\s+DE\s+CLIENTES/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.customerReceipts);
    } else if (code === '1.2' || /RENDIMENTOS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.financialIncome);
    } else if (code === '1.3' || /PAGAMENTO\s+DE\s+PR[ÓO]-LABORE/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.proLaborePaid);
    } else if (code === '1.4' || /PAGAMENTO\s+DE\s+INSS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.inssPaid);
    } else if (code === '1.5' || /SERVI[ÇC]OS\s+CONT[ÁA]BEIS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.accountingPaid + d.otherOperationalCash);
    } else if (/CAIXA\s+L[ÍI]QUIDO\s+DAS\s+ATIVIDADES\s+OPERACIONAIS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.operatingTotal);
    } else if (code === '2' || /ATIVIDADES\s+DE\s+INVESTIMENTO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.investingTotal);
    } else if (code === '2.1' || /AQUISI[ÇC][ÕO]ES\s+PAGAS/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.investingAcquisitions);
    } else if (/CAIXA\s+L[ÍI]QUIDO\s+DAS\s+ATIVIDADES\s+DE\s+INVESTIMENTO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.investingTotal);
    } else if (code === '3' || /ATIVIDADES\s+DE\s+FINANCIAMENTO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.financingTotal);
    } else if (code === '3.1' || /INTEGRALIZA[ÇC][ÃA]O\s+DE\s+CAPITAL/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.capitalPaidIn);
    } else if (code === '3.2' || /M[ÚU]TUO|EMPR[ÉE]STIMO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.shareholderLoanIn);
    } else if (code === '3.3' || /RETIRADA|ADIANTAMENTO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.shareholderWithdrawals);
    } else if (/CAIXA\s+L[ÍI]QUIDO\s+DAS\s+ATIVIDADES\s+DE\s+FINANCIAMENTO/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.financingTotal);
    } else if (/VARIA[ÇC][ÃA]O\s+L[ÍI]QUIDA/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.netChange);
    } else if (/SALDO\s+INICIAL/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.initialCash);
    } else if (/SALDO\s+FINAL\s+DE\s+CAIXA/i.test(upperDesc)) {
      next[valCol] = fmtMoney(d.finalCash);
    } else if (/^Saldo final de R\$/i.test(String(next[0] ?? ''))) {
      const cashParts = truth.cashAccounts
        .filter((a) => Math.abs(a.balance) > 0.005)
        .map((a) => `${formatBrl(a.balance)} (${a.name})`)
        .join(' + ');
      next[0] = `Saldo final conciliado de ${formatBrl(d.finalCash)} = ${cashParts}. Caixa Operacional de ${formatBrl(d.operatingTotal)} (incluindo ${formatBrl(d.proLaborePaid)} de pró-labore e ${formatBrl(d.inssPaid)} de DARF INSS) + Financiamento de ${formatBrl(d.financingTotal)}.`;
    }

    return next;
  });

  return { ...sheet, rows: newRows };
}

function reconcileLivroRazao(sheet: ParsedSheet): ParsedSheet {
  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    if (next[9] !== null && next[9] !== undefined && String(next[9]).trim() !== '') {
      const n = parseFlexNumber(next[9]);
      if (Number.isFinite(n) && n !== 0) {
        next[9] = fmtMoney(n);
      }
    }
    if (typeof next[6] === 'string' && /LANDIM FH\b/i.test(next[6])) {
      next[6] = next[6].replace(/LANDIM FH\b/gi, 'LANDIM FILHO');
    }
    if (typeof next[8] === 'string' && /LANDIM FH\b/i.test(next[8])) {
      next[8] = next[8].replace(/LANDIM FH\b/gi, 'LANDIM FILHO');
    }
    return next;
  });
  return { ...sheet, rows: newRows };
}

function reconcileFinanceiro(sheet: ParsedSheet, truth: AccountingTruth): ParsedSheet {
  if (truth.ledgerEntries.length === 0) return sheet;

  let runningBalance = 0;
  let totalEntradas = 0;
  let totalSaidas = 0;
  let inStatementTable = true;

  const newRows = sheet.rows.map((row) => {
    const next = [...row];
    const col0 = String(next[0] ?? '').trim();
    const col2 = String(next[2] ?? '').trim();
    const joined = next.map((c) => String(c ?? '')).join(' ').toUpperCase();

    if (/POSI[ÇC][ÃA]O\s+COM\s+S[ÓO]CIOS/i.test(joined)) {
      inStatementTable = false;
      return next;
    }

    // Table 1: Bank statement with running balance
    if (inStatementTable) {
      if (/^(\d{2}\/\d{2}\/\d{4})$/.test(col0)) {
        const entrada = round2(parseFlexNumber(next[4]));
        const saida = round2(parseFlexNumber(next[5]));
        runningBalance = round2(runningBalance + entrada - saida);
        totalEntradas = round2(totalEntradas + entrada);
        totalSaidas = round2(totalSaidas + saida);

        if (typeof next[1] === 'string') {
          if (/LANDIM FH\b/i.test(next[1])) {
            next[1] = next[1].replace(/LANDIM FH\b/gi, 'LANDIM FILHO');
          } else if (/^Icaro Queiroga/i.test(next[1])) {
            next[1] = 'Ícaro Queiroga Barros';
          }
        }
        next[4] = fmtMoney(entrada);
        next[5] = fmtMoney(saida);
        next[6] = fmtMoney(runningBalance);
        return next;
      }

      if (/SALDO\s+FINAL\s+CONTA\s+CORRENTE/i.test(joined)) {
        next[4] = fmtMoney(totalEntradas);
        next[5] = fmtMoney(totalSaidas);
        next[6] = fmtMoney(runningBalance);
        return next;
      }

      return next;
    }

    // Table 2: Partner positions (code sits in col 2 or col 0)
    const partnerCode = CODE_REGEX.test(col2) ? col2 : CODE_REGEX.test(col0) ? col0 : '';
    if (partnerCode.startsWith('1.1.2')) {
      const bal = round2(truth.accountBalances.get(partnerCode)?.balance ?? 0);
      next[3] = fmtMoney(-Math.abs(bal));
      next[4] = fmtMoney(0);
      next[5] = fmtMoney(-Math.abs(bal));
    } else if (partnerCode.startsWith('2.1.1')) {
      const bal = round2(truth.accountBalances.get(partnerCode)?.balance ?? 0);
      next[3] = fmtMoney(bal);
      next[4] = fmtMoney(0);
      next[5] = fmtMoney(bal);
    } else if (partnerCode.startsWith('2.1.3')) {
      const bal = round2(truth.accountBalances.get(partnerCode)?.balance ?? 0);
      next[3] = fmtMoney(bal);
      next[4] = fmtMoney(0);
      next[5] = fmtMoney(bal);
    } else if (/SALDO\s+L[ÍI]QUIDO\s+COM\s+S[ÓO]CIOS/i.test(joined)) {
      next[3] = fmtMoney(truth.shareholderLiabilitiesTotal);
      next[4] = fmtMoney(-truth.shareholderAdvancesTotal);
      next[5] = fmtMoney(truth.shareholderNetPosition);
    } else if (/TOTAL\s+CART[ÃA]O/i.test(joined)) {
      next[3] = fmtMoney(truth.creditCardLiabilitiesTotal);
      next[5] = fmtMoney(truth.creditCardLiabilitiesTotal);
    }
    return next;
  });

  return { ...sheet, rows: newRows };
}

export function reconcileWorkbookSheets(
  sheets: ParsedSheet[],
  fileName = 'Planilha',
  priorBalances?: Map<string, number>
): ParsedSheet[] {
  const truth = computeAccountingTruth(sheets, fileName, priorBalances);

  return sheets.map((sheet) => {
    const n = sheet.name.toLowerCase();
    if (/raz[ãa]o|di[aá]rio/i.test(n)) return reconcileLivroRazao(sheet);
    if (/balancete/i.test(n)) return reconcileBalancete(sheet, truth);
    if (/despesa/i.test(n)) return reconcileDespesas(sheet, truth);
    if (/receita/i.test(n)) return reconcileReceitas(sheet, truth);
    if (/^dre\b|resultado/i.test(n)) return reconcileDre(sheet, truth);
    if (/balan[çc]o\s+patrimonial/i.test(n)) return reconcileBalancoPatrimonial(sheet, truth);
    if (/varia[çc][õo]es|\bdvp\b|\bdmpl\b/i.test(n)) return reconcileDvp(sheet, truth);
    if (/fluxo\s*de\s*caixa|\bdfc\b/i.test(n)) return reconcileDfc(sheet, truth);
    if (/financeiro/i.test(n)) return reconcileFinanceiro(sheet, truth);
    return sheet;
  });
}
