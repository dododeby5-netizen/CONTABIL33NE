import { CompanyMetadata, ParsedSheet, SignerInfo } from '../types/accounting';
import { parseFlexNumber, round2 } from '../utils/numberFormat';

export interface PlanAccount {
  code: string;
  level: number;
  name: string;
  accountType: string;
  nature: string;
  classification: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  debitCode: string;
  debitName: string;
  creditCode: string;
  creditName: string;
  counterparty: string;
  method: string;
  history: string;
  amount: number;
  status: string;
}

export interface AccountBalance {
  code: string;
  level: number;
  name: string;
  debits: number;
  credits: number;
  balance: number;
  side: 'D' | 'C' | '—';
  debitCount: number;
  creditCount: number;
}

export interface ExpenseAccountSummary {
  code: string;
  groupName: string;
  name: string;
  count: number;
  method: string;
  amount: number;
  percentage: number;
}

export interface CashFlowBreakdown {
  customerReceipts: number;
  financialIncome: number;
  proLaborePaid: number;
  inssPaid: number;
  accountingPaid: number;
  otherOperationalCash: number;
  operatingTotal: number;
  investingAcquisitions: number;
  investingTotal: number;
  capitalPaidIn: number;
  shareholderLoanIn: number;
  shareholderWithdrawals: number;
  otherFinancingCash: number;
  financingTotal: number;
  netChange: number;
  initialCash: number;
  finalCash: number;
}

export interface PartnerSummary {
  accountCode: string;
  name: string;
  category: 'reembolso' | 'mutuo' | 'adiantamento';
  amount: number;
}

export interface AccountingTruth {
  company: CompanyMetadata;
  signers: SignerInfo[];
  planAccounts: Map<string, PlanAccount>;
  ledgerEntries: LedgerEntry[];
  ledgerTotalDebits: number;
  ledgerTotalCredits: number;
  doubleEntryBalanced: boolean;
  accountBalances: Map<string, AccountBalance>;
  cashAccounts: AccountBalance[];
  totalCash: number;
  currentAssets: number;
  nonCurrentAssets: number;
  totalAssets: number;
  currentLiabilities: number;
  shareholderLiabilitiesTotal: number;
  shareholderAdvancesTotal: number;
  shareholderNetPosition: number;
  socialLiabilitiesTotal: number;
  cardAndBankLiabilitiesTotal: number;
  thirdPartyBankLoansTotal: number;
  creditCardLiabilitiesTotal: number;
  shareCapital: number;
  accumulatedResults: number;
  netIncome: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
  dre: {
    grossRevenue: number;
    deductions: number;
    netRevenue: number;
    costs: number;
    grossProfit: number;
    expensesByAccount: ExpenseAccountSummary[];
    totalOperatingExpenses: number;
    ebit: number;
    financialResult: number;
    ebt: number;
    taxes: number;
    netIncome: number;
  };
  activatedAcquisitions: ExpenseAccountSummary[];
  totalActivatedAcquisitions: number;
  totalResourcesDeployed: number;
  dfc: CashFlowBreakdown;
  partnerItems: PartnerSummary[];
  pendingDocuments: LedgerEntry[];
  monthSpan: number;
}

const CODE_REGEX = /^\d+(?:\.\d+)*$/;

function normalizeText(value: unknown): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function findSheetByPattern(sheets: ParsedSheet[], pattern: RegExp): ParsedSheet | undefined {
  return sheets.find((s) => pattern.test(s.name));
}

function parsePlanAccounts(sheet?: ParsedSheet): Map<string, PlanAccount> {
  const map = new Map<string, PlanAccount>();
  if (!sheet) return map;

  const normHeaders = sheet.headers.map((h) => normalizeText(h).toLowerCase());
  const nameColIdx = normHeaders.findIndex((h) => /descri[çc][ãa]o|conta\s+cont[áa]bil|nomenclatura/i.test(h));
  const resolvedNameCol = nameColIdx >= 0 ? nameColIdx : 4;
  const typeColIdx = normHeaders.findIndex((h) => /^tipo$/i.test(h));
  const groupColIdx = normHeaders.findIndex((h) => /grupo|classe|classifica/i.test(h));
  const natureColIdx = normHeaders.findIndex((h) => /natureza/i.test(h));

  for (const row of sheet.rows) {
    const code = normalizeText(row[0]);
    if (!CODE_REGEX.test(code)) continue;
    const levelVal = parseInt(normalizeText(row[1]), 10);
    const level = Number.isFinite(levelVal) ? levelVal : code.split('.').length;
    const candidateName = normalizeText(row[resolvedNameCol]) || normalizeText(row[2]);
    if (!candidateName) continue;
    map.set(code, {
      code,
      level,
      name: candidateName,
      accountType: normalizeText(row[typeColIdx >= 0 ? typeColIdx : 2]),
      nature: normalizeText(row[natureColIdx >= 0 ? natureColIdx : 5]),
      classification: normalizeText(row[groupColIdx >= 0 ? groupColIdx : 3]),
    });
  }
  return map;
}

function resolveLedgerColumns(headers: string[]) {
  const norm = headers.map((h) => normalizeText(h).toLowerCase());
  const findCol = (re: RegExp, fallback: number): number => {
    const idx = norm.findIndex((h) => re.test(h));
    return idx >= 0 ? idx : fallback;
  };
  return {
    idCol: findCol(/^(n[ºo°]?|id|lan[çc])/, 0),
    dateCol: findCol(/data/, 1),
    debitCodeCol: findCol(/d[ée]bito|c[óo]d.*d/, 2),
    debitNameCol: findCol(/conta\s*devedora|nome.*d/, 3),
    creditCodeCol: findCol(/cr[ée]dito|c[óo]d.*c/, 4),
    creditNameCol: findCol(/conta\s*credora|nome.*c/, 5),
    partyCol: findCol(/favorecido|fornecedor|parte|cliente/, 6),
    methodCol: findCol(/forma|meio|origem|pagamento/, 7),
    historyCol: findCol(/hist[óo]rico|descri[çc][ãa]o/, 8),
    amountCol: findCol(/valor/, 9),
    statusCol: findCol(/status|comprov|situa/, 10),
  };
}

function parseLedgerEntries(sheet?: ParsedSheet): LedgerEntry[] {
  if (!sheet) return [];
  const cols = resolveLedgerColumns(sheet.headers);
  const entries: LedgerEntry[] = [];

  for (const row of sheet.rows) {
    const debitCode = normalizeText(row[cols.debitCodeCol]);
    const creditCode = normalizeText(row[cols.creditCodeCol]);
    const amount = round2(parseFlexNumber(row[cols.amountCol]));
    if ((!CODE_REGEX.test(debitCode) && !CODE_REGEX.test(creditCode)) || amount <= 0) {
      continue;
    }

    entries.push({
      id: normalizeText(row[cols.idCol]) || String(entries.length + 1),
      date: normalizeText(row[cols.dateCol]),
      debitCode,
      debitName: normalizeText(row[cols.debitNameCol]),
      creditCode,
      creditName: normalizeText(row[cols.creditNameCol]),
      counterparty: normalizeText(row[cols.partyCol]),
      method: normalizeText(row[cols.methodCol]),
      history: normalizeText(row[cols.historyCol]),
      amount,
      status: normalizeText(row[cols.statusCol]) || 'Comprovado',
    });
  }
  return entries;
}

export function extractCompanyMetadata(sheets: ParsedSheet[], fileName: string): CompanyMetadata {
  const allBannerText = sheets.flatMap((s) => s.bannerLines || []);
  let companyName = '';
  let cnpj = '';
  let period = '';
  let address = '';
  let cnae = '';
  let openingDate = '';
  let cityState = '';
  let locationDate = '';

  for (const line of allBannerText) {
    const clean = normalizeText(line);
    if (!clean) continue;
    if (!companyName && !/^CNPJ/i.test(clean) && !/PLANO DE CONTAS|LIVRO RAZ|BALANCETE|FLUXO|DRE|BALAN[ÇC]O|DEMONSTRATIVO|CONTROLE/i.test(clean)) {
      if (/LTDA|S\.?A\.?|ME|EPP|EIRELI|SLU|REPRESENTA|COM[ÉE]RCIO|SERVI[ÇC]O/i.test(clean) || clean === clean.toUpperCase()) {
        companyName = clean;
      }
    }
    const cnpjMatch = clean.match(/CNPJ:\s*([\d./-]+)/i);
    if (cnpjMatch && !cnpj) cnpj = cnpjMatch[1];

    const periodMatch = clean.match(/Per[íi]odo:\s*([^|]+?)(?:\||Moeda|Regime|Contabilidade|$)/i);
    if (periodMatch && !period) period = normalizeText(periodMatch[1]);

    const cnaeMatch = clean.match(/CNAE:\s*([^|]+)/i);
    if (cnaeMatch && !cnae) cnae = normalizeText(cnaeMatch[1]);

    const openMatch = clean.match(/Abertura:\s*([^|]+)/i);
    if (openMatch && !openingDate) openingDate = normalizeText(openMatch[1]);

    const addrParts = clean.split('|').map((p) => p.trim());
    for (const part of addrParts) {
      if (!address && /(Av\.|Rua|Rod\.|Trav\.|Alameda|Sala|CEP|Fortaleza|S[ãa]o Paulo)/i.test(part)) {
        address = part;
      }
    }
  }

  for (const sheet of sheets) {
    for (const row of sheet.rows) {
      for (const cell of row) {
        const text = normalizeText(cell);
        if (!text) continue;
        const locMatch = text.match(/^([A-Za-zÀ-ú\s]+\/[A-Z]{2}),\s*\d{1,2}\s+de\s+[A-Za-zÀ-ú]+\s+de\s+\d{4}\.?$/i);
        if (locMatch) {
          locationDate = text.replace(/\.$/, '');
          cityState = locMatch[1].trim();
        }
      }
    }
  }

  return {
    companyName: companyName || fileName.replace(/\.(xlsx|xls|csv)$/i, ''),
    cnpj,
    period: period || 'Período Atual',
    address,
    cnae,
    openingDate,
    cityState: cityState || 'Fortaleza/CE',
    locationDate,
  };
}

export function extractDynamicSigners(sheets: ParsedSheet[]): SignerInfo[] {
  for (const sheet of sheets) {
    const rows = sheet.rows;
    for (let i = 0; i < rows.length - 2; i++) {
      const joinedDoc = rows[i + 1].map(normalizeText).join(' ');
      if (!/(CPF:|CRC-)/i.test(joinedDoc)) continue;

      const signers: SignerInfo[] = [];
      for (let col = 0; col < Math.max(rows[i].length, rows[i + 1].length, rows[i + 2].length); col++) {
        const name = normalizeText(rows[i][col]);
        const doc = normalizeText(rows[i + 1][col]);
        const role = normalizeText(rows[i + 2][col]);
        if (!name || (!doc && !role)) continue;
        if (!signers.some((s) => s.name === name)) {
          signers.push({ name, document: doc, role });
        }
      }
      if (signers.length >= 1) return signers;
    }
  }
  return [];
}

function getNaturalBalance(code: string, debits: number, credits: number): { balance: number; side: 'D' | 'C' | '—' } {
  const isDebitNormal = code.startsWith('1') || code.startsWith('4');
  const raw = round2(isDebitNormal ? debits - credits : credits - debits);
  if (Math.abs(raw) < 0.005) return { balance: 0, side: '—' };
  const side: 'D' | 'C' = isDebitNormal ? (raw >= 0 ? 'D' : 'C') : (raw >= 0 ? 'C' : 'D');
  return { balance: round2(raw), side };
}

function buildAccountBalances(
  plan: Map<string, PlanAccount>,
  entries: LedgerEntry[],
  priorBalances?: Map<string, number>
): Map<string, AccountBalance> {
  const map = new Map<string, AccountBalance>();

  const ensureAccount = (code: string, fallbackName = ''): AccountBalance => {
    const existing = map.get(code);
    if (existing) {
      if (!existing.name && fallbackName) existing.name = fallbackName;
      return existing;
    }
    const planInfo = plan.get(code);
    const acc: AccountBalance = {
      code,
      level: planInfo?.level ?? code.split('.').length,
      name: planInfo?.name || fallbackName || code,
      debits: 0,
      credits: 0,
      balance: 0,
      side: '—',
      debitCount: 0,
      creditCount: 0,
    };
    map.set(code, acc);
    return acc;
  };

  for (const p of plan.values()) {
    ensureAccount(p.code, p.name);
  }

  for (const entry of entries) {
    if (entry.debitCode) {
      const acc = ensureAccount(entry.debitCode, entry.debitName);
      acc.debits = round2(acc.debits + entry.amount);
      acc.debitCount += 1;
    }
    if (entry.creditCode) {
      const acc = ensureAccount(entry.creditCode, entry.creditName);
      acc.credits = round2(acc.credits + entry.amount);
      acc.creditCount += 1;
    }
  }

  // Prior closing balances may reference analytical accounts that are not in
  // the chart of accounts sheet and have no ledger entries this period
  // (e.g. 2.3.2.01 accumulated results). Ensure they exist so the opening
  // balance is not silently dropped.
  if (priorBalances) {
    for (const code of priorBalances.keys()) {
      ensureAccount(code);
    }
  }

  // Aggregate analytical accounts upward to parent prefixes
  const analyticalCodes = Array.from(map.keys()).filter((code) => {
    const hasChild = Array.from(map.keys()).some((other) => other !== code && other.startsWith(`${code}.`));
    return !hasChild;
  });

  if (priorBalances && priorBalances.size > 0) {
    for (const code of analyticalCodes) {
      const prior = priorBalances.get(code);
      if (!prior) continue;
      const acc = map.get(code)!;
      if (prior > 0) {
        acc.debits = round2(acc.debits + prior);
      } else {
        acc.credits = round2(acc.credits + Math.abs(prior));
      }
    }
  }

  const parentCodes = Array.from(map.keys()).filter((code) =>
    analyticalCodes.some((child) => child !== code && child.startsWith(`${code}.`))
  );

  for (const parentCode of parentCodes) {
    const parent = map.get(parentCode)!;
    let sumD = 0;
    let sumC = 0;
    let dCount = 0;
    let cCount = 0;
    for (const childCode of analyticalCodes) {
      if (childCode.startsWith(`${parentCode}.`)) {
        const child = map.get(childCode)!;
        sumD = round2(sumD + child.debits);
        sumC = round2(sumC + child.credits);
        dCount += child.debitCount;
        cCount += child.creditCount;
      }
    }
    parent.debits = sumD;
    parent.credits = sumC;
    parent.debitCount = dCount;
    parent.creditCount = cCount;
  }

  for (const acc of map.values()) {
    const nat = getNaturalBalance(acc.code, acc.debits, acc.credits);
    acc.balance = nat.balance;
    acc.side = nat.side;
  }

  return map;
}

function extractPriorBalancesFromBalancete(sheets: ParsedSheet[]): Map<string, number> {
  const priorMap = new Map<string, number>();
  for (const sheet of sheets) {
    const isBalancete =
      /balancete/i.test(sheet.name) ||
      sheet.rows.some((r) => r.some((c) => /balancete\s+de\s+verifica/i.test(String(c ?? ''))));
    if (!isBalancete) continue;

    let codeCol = -1;
    let priorCol = -1;
    let headerIdx = -1;
    for (let r = 0; r < sheet.rows.length; r++) {
      const row = sheet.rows[r];
      const cIdx = row.findIndex((c) => /^c[oó]digo$/i.test(String(c ?? '').trim()));
      const pIdx = row.findIndex((c) => /saldo\s+anterior/i.test(String(c ?? '').trim()));
      if (cIdx !== -1 && pIdx !== -1) {
        codeCol = cIdx;
        priorCol = pIdx;
        headerIdx = r;
        break;
      }
    }
    if (headerIdx === -1) continue;

    for (let r = headerIdx + 1; r < sheet.rows.length; r++) {
      const row = sheet.rows[r];
      const code = String(row[codeCol] ?? '').trim();
      if (!/^\d+(\.\d+)+$/.test(code)) continue;
      const rawVal = row[priorCol];
      if (rawVal === null || rawVal === undefined || rawVal === '') continue;
      const num =
        typeof rawVal === 'number'
          ? rawVal
          : Number(
              String(rawVal)
                .replace(/R\$\s*/gi, '')
                .replace(/\./g, '')
                .replace(',', '.')
                .trim()
            );
      if (Number.isFinite(num) && num !== 0) {
        priorMap.set(code, round2(num));
      }
    }
    if (priorMap.size > 0) break;
  }
  return priorMap;
}

function summarizeCashFlow(
  entries: LedgerEntry[],
  totalCashBalance: number,
  initialCash = 0
): CashFlowBreakdown {
  let customerReceipts = 0;
  let financialIncome = 0;
  let proLaborePaid = 0;
  let inssPaid = 0;
  let accountingPaid = 0;
  let otherOperationalCash = 0;
  let investingAcquisitions = 0;
  let capitalPaidIn = 0;
  let shareholderLoanIn = 0;
  let shareholderWithdrawals = 0;
  let otherFinancingCash = 0;

  const isCash = (code: string) => code.startsWith('1.1.1');

  for (const e of entries) {
    const dCash = isCash(e.debitCode);
    const cCash = isCash(e.creditCode);
    if (dCash && cCash) continue; // Internal transfer between cash/RDB accounts
    if (!dCash && !cCash) continue;

    const sign = dCash ? 1 : -1;
    const signed = round2(sign * e.amount);
    const other = dCash ? e.creditCode : e.debitCode;
    const histUpper = `${e.history} ${e.method}`.toUpperCase();

    if (other.startsWith('3.1')) {
      customerReceipts = round2(customerReceipts + signed);
    } else if (other.startsWith('3.2')) {
      financialIncome = round2(financialIncome + signed);
    } else if (other === '2.1.2.01' || other === '4.1.1.02') {
      inssPaid = round2(inssPaid + signed);
    } else if (other === '2.1.2.02' || other === '4.1.1.01') {
      proLaborePaid = round2(proLaborePaid + signed);
    } else if (histUpper.includes('DARF')) {
      inssPaid = round2(inssPaid + signed);
    } else if (histUpper.includes('PRÓ-LABORE') || histUpper.includes('PRO-LABORE')) {
      proLaborePaid = round2(proLaborePaid + signed);
    } else if (other === '4.1.2.01') {
      accountingPaid = round2(accountingPaid + signed);
    } else if (other.startsWith('4.') || other.startsWith('2.1.4')) {
      otherOperationalCash = round2(otherOperationalCash + signed);
    } else if (other.startsWith('1.1.3') || other.startsWith('1.2')) {
      investingAcquisitions = round2(investingAcquisitions + signed);
    } else if (other.startsWith('2.3.1')) {
      capitalPaidIn = round2(capitalPaidIn + signed);
    } else if (other === '2.1.1.03') {
      shareholderLoanIn = round2(shareholderLoanIn + signed);
    } else if (other.startsWith('1.1.2')) {
      shareholderWithdrawals = round2(shareholderWithdrawals + signed);
    } else if (other.startsWith('2.1.1') || other.startsWith('2.1.3')) {
      otherFinancingCash = round2(otherFinancingCash + signed);
    } else {
      otherOperationalCash = round2(otherOperationalCash + signed);
    }
  }

  const operatingTotal = round2(
    customerReceipts + financialIncome + proLaborePaid + inssPaid + accountingPaid + otherOperationalCash
  );
  const investingTotal = round2(investingAcquisitions);
  const financingTotal = round2(
    capitalPaidIn + shareholderLoanIn + shareholderWithdrawals + otherFinancingCash
  );
  const netChange = round2(operatingTotal + investingTotal + financingTotal);
  const finalCash = entries.length > 0 ? round2(initialCash + netChange) : totalCashBalance;

  return {
    customerReceipts,
    financialIncome,
    proLaborePaid,
    inssPaid,
    accountingPaid,
    otherOperationalCash,
    operatingTotal,
    investingAcquisitions,
    investingTotal,
    capitalPaidIn,
    shareholderLoanIn,
    shareholderWithdrawals,
    otherFinancingCash,
    financingTotal,
    netChange,
    initialCash,
    finalCash,
  };
}

function estimatePeriodMonths(periodText: string): number {
  const dates = Array.from(periodText.matchAll(/(\d{2})\/(\d{2})\/(\d{4})/g)).map((m) => ({
    day: Number(m[1]),
    month: Number(m[2]),
    year: Number(m[3]),
  }));
  if (dates.length >= 2) {
    const start = dates[0];
    const end = dates[dates.length - 1];
    const months = (end.year - start.year) * 12 + (end.month - start.month) + 1;
    return Math.max(1, months);
  }
  return 1;
}

function inferGroupName(code: string, accountName: string): string {
  if (code.startsWith('4.1.1')) return 'Administração';
  if (code.startsWith('4.1.2')) return 'Administrativas';
  if (code.startsWith('4.2')) return 'Comerciais e Viagens';
  if (code.startsWith('1.1.3')) return 'Estoques / Mostruário';
  if (code.startsWith('1.2')) return 'Imobilizado';
  return accountName.split(' ')[0] || 'Geral';
}

function collectGroupMethod(entries: LedgerEntry[], code: string): string {
  const methods = Array.from(
    new Set(
      entries
        .filter((e) => e.debitCode === code)
        .map((e) => e.method)
        .filter(Boolean)
    )
  );
  if (methods.length === 0) return 'Razão Contábil';
  if (methods.length === 1) return methods[0];
  if (methods.some((m) => /CART[ÃA]O/i.test(m)) && methods.some((m) => /WEL/i.test(m))) {
    return 'Reemb. Well / Cartão PJ';
  }
  if (methods.every((m) => /[ÍI]CARO/i.test(m))) return 'Reembolso Ícaro';
  if (methods.every((m) => /WEL/i.test(m))) return 'Reembolso Welington';
  return methods.slice(0, 2).join(' / ');
}

export function computeAccountingTruth(
  sheets: ParsedSheet[],
  fileName: string,
  priorBalances?: Map<string, number>
): AccountingTruth {
  const plan = parsePlanAccounts(findSheetByPattern(sheets, /plano\s*de\s*contas/i));
  const ledgerSheet = findSheetByPattern(sheets, /raz[ãa]o|di[aá]rio/i);
  const ledgerEntries = parseLedgerEntries(ledgerSheet);
  const company = extractCompanyMetadata(sheets, fileName);
  const signers = extractDynamicSigners(sheets);

  const ledgerTotalDebits = round2(ledgerEntries.reduce((acc, e) => acc + e.amount, 0));
  const ledgerTotalCredits = ledgerTotalDebits;
  const doubleEntryBalanced = ledgerEntries.every((e) => Boolean(e.debitCode && e.creditCode));

  const accountBalances = buildAccountBalances(plan, ledgerEntries, priorBalances);

  const leafAccounts = Array.from(accountBalances.values()).filter(
    (acc) => !Array.from(accountBalances.keys()).some((other) => other !== acc.code && other.startsWith(`${acc.code}.`))
  );

  // DRE
  const grossRevenue = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('3.1'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const deductions = 0;
  const netRevenue = round2(grossRevenue - deductions);
  const costs = 0;
  const grossProfit = round2(netRevenue - costs);

  const activeExpenseAccounts = leafAccounts
    .filter((a) => a.code.startsWith('4.') && a.level >= 4)
    .sort((a, b) => a.code.localeCompare(b.code));

  const totalOperatingExpenses = round2(
    activeExpenseAccounts.reduce((s, a) => s + Math.max(0, a.balance), 0)
  );

  const expensesByAccount: ExpenseAccountSummary[] = activeExpenseAccounts
    .filter((a) => Math.abs(a.balance) > 0 || a.debitCount > 0 || a.code === '4.1.1.02')
    .map((a) => ({
      code: a.code,
      groupName: inferGroupName(a.code, a.name),
      name: a.name,
      count: a.debitCount,
      method: collectGroupMethod(ledgerEntries, a.code),
      amount: round2(a.balance),
      percentage: totalOperatingExpenses > 0 ? round2((a.balance / totalOperatingExpenses) * 1000) / 10 : 0,
    }));

  const ebit = round2(grossProfit - totalOperatingExpenses);
  const financialResult = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('3.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const ebt = round2(ebit + financialResult);
  const taxes = 0;
  const netIncome = round2(ebt - taxes);

  // Activated acquisitions (1.1.3* & 1.2.*)
  const activeAssetLeaves = leafAccounts
    .filter((a) => (a.code.startsWith('1.1.3') || a.code.startsWith('1.2')) && a.balance > 0)
    .sort((a, b) => a.code.localeCompare(b.code));
  const totalActivatedAcquisitions = round2(
    activeAssetLeaves.reduce((s, a) => s + a.balance, 0)
  );
  const activatedAcquisitions: ExpenseAccountSummary[] = activeAssetLeaves.map((a) => ({
    code: a.code,
    groupName: inferGroupName(a.code, a.name),
    name: a.name,
    count: a.debitCount,
    method: collectGroupMethod(ledgerEntries, a.code),
    amount: round2(a.balance),
    percentage: totalActivatedAcquisitions > 0 ? round2((a.balance / totalActivatedAcquisitions) * 1000) / 10 : 0,
  }));

  const totalResourcesDeployed = round2(totalOperatingExpenses + totalActivatedAcquisitions);

  // Balance Sheet
  const cashAccounts = leafAccounts
    .filter((a) => a.code.startsWith('1.1.1'))
    .sort((a, b) => a.code.localeCompare(b.code));
  const totalCash = round2(cashAccounts.reduce((s, a) => s + a.balance, 0));

  const currentAssets = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('1.1'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const nonCurrentAssets = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('1.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const totalAssets = round2(currentAssets + nonCurrentAssets);

  const currentLiabilities = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.1'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const shareholderLiabilitiesTotal = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.1.1'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const shareholderAdvancesTotal = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('1.1.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const shareholderNetPosition = round2(shareholderLiabilitiesTotal - shareholderAdvancesTotal);
  const socialLiabilitiesTotal = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.1.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const creditCardLiabilitiesTotal = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.1.3'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const thirdPartyBankLoansTotal = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.1.5') || a.code.startsWith('2.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const cardAndBankLiabilitiesTotal = round2(creditCardLiabilitiesTotal + thirdPartyBankLoansTotal);

  const shareCapital = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.3.1'))
      .reduce((s, a) => s + a.balance, 0)
  );
  // Accumulated results from prior periods (2.3.2.*, e.g. prejuízos
  // acumulados carried in via the previous closing). Credit-normal group,
  // so a debit balance (accumulated loss) is negative here.
  const accumulatedResults = round2(
    leafAccounts
      .filter((a) => a.code.startsWith('2.3.2'))
      .reduce((s, a) => s + a.balance, 0)
  );
  const totalEquity = round2(shareCapital + accumulatedResults + netIncome);
  const totalLiabilitiesAndEquity = round2(currentLiabilities + totalEquity);

  // DFC
  let initialCash = 0;
  if (priorBalances) {
    for (const [code, val] of priorBalances.entries()) {
      if (code.startsWith('1.1.1.')) {
        initialCash = round2(initialCash + val);
      }
    }
  }
  const dfc = summarizeCashFlow(ledgerEntries, totalCash, initialCash);

  // Partners list
  const partnerItems: PartnerSummary[] = [
    ...leafAccounts
      .filter((a) => a.code.startsWith('2.1.1') && Math.abs(a.balance) > 0)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((a) => ({
        accountCode: a.code,
        name: a.name,
        category: (/m[úu]tuo|empr[ée]stimo/i.test(a.name) ? 'mutuo' : 'reembolso') as 'reembolso' | 'mutuo',
        amount: round2(a.balance),
      })),
    ...leafAccounts
      .filter((a) => a.code.startsWith('1.1.2') && Math.abs(a.balance) > 0)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((a) => ({
        accountCode: a.code,
        name: a.name,
        category: 'adiantamento' as const,
        amount: round2(-a.balance),
      })),
  ];

  const pendingDocuments = ledgerEntries.filter((e) =>
    /pendente|sem nf|a anexar|aguardando/i.test(e.status)
  );

  return {
    company,
    signers,
    planAccounts: plan,
    ledgerEntries,
    ledgerTotalDebits,
    ledgerTotalCredits,
    doubleEntryBalanced,
    accountBalances,
    cashAccounts,
    totalCash,
    currentAssets,
    nonCurrentAssets,
    totalAssets,
    currentLiabilities,
    shareholderLiabilitiesTotal,
    shareholderAdvancesTotal,
    shareholderNetPosition,
    socialLiabilitiesTotal,
    cardAndBankLiabilitiesTotal,
    thirdPartyBankLoansTotal,
    creditCardLiabilitiesTotal,
    shareCapital,
    accumulatedResults,
    netIncome,
    totalEquity,
    totalLiabilitiesAndEquity,
    dre: {
      grossRevenue,
      deductions,
      netRevenue,
      costs,
      grossProfit,
      expensesByAccount,
      totalOperatingExpenses,
      ebit,
      financialResult,
      ebt,
      taxes,
      netIncome,
    },
    activatedAcquisitions,
    totalActivatedAcquisitions,
    totalResourcesDeployed,
    dfc,
    partnerItems,
    pendingDocuments,
    monthSpan: estimatePeriodMonths(company.period),
  };
}
