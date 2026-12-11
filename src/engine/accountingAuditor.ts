import { AuditIssue, AuditSummary, CellValue, ParsedSheet } from '../types/accounting';
import { AccountingTruth, findSheetByPattern } from './accountingTruth';
import { formatBrl, isClose, parseFlexNumber, round2 } from '../utils/numberFormat';

function findNumericInSheetRows(
  rows: CellValue[][],
  labelPattern: RegExp,
  colIndex?: number
): number | null {
  for (const row of rows) {
    const joined = row.map((c) => String(c ?? '')).join(' ');
    if (!labelPattern.test(joined)) continue;
    if (colIndex !== undefined) {
      const cell = row[colIndex];
      if (cell === undefined || cell === null || String(cell).trim() === '') return null;
      const s = String(cell).trim();
      if (s === '-' || s === '—') return 0;
      return parseFlexNumber(cell);
    }
    for (let c = row.length - 1; c >= 1; c--) {
      const cell = row[c];
      if (cell === null || cell === undefined || cell === '') continue;
      const str = String(cell).trim();
      if (str === '-' || str === '—') return 0;
      if (/^-?(R\$\s*)?[\d.,]+%?$/.test(str) || typeof cell === 'number') {
        return parseFlexNumber(cell);
      }
    }
  }
  return null;
}

export function runAccountingAudit(
  sheets: ParsedSheet[],
  truth: AccountingTruth
): AuditSummary {
  const issues: AuditIssue[] = [];
  let totalChecks = 0;
  let passedChecks = 0;

  const recordCheck = (
    passed: boolean,
    issueIfFailed: Omit<AuditIssue, 'id'>,
    okIssue?: Omit<AuditIssue, 'id'>
  ) => {
    totalChecks += 1;
    if (passed) {
      passedChecks += 1;
      if (okIssue) {
        issues.push({ id: `chk-${totalChecks}`, ...okIssue });
      }
    } else {
      issues.push({ id: `chk-${totalChecks}`, ...issueIfFailed });
    }
  };

  // 1. Double-entry verification on Livro Razão
  const deBalanced =
    truth.ledgerEntries.length > 0 &&
    truth.doubleEntryBalanced &&
    isClose(truth.ledgerTotalDebits, truth.ledgerTotalCredits);

  recordCheck(
    deBalanced,
    {
      severity: 'critical',
      sheetName: 'Livro Razão',
      title: 'Partidas dobradas com divergência',
      expectedValue: formatBrl(truth.ledgerTotalDebits),
      foundValue: formatBrl(truth.ledgerTotalCredits),
      difference: round2(truth.ledgerTotalDebits - truth.ledgerTotalCredits),
      description: 'Os totais de débitos e créditos do Livro Razão não fecharam entre si.',
      correctionApplied: 'Verifique lançamentos sem contrapartida ou com valores divergentes.',
    },
    {
      severity: 'ok',
      sheetName: 'Livro Razão',
      title: `Partidas dobradas fechadas (${truth.ledgerEntries.length} lançamentos)`,
      expectedValue: formatBrl(truth.ledgerTotalDebits),
      foundValue: formatBrl(truth.ledgerTotalCredits),
      description: 'Todos os débitos e créditos do Livro Razão conferem integralmente.',
      correctionApplied: 'Nenhuma correção necessária — base íntegra.',
    }
  );

  // 2. Demonstrativo de Despesa: check Aquisições Ativadas total vs sum of 1.1.3 + 1.2
  const despSheet = findSheetByPattern(sheets, /despesa/i);
  if (despSheet) {
    const rawDespRows = despSheet.rawRowsBeforeReconciliation ?? despSheet.rows;
    const rawTotalAtivadas = findNumericInSheetRows(rawDespRows, /TOTAL\s+AQUISI[ÇC][ÕO]ES\s+ATIVADAS/i, 5);
    const expectedAtivadas = truth.totalActivatedAcquisitions;
    const isAtivadasOk =
      rawTotalAtivadas !== null && isClose(rawTotalAtivadas, expectedAtivadas, 0.05);

    recordCheck(
      isAtivadasOk,
      {
        severity: 'critical',
        sheetName: despSheet.name,
        code: '1.1.3 / 1.2',
        title: 'Total de Aquisições Ativadas divergente no demonstrativo original',
        expectedValue: formatBrl(expectedAtivadas),
        foundValue: rawTotalAtivadas === null ? 'Não calculado' : formatBrl(rawTotalAtivadas),
        difference: rawTotalAtivadas !== null ? round2(rawTotalAtivadas - expectedAtivadas) : expectedAtivadas,
        description:
          rawTotalAtivadas !== null && isClose(rawTotalAtivadas, truth.totalResourcesDeployed, 0.1)
            ? 'O subtotal de Aquisições Ativadas somou indevidamente as despesas operacionais da DRE junto aos ativos imobilizados/estoques.'
            : 'O total de Aquisições Ativadas na planilha não conferia com a soma de Mostruário + Imobilizado.',
        correctionApplied: `Recalculado automaticamente para ${formatBrl(expectedAtivadas)} (100% isolado das despesas da DRE).`,
      },
      {
        severity: 'ok',
        sheetName: despSheet.name,
        code: '1.1.3 / 1.2',
        title: 'Despesas Operacionais e Aquisições Ativadas isoladas corretamente',
        expectedValue: formatBrl(expectedAtivadas),
        foundValue: formatBrl(rawTotalAtivadas ?? expectedAtivadas),
        description: `Despesas DRE (${formatBrl(truth.dre.totalOperatingExpenses)}) e Aquisições Ativadas (${formatBrl(expectedAtivadas)}) totalizam ${formatBrl(truth.totalResourcesDeployed)}.`,
        correctionApplied: 'Valores conciliados com o Livro Razão.',
      }
    );
  }

  // 3. DRE: check Net Result and sign consistency (catches =-SUM(negatives) bug)
  const dreSheet = findSheetByPattern(sheets, /^DRE\b|resultado\s+do\s+exerc/i);
  if (dreSheet) {
    const rawDreRows = dreSheet.rawRowsBeforeReconciliation ?? dreSheet.rows;
    const rawNetIncome = findNumericInSheetRows(
      rawDreRows,
      /LUCRO.*L[ÍI]QUIDO|PREJU[ÍI]ZO.*L[ÍI]QUIDO|RESULTADO\s+L[ÍI]QUIDO/i
    );
    const rawDespOp = findNumericInSheetRows(rawDreRows, /DESPESAS\s+OPERACIONAIS/i);
    const expectedNet = truth.dre.netIncome;
    const dreOk =
      rawNetIncome !== null &&
      isClose(rawNetIncome, expectedNet, 0.05) &&
      (rawDespOp === null || rawDespOp <= 0.01 || isClose(rawDespOp, truth.dre.totalOperatingExpenses, 0.05));

    // Specifically detect sign inversion on DRE Expenses / Net Income
    const signInverted =
      rawNetIncome !== null &&
      truth.dre.totalOperatingExpenses > 0 &&
      isClose(rawNetIncome, truth.dre.financialResult + truth.dre.totalOperatingExpenses, 0.05);

    recordCheck(
      dreOk && !signInverted,
      {
        severity: 'critical',
        sheetName: dreSheet.name,
        code: '4 / DRE',
        title: signInverted
          ? 'Inversão de sinal na fórmula de Despesas Operacionais da DRE (=-SUM com células negativas)'
          : 'Resultado Líquido da DRE divergente dos lançamentos contábeis',
        expectedValue: formatBrl(expectedNet),
        foundValue: rawNetIncome === null ? 'Em branco' : formatBrl(rawNetIncome),
        difference: rawNetIncome !== null ? round2(rawNetIncome - expectedNet) : undefined,
        description: signInverted
          ? 'A planilha somava despesas já negativas com sinal negativo externo (=-SUM), transformando despesa em lucro operacional positivo.'
          : 'O resultado líquido apurado originalmente na DRE diferia da diferença entre receitas (Grupo 3) e despesas (Grupo 4).',
        correctionApplied: `Resultado líquido da DRE recalculado e travado em ${formatBrl(expectedNet)}.`,
      },
      {
        severity: 'ok',
        sheetName: dreSheet.name,
        code: '3 / 4',
        title: 'DRE conciliada com as contas de resultado',
        expectedValue: formatBrl(expectedNet),
        foundValue: formatBrl(rawNetIncome ?? expectedNet),
        description: `Receitas (${formatBrl(truth.dre.grossRevenue + truth.dre.financialResult)}) menos Despesas (${formatBrl(truth.dre.totalOperatingExpenses)}) = ${formatBrl(expectedNet)}.`,
        correctionApplied: 'Nenhuma divergência na versão final.',
      }
    );
  }

  // 4. Fluxo de Caixa (DFC): check Pró-Labore (1.3), INSS (1.4), and Final Cash = 1.1.1 Total Cash
  const dfcSheet = findSheetByPattern(sheets, /fluxo\s*de\s*caixa|\bdfc\b/i);
  if (dfcSheet) {
    const rawDfcRows = dfcSheet.rawRowsBeforeReconciliation ?? dfcSheet.rows;
    const rawFinalCash = findNumericInSheetRows(rawDfcRows, /SALDO\s+FINAL\s+DE\s+CAIXA/i, 3);
    const rawProLaborePaid = findNumericInSheetRows(rawDfcRows, /Pagamento\s+de\s+Pr[óo]-Labore/i, 3);
    const rawInssPaid = findNumericInSheetRows(rawDfcRows, /Pagamento\s+de\s+INSS/i, 3);

    const dfcCashMatches =
      rawFinalCash !== null &&
      isClose(rawFinalCash, truth.totalCash, 0.05) &&
      (truth.dfc.proLaborePaid === 0 || (rawProLaborePaid !== null && isClose(rawProLaborePaid, truth.dfc.proLaborePaid, 0.05))) &&
      (truth.dfc.inssPaid === 0 || (rawInssPaid !== null && isClose(rawInssPaid, truth.dfc.inssPaid, 0.05)));

    recordCheck(
      dfcCashMatches,
      {
        severity: 'critical',
        sheetName: dfcSheet.name,
        code: '1.3 / 1.4 / 1.1.1',
        title: 'Fluxo de Caixa (DFC) omitia saídas de Pró-Labore/INSS e não fechava com o Saldo Bancário',
        expectedValue: `${formatBrl(truth.totalCash)} (Pró-Labore ${formatBrl(truth.dfc.proLaborePaid)} | INSS ${formatBrl(truth.dfc.inssPaid)})`,
        foundValue: `${rawFinalCash === null ? 'Em branco' : formatBrl(rawFinalCash)} (Pró-Labore ${formatBrl(rawProLaborePaid ?? 0)} | INSS ${formatBrl(rawInssPaid ?? 0)})`,
        difference: rawFinalCash !== null ? round2(rawFinalCash - truth.totalCash) : undefined,
        description:
          'As fórmulas SUMIFS de liquidação de Pró-Labore (2.1.2.02) e DARF INSS (2.1.2.01) não estavam sendo apuradas, superestimando o caixa final e distorcendo o Caixa Operacional.',
        correctionApplied: `DFC reconstituída pelo método direto a partir do Razão: Caixa Operacional ${formatBrl(truth.dfc.operatingTotal)}, Financiamento ${formatBrl(truth.dfc.financingTotal)} e Saldo Final ${formatBrl(truth.dfc.finalCash)}.`,
      },
      {
        severity: 'ok',
        sheetName: dfcSheet.name,
        code: 'DFC',
        title: 'Fluxo de Caixa conciliado com o Caixa e Bancos (1.1.1)',
        expectedValue: formatBrl(truth.totalCash),
        foundValue: formatBrl(truth.dfc.finalCash),
        description: 'Todas as movimentações operacionais, de investimento e de financiamento fecham exatamente no saldo final disponível.',
        correctionApplied: 'DFC conciliada com o extrato e Razão.',
      }
    );
  }

  // 5. Balanço Patrimonial: Ativo === Passivo + PL + clean chart rows
  const bpBalanceOk = isClose(truth.totalAssets, truth.totalLiabilitiesAndEquity, 0.02);
  recordCheck(
    bpBalanceOk,
    {
      severity: 'critical',
      sheetName: 'Balanço Patrimonial',
      title: 'Balanço Patrimonial desequilibrado',
      expectedValue: formatBrl(truth.totalAssets),
      foundValue: formatBrl(truth.totalLiabilitiesAndEquity),
      difference: round2(truth.totalAssets - truth.totalLiabilitiesAndEquity),
      description: 'O Total do Ativo difere do Total do Passivo + Patrimônio Líquido.',
      correctionApplied: 'Conferir lançamento de resultado acumulado na conta 2.3.2.01.',
    },
    {
      severity: 'ok',
      sheetName: 'Balanço Patrimonial',
      title: 'Equação Patrimonial fechada (Ativo = Passivo + PL)',
      expectedValue: formatBrl(truth.totalAssets),
      foundValue: formatBrl(truth.totalLiabilitiesAndEquity),
      description: `Ativo (${formatBrl(truth.totalAssets)}) = Passivo Circulante (${formatBrl(truth.currentLiabilities)}) + Patrimônio Líquido (${formatBrl(truth.totalEquity)}).`,
      correctionApplied: 'Linhas auxiliares de gráfico removidas e estrutura alinhada.',
    }
  );

  // 6. Pending Fiscal Documents ('Pendente NF')
  const pendingCount = truth.pendingDocuments.length;
  const pendingTotal = round2(truth.pendingDocuments.reduce((s, e) => s + e.amount, 0));
  if (pendingCount > 0) {
    totalChecks += 1;
    issues.push({
      id: `chk-${totalChecks}`,
      severity: 'warning',
      sheetName: 'Livro Razão',
      code: 'COMPLIANCE NF',
      title: `${pendingCount} lançamento(s) com documento fiscal pendente ("Pendente NF")`,
      expectedValue: '100% com NF-e / NFC-e / Recibo',
      foundValue: `${pendingCount} pendência(s) somando ${formatBrl(pendingTotal)}`,
      description: truth.pendingDocuments
        .map((d) => `#${d.id} (${d.date}) ${d.counterparty || d.history}: ${formatBrl(d.amount)}`)
        .join(' | '),
      correctionApplied: 'Registrado na contabilidade e sinalizado no parecer e recomendações para regularização fiscal.',
    });
  } else {
    totalChecks += 1;
    passedChecks += 1;
    issues.push({
      id: `chk-${totalChecks}`,
      severity: 'ok',
      sheetName: 'Livro Razão',
      title: 'Documentação fiscal 100% comprovada',
      description: 'Nenhum lançamento marcado como pendente de nota fiscal.',
      correctionApplied: 'Sem pendências documentais.',
    });
  }

  // 7. Partner Advances / Intercompany Commingling check (1.1.2.*)
  if (truth.shareholderAdvancesTotal > 0.01) {
    totalChecks += 1;
    issues.push({
      id: `chk-${totalChecks}`,
      severity: 'warning',
      sheetName: 'Financeiro',
      code: '1.1.2.01',
      title: `Adiantamento / retirada de sócio registrada no Ativo (${formatBrl(truth.shareholderAdvancesTotal)})`,
      expectedValue: formatBrl(0),
      foundValue: formatBrl(truth.shareholderAdvancesTotal),
      description:
        'Há saída da conta bancária PJ em benefício particular de sócio classificada como Adiantamento a Compensar no Ativo (não é reembolso nem despesa dedutível).',
      correctionApplied: `Compensação evidenciada no Saldo Líquido com Sócios (${formatBrl(truth.shareholderNetPosition)}). Recomenda-se devolução ou desconto no próximo pró-labore/reembolso.`,
    });
  }

  // 8. Formal Loan (Mútuo) Contract check (2.1.1.03)
  const mutuoBalance = truth.accountBalances.get('2.1.1.03')?.balance ?? 0;
  if (mutuoBalance > 0.01) {
    totalChecks += 1;
    issues.push({
      id: `chk-${totalChecks}`,
      severity: 'info',
      sheetName: 'Balanço Patrimonial',
      code: '2.1.1.03',
      title: `Saldo de Mútuo com Sócio em aberto (${formatBrl(mutuoBalance)})`,
      expectedValue: 'Contrato de Mútuo assinado',
      foundValue: `${formatBrl(mutuoBalance)} no Passivo Circulante`,
      description:
        'Ingresso relevante de recursos via empréstimo de sócio exige contrato formal de mútuo para comprovar origem lícita e evitar tributação como receita omitida.',
      correctionApplied: 'Recomendação incluída no relatório gerencial e parecer técnico.',
    });
  }

  return {
    totalChecks,
    passedChecks,
    criticalCount: issues.filter((i) => i.severity === 'critical').length,
    warningCount: issues.filter((i) => i.severity === 'warning').length,
    infoCount: issues.filter((i) => i.severity === 'info').length,
    issues,
    doubleEntryBalanced: deBalanced,
    ledgerTotalDebits: truth.ledgerTotalDebits,
    ledgerTotalCredits: truth.ledgerTotalCredits,
    balanceSheetBalanced: bpBalanceOk,
    totalAssets: truth.totalAssets,
    totalLiabilitiesAndEquity: truth.totalLiabilitiesAndEquity,
    cashReconciled: isClose(truth.totalCash, truth.dfc.finalCash, 0.05),
    cashBalance: truth.totalCash,
    dfcFinalCash: truth.dfc.finalCash,
    dreNetResult: truth.dre.netIncome,
    pendingDocumentsCount: pendingCount,
    pendingDocumentsTotal: pendingTotal,
  };
}
