import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  Info,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { AuditIssue, AuditSeverity, AuditSummary } from '../types/accounting';
import { formatBrl } from '../utils/numberFormat';

interface AuditFindingsPanelProps {
  audit: AuditSummary;
  compact?: boolean;
}

const SEVERITY_CONFIG: Record<
  AuditSeverity,
  {
    label: string;
    badgeBg: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  critical: {
    label: 'Divergência Corrigida',
    badgeBg: 'bg-red-100 text-red-800 border-red-200',
    border: 'border-red-200 bg-red-50/40',
    icon: XCircle,
  },
  warning: {
    label: 'Alerta Fiscal / Controle',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    border: 'border-amber-200 bg-amber-50/40',
    icon: AlertTriangle,
  },
  info: {
    label: 'Nota Societária',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
    border: 'border-sky-200 bg-sky-50/40',
    icon: Info,
  },
  ok: {
    label: 'Conciliado',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    border: 'border-emerald-200 bg-emerald-50/40',
    icon: CheckCircle2,
  },
};

export const AuditFindingsPanel: React.FC<AuditFindingsPanelProps> = ({ audit, compact = false }) => {
  const [filter, setFilter] = useState<'all' | AuditSeverity>('all');

  const filteredIssues: AuditIssue[] =
    filter === 'all' ? audit.issues : audit.issues.filter((i) => i.severity === filter);

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 bg-stone-50/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-emerald-900 text-white flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-900">
              Auditoria Contábil Automática & Conciliação Offline
            </h3>
            <p className="text-xs text-stone-500">
              {audit.passedChecks} de {audit.totalChecks} verificações íntegras na origem ·{' '}
              {audit.criticalCount} divergência(s) corrigida(s) automaticamente ·{' '}
              {audit.warningCount} alerta(s) de conformidade
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              { id: 'all', label: `Todas (${audit.issues.length})` },
              { id: 'critical', label: `Corrigidas (${audit.criticalCount})` },
              { id: 'warning', label: `Alertas (${audit.warningCount})` },
              { id: 'ok', label: `OK (${audit.issues.filter((i) => i.severity === 'ok').length})` },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-2.5 py-1 rounded-md font-medium border transition ${
                filter === btn.id
                  ? 'bg-emerald-900 text-white border-emerald-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-5 py-3.5 border-b border-stone-100 bg-stone-50/30">
        <div className="rounded-lg border border-stone-200 bg-white px-3 py-2">
          <div className="text-[11px] text-stone-500 uppercase tracking-wide font-semibold">
            Partidas Dobradas
          </div>
          <div className="text-sm font-bold text-emerald-800 mt-0.5 font-mono">
            {formatBrl(audit.ledgerTotalDebits)}
          </div>
          <div className="text-[11px] text-stone-500">Débitos = Créditos</div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white px-3 py-2">
          <div className="text-[11px] text-stone-500 uppercase tracking-wide font-semibold">
            Balanço Patrimonial
          </div>
          <div className="text-sm font-bold text-stone-900 mt-0.5 font-mono">
            {formatBrl(audit.totalAssets)}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            {audit.balanceSheetBalanced ? 'Ativo = Passivo + PL (R$ 0,00 dif.)' : 'Divergência detectada'}
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white px-3 py-2">
          <div className="text-[11px] text-stone-500 uppercase tracking-wide font-semibold">
            Caixa x DFC Conciliada
          </div>
          <div className="text-sm font-bold text-emerald-800 mt-0.5 font-mono">
            {formatBrl(audit.dfcFinalCash)}
          </div>
          <div className="text-[11px] text-stone-500">
            BP: {formatBrl(audit.cashBalance)}
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white px-3 py-2">
          <div className="text-[11px] text-stone-500 uppercase tracking-wide font-semibold flex items-center gap-1">
            <FileWarning className="h-3.5 w-3.5 text-amber-600" />
            Pendências Fiscais
          </div>
          <div className="text-sm font-bold text-amber-800 mt-0.5 font-mono">
            {audit.pendingDocumentsCount} lançamento(s)
          </div>
          <div className="text-[11px] text-stone-500">
            Total: {formatBrl(audit.pendingDocumentsTotal)}
          </div>
        </div>
      </div>

      {/* Findings list */}
      <div className={`divide-y divide-stone-100 ${compact ? 'max-h-[420px] overflow-y-auto' : ''}`}>
        {filteredIssues.map((issue) => {
          const cfg = SEVERITY_CONFIG[issue.severity];
          const Icon = cfg.icon;
          return (
            <div key={issue.id} className={`px-5 py-3.5 ${cfg.border}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <Icon className="h-4 w-4 mt-0.5 shrink-0 text-current opacity-80" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${cfg.badgeBg}`}>
                        {cfg.label}
                      </span>
                      <span className="text-xs font-mono font-semibold text-stone-600">
                        {issue.sheetName}
                        {issue.code ? ` · ${issue.code}` : ''}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-stone-900 mt-1">{issue.title}</h4>
                  </div>
                </div>
              </div>

              <p className="text-xs text-stone-700 mt-1.5 leading-relaxed">{issue.description}</p>

              {(issue.foundValue || issue.expectedValue) && (
                <div className="mt-2 grid sm:grid-cols-2 gap-2 text-xs">
                  {issue.foundValue && (
                    <div className="rounded bg-white/80 border border-stone-200 px-2.5 py-1.5">
                      <span className="text-stone-500">Original na planilha: </span>
                      <span className="font-mono font-semibold text-stone-800">{issue.foundValue}</span>
                    </div>
                  )}
                  {issue.expectedValue && (
                    <div className="rounded bg-white/80 border border-emerald-200 px-2.5 py-1.5">
                      <span className="text-stone-500">Auditado (Razão): </span>
                      <span className="font-mono font-semibold text-emerald-900">{issue.expectedValue}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-2 text-[11px] font-medium text-stone-700 bg-white/70 rounded px-2.5 py-1 border border-stone-200/70">
                <span className="font-semibold text-emerald-900">Ação do Sistema: </span>
                {issue.correctionApplied}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
