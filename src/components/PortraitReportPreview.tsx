import { useEffect, useMemo, useState } from 'react';
import { Download, Printer, FileText, ShieldCheck, Pencil, Check, FilePlus2, X, Save } from 'lucide-react';
import type { SavedClosing } from '../utils/localClosingStorage';
import { AuditFindingsPanel } from './AuditFindingsPanel';
import { EditableText } from './EditableText';
import { formatBrl, formatPtBrNumber } from '../utils/numberFormat';
import type {
  AccountantOpinionSection,
  AccountantSignerConfig,
  FormalCoverConfig,
  LaymanReport,
  ParsedSheet,
  PdfTheme,
  ReportSectionsConfig,
} from '../types/accounting';
import {
  extractConsolidatedSignatureBlock,
  formatSheetForPortraitReport,
  looksNumericCell,
  type FormattedSubTable,
} from '../utils/sheetReportFormatter';
import { loadCleanLogoDataUrl } from '../utils/logoHelper';

interface PortraitReportPreviewProps {
  report: LaymanReport | null;
  selectedSheets: ParsedSheet[];
  theme: PdfTheme;
  sections: ReportSectionsConfig;
  coverConfig: FormalCoverConfig;
  accountantConfig: AccountantSignerConfig;
  isGenerating: boolean;
  errorMessage: string | null;
  onDownloadPdf: () => void;
  onPrintPdf: () => void;
  onLoadDefaultSample: () => void;
  onRetry: () => void;
  onUpdateReportField?: <K extends keyof LaymanReport>(key: K, value: LaymanReport[K]) => void;
  insertedPdfName?: string | null;
  onSelectInsertedPdf?: (file: File) => void;
  onClearInsertedPdf?: () => void;
  savedClosings?: SavedClosing[];
  selectedClosingId?: string;
  onSelectClosingId?: (id: string) => void;
  onSaveClosing?: () => void;
}

const THEME_STYLES: Record<
  PdfTheme,
  {
    sheetBg: string;
    sheetBorder: string;
    headerWrap: string;
    kickerText: string;
    titleText: string;
    titleFont: string;
    sectionHeading: string;
    accentBar: string;
    surfaceBg: string;
    tableHead: string;
  }
> = {
  editorial: {
    sheetBg: 'bg-[#FBF9F5]',
    sheetBorder: 'border-[#E0DBD2]',
    headerWrap: 'border-b border-[#D6CEBE] pt-5 pb-2.5 text-center',
    kickerText: 'text-[#78716C]',
    titleText: 'text-[#1C1917]',
    titleFont: 'font-[var(--font-display)]',
    sectionHeading: 'text-[#1C1917] font-[var(--font-display)]',
    accentBar: 'bg-[#9A3412]',
    surfaceBg: 'bg-[#F4F0E8] border-[#E0DBD2]',
    tableHead: 'bg-[#1C1917] text-[#FBF9F5]',
  },
  executive: {
    sheetBg: 'bg-white',
    sheetBorder: 'border-[#E2E8F0]',
    headerWrap: 'border-b border-[#E2E8F0] pt-5 pb-2.5 text-center',
    kickerText: 'text-[#64748B]',
    titleText: 'text-[#0F172A]',
    titleFont: 'font-[var(--font-display)]',
    sectionHeading: 'text-[#1B365D] font-[var(--font-sans)]',
    accentBar: 'bg-[#1B365D]',
    surfaceBg: 'bg-[#F8FAFC] border-[#E2E8F0]',
    tableHead: 'bg-[#1B365D] text-white',
  },
  corporate: {
    sheetBg: 'bg-white',
    sheetBorder: 'border-[#D4E0D8]',
    headerWrap:
      'bg-[#18181B] text-white -mx-8 sm:-mx-11 -mt-8 sm:-mt-11 px-8 sm:px-11 pt-12 pb-3.5 mb-6 text-center',
    kickerText: 'text-[#D4D4D8]',
    titleText: 'text-white',
    titleFont: 'font-[var(--font-display)]',
    sectionHeading: 'text-[#14532D] font-[var(--font-sans)]',
    accentBar: 'bg-[#14532D]',
    surfaceBg: 'bg-[#F4F7F5] border-[#D4E0D8]',
    tableHead: 'bg-[#14532D] text-white',
  },
};

function getSentimentClass(sentiment: string): string {
  switch (sentiment) {
    case 'positive':
      return 'text-[#15803D]';
    case 'attention':
      return 'text-[#B45309]';
    case 'negative':
    case 'critical':
      return 'text-[#B91C1C]';
    default:
      return 'text-[#18181B]';
  }
}

function getHealthText(level: LaymanReport['healthLevel']): { label: string; colorClass: string } {
  if (level === 'positive') {
    return { label: 'Leitura geral: Saudável', colorClass: 'text-[#15803D]' };
  }
  if (level === 'critical') {
    return { label: 'Leitura geral: Ponto crítico', colorClass: 'text-[#B91C1C]' };
  }
  return { label: 'Leitura geral: Requer atenção', colorClass: 'text-[#B45309]' };
}

export function PortraitReportPreview({
  report,
  selectedSheets,
  theme,
  sections,
  coverConfig,
  accountantConfig,
  isGenerating,
  errorMessage,
  onDownloadPdf,
  onPrintPdf,
  onLoadDefaultSample,
  onRetry,
  onUpdateReportField,
  insertedPdfName,
  onSelectInsertedPdf,
  onClearInsertedPdf,
  savedClosings,
  selectedClosingId,
  onSelectClosingId,
  onSaveClosing,
}: PortraitReportPreviewProps) {
  const styles = THEME_STYLES[theme];
  const formattedSheets = useMemo(
    () => (sections.includeAllWorkbookReports ? selectedSheets.map(formatSheetForPortraitReport) : []),
    [sections.includeAllWorkbookReports, selectedSheets]
  );

  const [cleanedLogoUrl, setCleanedLogoUrl] = useState<string>(coverConfig.logoUrl);
  const [activeTab, setActiveTab] = useState<'document' | 'audit'>('document');
  const [isEditingTexts, setIsEditingTexts] = useState(false);
  const [justSavedClosing, setJustSavedClosing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadCleanLogoDataUrl(coverConfig.logoUrl)
      .then((res) => {
        if (!cancelled) setCleanedLogoUrl(res.dataUrl);
      })
      .catch(() => {
        if (!cancelled) setCleanedLogoUrl(coverConfig.logoUrl);
      });
    return () => {
      cancelled = true;
    };
  }, [coverConfig.logoUrl]);

  // Extract CNPJ / CNAE from any formatted sheet metadata if present
  const extractedCnpj = useMemo(() => {
    for (const s of formattedSheets) {
      const found = s.metadataPairs.find((m) => /cnpj/i.test(m.label)) ??
        s.coverPairs?.find((m) => /cnpj/i.test(m.label));
      if (found) return found.value;
    }
    return '';
  }, [formattedSheets]);

  const consolidatedTermSignatures = useMemo(
    () =>
      extractConsolidatedSignatureBlock(
        formattedSheets,
        accountantConfig,
        report ? `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}` : undefined
      ),
    [formattedSheets, accountantConfig, coverConfig.cityState, report]
  );

  const hasResponsibilityTerm =
    sections.includeAllWorkbookReports && formattedSheets.length > 0;

  const totalPreviewUnits =
    (sections.includeFormalCoverPage ? 1 : 0) +
    formattedSheets.length +
    (hasResponsibilityTerm ? 1 : 0);

  return (
    <section id="previa" className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#18181B]">
            Prévia em Folha A4 Retrato
          </h2>
          <p className="text-xs text-[#71717A]">
            {report
              ? `${sections.includeFormalCoverPage ? 'Capa do Balancete + ' : ''}${formattedSheets.length} demonstrativo(s)${hasResponsibilityTerm ? ' + Termo de Assinaturas' : ''} + Relatório Executivo Financeiro${sections.includeAccountantOpinion ? ' + Parecer do Contador' : ''}`
              : 'Proporção vertical 210 × 297 mm pronta para envio a sócios e clientes'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {report?.auditSummary && (
            <div className="inline-flex rounded-lg border border-[#D4D2CC] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('document')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
                  activeTab === 'document'
                    ? 'bg-[#1B365D] text-white'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Relatório A4</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
                  activeTab === 'audit'
                    ? 'bg-[#1B365D] text-white'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Auditoria ({report.auditSummary.passedChecks}/{report.auditSummary.totalChecks})
                </span>
              </button>
            </div>
          )}
          {report && formattedSheets.length > 0 && activeTab === 'document' && (
            <a
              href="#relatorio-leigos-final"
              className="mr-1 text-xs font-medium text-[#1B365D] hover:underline whitespace-nowrap"
            >
              Ir para o Relatório Executivo Financeiro ↓
            </a>
          )}
          {onSelectClosingId && savedClosings && savedClosings.length > 0 && (
            <select
              value={selectedClosingId ?? ''}
              onChange={(e) => onSelectClosingId(e.target.value)}
              title="Partir de um fechamento anterior (modo cumulativo)"
              className="rounded-lg border border-[#D4D2CC] bg-white px-2.5 py-2 text-xs font-medium text-[#18181B] focus:border-[#1B365D] focus:outline-none cursor-pointer"
            >
              <option value="">Período isolado (sem saldo anterior)</option>
              {savedClosings.map((c) => (
                <option key={c.id} value={c.id}>
                  Partir de: {c.periodLabel}
                </option>
              ))}
            </select>
          )}
          {report && onSaveClosing && activeTab === 'document' && (
            <button
              type="button"
              onClick={() => {
                onSaveClosing();
                setJustSavedClosing(true);
                setTimeout(() => setJustSavedClosing(false), 2500);
              }}
              title="Salvar fechamento deste período na Base Local para usar no próximo mês"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                justSavedClosing
                  ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                  : 'border-[#D4D2CC] bg-white text-[#18181B] hover:bg-[#FAF9F7]'
              }`}
            >
              {justSavedClosing ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Fechamento Salvo</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salvar Fechamento</span>
                </>
              )}
            </button>
          )}
          {report && onSelectInsertedPdf && activeTab === 'document' && (
            insertedPdfName ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B365D]/30 bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#1B365D]">
                <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="max-w-[140px] truncate" title={`PDF inserido entre DFC e Relatório Executivo: ${insertedPdfName}`}>
                  {insertedPdfName}
                </span>
                <button
                  type="button"
                  onClick={onClearInsertedPdf}
                  title="Remover PDF inserido"
                  className="ml-0.5 rounded p-0.5 hover:bg-[#DBEAFE] cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D2CC] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#FAF9F7] cursor-pointer whitespace-nowrap" title="Inserir PDF entre DFC (Método Direto) e Relatório Executivo Financeiro">
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inserir PDF</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onSelectInsertedPdf(file);
                    e.target.value = '';
                  }}
                />
              </label>
            )
          )}
          {report && onUpdateReportField && activeTab === 'document' && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => setIsEditingTexts((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isEditingTexts
                  ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                  : 'border-[#D4D2CC] bg-white text-[#18181B] hover:bg-[#FAF9F7]'
              }`}
            >
              {isEditingTexts ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Concluir Edição</span>
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editar Textos</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            disabled={!report || isGenerating}
            onClick={onPrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D2CC] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#FAF9F7] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Imprimir / Salvar PDF</span>
          </button>
          <button
            type="button"
            disabled={!report || isGenerating}
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#152A4A] disabled:cursor-not-allowed disabled:bg-[#D4D2CC] disabled:text-[#71717A] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Baixar PDF Retrato</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-5 py-4 text-sm text-[#991B1B]"
        >
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Não foi possível gerar o relatório</p>
            <p className="mt-1 text-xs leading-relaxed">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            disabled={isGenerating}
            className="shrink-0 rounded-lg border border-[#B91C1C]/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {isGenerating && (
        <div
          aria-busy="true"
          className="mx-auto w-full max-w-[794px] min-h-[1040px] rounded-sm border border-[#E4E2DD] bg-white p-8 sm:p-11 shadow-sm space-y-8 animate-pulse"
        >
          <div className="space-y-3 border-b border-[#E4E2DD] pb-6">
            <div className="h-3 w-48 rounded bg-[#EAE8E2]" />
            <div className="h-8 w-3/4 rounded bg-[#EAE8E2]" />
          </div>
          <div className="h-20 rounded-lg bg-[#F6F5F2]" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-28 rounded-lg bg-[#F6F5F2]" />
            <div className="h-28 rounded-lg bg-[#F6F5F2]" />
            <div className="h-28 rounded-lg bg-[#F6F5F2]" />
            <div className="h-28 rounded-lg bg-[#F6F5F2]" />
          </div>
          <div className="space-y-3">
            <div className="h-4 w-56 rounded bg-[#EAE8E2]" />
            <div className="h-3 w-full rounded bg-[#F6F5F2]" />
            <div className="h-3 w-11/12 rounded bg-[#F6F5F2]" />
            <div className="h-3 w-4/5 rounded bg-[#F6F5F2]" />
          </div>
        </div>
      )}

      {!isGenerating && !report && (
        <div className="mx-auto flex w-full max-w-[794px] min-h-[760px] flex-col items-center justify-center rounded-sm border border-[#E4E2DD] bg-white p-10 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6F5F2] text-[#1B365D]">
            <FileText className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-[var(--font-display)] text-xl font-semibold text-[#18181B]">
            Seu pacote completo em PDF retrato aparecerá aqui
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52525B]">
            Carregue sua planilha à esquerda (Capa do Balancete, Plano de Contas, Balancete, DRE)
            e clique em <strong className="font-semibold text-[#18181B]">Gerar PDF Completo</strong>.
            Todos os relatórios da planilha virão formatados em A4 vertical, com o relatório executivo financeiro no final.
          </p>

          <div className="mt-8 grid w-full max-w-xl grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#E4E2DD] pt-6 text-left">
            <div>
              <p className="text-xs font-semibold text-[#18181B]">01. Todos os demonstrativos</p>
              <p className="mt-1 text-xs text-[#71717A]">
                Capa do Balancete, Plano de Contas e Balancete preservados integralmente.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#18181B]">02. Caixa & Sócios abertos</p>
              <p className="mt-1 text-xs text-[#71717A]">
                Caixa separado de Liquidez Imediata e Obrigações com Sócios por rubrica.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#18181B]">03. Liquidez & Leitura final</p>
              <p className="mt-1 text-xs text-[#71717A]">
                Índices de liquidez, endividamento e projeção antes das recomendações.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLoadDefaultSample}
            className="mt-8 rounded-lg border border-[#D4D2CC] bg-white px-4 py-2 text-sm font-medium text-[#1B365D] transition-colors hover:bg-[#FAF9F7] cursor-pointer"
          >
            Carregar planilha completa de exemplo
          </button>
        </div>
      )}

      {!isGenerating && report && activeTab === 'audit' && report.auditSummary && (
        <div className="no-print">
          <AuditFindingsPanel audit={report.auditSummary} />
        </div>
      )}

      {!isGenerating && report && activeTab === 'document' && (
        <div className="space-y-8">
          {/* =============================================================== */}
          {/* PÁGINA 1: CAPA FORMAL DO BALANCETE (BORDA DUPLA + LOGO)         */}
          {/* =============================================================== */}
          {sections.includeFormalCoverPage && (
            <article
              aria-label="Capa Formal do Balancete"
              className="print-formal-cover mx-auto w-full max-w-[794px] min-h-[1040px] rounded-sm border border-[#E4E2DD] bg-white p-6 sm:p-8 shadow-sm flex"
            >
              <div className="relative w-full flex-1 border-[3px] border-[#0A1E5C] p-1.5 flex">
                {/* Cantos geométricos clássicos estilo capa oficial */}
                <span aria-hidden="true" className="pointer-events-none absolute -top-[3px] -left-[3px] h-5 w-5 border-r-[2px] border-b-[2px] border-[#0A1E5C]" />
                <span aria-hidden="true" className="pointer-events-none absolute -top-[3px] -right-[3px] h-5 w-5 border-l-[2px] border-b-[2px] border-[#0A1E5C]" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-5 w-5 border-r-[2px] border-t-[2px] border-[#0A1E5C]" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-5 w-5 border-l-[2px] border-t-[2px] border-[#0A1E5C]" />

                <div className="w-full flex-1 border-[1.5px] border-[#0A1E5C] px-8 sm:px-14 py-12 flex flex-col items-center justify-between text-center">
                  {/* Topo: Logo + Identificação da Empresa */}
                  <div className="flex flex-col items-center">
                    {cleanedLogoUrl && (
                      <div className="mb-7 flex items-center justify-center">
                        <img
                          src={cleanedLogoUrl}
                          alt={`Logo ${report.companyName}`}
                          className="max-h-44 w-auto object-contain"
                        />
                      </div>
                    )}
                    {extractedCnpj && (
                      <p className="font-[var(--font-display)] text-sm font-medium tracking-wide text-[#18181B]">
                        CNPJ {extractedCnpj}
                      </p>
                    )}
                    <h2 className="mt-3 max-w-md font-[var(--font-display)] text-2xl sm:text-[26px] font-bold leading-snug text-[#18181B]">
                      {report.companyName}
                    </h2>
                  </div>

                  {/* Centro: Título BALANCETE + Período em itálico clássico */}
                  <div className="my-12 space-y-2.5">
                    <p className="font-[var(--font-display)] text-3xl sm:text-[34px] font-semibold italic tracking-wider text-[#0F172A]">
                      {coverConfig.documentTitle || 'BALANCETE'}
                    </p>
                    <p className="font-[var(--font-display)] text-2xl font-bold italic text-[#18181B]">
                      {report.periodLabel}
                    </p>
                  </div>

                  {/* Rodapé da Capa: Cidade - UF */}
                  <div className="pb-4">
                    <p className="font-[var(--font-display)] text-base sm:text-lg font-bold tracking-wide text-[#18181B]">
                      {coverConfig.cityState || 'Fortaleza - CE'}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* =============================================================== */}
          {/* PARTE 1: TODOS OS RELATÓRIOS DA PLANILHA (Capa, Plano, Balancete) */}
          {/* =============================================================== */}
          {formattedSheets.map((sheet, sIdx) => (
            <article
              key={sheet.id}
              aria-label={`Demonstrativo ${sheet.name}`}
              className={`print-only-sheet ${
                sIdx > 0 || sections.includeFormalCoverPage ? 'print-page-break' : ''
              } mx-auto w-full max-w-[794px] rounded-sm border p-8 sm:p-11 shadow-sm ${styles.sheetBg} ${styles.sheetBorder}`}
            >
              <header className={styles.headerWrap}>
                <p className={`text-xs font-semibold tracking-wide ${styles.kickerText}`}>
                  {report.companyName}
                  <span aria-hidden="true"> · </span>
                  {report.periodLabel}
                  <span aria-hidden="true"> · </span>
                  Demonstrativo {sIdx + 1} de {formattedSheets.length}
                </p>
                <h2
                  className={`mt-5 text-2xl font-semibold leading-tight ${styles.titleFont} ${styles.titleText}`}
                >
                  {sheet.kind === 'cover' ? sheet.coverTitle || sheet.displayTitle : sheet.displayTitle}
                </h2>
              </header>

              {sheet.kind === 'cover' && sheet.coverPairs ? (
                <div className="mt-6 overflow-hidden rounded-md border border-[#E4E2DD] bg-white">
                  <dl className="divide-y divide-[#ECEAE4]">
                    {sheet.coverPairs.map((pair, pIdx) => (
                      <div
                        key={pIdx}
                        className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 px-4 py-3 text-xs"
                      >
                        <dt className="font-semibold text-[#52525B]">{pair.label}</dt>
                        <dd className="font-medium text-[#18181B] break-words">{pair.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {/* Cabeçalho institucional estruturado (CNPJ, Abertura, CNAE, Período, Moeda, Endereço) */}
                  {(sheet.subtitleLines.length > 0 || sheet.metadataPairs.length > 0) && (
                    <div className={`rounded-md border px-4 py-3 text-xs space-y-2 ${styles.surfaceBg}`}>
                      {sheet.subtitleLines.length > 0 && (
                        <p className="font-semibold text-[#18181B] border-b border-[#E4E2DD] pb-1.5">
                          {sheet.subtitleLines.join(' · ')}
                        </p>
                      )}
                      {sheet.metadataPairs.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-[11px]">
                          {sheet.metadataPairs.map((m, mIdx) => (
                            <div
                              key={mIdx}
                              className={`flex gap-1.5 ${
                                /endere[çc]o/i.test(m.label) ? 'sm:col-span-2' : ''
                              }`}
                            >
                              <span className="font-semibold text-[#52525B] shrink-0">{m.label}:</span>
                              <span className="text-[#18181B] break-words">{m.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {sheet.layoutMode === 'ledger-by-rubric' && sheet.rubricGroups ? (
                    /* Livro Razão agrupado POR RUBRICA */
                    <div className="space-y-5">
                      {sheet.rubricGroups.map((group, gIdx) => (
                        <div
                          key={gIdx}
                          className="overflow-hidden rounded-md border border-[#E4E2DD] bg-white"
                        >
                          <div className={`flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E2DD] px-3.5 py-2.5 ${styles.surfaceBg}`}>
                            <div className="min-w-0">
                              <span className="font-[var(--font-mono)] text-[11px] font-semibold text-[#1B365D]">
                                {group.accountCode}
                              </span>
                              <span aria-hidden="true" className="mx-1.5 text-[#A1A1AA]">
                                —
                              </span>
                              <span className="text-xs font-semibold text-[#18181B]">
                                {group.accountName}
                              </span>
                            </div>
                            <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#18181B] whitespace-nowrap">
                              Saldo Final: {group.finalBalanceFormatted}
                            </span>
                          </div>

                          <table className="w-full table-fixed border-collapse text-left text-[10.5px]">
                            <colgroup>
                              <col style={{ width: '13%' }} />
                              <col style={{ width: '42%' }} />
                              <col style={{ width: '15%' }} />
                              <col style={{ width: '15%' }} />
                              <col style={{ width: '15%' }} />
                            </colgroup>
                            <thead className="border-b border-[#ECEAE4] bg-[#FAF9F7] text-[#52525B]">
                              <tr>
                                <th className="px-2.5 py-1.5 font-semibold">Data</th>
                                <th className="px-2.5 py-1.5 font-semibold">Histórico / Contrapartida</th>
                                <th className="px-2.5 py-1.5 font-semibold text-right">Débito</th>
                                <th className="px-2.5 py-1.5 font-semibold text-right">Crédito</th>
                                <th className="px-2.5 py-1.5 font-semibold text-right">Saldo</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F0EFEA] tabular-nums">
                              {group.entries.map((entry, eIdx) => (
                                <tr key={eIdx} className="text-[#27272A]">
                                  <td className="px-2.5 py-1.5 font-[var(--font-mono)] whitespace-nowrap align-top">
                                    {entry.date}
                                  </td>
                                  <td className="px-2.5 py-1.5 break-normal align-top">
                                    {entry.docNumber && (
                                      <span className="mr-1.5 font-[var(--font-mono)] text-[10px] text-[#71717A]">
                                        #{entry.docNumber}
                                      </span>
                                    )}
                                    {entry.counterpartOrHistory}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] whitespace-nowrap align-top">
                                    {entry.debitFormatted}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] whitespace-nowrap align-top">
                                    {entry.creditFormatted}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] font-medium whitespace-nowrap align-top">
                                    {entry.balanceFormatted}
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-[#F6F5F2] font-semibold text-[#18181B]">
                                <td colSpan={2} className="px-2.5 py-1.5">
                                  Totais da Rubrica
                                </td>
                                <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] whitespace-nowrap">
                                  {group.totalDebitFormatted}
                                </td>
                                <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] whitespace-nowrap">
                                  {group.totalCreditFormatted}
                                </td>
                                <td className="px-2.5 py-1.5 text-right font-[var(--font-mono)] whitespace-nowrap">
                                  {group.finalBalanceFormatted}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>
                  ) : sheet.layoutMode === 'journal' && sheet.journalEntries ? (
                    /* Lançamentos / Livro Diário adaptado para A4 Retrato */
                    <div className="divide-y divide-[#ECEAE4] rounded-md border border-[#E4E2DD] bg-white">
                      {sheet.journalEntries.map((entry, eIdx) => (
                        <div key={eIdx} className="px-4 py-3 text-xs space-y-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex items-center gap-2 text-[11px] text-[#52525B]">
                              {entry.number && (
                                <span className="font-[var(--font-mono)] font-semibold text-[#18181B]">
                                  Lançamento #{entry.number}
                                </span>
                              )}
                              {entry.number && <span aria-hidden="true">·</span>}
                              <span className="font-[var(--font-mono)]">{entry.date}</span>
                              {entry.status && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{entry.status}</span>
                                </>
                              )}
                            </div>
                            <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#18181B] whitespace-nowrap">
                              {entry.amountFormatted}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] rounded bg-[#FAF9F7] px-3 py-2">
                            <div>
                              <span className="font-semibold text-[#15803D]">Débito: </span>
                              <span className="text-[#18181B]">{entry.debitAccount}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[#B45309]">Crédito: </span>
                              <span className="text-[#18181B]">{entry.creditAccount}</span>
                            </div>
                          </div>

                          {entry.history && (
                            <p className="text-[11px] leading-relaxed text-[#52525B]">
                              <span className="font-semibold text-[#3F3F46]">Histórico: </span>
                              {entry.history}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : sheet.layoutMode === 'stacked' ? (
                    /* Modo Retrato Adaptado para planilhas muito largas sem formato padrão */
                    <div className="divide-y divide-[#ECEAE4] rounded-md border border-[#E4E2DD] bg-white">
                      {sheet.rows.map((row, rIdx) => {
                        if (row.isFullWidthBanner) {
                          return (
                            <div
                              key={rIdx}
                              className={`px-3.5 py-2 text-xs font-semibold ${
                                row.isTotal
                                  ? 'bg-[#F6F5F2] text-[#18181B]'
                                  : 'bg-[#FAF9F7] text-[#1B365D]'
                              }`}
                            >
                              {row.bannerText}
                            </div>
                          );
                        }

                        const textCells = sheet.columns
                          .map((col, cIdx) => ({
                            col,
                            val: row.cells[cIdx],
                            isNum: sheet.numericColumnIndices.includes(cIdx),
                          }))
                          .filter((item) => !item.isNum && item.val);

                        const numCells = sheet.columns
                          .map((col, cIdx) => ({
                            col,
                            val: row.cells[cIdx],
                            isNum: sheet.numericColumnIndices.includes(cIdx),
                          }))
                          .filter((item) => item.isNum);

                        const rowBg = row.isTotal
                          ? 'bg-[#F6F5F2] font-semibold'
                          : row.isGroupHeader
                          ? 'bg-[#FAF9F7] font-semibold'
                          : '';

                        return (
                          <div
                            key={rIdx}
                            className={`px-3.5 py-2.5 text-xs ${rowBg}`}
                            style={{ paddingLeft: `${14 + row.indentLevel * 10}px` }}
                          >
                            <div className="font-medium text-[#18181B] break-normal">
                              {textCells.map((t) => t.val).join(' — ') || '—'}
                            </div>
                            {numCells.length > 0 && (
                              <div className="mt-1.5 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1">
                                {numCells.map((n, nIdx) => (
                                  <div key={nIdx} className="flex items-baseline justify-between gap-1.5 text-[11px]">
                                    <span className="text-[#71717A] truncate">{n.col}:</span>
                                    <span className="font-[var(--font-mono)] font-medium tabular-nums text-[#18181B] whitespace-nowrap">
                                      {n.val || '—'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Tabela(s) Retrato Adaptada(s) com Todas as Colunas Visíveis e Subtabelas Independentes */
                    <div className="space-y-5">
                      {(sheet.subTables && sheet.subTables.length > 0
                        ? sheet.subTables
                        : [
                            {
                              columns: sheet.columns,
                              columnWidthsPct: sheet.columnWidthsPct,
                              numericColumnIndices: sheet.numericColumnIndices,
                              rows: sheet.rows,
                            } as FormattedSubTable,
                          ]
                      ).map((sub, subIdx) => (
                        <div key={subIdx} className="space-y-2">
                          {sub.title && (
                            <h3 className="text-xs font-semibold tracking-wide text-[#1B365D]">
                              {sub.title}
                            </h3>
                          )}
                          <div className="overflow-hidden rounded-md border border-[#E4E2DD]">
                            <table className="w-full table-fixed border-collapse text-left text-[10.5px]">
                              <colgroup>
                                {sub.columnWidthsPct.map((pct, cIdx) => (
                                  <col key={cIdx} style={{ width: `${pct}%` }} />
                                ))}
                              </colgroup>
                              <thead className={styles.tableHead}>
                                <tr>
                                  {sub.columns.map((col, cIdx) => {
                                    const isNum = sub.numericColumnIndices.includes(cIdx);
                                    const isShortSingleWord = !col.includes(' ') && col.length <= 12;
                                    return (
                                      <th
                                        key={cIdx}
                                        className={`px-2 py-2 font-semibold align-bottom ${
                                          isShortSingleWord ? 'whitespace-nowrap' : 'break-normal'
                                        } ${isNum ? 'text-right' : 'text-left'}`}
                                      >
                                        {col}
                                      </th>
                                    );
                                  })}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#ECEAE4] bg-white tabular-nums">
                                {sub.rows.map((row, rIdx) => {
                                  if (row.isFullWidthBanner) {
                                    return (
                                      <tr
                                        key={rIdx}
                                        className={
                                          row.isTotal
                                            ? 'bg-[#F6F5F2] font-semibold text-[#18181B]'
                                            : 'bg-[#FAF9F7] font-semibold text-[#1B365D]'
                                        }
                                      >
                                        <td colSpan={sub.columns.length} className="px-2 py-2 break-normal">
                                          {row.bannerText}
                                        </td>
                                      </tr>
                                    );
                                  }

                                  const rowClass = row.isTotal
                                    ? 'bg-[#F6F5F2] font-semibold text-[#18181B]'
                                    : row.isGroupHeader
                                    ? 'bg-[#FAF9F7] font-semibold text-[#1B365D]'
                                    : 'text-[#27272A]';

                                  return (
                                    <tr key={rIdx} className={rowClass}>
                                      {sub.columns.map((colHeader, cIdx) => {
                                        const isNumCol = sub.numericColumnIndices.includes(cIdx);
                                        const cellValue = row.cells[cIdx] || '—';
                                        const cellIsActuallyNumeric =
                                          cellValue === '—' || looksNumericCell(cellValue, colHeader);
                                        const alignRight = isNumCol && cellIsActuallyNumeric;

                                        const isDescCol =
                                          !isNumCol &&
                                          /descri|conta|rubrica|hist|detalhe|ativo|passivo|evento/i.test(
                                            colHeader
                                          );
                                        const keepSingleLine =
                                          alignRight ||
                                          /^(tipo|nat|natureza|grau|d\/c)$/i.test(
                                            colHeader.trim()
                                          );
                                        const sideCodeMatch =
                                          cIdx > 0 ? row.cells[cIdx - 1]?.trim().match(/^(\d+(?:\.\d+)*)$/) : null;
                                        const cellIndentLevel = sideCodeMatch
                                          ? Math.min((sideCodeMatch[1].match(/\./g) || []).length, 3)
                                          : row.indentLevel;
                                        return (
                                          <td
                                            key={cIdx}
                                            style={
                                              isDescCol && cellIndentLevel > 0
                                                ? { paddingLeft: `${8 + cellIndentLevel * 5}px` }
                                                : undefined
                                            }
                                            className={`px-2 py-1.5 align-top ${
                                              alignRight
                                                ? 'text-right font-[var(--font-mono)] whitespace-nowrap'
                                                : keepSingleLine
                                                ? 'text-left whitespace-nowrap'
                                                : 'text-left break-normal'
                                            }`}
                                          >
                                            {cellValue}
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              )}

              <footer className="mt-8 border-t border-[#E4E2DD] pt-3 flex items-center justify-between text-[11px] text-[#71717A]">
                <span>
                  {report.companyName} · {sheet.displayTitle}
                </span>
                <span>{report.periodLabel}</span>
              </footer>
            </article>
          ))}



          {/* =============================================================== */}
          {/* PARTE 2: RELATÓRIO EXECUTIVO FINANCEIRO                         */}
          {/* =============================================================== */}
          <article
            id="relatorio-leigos-final"
            aria-label="Relatório Executivo Financeiro do Período"
            className={`print-only-sheet ${totalPreviewUnits > 0 ? 'print-page-break' : ''} mx-auto w-full max-w-[794px] rounded-sm border p-8 sm:p-11 shadow-sm ${styles.sheetBg} ${styles.sheetBorder}`}
          >
            <header className={styles.headerWrap}>
              <p className={`text-xs font-semibold tracking-wide ${styles.kickerText}`}>
                {report.companyName}
                <span aria-hidden="true"> · </span>
                {report.periodLabel}
                <span aria-hidden="true"> · </span>
                Relatório Executivo Financeiro
              </p>
              <EditableText
                isEditing={isEditingTexts}
                as="h1"
                value={
                  !report.reportTitle || /para leigos/i.test(report.reportTitle)
                    ? 'Relatório Executivo Financeiro — Fase de Estruturação'
                    : report.reportTitle
                }
                onChange={(val) => onUpdateReportField?.('reportTitle', val)}
                className={`mt-5 text-2xl sm:text-[28px] font-semibold leading-tight text-balance ${styles.titleFont} ${styles.titleText}`}
              />
            </header>

            {/* DIAGNÓSTICO RÁPIDO */}
            <div className={`mt-6 rounded-lg border px-5 py-3.5 ${styles.surfaceBg}`}>
              <p className={`text-xs font-semibold ${getHealthText(report.healthLevel).colorClass}`}>
                {getHealthText(report.healthLevel).label}
              </p>
              <EditableText
                isEditing={isEditingTexts}
                value={report.healthVerdict}
                onChange={(val) => onUpdateReportField?.('healthVerdict', val)}
                className="mt-1.5 text-sm leading-snug text-[#18181B]"
              />
            </div>

            {/* 4 INDICADORES CHAVE */}
            {report.kpis.length > 0 && (
              <section className="mt-7">
                <h2 className={`text-sm font-semibold tracking-tight ${styles.sectionHeading}`}>
                  Principais Números do Período
                </h2>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {report.kpis.slice(0, 4).map((kpi, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#E4E2DD] bg-white p-4 flex flex-col justify-between"
                    >
                      <div>
                        <EditableText
                          isEditing={isEditingTexts}
                          value={kpi.label}
                          onChange={(val) => {
                            const next = [...report.kpis];
                            next[idx] = { ...next[idx], label: val };
                            onUpdateReportField?.('kpis', next);
                          }}
                          className="text-xs font-medium text-[#71717A]"
                        />
                        <p
                          className={`mt-1.5 font-[var(--font-mono)] text-xl font-semibold tabular-nums ${getSentimentClass(
                            kpi.sentiment
                          )}`}
                        >
                          {kpi.valueFormatted}
                        </p>
                        <EditableText
                          isEditing={isEditingTexts}
                          value={kpi.variationLabel}
                          onChange={(val) => {
                            const next = [...report.kpis];
                            next[idx] = { ...next[idx], variationLabel: val };
                            onUpdateReportField?.('kpis', next);
                          }}
                          className="mt-0.5 text-[11px] font-medium text-[#71717A]"
                        />
                      </div>
                      <EditableText
                        isEditing={isEditingTexts}
                        multiline
                        value={kpi.laymanExplanation}
                        onChange={(val) => {
                          const next = [...report.kpis];
                          next[idx] = { ...next[idx], laymanExplanation: val };
                          onUpdateReportField?.('kpis', next);
                        }}
                        className="mt-3 border-t border-[#F4F3EF] pt-2.5 text-xs leading-relaxed text-[#3F3F46]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* RESUMO EXECUTIVO PARA LEIGOS */}
            {sections.includeExecutiveSummary && report.executiveSummary.length > 0 && (
              <section className="mt-8 border-t border-[#E4E2DD] pt-6">
                <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                  O que esses números significam na prática
                </h2>
                <div className="mt-3 space-y-3.5 max-w-[68ch] text-[14.5px] leading-[1.7] text-[#27272A]">
                  {report.executiveSummary.map((paragraph, pIdx) => (
                    <EditableText
                      key={pIdx}
                      isEditing={isEditingTexts}
                      multiline
                      value={paragraph}
                      onChange={(val) => {
                        const next = [...report.executiveSummary];
                        next[pIdx] = val;
                        onUpdateReportField?.('executiveSummary', next);
                      }}
                      className={
                        !isEditingTexts && pIdx === 0 && theme === 'editorial'
                          ? 'first-letter:font-[var(--font-display)] first-letter:text-4xl first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#1C1917]'
                          : ''
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* CAIXA TOTAL DISPONÍVEL (CAIXA SEPARADO DE LIQUIDEZ IMEDIATA) + OBRIGAÇÕES COM SÓCIOS */}
            {sections.includeCashAndPartners && (
              <div className="mt-8 border-t border-[#E4E2DD] pt-6 space-y-8">
                {/* Caixa Total Disponível */}
                <section>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                      Caixa Total Disponível
                    </h2>
                    <span className="font-[var(--font-mono)] text-base font-semibold tabular-nums text-[#15803D]">
                      {report.cashBreakdown.totalAvailableFormatted}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    {report.cashBreakdown.summaryNote}
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-[#E4E2DD] bg-white p-4">
                      <div className="flex items-baseline justify-between gap-2 border-b border-[#F0EFEA] pb-2">
                        <h3 className="text-xs font-semibold text-[#18181B]">
                          Disponível em Caixa / Bancos
                        </h3>
                        <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#18181B]">
                          {report.cashBreakdown.immediateCashSubtotalFormatted}
                        </span>
                      </div>
                      {report.cashBreakdown.immediateCashItems.length > 0 ? (
                        <ul className="mt-2.5 divide-y divide-[#F4F3EF]">
                          {report.cashBreakdown.immediateCashItems.map((item, idx) => (
                            <li key={idx} className="py-2 text-xs">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-medium text-[#18181B]">{item.label}</span>
                                <span className="font-[var(--font-mono)] font-semibold tabular-nums text-[#18181B] whitespace-nowrap">
                                  {item.amountFormatted}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#71717A]">{item.note}</p>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-3 text-xs text-[#71717A]">
                          Nenhuma conta de caixa ou conta corrente encontrada.
                        </p>
                      )}
                    </div>

                    <div className="rounded-lg border border-[#E4E2DD] bg-white p-4">
                      <div className="flex items-baseline justify-between gap-2 border-b border-[#F0EFEA] pb-2">
                        <h3 className="text-xs font-semibold text-[#18181B]">
                          Aplicações de Liquidez Imediata
                        </h3>
                        <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#1B365D]">
                          {report.cashBreakdown.immediateLiquiditySubtotalFormatted}
                        </span>
                      </div>
                      {report.cashBreakdown.immediateLiquidityItems.length > 0 ? (
                        <ul className="mt-2.5 divide-y divide-[#F4F3EF]">
                          {report.cashBreakdown.immediateLiquidityItems.map((item, idx) => (
                            <li key={idx} className="py-2 text-xs">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-medium text-[#18181B]">{item.label}</span>
                                <span className="font-[var(--font-mono)] font-semibold tabular-nums text-[#18181B] whitespace-nowrap">
                                  {item.amountFormatted}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#71717A]">{item.note}</p>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-3 text-xs text-[#71717A]">
                          Nenhuma aplicação de liquidez imediata identificada na planilha.
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Composição do Passivo Circulante (Sócios + Cartão PJ) */}
                <section className="border-t border-[#E4E2DD] pt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                      Composição do Passivo Circulante (Sócios + Cartão PJ)
                    </h2>
                    <span className="font-[var(--font-mono)] text-base font-semibold tabular-nums text-[#18181B]">
                      {report.partnerObligations.totalFormatted}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    {report.partnerObligations.summaryNote}
                  </p>

                  {report.partnerObligations.items.length > 0 && (
                    <div className="mt-3 overflow-x-auto rounded-md border border-[#E4E2DD]">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className="px-3 py-2.5 font-semibold">Sócio / Conta</th>
                            <th className="px-3 py-2.5 font-semibold">Rubrica</th>
                            <th className="px-3 py-2.5 font-semibold">O que é na prática</th>
                            <th className="px-3 py-2.5 font-semibold text-right">Valor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEAE4] bg-white tabular-nums">
                          {report.partnerObligations.items.map((item, idx) => (
                            <tr key={idx}>
                              <td className="px-3 py-2 font-medium text-[#18181B]">
                                {item.partnerOrRubric}
                              </td>
                              <td className="px-3 py-2 text-[#52525B]">{item.rubricCategory}</td>
                              <td className="px-3 py-2 text-[#52525B]">{item.plainExplanation}</td>
                              <td className="px-3 py-2 text-right font-[var(--font-mono)] font-semibold text-[#18181B] whitespace-nowrap">
                                {item.amountFormatted}
                              </td>
                            </tr>
                          ))}
                          {report.partnerObligations.shareholderGrossFormatted && (
                            <tr className="bg-[#FAF9F7] font-medium text-[#18181B]">
                              <td colSpan={3} className="px-3 py-2">
                                Subtotal Obrigações Brutas com Sócios (Grupo 2.1.1)
                                {report.partnerObligations.shareholderAdvanceFormatted
                                  ? ` · Saldo Líquido após adiantamento (${report.partnerObligations.shareholderAdvanceFormatted}): ${report.partnerObligations.shareholderNetFormatted}`
                                  : ''}
                              </td>
                              <td className="px-3 py-2 text-right font-[var(--font-mono)] whitespace-nowrap">
                                {report.partnerObligations.shareholderGrossFormatted}
                              </td>
                            </tr>
                          )}
                          <tr className="bg-[#F6F5F2] font-semibold text-[#18181B]">
                            <td colSpan={3} className="px-3 py-2">
                              Total do Passivo Circulante (Sócios + Cartão PJ)
                            </td>
                            <td className="px-3 py-2 text-right font-[var(--font-mono)] whitespace-nowrap">
                              {report.partnerObligations.totalFormatted}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* PARA ONDE FOI O DINHEIRO */}
            {sections.includeMoneyBreakdown && report.moneyFlow.length > 0 && (
              <section className="mt-8 border-t border-[#E4E2DD] pt-6">
                <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                  Para onde foi o dinheiro no período
                </h2>
                <div className="mt-4 space-y-4">
                  {(() => {
                    const totalAmt = report.moneyFlow.reduce(
                      (sum, m) => sum + Math.max(0, m.numericAmount || 0),
                      0
                    );
                    const allTinyPct = report.moneyFlow.every(
                      (m) => (m.percentageOfRevenue || 0) <= 0.1
                    );
                    const normalizedItems = report.moneyFlow.map((item) => {
                      const amt = Math.max(0, item.numericAmount || 0);
                      const useExpenseShare =
                        (allTinyPct || ((item.percentageOfRevenue || 0) <= 0.1 && amt > 0)) &&
                        totalAmt > 0;
                      const displayPct = useExpenseShare
                        ? (amt / totalAmt) * 100
                        : item.percentageOfRevenue || 0;
                      const baseLabel = useExpenseShare
                        ? 'dos gastos do período'
                        : item.shareBaseLabel || 'da receita';
                      return { item, displayPct, baseLabel };
                    });
                    const maxPct = Math.max(...normalizedItems.map((n) => n.displayPct), 1);

                    return normalizedItems.map(({ item, displayPct, baseLabel }, idx) => {
                      const widthPct = Math.min(100, Math.max(4, (displayPct / maxPct) * 100));
                      return (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-[#18181B]">
                              {item.category}
                            </span>
                            <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#18181B]">
                              {item.amountFormatted}
                              <span className="ml-1.5 font-normal text-[#71717A]">
                                ({displayPct.toFixed(1).replace('.', ',')}% {baseLabel})
                              </span>
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#EAE8E2]">
                            <div
                              className={`h-full rounded-sm ${styles.accentBar}`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                          <p className="text-xs text-[#52525B]">{item.simpleNote}</p>
                        </div>
                      );
                    });
                  })()}
                </div>
              </section>
            )}

            {/* INDICADORES DE LIQUIDEZ, ENDIVIDAMENTO E PROJEÇÃO */}
            {sections.includeLiquidityDebt && report.liquidityAndDebtIndicators.length > 0 && (
              <section className="mt-8 border-t border-[#E4E2DD] pt-6">
                <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                  Indicadores de Liquidez, Endividamento e Projeção
                </h2>
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {report.liquidityAndDebtIndicators.map((ind, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#E4E2DD] bg-white p-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A]">
                          <span>
                            {ind.category === 'liquidez'
                              ? 'Liquidez'
                              : ind.category === 'projecao'
                              ? 'Projeção'
                              : 'Endividamento'}
                            <span aria-hidden="true"> · </span>
                            <span className={getSentimentClass(ind.status)}>
                              {ind.statusLabel}
                            </span>
                          </span>
                        </div>
                        <div className="mt-1 flex items-baseline justify-between gap-3">
                          <h3 className="text-sm font-semibold text-[#18181B]">{ind.name}</h3>
                          <span
                            className={`font-[var(--font-mono)] text-lg font-semibold tabular-nums whitespace-nowrap shrink-0 ${getSentimentClass(
                              ind.status
                            )}`}
                          >
                            {ind.valueFormatted}
                          </span>
                        </div>
                        <p className="mt-1 font-[var(--font-mono)] text-[11px] text-[#71717A]">
                          {ind.formulaContext}
                        </p>
                      </div>
                      <p className="mt-3 border-t border-[#F4F3EF] pt-2.5 text-xs leading-relaxed text-[#3F3F46]">
                        {ind.laymanExplanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* LEITURA EXECUTIVA E RECOMENDAÇÕES */}
            {sections.includePracticalPoints && (
              <section className="mt-6 border-t border-[#E4E2DD] pt-5">
                <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                  Leitura Executiva e Recomendações
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3.5">
                  {report.whatWentWell.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[#15803D]">O que funcionou bem</h3>
                      <ul className="mt-1.5 space-y-1 text-xs leading-snug text-[#27272A]">
                        {report.whatWentWell.slice(0, 3).map((item, i) => (
                          <li key={i} className="flex gap-2">
                            <span aria-hidden="true" className="text-[#15803D]">
                              •
                            </span>
                            <div className="flex-1">
                              <EditableText
                                isEditing={isEditingTexts}
                                as="span"
                                value={item}
                                onChange={(val) => {
                                  const next = [...report.whatWentWell];
                                  next[i] = val;
                                  onUpdateReportField?.('whatWentWell', next);
                                }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.attentionPoints.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[#B45309]">Pontos de atenção</h3>
                      <ul className="mt-1.5 space-y-1 text-xs leading-snug text-[#27272A]">
                        {report.attentionPoints.slice(0, 3).map((item, i) => (
                          <li key={i} className="flex gap-2">
                            <span aria-hidden="true" className="text-[#B45309]">
                              •
                            </span>
                            <div className="flex-1">
                              <EditableText
                                isEditing={isEditingTexts}
                                as="span"
                                value={item}
                                onChange={(val) => {
                                  const next = [...report.attentionPoints];
                                  next[i] = val;
                                  onUpdateReportField?.('attentionPoints', next);
                                }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.nextSteps.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[#1B365D]">
                        Próximos passos práticos
                      </h3>
                      <ul className="mt-1.5 space-y-1 text-xs leading-snug text-[#27272A]">
                        {report.nextSteps.slice(0, 3).map((item, i) => (
                          <li key={i} className="flex gap-2">
                            <span aria-hidden="true" className="text-[#1B365D]">
                              •
                            </span>
                            <div className="flex-1">
                              <EditableText
                                isEditing={isEditingTexts}
                                as="span"
                                value={item}
                                onChange={(val) => {
                                  const next = [...report.nextSteps];
                                  next[i] = val;
                                  onUpdateReportField?.('nextSteps', next);
                                }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* DICIONÁRIO RÁPIDO */}
            {sections.includeGlossary && report.glossary.length > 0 && (
              <section className="mt-8 border-t border-[#E4E2DD] pt-6">
                <h2 className={`text-base font-semibold ${styles.sectionHeading}`}>
                  Dicionário Rápido dos Termos da Planilha
                </h2>
                <dl className="mt-3 divide-y divide-[#ECEAE4] border-y border-[#ECEAE4]">
                  {report.glossary.map((entry, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-2 py-2.5 text-xs"
                    >
                      <dt className="font-semibold text-[#18181B]">{entry.term}</dt>
                      <dd className="leading-relaxed text-[#52525B]">{entry.plainTranslation}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* ASSINATURA FINAL DO CONTADOR CASO O PARECER NÃO SEJA EXIBIDO */}
            {!sections.includeAccountantOpinion && (
              <div className="avoid-break mt-12 pt-4">
                <p className="text-right text-xs font-medium text-[#27272A]">
                  {accountantConfig.locationAndDate ||
                    report.accountantOpinion?.locationAndDate ||
                    `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}`}
                </p>
                <div className="mt-14 max-w-xs mx-auto text-center">
                  <div className="border-t border-[#3F3F46] pt-2">
                    <p className="text-[11px] font-bold uppercase tracking-tight text-[#18181B]">
                      {accountantConfig.name || 'MARCIO DOUGLAS SILVA DE SOUSA'}
                    </p>
                    <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[#52525B]">
                      {accountantConfig.crc || 'CRC/CE 029771/O-3'}
                    </p>
                    <p className="mt-0.5 text-[10.5px] font-medium text-[#52525B]">
                      {accountantConfig.role || 'Contador Responsável'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* RODAPÉ DA FOLHA */}
            <footer className="mt-10 border-t border-[#E4E2DD] pt-3 flex items-center justify-between text-[11px] text-[#71717A]">
              <span>
                {report.companyName} · {report.periodLabel}
              </span>
              <span>Relatório Executivo Financeiro em Formato Retrato</span>
            </footer>
          </article>

          {/* =============================================================== */}
          {/* PARTE 3: PARECER TÉCNICO DO CONTADOR + ASSINATURA FINAL          */}
          {/* =============================================================== */}
          {sections.includeAccountantOpinion &&
            (() => {
              const opinion: AccountantOpinionSection = report.accountantOpinion ?? {
                title: 'Parecer Técnico do Contador sobre a Regularidade das Contas',
                statusBadge: 'Contas Regulares',
                openingDeclaration: `Na qualidade de responsável técnico pela escrituração contábil de ${report.companyName}, examinamos o Plano de Contas, Livro Diário, Razão Analítico, Balancete de Verificação, Balanço Financeiro, DRE, Balanço Patrimonial, DVP e DFC referentes ao período de ${report.periodLabel}.`,
                technicalParagraphs: [
                  'A escrituração seguiu integralmente as Normas Brasileiras de Contabilidade (ITG 1000 e NBC TG 1000) e o método das partidas dobradas, com plena igualdade entre débitos e créditos e equilíbrio patrimonial (Ativo = Passivo + Patrimônio Líquido).',
                  'As disponibilidades em caixa, conta corrente e aplicações financeiras de liquidez imediata estão conciliadas com os extratos bancários, e as movimentações com sócios (capital, mútuos, adiantamentos e reembolsos) encontram-se devidamente segregadas em observância ao Princípio da Entidade.',
                ],
                verificationChecklist: [
                  'Partidas dobradas e igualdade entre débitos e créditos conferidas no Balancete.',
                  'Equilíbrio patrimonial e conciliação bancária integralmente validados.',
                  'Obrigações fiscais, previdenciárias e movimentações com sócios devidamente segregadas.',
                ],
                closingConclusion: `Certificamos que as contas contábeis de ${report.companyName} no período de ${report.periodLabel} encontram-se REGULARES e aptas para aprovação societária.`,
                locationAndDate:
                  accountantConfig.locationAndDate ||
                  `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}`,
              };

              const finalLocDate =
                accountantConfig.locationAndDate ||
                opinion.locationAndDate ||
                `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}`;

              return (
                <article
                  id="parecer-contador-final"
                  aria-label="Parecer Técnico do Contador"
                  className={`print-only-sheet print-page-break mx-auto w-full max-w-[794px] rounded-sm border p-8 sm:p-10 shadow-sm ${styles.sheetBg} ${styles.sheetBorder}`}
                >
                  <header className={styles.headerWrap}>
                    <p className={`text-xs font-semibold tracking-wide ${styles.kickerText}`}>
                      {report.companyName}
                      <span aria-hidden="true"> · </span>
                      {report.periodLabel}
                      <span aria-hidden="true"> · </span>
                      Parecer Contábil
                    </p>
                    <EditableText
                      isEditing={isEditingTexts}
                      as="h2"
                      value={opinion.title}
                      onChange={(val) =>
                        onUpdateReportField?.('accountantOpinion', { ...opinion, title: val })
                      }
                      className={`mt-5 text-2xl sm:text-[24px] font-semibold leading-tight text-balance ${styles.titleFont} ${styles.titleText}`}
                    />
                  </header>

                  <div className={`mt-4 rounded-lg border px-4 py-3 ${styles.surfaceBg}`}>
                    <EditableText
                      isEditing={isEditingTexts}
                      as="span"
                      value={opinion.statusBadge || 'Contas Regulares'}
                      onChange={(val) =>
                        onUpdateReportField?.('accountantOpinion', { ...opinion, statusBadge: val })
                      }
                      className="inline-block rounded-sm bg-[#15803D] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-white"
                    />
                    <EditableText
                      isEditing={isEditingTexts}
                      multiline
                      value={opinion.openingDeclaration}
                      onChange={(val) =>
                        onUpdateReportField?.('accountantOpinion', {
                          ...opinion,
                          openingDeclaration: val,
                        })
                      }
                      className="mt-2 text-[13px] leading-relaxed text-[#18181B]"
                    />
                  </div>

                  <section className="mt-5 space-y-2.5 max-w-[68ch] text-[13px] leading-[1.58] text-[#27272A]">
                    <h3 className={`text-sm font-semibold ${styles.sectionHeading}`}>
                      Fundamentação Técnica e Exame das Contas
                    </h3>
                    {opinion.technicalParagraphs.slice(0, 3).map((para, pIdx) => (
                      <EditableText
                        key={pIdx}
                        isEditing={isEditingTexts}
                        multiline
                        value={para}
                        onChange={(val) => {
                          const next = [...opinion.technicalParagraphs];
                          next[pIdx] = val;
                          onUpdateReportField?.('accountantOpinion', {
                            ...opinion,
                            technicalParagraphs: next,
                          });
                        }}
                      />
                    ))}
                  </section>

                  {opinion.verificationChecklist.length > 0 && (
                    <section className="mt-4 rounded-lg border border-[#E4E2DD] bg-white px-4 py-3">
                      <h3 className={`text-xs font-semibold ${styles.sectionHeading}`}>
                        Verificações Contábeis Realizadas
                      </h3>
                      <ul className="mt-2 space-y-1 text-[11.5px] leading-snug text-[#27272A]">
                        {opinion.verificationChecklist.slice(0, 4).map((item, cIdx) => (
                          <li key={cIdx} className="flex gap-2">
                            <span aria-hidden="true" className="font-bold text-[#15803D]">
                              ✓
                            </span>
                            <div className="flex-1">
                              <EditableText
                                isEditing={isEditingTexts}
                                as="span"
                                value={item}
                                onChange={(val) => {
                                  const next = [...opinion.verificationChecklist];
                                  next[cIdx] = val;
                                  onUpdateReportField?.('accountantOpinion', {
                                    ...opinion,
                                    verificationChecklist: next,
                                  });
                                }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <div className="mt-4 rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
                      Conclusão do Parecer
                    </p>
                    <EditableText
                      isEditing={isEditingTexts}
                      multiline
                      value={opinion.closingConclusion}
                      onChange={(val) =>
                        onUpdateReportField?.('accountantOpinion', {
                          ...opinion,
                          closingConclusion: val,
                        })
                      }
                      className="mt-1 text-[13px] font-medium leading-relaxed text-[#18181B]"
                    />
                  </div>

                  {/* Assinatura Exclusiva do Contador Responsável no Último Relatório */}
                  <div className="avoid-break mt-4 pt-2">
                    <p className="text-right text-xs font-medium text-[#27272A]">{finalLocDate}</p>
                    <div className="mt-16 max-w-xs mx-auto text-center">
                      <div className="border-t border-[#3F3F46] pt-2">
                        <p className="text-[11px] font-bold uppercase tracking-tight text-[#18181B]">
                          MARCIO DOUGLAS SILVA DE SOUSA
                        </p>
                        <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[#52525B]">
                          CE-029771/O-3
                        </p>
                        <p className="mt-0.5 text-[10.5px] font-medium text-[#52525B]">
                          CONTADOR
                        </p>
                      </div>
                    </div>
                  </div>

                  <footer className="mt-6 border-t border-[#E4E2DD] pt-2.5 flex items-center justify-between text-[11px] text-[#71717A]">
                    <span>
                      {report.companyName} · {report.periodLabel}
                    </span>
                    <span>Parecer Técnico do Contador</span>
                  </footer>
                </article>
              );
            })()}

          {/* =============================================================== */}
          {/* TERMO DE RESPONSABILIDADE E ASSINATURAS (DEMONSTRAÇÕES CONTÁBEIS) */}
          {/* =============================================================== */}
          {hasResponsibilityTerm && (
            <article
              id="termo-responsabilidade-assinaturas"
              aria-label="Termo de Responsabilidade e Assinaturas"
              className={`print-only-sheet print-page-break mx-auto w-full max-w-[794px] min-h-[1040px] rounded-sm border p-8 sm:p-11 shadow-sm flex flex-col justify-between ${styles.sheetBg} ${styles.sheetBorder}`}
            >
              <div>
                <header className={styles.headerWrap}>
                  <p className={`text-xs font-semibold tracking-wide ${styles.kickerText}`}>
                    {report.companyName}
                    <span aria-hidden="true"> · </span>
                    {report.periodLabel}
                    <span aria-hidden="true"> · </span>
                    Encerramento das Demonstrações Contábeis
                  </p>
                  <h2
                    className={`mt-5 text-2xl font-semibold leading-tight tracking-tight ${styles.titleFont} ${styles.titleText}`}
                  >
                    TERMO DE RESPONSABILIDADE E ASSINATURAS
                  </h2>
                </header>

                <div className="mt-7 text-center">
                  <span className="inline-block rounded-sm border border-[#D4D2CC] bg-[#F6F5F2] px-3.5 py-1 text-xs font-bold tracking-[0.14em] text-[#18181B]">
                    DEMONSTRAÇÕES CONTÁBEIS
                  </span>
                </div>

                <div className={`mt-6 rounded-md border px-5 py-4 text-xs space-y-2 ${styles.surfaceBg}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5">
                    <div>
                      <span className="font-semibold text-[#52525B]">Entidade: </span>
                      <span className="font-medium text-[#18181B]">{report.companyName}</span>
                    </div>
                    {extractedCnpj && (
                      <div>
                        <span className="font-semibold text-[#52525B]">CNPJ: </span>
                        <span className="font-[var(--font-mono)] text-[#18181B]">{extractedCnpj}</span>
                      </div>
                    )}
                    <div className={extractedCnpj ? 'sm:col-span-2' : ''}>
                      <span className="font-semibold text-[#52525B]">Período de Referência: </span>
                      <span className="text-[#18181B]">{report.periodLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-lg border border-[#E4E2DD] bg-white px-6 py-7 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                  <p className="text-[15px] leading-[1.85] text-[#18181B] text-justify">
                    Declaramos, para os devidos fins, que as demonstrações contábeis apresentadas
                    neste documento refletem os registros contábeis da entidade, observadas as
                    responsabilidades legais e profissionais de cada signatário.
                  </p>
                </div>
              </div>

              <div>
                {/* Assinaturas consolidadas ao final do Termo */}
                <div className="avoid-break mt-10 pt-4">
                  {consolidatedTermSignatures.dateLocationLine && (
                    <p className="text-right text-xs font-medium text-[#27272A]">
                      {consolidatedTermSignatures.dateLocationLine}
                    </p>
                  )}
                  <div
                    className={`mt-14 grid gap-x-8 gap-y-12 ${
                      consolidatedTermSignatures.signers.length === 1
                        ? 'grid-cols-1 max-w-xs mx-auto'
                        : consolidatedTermSignatures.signers.length === 2
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : consolidatedTermSignatures.signers.length === 4
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-3'
                    }`}
                  >
                    {consolidatedTermSignatures.signers.map((signer, sigIdx) => (
                      <div key={sigIdx} className="text-center">
                        <div className="border-t border-[#3F3F46] pt-2">
                          <p className="text-[11px] font-bold uppercase tracking-tight text-[#18181B]">
                            {signer.name}
                          </p>
                          {signer.document && (
                            <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[#52525B]">
                              {signer.document}
                            </p>
                          )}
                          {signer.role && (
                            <p className="mt-0.5 text-[10.5px] font-medium text-[#52525B]">
                              {signer.role}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <footer className="mt-10 border-t border-[#E4E2DD] pt-3 flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>
                    {report.companyName} · {report.periodLabel}
                  </span>
                  <span>Termo de Responsabilidade e Assinaturas</span>
                </footer>
              </div>
            </article>
          )}

          {/* =============================================================== */}
          {/* PARTE 5: CONTRACHEQUES (PRÓ-LABORE) DOS SÓCIOS                   */}
          {/* =============================================================== */}
          {report && hasResponsibilityTerm && ([] as NonNullable<typeof report.payrollSlips>).map((slip, pIdx) => (
            <article
              key={pIdx}
              id={`contracheque-${pIdx + 1}`}
              aria-label={`Contracheque de ${slip.beneficiary}`}
              className={`print-only-sheet print-page-break mx-auto w-full max-w-[794px] min-h-[1040px] rounded-sm border p-8 sm:p-11 shadow-sm flex flex-col justify-between ${styles.sheetBg} ${styles.sheetBorder}`}
            >
              <div>
                <header className={styles.headerWrap}>
                  <p className={`text-xs font-semibold tracking-wide ${styles.kickerText}`}>
                    {report.companyName}
                    <span aria-hidden="true"> · </span>
                    {slip.competence || report.periodLabel}
                    <span aria-hidden="true"> · </span>
                    Demonstrativo de Pagamento
                  </p>
                  <h2
                    className={`mt-5 text-2xl font-semibold leading-tight tracking-tight ${styles.titleFont} ${styles.titleText}`}
                  >
                    RECIBO DE PRÓ-LABORE (CONTRACHEQUE)
                  </h2>
                </header>

                <div className={`mt-6 rounded-md border px-5 py-4 text-xs space-y-2.5 ${styles.surfaceBg}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                    <div>
                      <span className="font-semibold text-[#52525B]">Sócio / Beneficiário: </span>
                      <span className="font-bold text-[#18181B]">{slip.beneficiary}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#52525B]">Cargo / Função: </span>
                      <span className="text-[#18181B]">{slip.role}</span>
                    </div>
                    {slip.cpf && (
                      <div>
                        <span className="font-semibold text-[#52525B]">CPF: </span>
                        <span className="font-[var(--font-mono)] text-[#18181B]">{slip.cpf}</span>
                      </div>
                    )}
                    {extractedCnpj && (
                      <div>
                        <span className="font-semibold text-[#52525B]">CNPJ da Empresa: </span>
                        <span className="font-[var(--font-mono)] text-[#18181B]">{extractedCnpj}</span>
                      </div>
                    )}
                  </div>
                  {slip.sourceNote && (
                    <p className="text-[11px] text-[#71717A] border-t border-[#E4E2DD] pt-2">
                      {slip.sourceNote}
                    </p>
                  )}
                </div>

                <div className="mt-6 overflow-hidden rounded-md border border-[#E4E2DD]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className={styles.tableHead}>
                      <tr>
                        <th className="px-3 py-2.5 font-semibold">Código</th>
                        <th className="px-3 py-2.5 font-semibold">Descrição do Evento / Rubrica</th>
                        <th className="px-3 py-2.5 font-semibold text-center">Referência</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Proventos (R$)</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Descontos (R$)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEAE4] bg-white tabular-nums">
                      <tr>
                        <td className="px-3 py-2 font-[var(--font-mono)] text-[#52525B]">001</td>
                        <td className="px-3 py-2 font-medium text-[#18181B]">Pró-Labore Bruto Mensal (Remuneração da Gestão)</td>
                        <td className="px-3 py-2 text-center font-[var(--font-mono)] text-[#52525B]">1,00</td>
                        <td className="px-3 py-2 text-right font-[var(--font-mono)] font-semibold text-[#18181B]">
                          {formatPtBrNumber(slip.grossAmount)}
                        </td>
                        <td className="px-3 py-2 text-right font-[var(--font-mono)] text-[#71717A]">—</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-[var(--font-mono)] text-[#52525B]">201</td>
                        <td className="px-3 py-2 font-medium text-[#18181B]">{slip.inssRateLabel} (GPS / DARF)</td>
                        <td className="px-3 py-2 text-center font-[var(--font-mono)] text-[#52525B]">11,0%</td>
                        <td className="px-3 py-2 text-right font-[var(--font-mono)] text-[#71717A]">—</td>
                        <td className="px-3 py-2 text-right font-[var(--font-mono)] font-semibold text-[#B91C1C]">
                          {formatPtBrNumber(slip.inssDeducted)}
                        </td>
                      </tr>
                      {slip.irrfDeducted > 0 && (
                        <tr>
                          <td className="px-3 py-2 font-[var(--font-mono)] text-[#52525B]">202</td>
                          <td className="px-3 py-2 font-medium text-[#18181B]">IRRF Retido na Fonte</td>
                          <td className="px-3 py-2 text-center font-[var(--font-mono)] text-[#52525B]">Tabela RFB</td>
                          <td className="px-3 py-2 text-right font-[var(--font-mono)] text-[#71717A]">—</td>
                          <td className="px-3 py-2 text-right font-[var(--font-mono)] font-semibold text-[#B91C1C]">
                            {formatPtBrNumber(slip.irrfDeducted)}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-[#F6F5F2] font-semibold text-[#18181B]">
                        <td colSpan={3} className="px-3 py-2.5">
                          TOTAL LÍQUIDO A RECEBER (CREDITADO EM CONTA)
                        </td>
                        <td colSpan={2} className="px-3 py-2.5 text-right font-[var(--font-mono)] text-sm text-[#15803D]">
                          {formatBrl(slip.netAmount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                {/* Assinatura do Contador no Contracheque */}
                <div className="avoid-break mt-10 pt-4">
                  <p className="text-right text-xs font-medium text-[#27272A]">
                    {accountantConfig.locationAndDate ||
                      report.accountantOpinion?.locationAndDate ||
                      `${coverConfig.cityState || 'Fortaleza - CE'}, ${report.periodLabel}`}
                  </p>
                  <div className="mt-12 max-w-xs mx-auto text-center">
                    <div className="border-t border-[#3F3F46] pt-2">
                      <p className="text-[11px] font-bold uppercase tracking-tight text-[#18181B]">
                        {accountantConfig.name || 'Contador Responsável'}
                      </p>
                      {accountantConfig.crc && (
                        <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[#52525B]">
                          {accountantConfig.crc}
                        </p>
                      )}
                      <p className="mt-0.5 text-[10.5px] font-medium text-[#52525B]">
                        {accountantConfig.role || 'Contador Responsável'}
                      </p>
                    </div>
                  </div>
                </div>

                <footer className="mt-10 border-t border-[#E4E2DD] pt-3 flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>
                    {report.companyName} · {report.periodLabel}
                  </span>
                  <span>Contracheque / Pró-Labore ({slip.beneficiary})</span>
                </footer>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
