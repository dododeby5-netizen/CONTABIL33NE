import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { SpreadsheetImporter } from './components/SpreadsheetImporter';
import { ReportConfigPanel } from './components/ReportConfigPanel';
import { PortraitReportPreview } from './components/PortraitReportPreview';
import { SAMPLE_WORKBOOKS, type SampleWorkbookPreset } from './data/sampleSpreadsheets';
import { exportPortraitReportPdf } from './utils/pdfExport';
import { DEFAULT_CAZA_TERRAL_LOGO_URL } from './utils/logoHelper';
import { extractAccountantSigner, formatSheetForPortraitReport } from './utils/sheetReportFormatter';
import { applyDeterministicCalculations } from './utils/deterministicMetrics';
import type {
  AccountantSignerConfig,
  FormalCoverConfig,
  LaymanReport,
  PdfTheme,
  ReportSectionsConfig,
  ReportTone,
  WorkbookData,
} from './types/accounting';

const ACCOUNTANT_STORAGE_KEY = 'clareza_accountant_signer_v1';

const DEFAULT_ACCOUNTANT_CONFIG: AccountantSignerConfig = {
  name: 'MARCIO DOUGLAS SILVA DE SOUSA',
  crc: 'CRC/CE 029771/O-3',
  role: 'Contador Responsável',
  locationAndDate: '',
};

function loadInitialAccountantConfig(): AccountantSignerConfig {
  try {
    const raw = window.localStorage.getItem(ACCOUNTANT_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCOUNTANT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AccountantSignerConfig>;
    return {
      name: parsed.name?.trim() || DEFAULT_ACCOUNTANT_CONFIG.name,
      crc: parsed.crc?.trim() || DEFAULT_ACCOUNTANT_CONFIG.crc,
      role: parsed.role?.trim() || DEFAULT_ACCOUNTANT_CONFIG.role,
      locationAndDate: parsed.locationAndDate?.trim() || '',
    };
  } catch {
    return DEFAULT_ACCOUNTANT_CONFIG;
  }
}

export default function App() {
  const [workbook, setWorkbook] = useState<WorkbookData | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [periodLabel, setPeriodLabel] = useState('');
  const [tone, setTone] = useState<ReportTone>('leigo');
  const [theme, setTheme] = useState<PdfTheme>('editorial');
  const [sections, setSections] = useState<ReportSectionsConfig>({
    includeFormalCoverPage: true,
    includeAllWorkbookReports: true,
    includeExecutiveSummary: true,
    includeCashAndPartners: true,
    includeMoneyBreakdown: true,
    includeLiquidityDebt: true,
    includePracticalPoints: true,
    includeGlossary: true,
    includeAccountantOpinion: true,
  });
  const [coverConfig, setCoverConfig] = useState<FormalCoverConfig>({
    documentTitle: 'BALANCETE',
    cityState: 'Fortaleza - CE',
    logoUrl: DEFAULT_CAZA_TERRAL_LOGO_URL,
  });
  const [accountantConfig, setAccountantConfig] = useState<AccountantSignerConfig>(
    loadInitialAccountantConfig
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCOUNTANT_STORAGE_KEY, JSON.stringify(accountantConfig));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [accountantConfig]);

  const [report, setReport] = useState<LaymanReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleWorkbookLoaded = (wb: WorkbookData, preset?: SampleWorkbookPreset) => {
    setWorkbook(wb);
    setErrorMessage(null);
    if (preset) {
      setCompanyName(preset.companyName);
      setPeriodLabel(preset.periodLabel);
    }

    // Try detecting City/UF from workbook banners (e.g. Fortaleza/CE -> Fortaleza - CE)
    const bannerTexts = wb.sheets.flatMap((s) => s.bannerLines ?? []).join(' ');
    const cityMatch = bannerTexts.match(/([A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇ][A-Za-zÀ-ÿ\s]{2,28})\s*\/\s*([A-Z]{2})\b/);
    if (cityMatch) {
      setCoverConfig((prev) => ({
        ...prev,
        cityState: `${cityMatch[1].trim()} - ${cityMatch[2].trim()}`,
      }));
    }

    const formatted = wb.sheets.map(formatSheetForPortraitReport);
    const extractedAccountant = extractAccountantSigner(formatted);
    if (extractedAccountant) {
      setAccountantConfig((prev) => ({
        name: prev.name.trim() || extractedAccountant.name,
        crc: prev.crc.trim() || extractedAccountant.crc,
        role: prev.role.trim() || extractedAccountant.role || 'Contador Responsável',
        locationAndDate: extractedAccountant.locationAndDate || prev.locationAndDate,
      }));
    }
  };

  const handleToggleSheet = (sheetId: string) => {
    setWorkbook((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sheets: prev.sheets.map((sheet) =>
          sheet.id === sheetId ? { ...sheet, selected: !sheet.selected } : sheet
        ),
      };
    });
  };

  const handleLoadDefaultSample = () => {
    const preset = SAMPLE_WORKBOOKS[0];
    handleWorkbookLoaded(
      {
        ...preset.workbook,
        sheets: preset.workbook.sheets.map((s) => ({ ...s, selected: true })),
      },
      preset
    );
  };

  const selectedSheets = workbook?.sheets.filter((s) => s.selected) ?? [];
  const canGenerate = selectedSheets.length > 0;

  const handleGenerateReport = async () => {
    if (!canGenerate) return;
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-accounting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: companyName.trim() || undefined,
          periodLabel: periodLabel.trim() || undefined,
          tone,
          sheets: selectedSheets.map((s) => ({
            name: s.name,
            bannerLines: s.bannerLines,
            headers: s.headers,
            rows: s.rows,
          })),
        }),
      });

      const payload = (await response.json()) as { report?: LaymanReport; error?: string };

      if (!response.ok || !payload.report) {
        throw new Error(
          payload.error || 'O servidor não conseguiu interpretar a planilha selecionada.'
        );
      }

      const deterministicReport = applyDeterministicCalculations(
        payload.report,
        selectedSheets.map((s) => ({
          name: s.name,
          bannerLines: s.bannerLines,
          headers: s.headers,
          rows: s.rows,
        }))
      );
      setReport(deterministicReport);

      if (!companyName.trim() && deterministicReport.companyName) {
        setCompanyName(deterministicReport.companyName);
      }
      if (!periodLabel.trim() && deterministicReport.periodLabel) {
        setPeriodLabel(deterministicReport.periodLabel);
      }
      if (!accountantConfig.locationAndDate && deterministicReport.accountantOpinion?.locationAndDate) {
        setAccountantConfig((prev) => ({
          ...prev,
          locationAndDate: deterministicReport?.accountantOpinion?.locationAndDate || prev.locationAndDate,
        }));
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro de conexão ao gerar o relatório executivo financeiro.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateReportField = <K extends keyof LaymanReport>(
    key: K,
    value: LaymanReport[K]
  ) => {
    setReport((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    await exportPortraitReportPdf(
      report,
      selectedSheets,
      theme,
      sections,
      coverConfig,
      accountantConfig
    );
  };

  const handlePrintPdf = () => {
    if (!report) return;
    window.print();
  };

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#18181B]">
      <TopBar
        hasReport={report !== null}
        isGenerating={isGenerating}
        onDownloadPdf={handleDownloadPdf}
        onNavigate={handleNavigate}
      />

      <main className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="no-print mb-8 max-w-3xl">
          <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-tight text-[#18181B] text-balance">
            Da planilha contábil para um PDF retrato que qualquer pessoa entende
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#52525B]">
            Gere todos os demonstrativos da planilha (Capa do Balancete, Plano de Contas, Balancete)
            em folhas A4 retrato e finalize com um relatório executivo financeiro completo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,460px)_1fr] items-start gap-10">
          <aside className="no-print space-y-8">
            <SpreadsheetImporter
              workbook={workbook}
              onWorkbookLoaded={handleWorkbookLoaded}
              onToggleSheet={handleToggleSheet}
            />

            <ReportConfigPanel
              companyName={companyName}
              periodLabel={periodLabel}
              tone={tone}
              theme={theme}
              sections={sections}
              coverConfig={coverConfig}
              accountantConfig={accountantConfig}
              canGenerate={canGenerate}
              isGenerating={isGenerating}
              report={report}
              onChangeCompanyName={setCompanyName}
              onChangePeriodLabel={setPeriodLabel}
              onChangeTone={setTone}
              onChangeTheme={setTheme}
              onChangeSections={setSections}
              onChangeCoverConfig={setCoverConfig}
              onChangeAccountantConfig={setAccountantConfig}
              onGenerate={handleGenerateReport}
              onUpdateReportField={handleUpdateReportField}
            />
          </aside>

          <div className="min-w-0">
            <PortraitReportPreview
              report={report}
              selectedSheets={selectedSheets}
              theme={theme}
              sections={sections}
              coverConfig={coverConfig}
              accountantConfig={accountantConfig}
              isGenerating={isGenerating}
              errorMessage={errorMessage}
              onDownloadPdf={handleDownloadPdf}
              onPrintPdf={handlePrintPdf}
              onLoadDefaultSample={handleLoadDefaultSample}
              onRetry={handleGenerateReport}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
