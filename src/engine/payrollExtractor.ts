import { PayrollSlipData, SignerInfo } from '../types/accounting';
import { LedgerEntry } from './accountingTruth';
import { round2 } from '../utils/numberFormat';

function normalizeAlpha(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

function matchSigner(text: string, signers: SignerInfo[]): SignerInfo | undefined {
  const norm = normalizeAlpha(text);
  for (const s of signers) {
    if (/CONTADOR|CRC/i.test(`${s.role} ${s.document}`)) continue;
    const tokens = normalizeAlpha(s.name)
      .split(/\s+/)
      .filter((t) => t.length >= 4 && !['FILHO', 'JUNIOR', 'NETO', 'SOCIO'].includes(t));
    if (tokens.some((tok) => norm.includes(tok))) {
      return s;
    }
  }
  return undefined;
}

function extractCompetence(history: string, fallbackDate: string): string {
  const match = history.match(/COMPET[ÊE]NCIA\s+([A-Za-zÀ-ú]+\/\d{4})/i);
  if (match) {
    const raw = match[1].toLowerCase();
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  const dateParts = fallbackDate.split('/');
  if (dateParts.length === 3) {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
    ];
    const mIdx = parseInt(dateParts[1], 10) - 1;
    if (mIdx >= 0 && mIdx < 12) return `${months[mIdx]}/${dateParts[2]}`;
  }
  return fallbackDate || 'Período Atual';
}

export function extractPayrollSlips(
  entries: LedgerEntry[],
  signers: SignerInfo[]
): PayrollSlipData[] {
  const grossEntries = entries.filter(
    (e) =>
      e.debitCode === '4.1.1.01' ||
      (e.creditCode === '2.1.2.02' && /PR[ÓO]-LABORE.*BRUTO|APROPRIA[ÇC][ÃA]O/i.test(e.history))
  );

  if (grossEntries.length === 0) return [];

  const inssEntries = entries.filter(
    (e) =>
      (e.debitCode === '2.1.2.02' && e.creditCode === '2.1.2.01') ||
      (/RETEN[ÇC][ÃA]O.*INSS/i.test(e.history) && /PR[ÓO]-LABORE/i.test(e.history))
  );

  const payoutEntries = entries.filter(
    (e) =>
      e.debitCode === '2.1.2.02' &&
      e.creditCode.startsWith('1.1.1')
  );

  const slips: PayrollSlipData[] = [];

  for (const gross of grossEntries) {
    const signer =
      matchSigner(`${gross.counterparty} ${gross.history}`, signers);
    const beneficiary = signer?.name || gross.counterparty || 'Sócio Beneficiário';

    const matchEntryForPartner = (candidate: LedgerEntry): boolean => {
      if (signer) {
        return matchSigner(`${candidate.counterparty} ${candidate.history}`, [signer]) !== undefined;
      }
      const key = normalizeAlpha(gross.counterparty).split(/\s+/)[0];
      return Boolean(key && normalizeAlpha(`${candidate.counterparty} ${candidate.history}`).includes(key));
    };

    const inss = round2(
      inssEntries
        .filter(matchEntryForPartner)
        .reduce((s, e) => s + e.amount, 0)
    );
    const paid = payoutEntries.find(matchEntryForPartner);
    const netAmount = paid ? round2(paid.amount) : round2(gross.amount - inss);

    const rateMatch = inssEntries.find(matchEntryForPartner)?.history.match(/(\d+(?:[.,]\d+)?%)/);
    const rateLabel = rateMatch ? `INSS Retido (${rateMatch[1]})` : 'INSS Retido (11%)';

    slips.push({
      beneficiary,
      cpf: signer?.document?.replace(/^CPF:\s*/i, ''),
      role: signer?.role || 'Sócio / Pró-Labore',
      competence: extractCompetence(gross.history, gross.date),
      paymentDate: paid?.date || gross.date,
      grossAmount: round2(gross.amount),
      inssRateLabel: rateLabel,
      inssDeducted: inss,
      irrfDeducted: 0,
      netAmount,
      sourceNote: paid
        ? `Liquidação em ${paid.date} (${paid.method || 'Banco'}) — INSS recolhido via DARF`
        : 'Conforme Livro Razão Analítico',
    });
  }

  return slips;
}
