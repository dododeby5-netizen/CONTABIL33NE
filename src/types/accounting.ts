export type CellValue = string | number | boolean | null;

export interface ParsedSheet {
  id: string;
  name: string;
  bannerLines?: string[];
  headers: string[];
  rows: CellValue[][];
  totalRows: number;
  selected: boolean;
}

export interface WorkbookData {
  fileName: string;
  sourceType: 'file' | 'paste' | 'sample';
  sheets: ParsedSheet[];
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
}
