import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { SpreadsheetImporter } from './components/SpreadsheetImporter';
import { ReportConfigPanel } from './components/ReportConfigPanel';
import { PortraitReportPreview } from './components/PortraitReportPreview';
import { SAMPLE_WORKBOOKS, type SampleWorkbookPreset } from './data/sampleSpreadsheets';
import { exportPortraitReportPdf } from './utils/pdfExport';
import { DEFAULT_CAZA_TERRAL_LOGO_URL } from './utils/logoHelper';
import { extractAccountantSigner, formatSheetForPortraitReport } from './utils/sheetReportFormatter';
import { analyzeWorkbookOffline } from './engine/analyzeWorkbookOffline';
import {
  listSavedClosings as listCumulativeClosings,
  saveClosing as saveCumulativeClosing,
  type SavedClosing,
} from './utils/localClosingStorage';
import type { AccountingTruth } from './engine/accountingTruth';
import {
  deleteClosingRecord,
  getLastActiveClosingId,
  listSavedClosings,
  saveClosingRecord,
} from './storage/closingDatabase';
import type {
  AccountantSignerConfig,
  FormalCoverConfig,
  LaymanReport,
  PdfTheme,
  ReportSectionsConfig,
  ReportTone,
  SavedClosingRecord,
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
  const [savedClosings, setSavedClosings] = useState<SavedClosingRecord[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listSavedClosings().then((records) => {
      if (!active) return;
      setSavedClosings(records);
      const lastId = getLastActiveClosingId();
      const target = (lastId ? records.find((r) => r.id === lastId) : records[0]) ?? null;
      if (target) {
        setWorkbook(target.workbook);
        setReport(target.report);
        setCompanyName(target.companyName);
        setPeriodLabel(target.period);
        setCoverConfig(target.coverConfig);
        setAccountantConfig(target.signerConfig);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleWorkbookLoaded = (wb: WorkbookData, preset?: SampleWorkbookPreset) => {
    setWorkbook(wb);
    setErrorMessage(null);
    setReport(null);

    if (preset) {
      setCompanyName(preset.companyName);
      setPeriodLabel(preset.periodLabel);
    } else if (wb.companyMetadata) {
      if (wb.companyMetadata.companyName) setCompanyName(wb.companyMetadata.companyName);
      if (wb.companyMetadata.period) setPeriodLabel(wb.companyMetadata.period);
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
        name: extractedAccountant.name || prev.name,
        crc: extractedAccountant.crc || prev.crc,
        role: extractedAccountant.role || prev.role || 'Contador Responsável',
        locationAndDate: extractedAccountant.locationAndDate || prev.locationAndDate,
      }));
    }
  };

  const handleLoadSavedClosing = (record: SavedClosingRecord) => {
    setWorkbook(record.workbook);
    setReport(record.report);
    setCompanyName(record.companyName);
    setPeriodLabel(record.period);
    setCoverConfig(record.coverConfig);
    setAccountantConfig(record.signerConfig);
    setErrorMessage(null);
  };

  const handleDeleteSavedClosing = async (id: string) => {
    await deleteClosingRecord(id);
    const updated = await listSavedClosings();
    setSavedClosings(updated);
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
    if (!canGenerate || !workbook) return;
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const selectedOnlyWorkbook: WorkbookData = {
        ...workbook,
        sheets: selectedSheets,
      };
      const { workbook: auditedSelectedWb, report: generatedReport, truth } = analyzeWorkbookOffline(
        selectedOnlyWorkbook,
        {
          companyName: companyName.trim() || undefined,
          period: periodLabel.trim() || undefined,
          priorBalances: priorBalancesMap,
        }
      );
      setLastTruth(truth);

      // Merge reconciled sheets back into full workbook keeping deselected flags
      const reconciledMap = new Map(auditedSelectedWb.sheets.map((s) => [s.id, s]));
      const updatedWorkbook: WorkbookData = {
        ...workbook,
        sheets: workbook.sheets.map((s) => reconciledMap.get(s.id) ?? s),
        auditSummary: auditedSelectedWb.auditSummary,
        companyMetadata: auditedSelectedWb.companyMetadata,
      };

      setWorkbook(updatedWorkbook);
      setReport(generatedReport);

      const resolvedCompany = companyName.trim() || generatedReport.companyName;
      const resolvedPeriod = periodLabel.trim() || generatedReport.periodLabel;
      if (!companyName.trim() && resolvedCompany) setCompanyName(resolvedCompany);
      if (!periodLabel.trim() && resolvedPeriod) setPeriodLabel(resolvedPeriod);

      const nextAccountant: AccountantSignerConfig =
        !accountantConfig.locationAndDate && generatedReport.accountantOpinion?.locationAndDate
          ? { ...accountantConfig, locationAndDate: generatedReport.accountantOpinion.locationAndDate }
          : accountantConfig;
      if (nextAccountant !== accountantConfig) {
        setAccountantConfig(nextAccountant);
      }

      const closingRecord: SavedClosingRecord = {
        id: `${updatedWorkbook.fileName}__${resolvedCompany}__${resolvedPeriod}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
        savedAt: new Date().toISOString(),
        fileName: updatedWorkbook.fileName,
        companyName: resolvedCompany,
        cnpj: updatedWorkbook.companyMetadata?.cnpj || '',
        period: resolvedPeriod,
        workbook: updatedWorkbook,
        report: generatedReport,
        coverConfig,
        signerConfig: nextAccountant,
      };
      await saveClosingRecord(closingRecord);
      setSavedClosings(await listSavedClosings());
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao processar a contabilidade determinística da planilha.'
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

  const [insertedPdf, setInsertedPdf] = useState<{ name: string; bytes: ArrayBuffer } | null>(null);

  const [cumulativeClosings, setCumulativeClosings] = useState<SavedClosing[]>(() =>
    listCumulativeClosings()
  );
  const [selectedClosingId, setSelectedClosingId] = useState<string>('');
  const [lastTruth, setLastTruth] = useState<AccountingTruth | null>(null);

  const selectedClosing = cumulativeClosings.find((c) => c.id === selectedClosingId) ?? null;
  const priorBalancesMap = selectedClosing
    ? new Map<string, number>(Object.entries(selectedClosing.balances))
    : undefined;

  useEffect(() => {
    if (workbook && report) {
      handleGenerateReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClosingId]);

  const handleSaveClosing = () => {
    if (!lastTruth || !report) return;
    const balances: Record<string, number> = {};
    for (const [code, acc] of lastTruth.accountBalances.entries()) {
      // Only patrimonial analytical accounts (1.* and 2.*, level >= 4)
      if (acc.level >= 4 && (code.startsWith('1.') || code.startsWith('2.')) && acc.balance !== 0) {
        // Store as net debit (positive = debit balance), the convention
        // buildAccountBalances expects for prior balances. Sign by account
        // nature, not by current side: contra accounts such as 2.3.2.01
        // (prejuízos acumulados, debit balance in a credit-normal group)
        // would otherwise come back inverted next period.
        const isDebitNormal = code.startsWith('1.') || code.startsWith('4.');
        balances[code] = isDebitNormal ? acc.balance : -acc.balance;
      }
    }
    // Incorporate period net income into 2.3.2.01 (Lucros/Prejuízos
    // Acumulados). Net-debit convention: a loss (negative netIncome)
    // increases the debit balance of accumulated losses.
    const netIncome = lastTruth.dre.netIncome;
    if (netIncome !== 0) {
      const prev23201 = balances['2.3.2.01'] ?? 0;
      const next23201 = Math.round((prev23201 - netIncome) * 100) / 100;
      if (next23201 !== 0) {
        balances['2.3.2.01'] = next23201;
      } else {
        delete balances['2.3.2.01'];
      }
    }
    const id = `${report.companyName}__${report.periodLabel}`.replace(/\s+/g, '_');
    const next = saveCumulativeClosing({
      id,
      companyName: report.companyName,
      periodLabel: report.periodLabel,
      savedAt: new Date().toISOString(),
      balances,
    });
    setCumulativeClosings(next);
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    await exportPortraitReportPdf(
      report,
      selectedSheets,
      theme,
      sections,
      coverConfig,
      accountantConfig,
      { insertedPdfBytes: insertedPdf?.bytes ?? null }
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
              savedClosings={savedClosings}
              onLoadSavedClosing={handleLoadSavedClosing}
              onDeleteSavedClosing={handleDeleteSavedClosing}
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
              onUpdateReportField={handleUpdateReportField}
              insertedPdfName={insertedPdf?.name ?? null}
              onSelectInsertedPdf={async (file) => {
                const bytes = await file.arrayBuffer();
                setInsertedPdf({ name: file.name, bytes });
              }}
              onClearInsertedPdf={() => setInsertedPdf(null)}
              savedClosings={cumulativeClosings}
              selectedClosingId={selectedClosingId}
              onSelectClosingId={setSelectedClosingId}
              onSaveClosing={lastTruth ? handleSaveClosing : undefined}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
