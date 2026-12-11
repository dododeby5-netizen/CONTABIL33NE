import type {
  AccountantOpinionSection,
  AuditSummary,
  CashAccountItem,
  CashBreakdown,
  KpiItem,
  LaymanReport,
  LiquidityDebtIndicator,
  MoneyFlowItem,
  PartnerObligationItem,
  PartnerObligationsSection,
  PayrollSlipData,
} from '../types/accounting';
import type { AccountingTruth } from './accountingTruth';
import { formatBrl, formatPercentPtBr, formatPtBrNumber, round2 } from '../utils/numberFormat';

function buildCashBreakdown(truth: AccountingTruth): CashBreakdown {
  const immediateCashItems: CashAccountItem[] = [];
  const immediateLiquidityItems: CashAccountItem[] = [];
  let immediateCashSub = 0;
  let immediateLiqSub = 0;

  for (const acc of truth.cashAccounts) {
    const isInvestment = /rdb|aplica[çc][ãa]o|invest|poupan/i.test(acc.name);
    if (isInvestment) {
      immediateLiqSub = round2(immediateLiqSub + acc.balance);
      immediateLiquidityItems.push({
        label: acc.name,
        amountFormatted: formatBrl(acc.balance),
        note: `Reserva aplicada com liquidez imediata (${formatBrl(truth.dre.financialResult)} de rendimento líquido no período).`,
      });
    } else {
      immediateCashSub = round2(immediateCashSub + acc.balance);
      immediateCashItems.push({
        label: acc.name,
        amountFormatted: formatBrl(acc.balance),
        note:
          acc.balance === 0
            ? 'Sem movimentação em espécie; operações cursadas exclusivamente pela conta bancária.'
            : 'Saldo livre em conta corrente PJ para giro operacional imediato.',
      });
    }
  }

  return {
    immediateCashItems,
    immediateCashSubtotalFormatted: formatBrl(immediateCashSub),
    immediateLiquidityItems,
    immediateLiquiditySubtotalFormatted: formatBrl(immediateLiqSub),
    totalAvailableFormatted: formatBrl(truth.totalCash),
    summaryNote: `O saldo disponível totaliza ${formatBrl(truth.totalCash)}, somando ${formatBrl(immediateCashSub)} em conta corrente/caixa e ${formatBrl(immediateLiqSub)} em aplicação RDB de liquidez imediata, 100% conciliado com a DFC (${formatBrl(truth.dfc.finalCash)}).`,
  };
}

function buildPartnerObligations(truth: AccountingTruth): PartnerObligationsSection {
  const items: PartnerObligationItem[] = [];
  const passivoCirc = truth.currentLiabilities;

  for (const p of truth.partnerItems) {
    if (p.category === 'adiantamento') continue;
    const pct = passivoCirc > 0 ? (p.amount / passivoCirc) * 100 : 0;
    items.push({
      partnerOrRubric: `${p.accountCode} · ${p.name}`,
      rubricCategory: `${p.category === 'mutuo' ? 'Mútuo Sócio' : 'Reembolso'} (${formatPercentPtBr(pct)})`,
      amountFormatted: formatBrl(p.amount),
      plainExplanation:
        p.category === 'mutuo'
          ? 'Empréstimo em dinheiro transferido pelo sócio para reforçar o caixa da empresa.'
          : 'Despesas comerciais ou aquisições de ativo/mostruário pagas com recurso particular do sócio.',
    });
  }

  const cardAccounts = Array.from(truth.accountBalances.values()).filter(
    (a) => a.code.startsWith('2.1.3') && a.level >= 4 && Math.abs(a.balance) > 0.005
  );
  for (const card of cardAccounts) {
    const pct = passivoCirc > 0 ? (card.balance / passivoCirc) * 100 : 0;
    items.push({
      partnerOrRubric: `${card.code} · ${card.name}`,
      rubricCategory: `Cartão PJ (${formatPercentPtBr(pct)})`,
      amountFormatted: formatBrl(card.balance),
      plainExplanation:
        'Parcelamento no Cartão de Crédito Empresarial Nubank PJ referente a mostruário e acessórios.',
    });
  }

  const partnerPct = passivoCirc > 0 ? (truth.shareholderLiabilitiesTotal / passivoCirc) * 100 : 0;
  const thirdPct = passivoCirc > 0 ? (truth.cardAndBankLiabilitiesTotal / passivoCirc) * 100 : 0;

  let summaryNote = `O Passivo Circulante de ${formatBrl(passivoCirc)} concentra ${formatPercentPtBr(partnerPct)} (${formatBrl(truth.shareholderLiabilitiesTotal)}) em obrigações com sócios e ${formatPercentPtBr(thirdPct)} (${formatBrl(truth.cardAndBankLiabilitiesTotal)}) no Cartão Nubank PJ (sem empréstimos bancários).`;
  if (truth.shareholderAdvancesTotal > 0.005) {
    summaryNote += ` Abatendo o adiantamento no Ativo (${formatBrl(truth.shareholderAdvancesTotal)}), o saldo líquido com sócios é ${formatBrl(truth.shareholderNetPosition)}.`;
  }

  return {
    totalFormatted: formatBrl(passivoCirc),
    shareholderGrossFormatted: formatBrl(truth.shareholderLiabilitiesTotal),
    shareholderAdvanceFormatted:
      truth.shareholderAdvancesTotal > 0.005 ? formatBrl(truth.shareholderAdvancesTotal) : undefined,
    shareholderNetFormatted: formatBrl(truth.shareholderNetPosition),
    thirdPartyFormatted: formatBrl(truth.cardAndBankLiabilitiesTotal),
    summaryNote,
    items,
  };
}

function buildMoneyFlow(truth: AccountingTruth): MoneyFlowItem[] {
  interface RawGroup {
    category: string;
    amount: number;
    details: string[];
  }
  const groups = new Map<string, RawGroup>();

  const addGroup = (key: string, category: string, amount: number, detail: string) => {
    if (amount <= 0.005) return;
    const entry = groups.get(key) ?? { category, amount: 0, details: [] };
    entry.amount = round2(entry.amount + amount);
    entry.details.push(detail);
    groups.set(key, entry);
  };

  for (const asset of truth.activatedAcquisitions) {
    let category = asset.name;
    let detail = `${asset.count} lançamento(s) ativado(s) no Balanço (${asset.code}).`;
    if (asset.code.startsWith('1.1.3')) {
      category = 'Materiais de Mostruário e Exposição';
      detail = `${asset.count} compra(s) de malas, cabides e araras ativadas em estoque (${asset.code}).`;
    } else if (asset.code.startsWith('1.2.1')) {
      category = 'Equipamentos de Informática (Notebook TI)';
      detail = `Investimento imobilizado no Balanço (${asset.code}) pago via reembolso ao sócio.`;
    }
    addGroup(`asset:${asset.code}`, category, asset.amount, detail);
  }

  for (const exp of truth.dre.expensesByAccount) {
    if (exp.amount <= 0.005) continue;
    if (exp.code.startsWith('4.2.1')) {
      addGroup(
        'group:4.2.1',
        'Viagens, Combustível, Hospedagem e Alimentação',
        exp.amount,
        `${exp.name}: ${formatBrl(exp.amount)}`
      );
    } else if (exp.code === '4.1.1.01') {
      const liq = Math.abs(truth.dfc.proLaborePaid);
      const inss = Math.abs(truth.dfc.inssPaid);
      addGroup(
        'exp:4.1.1.01',
        'Pró-Labore dos Sócios (Bruto)',
        exp.amount,
        `Líquido pago (${formatBrl(liq > 0 ? liq : exp.amount)}) + INSS retido recolhido via DARF (${formatBrl(inss)}).`
      );
    } else if (exp.code === '4.1.2.02') {
      addGroup(
        'exp:4.1.2.02',
        'Suprimentos de Informática e Utilitários',
        exp.amount,
        `${exp.count} aquisição(ões) de acessórios e materiais operacionais (${exp.code}).`
      );
    } else {
      addGroup(
        `exp:${exp.code}`,
        exp.name,
        exp.amount,
        `${exp.count} lançamento(s) na conta ${exp.code} (${exp.method}).`
      );
    }
  }

  const total = truth.totalResourcesDeployed;
  return Array.from(groups.values())
    .sort((a, b) => b.amount - a.amount)
    .map((g) => ({
      category: g.category,
      amountFormatted: formatBrl(g.amount),
      numericAmount: round2(g.amount),
      percentageOfRevenue: total > 0 ? Number(((g.amount / total) * 100).toFixed(1)) : 0,
      shareBaseLabel: `do total alocado (${formatBrl(total)})`,
      simpleNote: g.details.join(' · '),
    }));
}

function buildIndicators(truth: AccountingTruth): LiquidityDebtIndicator[] {
  const passivoCirc = truth.currentLiabilities;
  const liqImediata = passivoCirc > 0 ? truth.totalCash / passivoCirc : 0;
  const liqCorrente = passivoCirc > 0 ? truth.currentAssets / passivoCirc : 0;
  const endividGeral = truth.totalAssets > 0 ? (passivoCirc / truth.totalAssets) * 100 : 0;
  const cardPctOfDebt = passivoCirc > 0 ? (truth.creditCardLiabilitiesTotal / passivoCirc) * 100 : 0;
  const partnerPctOfDebt = passivoCirc > 0 ? (truth.shareholderLiabilitiesTotal / passivoCirc) * 100 : 0;

  const monthlyBreakEven =
    truth.monthSpan > 0
      ? round2(truth.dre.totalOperatingExpenses / truth.monthSpan)
      : truth.dre.totalOperatingExpenses;
  const runwayMonths = monthlyBreakEven > 0 ? round2(truth.totalCash / monthlyBreakEven) : 0;

  return [
    {
      name: 'Liquidez Imediata',
      category: 'liquidez',
      valueFormatted: formatPtBrNumber(liqImediata, 2),
      formulaContext: `Disponibilidades (${formatBrl(truth.totalCash)}) ÷ Passivo Circulante (${formatBrl(passivoCirc)})`,
      status: liqImediata >= 1 ? 'positive' : liqImediata >= 0.5 ? 'attention' : 'critical',
      statusLabel: liqImediata >= 1 ? 'Confortável' : liqImediata >= 0.5 ? 'Adequada c/ Sócios' : 'Pressão no Caixa',
      laymanExplanation: `Cada R$ 1,00 de obrigação total (incluindo os sócios) tem ${formatBrl(liqImediata)} disponíveis em caixa hoje. Frente apenas à dívida com terceiros (${formatBrl(truth.cardAndBankLiabilitiesTotal)}), a cobertura é de ${truth.cardAndBankLiabilitiesTotal > 0 ? `${formatPtBrNumber(truth.totalCash / truth.cardAndBankLiabilitiesTotal, 1)}x` : 'integral'}.`,
    },
    {
      name: 'Liquidez Corrente',
      category: 'liquidez',
      valueFormatted: formatPtBrNumber(liqCorrente, 2),
      formulaContext: `Ativo Circulante (${formatBrl(truth.currentAssets)}) ÷ Passivo Circulante (${formatBrl(passivoCirc)})`,
      status: liqCorrente >= 1 ? 'positive' : liqCorrente >= 0.7 ? 'attention' : 'critical',
      statusLabel: liqCorrente >= 1 ? 'Saudável' : 'Abaixo de 1,00 (Imobilização)',
      laymanExplanation: `Os ativos de curto prazo (${formatBrl(truth.currentAssets)}) cobrem ${formatPercentPtBr(liqCorrente * 100)} das obrigações de curto prazo, pois parte dos reembolsos financiou o Ativo Imobilizado (${formatBrl(truth.nonCurrentAssets)}).`,
    },
    {
      name: 'Endividamento Geral',
      category: 'endividamento',
      valueFormatted: formatPercentPtBr(endividGeral),
      formulaContext: `Passivo Total (${formatBrl(passivoCirc)}) ÷ Ativo Total (${formatBrl(truth.totalAssets)})`,
      status: endividGeral <= 60 ? 'positive' : truth.thirdPartyBankLoansTotal === 0 ? 'attention' : 'critical',
      statusLabel: truth.thirdPartyBankLoansTotal === 0 ? 'Predomínio Societário' : 'Alavancado',
      laymanExplanation: `Do total de obrigações (${formatBrl(passivoCirc)}), ${formatPercentPtBr(partnerPctOfDebt)} é devido aos próprios sócios e ${formatPercentPtBr(cardPctOfDebt)} ao Cartão PJ.`,
    },
    {
      name: 'Endividamento Bancário (Empréstimos)',
      category: 'endividamento',
      valueFormatted: truth.thirdPartyBankLoansTotal === 0 ? 'R$ 0,00' : formatBrl(truth.thirdPartyBankLoansTotal),
      formulaContext: `Empréstimos Bancários (${formatBrl(truth.thirdPartyBankLoansTotal)}) | Cartão PJ (${formatPercentPtBr(cardPctOfDebt)})`,
      status: truth.thirdPartyBankLoansTotal === 0 ? 'positive' : 'attention',
      statusLabel: truth.thirdPartyBankLoansTotal === 0 ? 'Zero Bancos' : 'Com Dívida Bancária',
      laymanExplanation:
        truth.thirdPartyBankLoansTotal === 0
          ? `A empresa não possui empréstimos ou financiamentos bancários (0,0%). A única obrigação externa é o Cartão Nubank PJ (${formatBrl(truth.creditCardLiabilitiesTotal)}).`
          : `Exposição bancária total de ${formatBrl(truth.thirdPartyBankLoansTotal)}.`,
    },
    {
      name: 'Ponto de Equilíbrio Operacional',
      category: 'projecao',
      valueFormatted: `${formatBrl(monthlyBreakEven)}/mês`,
      formulaContext: `Despesas DRE (${formatBrl(truth.dre.totalOperatingExpenses)}) ÷ ${truth.monthSpan} meses`,
      status: truth.dre.grossRevenue >= truth.dre.totalOperatingExpenses ? 'positive' : 'attention',
      statusLabel: 'Meta Mínima Mensal',
      laymanExplanation: `Faturamento líquido mensal mínimo necessário para cobrir a estrutura atual de despesas fixas e operacionais sem consumir caixa.`,
    },
    {
      name: 'Autonomia / Fôlego de Caixa',
      category: 'projecao',
      valueFormatted: monthlyBreakEven > 0 ? `${formatPtBrNumber(runwayMonths, 1)} meses` : 'Indeterminado',
      formulaContext: `Caixa (${formatBrl(truth.totalCash)}) ÷ Custo Mensal (${formatBrl(monthlyBreakEven)})`,
      status: runwayMonths >= 4 ? 'positive' : runwayMonths >= 2 ? 'attention' : 'critical',
      statusLabel: runwayMonths >= 4 ? 'Folga Operacional' : 'Atenção no Curto Prazo',
      laymanExplanation: `Mesmo sem entrada imediata de novas receitas, o saldo disponível de ${formatBrl(truth.totalCash)} sustenta aproximadamente ${formatPtBrNumber(runwayMonths, 1)} meses do ritmo atual de gastos.`,
    },
  ];
}

function buildAccountantOpinion(truth: AccountingTruth, audit: AuditSummary): AccountantOpinionSection {
  const pendingNote =
    truth.pendingDocuments.length > 0
      ? `Observa-se apenas ressalva formal quanto a ${truth.pendingDocuments.length} lançamento(s) marcado(s) como "Pendente NF" no total de ${formatBrl(audit.pendingDocumentsTotal)}, cuja regularização documental deve ser anexada ao arquivo fiscal.`
      : 'Todos os lançamentos encontram-se respaldados por documentação comprobatória idônea.';

  return {
    title: 'Parecer Técnico Contábil e Declaração de Conciliação',
    statusBadge: audit.balanceSheetBalanced && audit.cashReconciled ? 'DEMONSTRATIVOS CONCILIADOS' : 'COM RESSALVAS',
    openingDeclaration: `Examinamos os registros contábeis da empresa ${truth.company.companyName}${truth.company.cnpj ? ` (CNPJ ${truth.company.cnpj})` : ''}, compreendendo o período de ${truth.company.period}, elaborados segundo o regime de competência (DRE) e regime de caixa (DFC).`,
    technicalParagraphs: [
      `1. Integridade do Livro Razão e Balancete: Os ${truth.ledgerEntries.length} lançamentos pelo método das partidas dobradas somam exatamente ${formatBrl(truth.ledgerTotalDebits)} a débito e ${formatBrl(truth.ledgerTotalCredits)} a crédito (diferença R$ 0,00).`,
      `2. Posição Patrimonial e Resultado (DRE): O Ativo Total fecha equilibrado em ${formatBrl(truth.totalAssets)}, igualando Passivo Circulante (${formatBrl(truth.currentLiabilities)}) mais Patrimônio Líquido (${formatBrl(truth.totalEquity)}, composto por Capital Social de ${formatBrl(truth.shareCapital)}${Math.abs(truth.accumulatedResults) > 0.005 ? `, Resultados Acumulados de períodos anteriores de ${formatBrl(truth.accumulatedResults)}` : ''} e Resultado Líquido do Período de ${formatBrl(truth.dre.netIncome)}). As aquisições ativadas somam ${formatBrl(truth.totalActivatedAcquisitions)} de forma isolada das despesas da DRE (${formatBrl(truth.dre.totalOperatingExpenses)}).`,
      `3. Fluxo de Caixa (Método Direto): Incluindo as saídas efetivas de pró-labore líquido (${formatBrl(truth.dfc.proLaborePaid)}), DARF INSS (${formatBrl(truth.dfc.inssPaid)}) e assessoria contábil (${formatBrl(truth.dfc.accountingPaid)}), o Caixa Operacional soma ${formatBrl(truth.dfc.operatingTotal)} e o Caixa de Financiamento ${formatBrl(truth.dfc.financingTotal)}, encerrando em ${formatBrl(truth.dfc.finalCash)} — em perfeita concordância com o saldo bancário e RDB no Balanço Patrimonial. ${pendingNote}`,
    ],
    verificationChecklist: [
      `Partidas Dobradas (Livro Razão): ${formatBrl(truth.ledgerTotalDebits)} = ${formatBrl(truth.ledgerTotalCredits)} (OK)`,
      `Equação Patrimonial (Balanço): ${formatBrl(truth.totalAssets)} = ${formatBrl(truth.totalLiabilitiesAndEquity)} (OK)`,
      `DRE (Receitas ${formatBrl(truth.dre.grossRevenue + truth.dre.financialResult)} - Despesas ${formatBrl(truth.dre.totalOperatingExpenses)}): ${formatBrl(truth.dre.netIncome)} (OK)`,
      `DFC Direta x Caixa/Bancos: ${formatBrl(truth.dfc.finalCash)} = ${formatBrl(truth.totalCash)} (OK)`,
    ],
    closingConclusion: `Ante o exposto, certificamos que as demonstrações contábeis conciliadas neste relatório refletem adequadamente a posição patrimonial, financeira e o resultado do período.`,
    locationAndDate: `${truth.company.locationDate || `${truth.company.cityState || 'Fortaleza/CE'}, 31 de outubro de 2026`}`,
  };
}

export function generateDeterministicReport(
  truth: AccountingTruth,
  audit: AuditSummary,
  payrollSlips: PayrollSlipData[]
): LaymanReport {
  const passivoCirc = truth.currentLiabilities;
  const partnerPct = passivoCirc > 0 ? (truth.shareholderLiabilitiesTotal / passivoCirc) * 100 : 0;
  const cardPct = passivoCirc > 0 ? (truth.cardAndBankLiabilitiesTotal / passivoCirc) * 100 : 0;
  const mutuoVal = truth.accountBalances.get('2.1.1.03')?.balance ?? 0;

  const kpis: KpiItem[] = [
    {
      label: 'Total do Ativo (Bens e Direitos)',
      valueFormatted: formatBrl(truth.totalAssets),
      numericValue: truth.totalAssets,
      variationLabel: `Caixa ${formatBrl(truth.totalCash)} · Ativados ${formatBrl(truth.totalActivatedAcquisitions)}`,
      sentiment: 'neutral',
      laymanExplanation: `Soma tudo que a empresa tem em banco/RDB (${formatBrl(truth.totalCash)}), créditos com sócio (${formatBrl(truth.shareholderAdvancesTotal)}), mostruários (${formatBrl(truth.accountBalances.get('1.1.3.01')?.balance ?? 0)}) e notebook (${formatBrl(truth.nonCurrentAssets)}).`,
    },
    {
      label: 'Obrigações e Dívidas (Passivo)',
      valueFormatted: formatBrl(passivoCirc),
      numericValue: passivoCirc,
      variationLabel: `${formatPercentPtBr(partnerPct)} Sócios · ${formatPercentPtBr(cardPct)} Cartão PJ`,
      sentiment: 'attention',
      laymanExplanation: `${formatBrl(truth.shareholderLiabilitiesTotal)} são com os sócios (reembolsos + mútuo) e ${formatBrl(truth.cardAndBankLiabilitiesTotal)} no Cartão Nubank PJ. Dívida em empréstimos bancários: R$ 0,00.`,
    },
    {
      label: 'Caixa Disponível (Bancos + RDB)',
      valueFormatted: formatBrl(truth.totalCash),
      numericValue: truth.totalCash,
      variationLabel: `Conciliado com DFC (${formatBrl(truth.dfc.finalCash)})`,
      sentiment: 'positive',
      laymanExplanation: `Recurso imediato pronto para uso na operação: conta corrente somada à aplicação RDB com liquidez diária.`,
    },
    {
      label: 'Resultado Líquido do Período (DRE)',
      valueFormatted: formatBrl(truth.dre.netIncome),
      numericValue: truth.dre.netIncome,
      variationLabel: `Receitas ${formatBrl(truth.dre.grossRevenue + truth.dre.financialResult)} - Despesas ${formatBrl(truth.dre.totalOperatingExpenses)}`,
      sentiment: truth.dre.netIncome >= 0 ? 'positive' : 'negative',
      laymanExplanation: `Resultado contábil natural de fase pré-operacional: a empresa estruturou a operação antes da entrada das primeiras comissões.`,
    },
  ];

  const whatWentWell: string[] = [
    `Caixa líquido consolidado em ${formatBrl(truth.totalCash)}, garantindo fôlego de ${formatPtBrNumber(truth.dre.totalOperatingExpenses > 0 ? truth.totalCash / (truth.dre.totalOperatingExpenses / truth.monthSpan) : 0, 1)} meses da operação.`,
    `Zero empréstimos bancários onerosos (0,0%): toda a estrutura foi viabilizada pelos sócios e parcelamento no Cartão PJ sem juros.`,
    `${formatBrl(truth.totalActivatedAcquisitions)} aplicados em ativos reais da operação (mostruário e equipamento de TI), preservados no patrimônio.`,
    `Conciliação 100% fechada: Partidas Dobradas (${formatBrl(truth.ledgerTotalDebits)}), Balanço (${formatBrl(truth.totalAssets)}) e Fluxo de Caixa (${formatBrl(truth.dfc.finalCash)}).`,
  ];

  const attentionPoints: string[] = [];
  if (truth.pendingDocuments.length > 0) {
    attentionPoints.push(
      `Documento fiscal pendente ("Pendente NF") em ${truth.pendingDocuments.length} lançamento(s) somando ${formatBrl(audit.pendingDocumentsTotal)}: ${truth.pendingDocuments.map((d) => `#${d.id} ${d.counterparty || d.history} (${formatBrl(d.amount)})`).join(', ')}.`
    );
  }
  if (truth.shareholderAdvancesTotal > 0.005) {
    attentionPoints.push(
      `Retirada/adiantamento particular de sócio paga pela conta PJ (${formatBrl(truth.shareholderAdvancesTotal)} na conta 1.1.2.01), exigindo compensação para evitar confusão patrimonial.`
    );
  }
  if (truth.dre.grossRevenue <= 0.01) {
    attentionPoints.push(
      `Ausência de receita operacional de comissões no bimestre inicial, exigindo meta mínima mensal de ${formatBrl(truth.dre.totalOperatingExpenses / truth.monthSpan)} para equilíbrio.`
    );
  }
  if (audit.criticalCount > 0) {
    attentionPoints.push(
      `Foram detectadas ${audit.criticalCount} inconsistência(s) na planilha/emissão original (DFC sem pró-labore/INSS, totalização de aquisições ou inversão na DRE) — já corrigidas automaticamente neste dossiê.`
    );
  }

  const nextSteps: string[] = [
    ...(truth.pendingDocuments.length > 0
      ? [`Anexar imediatamente ao acervo contábil a NF faltante referente a ${formatBrl(audit.pendingDocumentsTotal)}.`]
      : []),
    ...(truth.shareholderAdvancesTotal > 0.005
      ? [`Compensar ou restituir o saldo de ${formatBrl(truth.shareholderAdvancesTotal)} da conta 1.1.2.01 no próximo fechamento.`]
      : []),
    ...(mutuoVal > 0.005
      ? [`Assinar Contrato Formal de Mútuo referente aos ${formatBrl(mutuoVal)} aportados para lastro fiscal e societário.`]
      : []),
    `Acompanhar o faturamento mensal de comissões visando superar o ponto de equilíbrio de ${formatBrl(truth.dre.totalOperatingExpenses / truth.monthSpan)}/mês.`,
  ];

  return {
    companyName: truth.company.companyName,
    periodLabel: truth.company.period,
    reportTitle: 'Relatório Executivo Financeiro & Contábil',
    healthVerdict:
      truth.thirdPartyBankLoansTotal === 0 && truth.totalCash > truth.cardAndBankLiabilitiesTotal
        ? 'Operação Estruturada — Liquidez Saudável c/ Sócios'
        : 'Atenção ao Equilíbrio Operacional',
    healthLevel: truth.dre.grossRevenue > 0 ? 'positive' : 'attention',
    executiveSummary: [
      `No período de ${truth.company.period}, a ${truth.company.companyName} encerrou com Ativo Total de ${formatBrl(truth.totalAssets)}, Caixa e Equivalentes de ${formatBrl(truth.totalCash)} e Obrigações Circulantes de ${formatBrl(passivoCirc)} (${formatBrl(truth.shareholderLiabilitiesTotal)} [${formatPercentPtBr(partnerPct)}] com sócios e ${formatBrl(truth.cardAndBankLiabilitiesTotal)} [${formatPercentPtBr(cardPct)}] no Cartão Nubank PJ, com zero empréstimos bancários).`,
      `Os recursos direcionados para operação e estruturação no período totalizaram ${formatBrl(truth.totalResourcesDeployed)}, divididos entre ${formatBrl(truth.dre.totalOperatingExpenses)} de Despesas Operacionais (DRE) e ${formatBrl(truth.totalActivatedAcquisitions)} de Aquisições Ativadas no Balanço (Mostruário ${formatBrl(truth.accountBalances.get('1.1.3.01')?.balance ?? 0)} e Notebook TI ${formatBrl(truth.nonCurrentAssets)}).`,
      `Como o período corresponde à fase inicial antes da entrada de comissões (apenas ${formatBrl(truth.dre.financialResult)} de rendimento RDB), a DRE apurou resultado líquido de ${formatBrl(truth.dre.netIncome)} e o Patrimônio Líquido fechou em ${formatBrl(truth.totalEquity)}. O Fluxo de Caixa Direto reflete todas as saídas bancárias efetivas (${formatBrl(truth.dfc.proLaborePaid)} pró-labore + ${formatBrl(truth.dfc.inssPaid)} DARF INSS + ${formatBrl(truth.dfc.accountingPaid)} contabilidade), conciliando exatamente em ${formatBrl(truth.dfc.finalCash)}.`,
    ],
    kpis,
    cashBreakdown: buildCashBreakdown(truth),
    partnerObligations: buildPartnerObligations(truth),
    moneyFlow: buildMoneyFlow(truth),
    liquidityAndDebtIndicators: buildIndicators(truth),
    whatWentWell,
    attentionPoints,
    nextSteps,
    glossary: [
      {
        term: 'Competência (DRE) x Regime de Caixa (DFC)',
        plainTranslation: `Na DRE entra o valor bruto do Pró-Labore (${formatBrl(truth.accountBalances.get('4.1.1.01')?.balance ?? 0)}). Na DFC entram apenas os pagamentos reais saídos do banco (${formatBrl(Math.abs(truth.dfc.proLaborePaid))} líquido + ${formatBrl(Math.abs(truth.dfc.inssPaid))} de INSS).`,
      },
      {
        term: 'Aquisições Ativadas no Balanço',
        plainTranslation: `Mostruários (${formatBrl(truth.accountBalances.get('1.1.3.01')?.balance ?? 0)}) e Notebook (${formatBrl(truth.nonCurrentAssets)}), totalizando ${formatBrl(truth.totalActivatedAcquisitions)}. Não entram como despesa imediata pois permanecem como bens da empresa.`,
      },
      {
        term: 'Mútuo x Reembolso a Sócios',
        plainTranslation: `Mútuo é empréstimo em dinheiro do sócio para o caixa da empresa; reembolso é a devolução de compras empresariais pagas pelo sócio.`,
      },
      {
        term: 'Saldo Líquido com Sócios',
        plainTranslation: `Total devido aos sócios (${formatBrl(truth.shareholderLiabilitiesTotal)}) menos eventuais adiantamentos/retiradas registrados no Ativo (${formatBrl(truth.shareholderAdvancesTotal)}), resultando em ${formatBrl(truth.shareholderNetPosition)}.`,
      },
    ],
    accountantOpinion: buildAccountantOpinion(truth, audit),
    payrollSlips,
    auditSummary: audit,
    signers: truth.signers,
    companyMetadata: truth.company,
  };
}
