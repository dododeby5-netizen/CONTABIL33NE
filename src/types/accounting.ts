export type CellValue = string | number | boolean | null;

export type AuditSeverity = 'critical' | 'warning' | 'info' | 'ok';

export interface AuditIssue {
  id: string;
  severity: AuditSeverity;
  sheetName: string;
  code?: string;
  title: string;
  expectedValue?: string;
  foundValue?: string;
  difference?: number;
  description: string;
  correctionApplied: string;
}

export interface AuditSummary {
  totalChecks: number;
  passedChecks: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  issues: AuditIssue[];
  doubleEntryBalanced: boolean;
  ledgerTotalDebits: number;
  ledgerTotalCredits: number;
  balanceSheetBalanced: boolean;
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  cashReconciled: boolean;
  cashBalance: number;
  dfcFinalCash: number;
  dreNetResult: number;
  pendingDocumentsCount: number;
  pendingDocumentsTotal: number;
}

export interface SignerInfo {
  name: string;
  document: string;
  role: string;
}

export interface CompanyMetadata {
  companyName: string;
  cnpj: string;
  period: string;
  address?: string;
  cnae?: string;
  openingDate?: string;
  cityState?: string;
  locationDate?: string;
}

export interface PayrollSlipData {
  beneficiary: string;
  cpf?: string;
  role: string;
  competence: string;
  paymentDate?: string;
  grossAmount: number;
  inssRateLabel: string;
  inssDeducted: number;
  irrfDeducted: number;
  netAmount: number;
  sourceNote: string;
}

export interface ParsedSheet {
  id: string;
  name: string;
  bannerLines?: string[];
  headers: string[];
  rows: CellValue[][];
  totalRows: number;
  selected: boolean;
  rawRowsBeforeReconciliation?: CellValue[][];
}

export interface WorkbookData {
  fileName: string;
  sourceType: 'file' | 'paste' | 'sample';
  sheets: ParsedSheet[];
  parsedAt?: string;
  auditSummary?: AuditSummary;
  companyMetadata?: CompanyMetadata;
}

export type ReportTone = 'leigo' | 'socios';

export type PdfTheme = 'editorial' | 'executive' | 'corporate';

export interface ReportSectionsConfig {
  includeFormalCoverPage: boolean;
  includeAllWorkbookReports: boolean;
  includeExecutiveSummary: boolean;
  includeCashAndPartners: boolean;
  includeMoneyBreakdown: boolean;
  includeLiquidityDebt: boolean;
  includePracticalPoints: boolean;
  includeGlossary: boolean;
  includeAccountantOpinion: boolean;
}

export interface FormalCoverConfig {
  documentTitle: string;
  cityState: string;
  logoUrl: string;
  subtitleLine?: string;
}

export interface AccountantSignerConfig {
  name: string;
  crc: string;
  role: string;
  locationAndDate: string;
}

export interface KpiItem {
  label: string;
  valueFormatted: string;
  numericValue: number;
  variationLabel: string;
  sentiment: 'positive' | 'neutral' | 'attention' | 'negative';
  laymanExplanation: string;
}

export interface MoneyFlowItem {
  category: string;
  amountFormatted: string;
  numericAmount: number;
  percentageOfRevenue: number;
  shareBaseLabel?: string;
  simpleNote: string;
}

export interface CashAccountItem {
  label: string;
  amountFormatted: string;
  note: string;
}

export interface CashBreakdown {
  immediateCashItems: CashAccountItem[];
  immediateCashSubtotalFormatted: string;
  immediateLiquidityItems: CashAccountItem[];
  immediateLiquiditySubtotalFormatted: string;
  totalAvailableFormatted: string;
  summaryNote: string;
}

export interface PartnerObligationItem {
  partnerOrRubric: string;
  rubricCategory: string;
  amountFormatted: string;
  plainExplanation: string;
}

export interface PartnerObligationsSection {
  totalFormatted: string;
  shareholderGrossFormatted?: string;
  shareholderAdvanceFormatted?: string;
  shareholderNetFormatted?: string;
  thirdPartyFormatted?: string;
  summaryNote: string;
  items: PartnerObligationItem[];
}

export interface LiquidityDebtIndicator {
  name: string;
  category: 'liquidez' | 'endividamento' | 'projecao';
  valueFormatted: string;
  formulaContext: string;
  status: 'positive' | 'attention' | 'critical' | 'neutral';
  statusLabel: string;
  laymanExplanation: string;
}

export interface GlossaryItem {
  term: string;
  plainTranslation: string;
}

export interface AccountantOpinionSection {
  title: string;
  statusBadge: string;
  openingDeclaration: string;
  technicalParagraphs: string[];
  verificationChecklist: string[];
  closingConclusion: string;
  locationAndDate: string;
}

export interface LaymanReport {
  companyName: string;
  periodLabel: string;
  reportTitle: string;
  healthVerdict: string;
  healthLevel: 'positive' | 'attention' | 'critical';
  executiveSummary: string[];
  kpis: KpiItem[];
  cashBreakdown: CashBreakdown;
  partnerObligations: PartnerObligationsSection;
  moneyFlow: MoneyFlowItem[];
  liquidityAndDebtIndicators: LiquidityDebtIndicator[];
  whatWentWell: string[];
  attentionPoints: string[];
  nextSteps: string[];
  glossary: GlossaryItem[];
  accountantOpinion?: AccountantOpinionSection;
  payrollSlips?: PayrollSlipData[];
  auditSummary?: AuditSummary;
  signers?: SignerInfo[];
  companyMetadata?: CompanyMetadata;
}

export interface SavedClosingRecord {
  id: string;
  savedAt: string;
  fileName: string;
  companyName: string;
  cnpj: string;
  period: string;
  workbook: WorkbookData;
  report: LaymanReport;
  coverConfig: FormalCoverConfig;
  signerConfig: AccountantSignerConfig;
}
