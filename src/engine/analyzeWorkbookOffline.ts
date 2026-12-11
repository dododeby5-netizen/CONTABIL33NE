import type { LaymanReport, WorkbookData } from '../types/accounting';
import { computeAccountingTruth } from './accountingTruth';
import { runAccountingAudit } from './accountingAuditor';
import { extractPayrollSlips } from './payrollExtractor';
import { generateDeterministicReport } from './executiveReportGenerator';
import { reconcileWorkbookSheets } from '../utils/accountingWorkbookReconciler';

export interface OfflineAnalysisResult {
  workbook: WorkbookData;
  report: LaymanReport;
  truth: ReturnType<typeof computeAccountingTruth>;
}

/**
 * Runs 100% deterministic offline reconciliation, accounting audit, payroll extraction,
 * and executive report generation from the uploaded workbook sheets.
 */
export function analyzeWorkbookOffline(
  inputWorkbook: WorkbookData,
  overrides?: { companyName?: string; period?: string; priorBalances?: Map<string, number> }
): OfflineAnalysisResult {
  const rawPreservedSheets = inputWorkbook.sheets.map((s) => ({
    ...s,
    rawRowsBeforeReconciliation:
      s.rawRowsBeforeReconciliation ?? s.rows.map((row) => [...row]),
  }));

  const reconciledSheets = reconcileWorkbookSheets(
    rawPreservedSheets,
    inputWorkbook.fileName,
    overrides?.priorBalances
  );

  const truth = computeAccountingTruth(
    reconciledSheets,
    inputWorkbook.fileName,
    overrides?.priorBalances
  );

  if (overrides?.companyName?.trim()) {
    truth.company.companyName = overrides.companyName.trim();
  }
  if (overrides?.period?.trim()) {
    truth.company.period = overrides.period.trim();
  }

  const auditSummary = runAccountingAudit(reconciledSheets, truth);
  const payrollSlips = extractPayrollSlips(truth.ledgerEntries, truth.signers);
  const report = generateDeterministicReport(truth, auditSummary, payrollSlips);

  return {
    workbook: {
      ...inputWorkbook,
      sheets: reconciledSheets,
      auditSummary,
      companyMetadata: truth.company,
      parsedAt: inputWorkbook.parsedAt ?? new Date().toISOString(),
    },
    report,
    truth,
  };
}
