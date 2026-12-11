import { useRef, useState } from 'react';
import { Loader2, Sparkles, ChevronDown, ChevronUp, Upload, RotateCcw } from 'lucide-react';
import type {
  AccountantSignerConfig,
  FormalCoverConfig,
  LaymanReport,
  PdfTheme,
  ReportSectionsConfig,
  ReportTone,
} from '../types/accounting';
import { DEFAULT_CAZA_TERRAL_LOGO_URL } from '../utils/logoHelper';

interface ReportConfigPanelProps {
  companyName: string;
  periodLabel: string;
  tone: ReportTone;
  theme: PdfTheme;
  sections: ReportSectionsConfig;
  coverConfig: FormalCoverConfig;
  accountantConfig: AccountantSignerConfig;
  canGenerate: boolean;
  isGenerating: boolean;
  report: LaymanReport | null;
  onChangeCompanyName: (val: string) => void;
  onChangePeriodLabel: (val: string) => void;
  onChangeTone: (val: ReportTone) => void;
  onChangeTheme: (val: PdfTheme) => void;
  onChangeSections: (next: ReportSectionsConfig) => void;
  onChangeCoverConfig: (next: FormalCoverConfig) => void;
  onChangeAccountantConfig: (next: AccountantSignerConfig) => void;
  onGenerate: () => void;
  onUpdateReportField: <K extends keyof LaymanReport>(key: K, value: LaymanReport[K]) => void;
}

const THEME_OPTIONS: { id: PdfTheme; label: string; note: string }[] = [
  { id: 'editorial', label: 'Editorial Clássico', note: 'Papel marfim, serifado' },
  { id: 'executive', label: 'Executivo Limpo', note: 'Branco puro, azul marinho' },
  { id: 'corporate', label: 'Corporativo Moderno', note: 'Cabeçalho escuro, verde' },
];

export function ReportConfigPanel({
  companyName,
  periodLabel,
  tone,
  theme,
  sections,
  coverConfig,
  accountantConfig,
  canGenerate,
  isGenerating,
  report,
  onChangeCompanyName,
  onChangePeriodLabel,
  onChangeTone,
  onChangeTheme,
  onChangeSections,
  onChangeCoverConfig,
  onChangeAccountantConfig,
  onGenerate,
  onUpdateReportField,
}: ReportConfigPanelProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const toggleSection = (key: keyof ReportSectionsConfig) => {
    onChangeSections({ ...sections, [key]: !sections[key] });
  };

  const handleLogoFileChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCoverConfig({ ...coverConfig, logoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section id="ajustes" className="space-y-6 border-t border-[#E4E2DD] pt-6">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#18181B]">
          2. Formato & Apresentação Executiva
        </h2>
        <p className="mt-0.5 text-sm text-[#52525B]">
          Capa formal do Balancete na página 1, demonstrativos contábeis e relatório executivo financeiro no final.
        </p>
      </div>

      <div className="rounded-xl border border-[#E4E2DD] bg-white p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company-name" className="block text-xs font-medium text-[#52525B]">
              Nome da empresa (opcional)
            </label>
            <input
              id="company-name"
              type="text"
              value={companyName}
              onChange={(e) => onChangeCompanyName(e.target.value)}
              placeholder="Detectado da planilha"
              className="mt-1.5 w-full rounded-lg border border-[#D4D2CC] bg-white px-3 py-2 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1B365D] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="period-label" className="block text-xs font-medium text-[#52525B]">
              Período de referência (opcional)
            </label>
            <input
              id="period-label"
              type="text"
              value={periodLabel}
              onChange={(e) => onChangePeriodLabel(e.target.value)}
              placeholder="Ex: Outubro de 2026"
              className="mt-1.5 w-full rounded-lg border border-[#D4D2CC] bg-white px-3 py-2 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1B365D] focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-[#F0EFEA] pt-4">
          <span className="block text-xs font-medium text-[#52525B]">
            Nível de linguagem do resumo final
          </span>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeTone('leigo')}
              className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                tone === 'leigo'
                  ? 'border-[#1B365D] bg-[#1B365D]/5 text-[#18181B]'
                  : 'border-[#E4E2DD] bg-white text-[#52525B] hover:border-[#A1A1AA]'
              }`}
            >
              <p className="text-sm font-semibold text-[#18181B]">Linguagem Clara (Zero Contabilês)</p>
              <p className="mt-0.5 text-xs text-[#52525B]">
                Traduz termos técnicos para linguagem simples do dia a dia.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onChangeTone('socios')}
              className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                tone === 'socios'
                  ? 'border-[#1B365D] bg-[#1B365D]/5 text-[#18181B]'
                  : 'border-[#E4E2DD] bg-white text-[#52525B] hover:border-[#A1A1AA]'
              }`}
            >
              <p className="text-sm font-semibold text-[#18181B]">Sócios & Diretoria</p>
              <p className="mt-0.5 text-xs text-[#52525B]">
                Objetivo e direto, focado em liquidez, dívidas e decisões.
              </p>
            </button>
          </div>
        </div>

        <div className="border-t border-[#F0EFEA] pt-4">
          <span className="block text-xs font-medium text-[#52525B]">
            Visual da folha A4 Retrato
          </span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  theme === opt.id
                    ? 'border-[#1B365D] bg-[#1B365D]/5'
                    : 'border-[#E4E2DD] bg-white hover:border-[#A1A1AA]'
                }`}
              >
                <p className="text-xs font-semibold text-[#18181B]">{opt.label}</p>
                <p className="mt-0.5 text-[11px] text-[#71717A]">{opt.note}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#F0EFEA] pt-4">
          <span className="block text-xs font-medium text-[#52525B]">
            Blocos incluídos no PDF Retrato
          </span>
          <div className="mt-2.5 grid grid-cols-1 gap-y-2 text-sm text-[#27272A]">
            {[
              {
                key: 'includeFormalCoverPage' as const,
                label: 'Capa Formal do Balancete (1ª página com borda clássica e logo)',
              },
              {
                key: 'includeAllWorkbookReports' as const,
                label: 'Todos os demonstrativos da planilha (Plano de Contas, Balancete, Razão...)',
              },
              { key: 'includeExecutiveSummary' as const, label: 'Resumo Executivo Financeiro no final' },
              {
                key: 'includeCashAndPartners' as const,
                label: 'Caixa vs Liquidez Imediata & Obrigações com Sócios por rubrica',
              },
              { key: 'includeMoneyBreakdown' as const, label: 'Gráfico: Para onde foi o dinheiro' },
              {
                key: 'includeLiquidityDebt' as const,
                label: 'Indicadores de Liquidez, Endividamento e Projeção',
              },
              {
                key: 'includePracticalPoints' as const,
                label: 'Leitura Executiva e Recomendações',
              },
              { key: 'includeGlossary' as const, label: 'Dicionário de termos da planilha' },
              {
                key: 'includeAccountantOpinion' as const,
                label: 'Parecer Técnico do Contador (Regularidade das Contas + Assinatura)',
              },
            ].map((item) => (
              <label key={item.key} className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sections[item.key]}
                  onChange={() => toggleSection(item.key)}
                  className="h-4 w-4 rounded border-[#D4D2CC] accent-[#1B365D] cursor-pointer shrink-0"
                />
                <span className="text-xs font-medium text-[#27272A]">{item.label}</span>
              </label>
            ))}
          </div>

          {sections.includeFormalCoverPage && (
            <div className="mt-3.5 rounded-lg border border-[#ECEAE4] bg-[#FAF9F7] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B]">
                  Ajustes da Capa do Balancete
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => handleLogoFileChange(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded border border-[#D4D2CC] bg-white px-2 py-1 text-[11px] font-medium text-[#18181B] hover:bg-[#F6F5F2] cursor-pointer"
                  >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    <span>Trocar logo</span>
                  </button>
                  {coverConfig.logoUrl !== DEFAULT_CAZA_TERRAL_LOGO_URL && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeCoverConfig({ ...coverConfig, logoUrl: DEFAULT_CAZA_TERRAL_LOGO_URL })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#D4D2CC] bg-white px-2 py-1 text-[11px] font-medium text-[#52525B] hover:bg-[#F6F5F2] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Padrão</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cover-title" className="block text-[11px] font-medium text-[#52525B]">
                    Título central da capa
                  </label>
                  <input
                    id="cover-title"
                    type="text"
                    value={coverConfig.documentTitle}
                    onChange={(e) =>
                      onChangeCoverConfig({ ...coverConfig, documentTitle: e.target.value })
                    }
                    placeholder="BALANCETE"
                    className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cover-city" className="block text-[11px] font-medium text-[#52525B]">
                    Cidade / UF (rodapé da capa)
                  </label>
                  <input
                    id="cover-city"
                    type="text"
                    value={coverConfig.cityState}
                    onChange={(e) =>
                      onChangeCoverConfig({ ...coverConfig, cityState: e.target.value })
                    }
                    placeholder="Fortaleza - CE"
                    className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-3.5 rounded-lg border border-[#ECEAE4] bg-[#FAF9F7] p-3.5 space-y-3">
            <div>
              <span className="text-xs font-semibold text-[#18181B]">
                Assinatura do Contador Responsável (Último Relatório)
              </span>
              <p className="mt-0.5 text-[11px] text-[#71717A]">
                Identificação gravada automaticamente para seus relatórios e pareceres.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="acc-name" className="block text-[11px] font-medium text-[#52525B]">
                  Nome do Contador
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={accountantConfig.name}
                  onChange={(e) =>
                    onChangeAccountantConfig({ ...accountantConfig, name: e.target.value })
                  }
                  placeholder="MARCIO DOUGLAS SILVA DE SOUSA"
                  className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="acc-crc" className="block text-[11px] font-medium text-[#52525B]">
                  Registro CRC
                </label>
                <input
                  id="acc-crc"
                  type="text"
                  value={accountantConfig.crc}
                  onChange={(e) =>
                    onChangeAccountantConfig({ ...accountantConfig, crc: e.target.value })
                  }
                  placeholder="CRC/CE 029771/O-3"
                  className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="acc-role" className="block text-[11px] font-medium text-[#52525B]">
                  Cargo / Título
                </label>
                <input
                  id="acc-role"
                  type="text"
                  value={accountantConfig.role}
                  onChange={(e) =>
                    onChangeAccountantConfig({ ...accountantConfig, role: e.target.value })
                  }
                  placeholder="Contador Responsável"
                  className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="acc-loc" className="block text-[11px] font-medium text-[#52525B]">
                  Local e Data
                </label>
                <input
                  id="acc-loc"
                  type="text"
                  value={accountantConfig.locationAndDate}
                  onChange={(e) =>
                    onChangeAccountantConfig({
                      ...accountantConfig,
                      locationAndDate: e.target.value,
                    })
                  }
                  placeholder="Ex: Fortaleza/CE, 31 de outubro de 2026"
                  className="mt-1 w-full rounded border border-[#D4D2CC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#F0EFEA] pt-4">
          <button
            type="button"
            disabled={!canGenerate || isGenerating}
            onClick={onGenerate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#152A4A] disabled:cursor-not-allowed disabled:bg-[#D4D2CC] disabled:text-[#71717A] cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analisando todas as abas e montando relatório...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {report ? 'Atualizar Relatório Completo' : 'Gerar PDF Completo + Relatório Executivo'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {report && (
        <div className="rounded-xl border border-[#E4E2DD] bg-white">
          <button
            type="button"
            onClick={() => setEditorOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-semibold text-[#18181B] cursor-pointer hover:bg-[#FAF9F7]"
          >
            <span>Editar textos antes de baixar o PDF</span>
            {editorOpen ? (
              <ChevronUp className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            )}
          </button>

          {editorOpen && (
            <div className="border-t border-[#E4E2DD] p-5 space-y-4">
              <div>
                <label htmlFor="edit-title" className="block text-xs font-medium text-[#52525B]">
                  Título do relatório executivo financeiro
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={report.reportTitle}
                  onChange={(e) => onUpdateReportField('reportTitle', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4D2CC] px-3 py-2 text-sm text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-verdict" className="block text-xs font-medium text-[#52525B]">
                  Frase de diagnóstico rápido
                </label>
                <input
                  id="edit-verdict"
                  type="text"
                  value={report.healthVerdict}
                  onChange={(e) => onUpdateReportField('healthVerdict', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4D2CC] px-3 py-2 text-sm text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-summary" className="block text-xs font-medium text-[#52525B]">
                  Texto explicativo executivo (separe parágrafos com linha em branco)
                </label>
                <textarea
                  id="edit-summary"
                  rows={5}
                  value={report.executiveSummary.join('\n\n')}
                  onChange={(e) =>
                    onUpdateReportField(
                      'executiveSummary',
                      e.target.value
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4D2CC] p-3 text-sm leading-relaxed text-[#18181B] focus:border-[#1B365D] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
