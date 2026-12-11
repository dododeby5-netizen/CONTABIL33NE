import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { FileSpreadsheet, Upload, ClipboardPaste, Check, Database, Trash2, ShieldCheck } from 'lucide-react';
import type { SavedClosingRecord, WorkbookData } from '../types/accounting';
import { SAMPLE_WORKBOOKS, type SampleWorkbookPreset } from '../data/sampleSpreadsheets';
import { parsePastedTabularText, parseSpreadsheetFile } from '../utils/spreadsheetParser';
import { AuditFindingsPanel } from './AuditFindingsPanel';

interface SpreadsheetImporterProps {
  workbook: WorkbookData | null;
  onWorkbookLoaded: (wb: WorkbookData, preset?: SampleWorkbookPreset) => void;
  onToggleSheet: (sheetId: string) => void;
  savedClosings?: SavedClosingRecord[];
  onLoadSavedClosing?: (record: SavedClosingRecord) => void;
  onDeleteSavedClosing?: (id: string) => void;
}

type ImportMode = 'upload' | 'paste' | 'samples' | 'saved';

function looksNumeric(val: string | number | boolean | null): boolean {
  if (typeof val === 'number') return true;
  if (typeof val !== 'string') return false;
  const cleaned = val.trim();
  return /^-?R?\$?\s?[\d.,]+%?$/.test(cleaned);
}

export function SpreadsheetImporter({
  workbook,
  onWorkbookLoaded,
  onToggleSheet,
  savedClosings = [],
  onLoadSavedClosing,
  onDeleteSavedClosing,
}: SpreadsheetImporterProps) {
  const [mode, setMode] = useState<ImportMode>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);
  const [activePreviewSheetId, setActivePreviewSheetId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setParseError(null);
    try {
      const parsed = await parseSpreadsheetFile(file);
      setActivePreviewSheetId(parsed.sheets[0]?.id ?? null);
      onWorkbookLoaded(parsed);
    } catch (err: unknown) {
      setParseError(
        err instanceof Error
          ? err.message
          : 'Não foi possível ler este arquivo. Verifique se é .xlsx, .xls ou .csv.'
      );
    }
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
      e.target.value = '';
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleParsePaste = () => {
    setParseError(null);
    try {
      const parsed = parsePastedTabularText(pastedText);
      setActivePreviewSheetId(parsed.sheets[0]?.id ?? null);
      onWorkbookLoaded(parsed);
    } catch (err: unknown) {
      setParseError(err instanceof Error ? err.message : 'Erro ao interpretar texto colado.');
    }
  };

  const handleLoadSample = (preset: SampleWorkbookPreset) => {
    setParseError(null);
    const cloned: WorkbookData = {
      ...preset.workbook,
      sheets: preset.workbook.sheets.map((s) => ({ ...s, selected: true })),
    };
    setActivePreviewSheetId(cloned.sheets[0]?.id ?? null);
    onWorkbookLoaded(cloned, preset);
  };

  const currentSheet =
    workbook?.sheets.find((s) => s.id === activePreviewSheetId) ?? workbook?.sheets[0] ?? null;

  return (
    <section id="importar" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#18181B]">
            1. Planilha de Contabilidade
          </h2>
          <p className="mt-0.5 text-sm text-[#52525B]">
            Envie seu arquivo Excel/CSV, cole do Google Planilhas ou teste com um demonstrativo real.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Forma de importação"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EAE8E2] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              setMode('upload');
              setParseError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'upload'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Enviar Arquivo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'paste'}
            onClick={() => {
              setMode('paste');
              setParseError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'paste'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Colar Tabela
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'samples'}
            onClick={() => {
              setMode('samples');
              setParseError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'samples'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Exemplos Prontos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'saved'}
            onClick={() => {
              setMode('saved');
              setParseError(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'saved'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Base Local ({savedClosings.length})</span>
          </button>
        </div>
      </div>

      {mode === 'upload' && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`rounded-xl border border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-[#1B365D] bg-[#1B365D]/5'
              : 'border-[#D4D2CC] bg-white hover:border-[#A1A1AA]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={onFileChange}
            className="sr-only"
            aria-label="Selecionar arquivo Excel ou CSV"
          />
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#F6F5F2] text-[#1B365D]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-[#18181B]">
            Arraste sua planilha aqui ou selecione do computador
          </p>
          <p className="mt-1 text-xs text-[#71717A]">
            Aceita arquivos .xlsx, .xls e .csv com uma ou várias abas
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-[#D4D2CC] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F6F5F2] cursor-pointer whitespace-nowrap"
            >
              Escolher Arquivo
            </button>
            <button
              type="button"
              onClick={() => setMode('samples')}
              className="text-sm font-medium text-[#1B365D] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
            >
              Ou testar com uma planilha de exemplo
            </button>
          </div>
        </div>
      )}

      {mode === 'paste' && (
        <div className="rounded-xl border border-[#E4E2DD] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="paste-table-input" className="text-sm font-medium text-[#18181B]">
              Cole as células copiadas do Excel ou Google Planilhas
            </label>
            <span className="text-xs text-[#71717A]">Inclua a linha de cabeçalho</span>
          </div>
          <textarea
            id="paste-table-input"
            rows={6}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder={`Conta\tValor (R$)\nReceita de Vendas\t120.000,00\nImpostos\t-14.400,00\nLucro Líquido\t22.800,00`}
            className="w-full rounded-lg border border-[#E4E2DD] bg-[#FAF9F7] p-3 font-[var(--font-mono)] text-xs text-[#18181B] focus:border-[#1B365D] focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleParsePaste}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#152A4A] cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
              <span>Ler Dados Colados</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'samples' && (
        <div className="grid grid-cols-1 gap-3">
          {SAMPLE_WORKBOOKS.map((preset) => {
            const isActive = workbook?.fileName === preset.workbook.fileName;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadSample(preset)}
                className={`flex items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#1B365D] bg-white'
                    : 'border-[#E4E2DD] bg-white hover:border-[#A1A1AA]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#71717A]">
                    <span>{preset.segment}</span>
                    <span aria-hidden="true">·</span>
                    <span>{preset.periodLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{preset.workbook.sheets.length} {preset.workbook.sheets.length === 1 ? 'aba' : 'abas'}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#18181B]">{preset.label}</p>
                  <p className="mt-0.5 text-xs text-[#52525B]">{preset.description}</p>
                </div>
                <span className="mt-1 shrink-0 text-xs font-medium text-[#1B365D]">
                  {isActive ? 'Carregada' : 'Carregar'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {mode === 'saved' && (
        <div className="rounded-xl border border-[#E4E2DD] bg-white p-5 space-y-3">
          {savedClosings.length === 0 ? (
            <div className="text-center py-6 text-sm text-[#52525B]">
              Nenhum fechamento salvo localmente ainda. Importe uma planilha e gere o relatório para salvá-lo no histórico local (IndexedDB).
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedClosings.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E2DD] px-4 py-3 hover:border-[#A1A1AA] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                      <span>{rec.period}</span>
                      {rec.cnpj && (
                        <>
                          <span>·</span>
                          <span className="font-mono">{rec.cnpj}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>Salvo em {new Date(rec.savedAt).toLocaleString('pt-BR')}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#18181B] truncate mt-0.5">{rec.companyName}</p>
                    <p className="text-xs text-[#52525B] truncate">{rec.fileName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onLoadSavedClosing && (
                      <button
                        type="button"
                        onClick={() => onLoadSavedClosing(rec)}
                        className="rounded-md bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947] cursor-pointer"
                      >
                        Abrir Fechamento
                      </button>
                    )}
                    {onDeleteSavedClosing && (
                      <button
                        type="button"
                        onClick={() => onDeleteSavedClosing(rec.id)}
                        title="Remover da base local"
                        className="rounded-md border border-[#E4E2DD] p-1.5 text-[#71717A] hover:text-red-700 hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {parseError && (
        <div
          role="alert"
          className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          {parseError}
        </div>
      )}

      {workbook && (
        <div id="dados" className="rounded-xl border border-[#E4E2DD] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DD] px-5 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#1B365D]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#18181B]">{workbook.fileName}</p>
                <p className="text-xs text-[#71717A]">
                  {workbook.sheets.length} {workbook.sheets.length === 1 ? 'aba encontrada' : 'abas encontradas'}
                  <span aria-hidden="true"> · </span>
                  {workbook.sheets.filter((s) => s.selected).length} selecionada(s) para o relatório
                </p>
              </div>
            </div>
          </div>

          <div className="border-b border-[#E4E2DD] bg-[#FAF9F7] px-5 py-2.5 flex flex-wrap items-center gap-2">
            {workbook.sheets.map((sheet) => {
              const isViewing = currentSheet?.id === sheet.id;
              return (
                <div key={sheet.id} className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleSheet(sheet.id)}
                    aria-label={`${sheet.selected ? 'Desmarcar' : 'Incluir'} aba ${sheet.name}`}
                    className={`flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer ${
                      sheet.selected
                        ? 'border-[#1B365D] bg-[#1B365D] text-white'
                        : 'border-[#D4D2CC] bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewSheetId(sheet.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isViewing
                        ? 'bg-white text-[#18181B] border border-[#E4E2DD]'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {sheet.name} ({sheet.totalRows})
                  </button>
                </div>
              );
            })}
          </div>

          {currentSheet && (
            <div>
              {currentSheet.bannerLines && currentSheet.bannerLines.length > 0 && (
                <div className="border-b border-[#E4E2DD] bg-[#FBF9F5] px-4 py-2 text-[11px] text-[#52525B] space-y-0.5">
                  {currentSheet.bannerLines.map((line, bIdx) => (
                    <p key={bIdx} className="truncate" title={line}>
                      {line}
                    </p>
                  ))}
                </div>
              )}
              <div className="max-h-64 overflow-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-[#FAF9F7] border-b border-[#E4E2DD] text-[#52525B]">
                    <tr>
                      {currentSheet.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="px-4 py-2.5 font-semibold whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EFEA] tabular-nums">
                    {currentSheet.rows.slice(0, 12).map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#FAF9F7]/80">
                        {currentSheet.headers.map((_, cIdx) => {
                          const cellVal = row[cIdx] ?? null;
                          const isNum = looksNumeric(cellVal);
                          return (
                            <td
                              key={cIdx}
                              className={`px-4 py-2 text-[#27272A] ${
                                isNum
                                  ? 'text-right font-[var(--font-mono)] whitespace-nowrap'
                                  : 'max-w-[260px] truncate'
                              }`}
                              title={cellVal !== null ? String(cellVal) : undefined}
                            >
                              {cellVal !== null ? String(cellVal) : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {currentSheet.rows.length > 12 && (
                  <div className="border-t border-[#F0EFEA] bg-[#FAF9F7] px-4 py-2 text-xs text-[#71717A]">
                    Exibindo as 12 primeiras linhas de {currentSheet.rows.length} (todas as linhas selecionadas serão analisadas).
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {workbook?.auditSummary && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
            <div className="flex items-center gap-2.5 text-xs text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-800 shrink-0" aria-hidden="true" />
              <span>
                <strong>Auditoria Automática:</strong>{' '}
                {workbook.auditSummary.passedChecks}/{workbook.auditSummary.totalChecks} verificações íntegras ·{' '}
                {workbook.auditSummary.criticalCount} divergência(s) corrigida(s) ·{' '}
                {workbook.auditSummary.pendingDocumentsCount} pendência(s) fiscal(is)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAuditDrawer((prev) => !prev)}
              className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100/60 cursor-pointer"
            >
              {showAuditDrawer ? 'Ocultar Auditoria' : 'Ver Painel de Auditoria'}
            </button>
          </div>
          {showAuditDrawer && <AuditFindingsPanel audit={workbook.auditSummary} compact />}
        </div>
      )}
    </section>
  );
}
