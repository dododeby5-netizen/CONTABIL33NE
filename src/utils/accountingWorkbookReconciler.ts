import type { CellValue, ParsedSheet } from '../types/accounting';

function parseCellNumber(val: CellValue | undefined): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val === 'boolean') return null;
  const raw = String(val).trim();
  if (!raw || raw === '-' || raw === '—') return null;

  let s = raw.replace(/^R\$\s*/i, '').replace(/\s*[DC]$/i, '').replace(/%$/, '').trim();
  const isParen = s.startsWith('(') && s.endsWith(')');
  if (isParen) s = s.slice(1, -1).trim();

  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replace(/,/g, '');
  } else if (/^-?\d+,\d+$/.test(s)) {
    s = s.replace(',', '.');
  }

  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  return isParen ? -Math.abs(num) : num;
}

function fmtPtBr(num: number): string {
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function isAccountCode(s: CellValue | undefined): boolean {
  if (s === null || s === undefined) return false;
  return /^\d+(?:\.\d+)*$/.test(String(s).trim());
}

function colNeedsReconciliation(rows: CellValue[][], colIdx: number): boolean {
  if (colIdx < 0) return false;
  let dataCellCount = 0;
  for (const row of rows) {
    const val = row[colIdx];
    const num = parseCellNumber(val);
    if (num !== null && Math.abs(num) > 0.0001) {
      return false; // Already has at least one real non-zero calculated number
    }
    const str = val === null || val === undefined ? '' : String(val).trim();
    if (str !== '') {
      dataCellCount++;
    }
  }
  return rows.length > 0 && dataCellCount >= 0;
}

interface JournalTx {
  date: string;
  dCode: string;
  cCode: string;
  history: string;
  amount: number;
}

interface AccountAgg {
  code: string;
  name: string;
  nature: 'D' | 'C';
  debits: number;
  credits: number;
  count: number;
}

interface LedgerIndex {
  txs: JournalTx[];
  accounts: Map<string, AccountAgg>;
  revenuesTotal: number;
  expensesTotal: number;
  netResult: number; // revenues - expenses
  cashTotal: number;
  getExact: (code: string) => AccountAgg | null;
  getAggregate: (code: string, includePeriodResultIn232?: boolean) => {
    debits: number;
    credits: number;
    net: number; // natural sign: D>0 for D-accounts, C>0 for C-accounts
    count: number;
    dc: 'D' | 'C' | '';
  };
}

function buildLedgerIndex(sheets: ParsedSheet[]): LedgerIndex | null {
  let journalSheet: ParsedSheet | null = null;
  let dCodeIdx = -1;
  let cCodeIdx = -1;
  let valIdx = -1;
  let dateIdx = -1;
  let histIdx = -1;

  for (const sheet of sheets) {
    const hLow = sheet.headers.map((h) => normalizeText(h));
    const dc = hLow.findIndex((h) => /cod.*deb|cta.*deb/.test(h));
    const cc = hLow.findIndex((h) => /cod.*cred|cta.*cred/.test(h));
    const vi = hLow.findIndex((h) => /valor|quantia|montante/.test(h));
    if (dc !== -1 && cc !== -1 && vi !== -1) {
      journalSheet = sheet;
      dCodeIdx = dc;
      cCodeIdx = cc;
      valIdx = vi;
      dateIdx = hLow.findIndex((h) => /^data$|^dt/.test(h));
      histIdx = hLow.findIndex((h) => /histor|descri|complemento/.test(h));
      break;
    }
  }

  if (!journalSheet) return null;

  const txs: JournalTx[] = [];
  for (const row of journalSheet.rows) {
    const amount = parseCellNumber(row[valIdx]);
    if (amount === null || amount === 0) continue;
    const dCode = String(row[dCodeIdx] ?? '').trim();
    const cCode = String(row[cCodeIdx] ?? '').trim();
    if (!dCode || !cCode) continue;
    txs.push({
      date: dateIdx !== -1 ? String(row[dateIdx] ?? '').trim() : '',
      dCode,
      cCode,
      history: histIdx !== -1 ? String(row[histIdx] ?? '').trim() : '',
      amount: Math.abs(amount),
    });
  }

  if (txs.length === 0) return null;

  const accounts = new Map<string, AccountAgg>();

  const defaultNatureForCode = (code: string): 'D' | 'C' => {
    const first = code.trim().charAt(0);
    return first === '2' || first === '3' ? 'C' : 'D';
  };

  // Seed names & natures from Plano de Contas if available
  const chartSheet = sheets.find((s) => /plano de contas/i.test(s.name));
  if (chartSheet) {
    const hLow = chartSheet.headers.map((h) => normalizeText(h));
    const codeI = hLow.findIndex((h) => /^cod|codigo/.test(h));
    const nameI = hLow.findIndex((h) => /descri|conta/.test(h));
    const natI = hLow.findIndex((h) => /naturez/.test(h));
    if (codeI !== -1) {
      for (const row of chartSheet.rows) {
        const code = String(row[codeI] ?? '').trim();
        if (!isAccountCode(code)) continue;
        const name = nameI !== -1 ? String(row[nameI] ?? '').trim() : '';
        const natRaw = natI !== -1 ? normalizeText(String(row[natI] ?? '')) : '';
        const nature: 'D' | 'C' = natRaw.startsWith('cred')
          ? 'C'
          : natRaw.startsWith('dev')
          ? 'D'
          : defaultNatureForCode(code);
        accounts.set(code, { code, name, nature, debits: 0, credits: 0, count: 0 });
      }
    }
  }

  const ensureAccount = (code: string): AccountAgg => {
    let agg = accounts.get(code);
    if (!agg) {
      agg = {
        code,
        name: code,
        nature: defaultNatureForCode(code),
        debits: 0,
        credits: 0,
        count: 0,
      };
      accounts.set(code, agg);
    }
    return agg;
  };

  for (const tx of txs) {
    const dAcc = ensureAccount(tx.dCode);
    dAcc.debits += tx.amount;
    dAcc.count += 1;

    const cAcc = ensureAccount(tx.cCode);
    cAcc.credits += tx.amount;
    cAcc.count += 1;
  }

  let revenuesTotal = 0;
  let expensesTotal = 0;
  let cashTotal = 0;
  let hasClosedResult = false;

  for (const acc of accounts.values()) {
    if (acc.code.startsWith('3.') && (acc.debits > 0 || acc.credits > 0)) {
      revenuesTotal += acc.credits - acc.debits;
    } else if (acc.code.startsWith('4.') && (acc.debits > 0 || acc.credits > 0)) {
      expensesTotal += acc.debits - acc.credits;
    } else if (acc.code.startsWith('1.1.1.') && (acc.debits > 0 || acc.credits > 0)) {
      cashTotal += acc.debits - acc.credits;
    } else if (acc.code.startsWith('2.3.2') && (acc.debits > 0 || acc.credits > 0)) {
      hasClosedResult = true;
    }
  }

  const netResult = revenuesTotal - expensesTotal;

  const getAggregate = (rawCode: string, includePeriodResultIn232 = true) => {
    const code = rawCode.trim();
    const nat = accounts.get(code)?.nature ?? defaultNatureForCode(code);

    const exact = accounts.get(code);
    const prefix = `${code}.`;
    let debits = 0;
    let credits = 0;
    let count = 0;

    // Collect analytical matches (either exact leaf or descendants)
    let matchedChildren = false;
    for (const acc of accounts.values()) {
      if (acc.code.startsWith(prefix) && (acc.debits > 0 || acc.credits > 0)) {
        debits += acc.debits;
        credits += acc.credits;
        count += acc.count;
        matchedChildren = true;
      }
    }

    if (!matchedChildren && exact) {
      debits = exact.debits;
      credits = exact.credits;
      count = exact.count;
    }

    let net = nat === 'C' ? credits - debits : debits - credits;

    // Include DRE net result inside 2.3.2 / 2.3 / 2 if closing entry wasn't posted to 2.3.2.*
    if (includePeriodResultIn232 && !hasClosedResult) {
      if (code === '2' || code === '2.3' || code === '2.3.2' || code.startsWith('2.3.2.')) {
        if (debits === 0 && credits === 0 && code.startsWith('2.3.2')) {
          net = netResult;
        } else if (code === '2' || code === '2.3' || code === '2.3.2') {
          net += netResult;
        }
      }
    }

    const dc: 'D' | 'C' | '' =
      Math.abs(net) < 0.005 ? '' : nat === 'C' ? (net > 0 ? 'C' : 'D') : net > 0 ? 'D' : 'C';

    return { debits, credits, net, count, dc };
  };

  return {
    txs,
    accounts,
    revenuesTotal,
    expensesTotal,
    netResult,
    cashTotal,
    getExact: (code: string) => accounts.get(code.trim()) ?? null,
    getAggregate,
  };
}

function reconcileBalancete(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  const codeIdx = hLow.findIndex((h) => /^cod|codigo/.test(h));
  const descIdx = hLow.findIndex((h) => /descri|conta|rubrica/.test(h));
  const debIdx = hLow.findIndex((h) => !/^cod|^cta/.test(h) && /\bdebitos?\b/.test(h));
  const credIdx = hLow.findIndex((h) => !/^cod|^cta/.test(h) && /\bcreditos?\b/.test(h));
  const saldoFinIdx = hLow.findIndex((h) => /saldo.*atual|saldo.*final|^saldo$/.test(h));
  const dcIdx = hLow.findIndex((h) => /^d\/c$|^dc$|^nat/.test(h));

  if (codeIdx === -1) return sheet;

  const needDeb = debIdx !== -1 && colNeedsReconciliation(sheet.rows, debIdx);
  const needCred = credIdx !== -1 && colNeedsReconciliation(sheet.rows, credIdx);
  const needSaldo = saldoFinIdx !== -1 && colNeedsReconciliation(sheet.rows, saldoFinIdx);

  if (!needDeb && !needCred && !needSaldo) return sheet;

  let analyticalDebSum = 0;
  let analyticalCredSum = 0;

  for (const acc of ledger.accounts.values()) {
    analyticalDebSum += acc.debits;
    analyticalCredSum += acc.credits;
  }

  const nextRows = sheet.rows.map((r) => {
    const row = [...r];
    const code = String(row[codeIdx] ?? '').trim();
    const desc = descIdx !== -1 ? normalizeText(String(row[descIdx] ?? '')) : '';
    const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));

    if (isAccountCode(code)) {
      const agg = ledger.getAggregate(code, false);
      if (needDeb && debIdx !== -1) row[debIdx] = fmtPtBr(agg.debits);
      if (needCred && credIdx !== -1) row[credIdx] = fmtPtBr(agg.credits);
      if (needSaldo && saldoFinIdx !== -1) {
        row[saldoFinIdx] =
          dcIdx !== -1 ? fmtPtBr(Math.abs(agg.net)) : `${fmtPtBr(Math.abs(agg.net))}${agg.dc ? ` ${agg.dc}` : ''}`;
      }
      if (dcIdx !== -1 && needSaldo) {
        row[dcIdx] = agg.dc || '—';
      }
    } else if (/\b(?:total|totais)\b/.test(desc) || /\b(?:total|totais)\b/.test(normalizeText(code)) || /^(?:total|totais)\b/.test(joined)) {
      const maxTot = Math.max(analyticalDebSum, analyticalCredSum);
      if (needDeb && debIdx !== -1) row[debIdx] = fmtPtBr(maxTot);
      if (needCred && credIdx !== -1) row[credIdx] = fmtPtBr(maxTot);
      if (needSaldo && saldoFinIdx !== -1) row[saldoFinIdx] = fmtPtBr(0);
    }
    return row;
  });

  return { ...sheet, rows: nextRows };
}

function reconcileBalancoPatrimonial(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  // Find all (codeCol, valCol) pairs (supports side-by-side 2-panel BP and single-panel BP)
  const pairs: { codeIdx: number; labelIdx: number; valIdx: number }[] = [];

  for (let i = 0; i < hLow.length; i++) {
    if (/^cod|codigo/.test(hLow[i])) {
      let valIdx = -1;
      for (let j = i + 1; j < hLow.length; j++) {
        if (/^cod|codigo/.test(hLow[j])) break;
        if (/\(r\$\)|saldo|valor|\d{4}/.test(hLow[j])) {
          valIdx = j;
        }
      }
      if (valIdx !== -1) {
        pairs.push({ codeIdx: i, labelIdx: Math.min(i + 1, valIdx), valIdx });
      }
    }
  }

  if (pairs.length === 0) return sheet;

  const needPairs = pairs.filter((p) => colNeedsReconciliation(sheet.rows, p.valIdx));
  if (needPairs.length === 0) return sheet;

  const nextRows = sheet.rows.map((r) => {
    const row = [...r];
    for (const pair of needPairs) {
      const code = String(row[pair.codeIdx] ?? '').trim();
      if (isAccountCode(code)) {
        const agg = ledger.getAggregate(code, true);
        row[pair.valIdx] = fmtPtBr(agg.net);
      }
    }
    return row;
  });

  return { ...sheet, rows: nextRows };
}

function reconcileFinanceiro(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  const nextRows = sheet.rows.map((r) => [...r]);

  // 1. Extrato running balance (Entradas / Saidas / Saldo)
  const inIdx = hLow.findIndex((h) => /entrada/.test(h));
  const outIdx = hLow.findIndex((h) => /saida/.test(h));
  const balIdx = hLow.findIndex((h) => /^saldo/.test(h));

  if (inIdx !== -1 && outIdx !== -1 && balIdx !== -1 && colNeedsReconciliation(nextRows, balIdx)) {
    let running = 0;
    for (let r = 0; r < nextRows.length; r++) {
      const row = nextRows[r];
      const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));
      if (
        /posicao com socios|reembolsos, mutuos/.test(joined) ||
        (joined.includes('socio') && joined.includes('conta') && joined.includes('valor bruto'))
      ) {
        break;
      }

      if (/saldo inicial/.test(joined)) {
        const initEnt = parseCellNumber(row[inIdx]);
        const initBal = parseCellNumber(row[balIdx]);
        running = initBal ?? initEnt ?? 0;
        row[balIdx] = fmtPtBr(running);
        continue;
      }

      if (/saldo final/.test(joined)) {
        row[balIdx] = fmtPtBr(running);
        continue;
      }

      const ent = parseCellNumber(row[inIdx]);
      const sai = parseCellNumber(row[outIdx]);
      if (ent !== null || sai !== null) {
        running += (ent ?? 0) - (sai ?? 0);
        row[balIdx] = fmtPtBr(running);
      }
    }
  }

  // 2. Subtable "Posição com Sócios": detect subheader row inside rows
  const partnerHeaderIdx = nextRows.findIndex((r) => {
    const joined = normalizeText(r.map((c) => String(c ?? '')).join(' '));
    return joined.includes('socio') && joined.includes('conta') && joined.includes('valor bruto');
  });

  if (partnerHeaderIdx !== -1) {
    const subH = nextRows[partnerHeaderIdx].map((c) => normalizeText(String(c ?? '')));
    const contaIdx = subH.findIndex((h) => h === 'conta' || h.includes('conta'));
    const brutoIdx = subH.findIndex((h) => h.includes('valor bruto'));
    const compIdx = subH.findIndex((h) => h.includes('compens'));
    const liqIdx = subH.findIndex((h) => h.includes('saldo liquido') || h === 'saldo');

    if (contaIdx !== -1 && brutoIdx !== -1 && liqIdx !== -1) {
      const subRows = nextRows.slice(partnerHeaderIdx + 1);
      if (colNeedsReconciliation(subRows, brutoIdx) || colNeedsReconciliation(subRows, liqIdx)) {
        let sumBruto = 0;
        let sumComp = 0;
        let sumLiq = 0;

        for (let r = partnerHeaderIdx + 1; r < nextRows.length; r++) {
          const row = nextRows[r];
          const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));
          const code = String(row[contaIdx] ?? '').trim();
          if (!isAccountCode(code)) {
            if (/^(?:total|totais)\b|\btotal\s+(?:obrigacoes|geral|com\s+socios|liquido)/.test(joined) || joined === 'total') {
              row[brutoIdx] = fmtPtBr(sumBruto);
              if (compIdx !== -1) row[compIdx] = fmtPtBr(sumComp);
              row[liqIdx] = fmtPtBr(sumLiq);
            }
            continue;
          }
          const agg = ledger.getAggregate(code, false);
          const isLiability = code.startsWith('2');
          const bruto = isLiability ? agg.credits : agg.debits;
          const comp = isLiability ? agg.debits : agg.credits;
          const liq = Math.abs(agg.net);

          row[brutoIdx] = fmtPtBr(bruto);
          if (compIdx !== -1) row[compIdx] = fmtPtBr(comp);
          row[liqIdx] = fmtPtBr(liq);

          sumBruto += bruto;
          sumComp += comp;
          if (isLiability) sumLiq += liq;
        }
      }
    }
  }

  return { ...sheet, rows: nextRows };
}

function reconcileDespesasOuDre(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  const codeIdx = hLow.findIndex((h) => /^cod|codigo/.test(h));
  const labelIdx = hLow.findIndex((h) => /conta|descri|rubrica|grupo/.test(h));
  const qtdIdx = hLow.findIndex((h) => /^qtd/.test(h));
  const valIdx = hLow.findIndex((h) => /valor|saldo|\(r\$\)/.test(h));
  const pctIdx = hLow.findIndex((h) => /part|%/.test(h));

  if (valIdx === -1 || !colNeedsReconciliation(sheet.rows, valIdx)) {
    return sheet;
  }

  // Compute non-overlapping leaf totals per root group (avoid double-counting parent + child)
  const rowInfos = sheet.rows.map((row) => {
    const code = codeIdx !== -1 ? String(row[codeIdx] ?? '').trim() : '';
    if (isAccountCode(code)) {
      const agg = ledger.getAggregate(code, false);
      return { code, val: Math.abs(agg.net), count: agg.count };
    }
    return null;
  });

  const allCodesInSheet = new Set(rowInfos.filter((x): x is NonNullable<typeof x> => x !== null).map((x) => x.code));
  const isLeafInSheet = (code: string) => {
    const prefix = `${code}.`;
    for (const c of allCodesInSheet) {
      if (c.startsWith(prefix)) return false;
    }
    return true;
  };

  let sectionTotal = 0;
  let totalDespesas = 0;
  let totalAtivacoes = 0;
  for (const info of rowInfos) {
    if (!info || !isLeafInSheet(info.code)) continue;
    sectionTotal += info.val;
    if (info.code.startsWith('4.')) {
      totalDespesas += info.val;
    } else if (info.code.startsWith('1.2.') || info.code.startsWith('1.1.3.')) {
      totalAtivacoes += info.val;
    }
  }

  const nextRows = sheet.rows.map((r, idx) => {
    const row = [...r];
    const info = rowInfos[idx];
    const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));

    if (info) {
      if (qtdIdx !== -1 && (parseCellNumber(row[qtdIdx]) ?? 0) === 0) {
        row[qtdIdx] = info.count;
      }
      row[valIdx] = fmtPtBr(info.val);
      if (pctIdx !== -1 && sectionTotal > 0) {
        const denom =
          info.code.startsWith('1.') && totalAtivacoes > 0 && sectionTotal > totalAtivacoes
            ? totalAtivacoes
            : info.code.startsWith('4.') && totalDespesas > 0 && sectionTotal > totalDespesas
            ? totalDespesas
            : sectionTotal;
        row[pctIdx] = `${((info.val / denom) * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
      }
    } else if (/resultado.*liquido|lucro.*prejuizo/.test(joined)) {
      row[valIdx] = fmtPtBr(ledger.netResult);
    } else if (/total.*receita/.test(joined)) {
      row[valIdx] = fmtPtBr(ledger.revenuesTotal);
    } else if (/total.*despesa/.test(joined)) {
      row[valIdx] = fmtPtBr(ledger.expensesTotal);
    } else if (/total.*ativac/.test(joined) && totalAtivacoes > 0) {
      row[valIdx] = fmtPtBr(totalAtivacoes);
      if (pctIdx !== -1) row[pctIdx] = '100,0%';
    } else if (/total/.test(joined) && sectionTotal > 0) {
      row[valIdx] = fmtPtBr(sectionTotal);
      if (pctIdx !== -1) row[pctIdx] = '100,0%';
    } else if (labelIdx !== -1) {
      const lbl = normalizeText(String(row[labelIdx] ?? ''));
      if (lbl.includes('receita') && lbl.includes('financ')) {
        row[valIdx] = fmtPtBr(ledger.revenuesTotal);
      } else if (lbl.includes('despesa') && lbl.includes('operacion')) {
        row[valIdx] = fmtPtBr(ledger.expensesTotal);
      }
    }
    return row;
  });

  return { ...sheet, rows: nextRows };
}

function reconcileDvp(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  const capIdx = hLow.findIndex((h) => h.includes('capital'));
  const intIdx = hLow.findIndex((h) => h.includes('integralizar'));
  const resIdx = hLow.findIndex((h) => h.includes('reserva'));
  const lucIdx = hLow.findIndex((h) => h.includes('lucro') || h.includes('prej'));
  const totPlIdx = hLow.findIndex((h) => h.includes('total pl'));

  if (capIdx === -1 || totPlIdx === -1) return sheet;
  if (!colNeedsReconciliation(sheet.rows, totPlIdx)) return sheet;

  const capital = ledger.getAggregate('2.3.1', false).net;
  const result = ledger.netResult;
  const finalPl = capital + result;

  const nextRows = sheet.rows.map((r) => [...r]);
  let vpaSubIdx = -1;

  for (let i = 0; i < nextRows.length; i++) {
    const row = nextRows[i];
    const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));

    if (joined.includes('vpa') && joined.includes('vpd') && joined.includes('resultado')) {
      vpaSubIdx = i;
      break;
    }

    if (joined.includes('saldo inicial')) {
      row[totPlIdx] = fmtPtBr(0);
    } else if (joined.includes('subscri') || joined.includes('integraliza')) {
      row[capIdx] = fmtPtBr(capital);
      row[totPlIdx] = fmtPtBr(capital);
    } else if (joined.includes('resultado liquido')) {
      if (lucIdx !== -1) row[lucIdx] = fmtPtBr(result);
      row[totPlIdx] = fmtPtBr(result);
    } else if (joined.includes('distribuic')) {
      row[totPlIdx] = fmtPtBr(0);
    } else if (joined.includes('saldo final do patrim')) {
      row[capIdx] = fmtPtBr(capital);
      if (intIdx !== -1) row[intIdx] = fmtPtBr(0);
      if (resIdx !== -1) row[resIdx] = fmtPtBr(0);
      if (lucIdx !== -1) row[lucIdx] = fmtPtBr(result);
      row[totPlIdx] = fmtPtBr(finalPl);
    }
  }

  if (vpaSubIdx !== -1) {
    const sh = nextRows[vpaSubIdx].map((c) => normalizeText(String(c ?? '')));
    const vpaC = sh.findIndex((h) => h.startsWith('vpa'));
    const vpdC = sh.findIndex((h) => h.startsWith('vpd'));
    const resC = sh.findIndex((h) => h.includes('resultado'));
    for (let r = vpaSubIdx + 1; r < nextRows.length; r++) {
      const row = nextRows[r];
      const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));
      if (joined.includes('vpa - variac') || joined.includes('aumentativ')) {
        if (vpaC !== -1) row[vpaC] = fmtPtBr(ledger.revenuesTotal);
        if (resC !== -1) row[resC] = fmtPtBr(ledger.revenuesTotal);
      } else if (joined.includes('vpd - variac') || joined.includes('diminutiv')) {
        if (vpdC !== -1) row[vpdC] = fmtPtBr(ledger.expensesTotal);
        if (resC !== -1) row[resC] = fmtPtBr(-ledger.expensesTotal);
      } else if (joined.includes('resultado patrimonial')) {
        if (vpaC !== -1) row[vpaC] = fmtPtBr(ledger.revenuesTotal);
        if (vpdC !== -1) row[vpdC] = fmtPtBr(ledger.expensesTotal);
        if (resC !== -1) row[resC] = fmtPtBr(result);
      }
    }
  }

  return { ...sheet, rows: nextRows };
}

function reconcileDfc(sheet: ParsedSheet, ledger: LedgerIndex): ParsedSheet {
  const hLow = sheet.headers.map(normalizeText);
  const codeIdx = hLow.findIndex((h) => /^cod|codigo/.test(h));
  const descIdx = hLow.findIndex((h) => /descri|conta/.test(h));
  const valIdx = hLow.findIndex((h) => /\(r\$\)|valor|202\d|saldo/.test(h));

  if (valIdx === -1 || !colNeedsReconciliation(sheet.rows, valIdx)) return sheet;

  // Compute exact direct cash-flow buckets from cash (1.1.1.*) journal transactions
  let opClients = 0;
  let opYield = 0;
  let opProLabore = 0;
  let opInss = 0;
  let opContabil = 0;
  let opOutros = 0;
  let invAcq = 0;
  let finCapital = 0;
  let finMutuo = 0;
  let finRetirada = 0;

  for (const tx of ledger.txs) {
    const dCash = tx.dCode.startsWith('1.1.1.');
    const cCash = tx.cCode.startsWith('1.1.1.');
    if (dCash === cCash) continue; // Ignore internal transfers between C/C and RDB or non-cash entries

    const signed = dCash ? tx.amount : -tx.amount;
    const other = dCash ? tx.cCode : tx.dCode;
    const hist = normalizeText(tx.history);

    if (other.startsWith('2.3.1')) {
      finCapital += signed;
    } else if (other.startsWith('2.1.1.03') || hist.includes('mutuo') || hist.includes('emprestimo')) {
      finMutuo += signed;
    } else if (other.startsWith('1.1.2')) {
      finRetirada += signed;
    } else if (other.startsWith('1.2') || other.startsWith('1.1.3')) {
      invAcq += signed;
    } else if (other.startsWith('3.')) {
      if (hist.includes('rdb') || hist.includes('rendimento') || hist.includes('aplicac') || other.startsWith('3.2')) {
        opYield += signed;
      } else {
        opClients += signed;
      }
    } else if (other.startsWith('4.')) {
      if (hist.includes('inss') || hist.includes('darf') || hist.includes('previd')) {
        opInss += signed;
      } else if (hist.includes('pro-labore') || hist.includes('pro labore')) {
        opProLabore += signed;
      } else if (hist.includes('contab') || hist.includes('assessoria') || hist.includes('honorario')) {
        opContabil += signed;
      } else {
        opOutros += signed;
      }
    }
  }

  const opNet = opClients + opYield + opProLabore + opInss + opContabil + opOutros;
  const invNet = invAcq;
  const finNet = finCapital + finMutuo + finRetirada;
  const varTotal = opNet + invNet + finNet;

  let initialCash = 0;
  for (const r of sheet.rows) {
    const joined = normalizeText(r.map((c) => String(c ?? '')).join(' '));
    if (joined.includes('saldo inicial')) {
      const existingInit = parseCellNumber(r[valIdx]);
      if (existingInit !== null && Math.abs(existingInit) > 0.001) {
        initialCash = existingInit;
      }
      break;
    }
  }
  const finalCash = initialCash + varTotal;

  const nextRows = sheet.rows.map((r) => {
    const row = [...r];
    const code = codeIdx !== -1 ? String(row[codeIdx] ?? '').trim() : '';
    const desc = descIdx !== -1 ? normalizeText(String(row[descIdx] ?? '')) : '';
    const joined = normalizeText(row.map((c) => String(c ?? '')).join(' '));

    if (code === '1') row[valIdx] = fmtPtBr(opNet);
    else if (code === '1.1') row[valIdx] = fmtPtBr(opClients);
    else if (code === '1.2') row[valIdx] = fmtPtBr(opYield);
    else if (code === '1.3') row[valIdx] = fmtPtBr(opProLabore);
    else if (code === '1.4') row[valIdx] = fmtPtBr(opInss);
    else if (code === '1.5') row[valIdx] = fmtPtBr(opContabil + opOutros);
    else if (code === '2') row[valIdx] = fmtPtBr(invNet);
    else if (code === '2.1') row[valIdx] = fmtPtBr(invAcq);
    else if (code === '3') row[valIdx] = fmtPtBr(finNet);
    else if (code === '3.1') row[valIdx] = fmtPtBr(finCapital);
    else if (code === '3.2') row[valIdx] = fmtPtBr(finMutuo);
    else if (code === '3.3') row[valIdx] = fmtPtBr(finRetirada);
    else if (joined.includes('caixa liquido das atividades operacionais')) row[valIdx] = fmtPtBr(opNet);
    else if (joined.includes('caixa liquido das atividades de investimento')) row[valIdx] = fmtPtBr(invNet);
    else if (joined.includes('caixa liquido das atividades de financiamento')) row[valIdx] = fmtPtBr(finNet);
    else if (joined.includes('variacao liquida de caixa')) row[valIdx] = fmtPtBr(varTotal);
    else if (joined.includes('saldo final de caixa')) row[valIdx] = fmtPtBr(finalCash || ledger.cashTotal);
    else if (desc.includes('saldo inicial') || joined.includes('saldo inicial')) row[valIdx] = fmtPtBr(initialCash);
    else if (desc.includes('recebimentos de clientes')) row[valIdx] = fmtPtBr(opClients);
    else if (desc.includes('rendimentos') || desc.includes('rdb')) row[valIdx] = fmtPtBr(opYield);
    else if (desc.includes('pro-labore') || desc.includes('pro labore')) row[valIdx] = fmtPtBr(opProLabore);
    else if (desc.includes('inss') || desc.includes('impostos')) row[valIdx] = fmtPtBr(opInss);
    else if (desc.includes('contabeis') || desc.includes('despesas gerais')) row[valIdx] = fmtPtBr(opContabil + opOutros);

    return row;
  });

  return { ...sheet, rows: nextRows };
}

/**
 * Safety-net reconciler: if formula evaluation or uncached Excel exports leave
 * summary sheets (Balancete, Balanço Patrimonial, Balanço Financeiro, DRE, DVP, DFC)
 * completely zeroed/blank while Lançamentos & Extrato have real entries,
 * deterministically computes those empty numeric columns without altering non-zero cells.
 */
export function reconcileWorkbookSheets(sheets: ParsedSheet[]): ParsedSheet[] {
  const ledger = buildLedgerIndex(sheets);
  if (!ledger) return sheets;

  return sheets.map((sheet) => {
    const low = normalizeText(sheet.name);
    if (low.includes('balancete')) {
      return reconcileBalancete(sheet, ledger);
    }
    if (low.includes('balanco patrimonial') || low === 'balanco') {
      return reconcileBalancoPatrimonial(sheet, ledger);
    }
    if (low.includes('financeiro')) {
      return reconcileFinanceiro(sheet, ledger);
    }
    if (low.includes('despesa') || low.includes('receita') || low === 'dre' || low.includes('resultado')) {
      return reconcileDespesasOuDre(sheet, ledger);
    }
    if (low.includes('dvp') || low.includes('variacoes patrimoniais')) {
      return reconcileDvp(sheet, ledger);
    }
    if (low.includes('dfc') || low.includes('fluxo')) {
      return reconcileDfc(sheet, ledger);
    }
    return sheet;
  });
}
