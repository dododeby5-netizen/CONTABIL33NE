import type { LaymanReport, WorkbookData } from '../types/accounting';
import { analyzeWorkbookOffline } from '../engine/analyzeWorkbookOffline';

/**
 * Re-computes deterministic financial metrics purely from the workbook ledger and accounts.
 * Preserved as a compatibility entry point replacing legacy AI + hardcoded overrides.
 */
export function applyDeterministicCalculations(
  _aiReport: LaymanReport | null,
  workbook: WorkbookData
): LaymanReport {
  return analyzeWorkbookOffline(workbook).report;
}
