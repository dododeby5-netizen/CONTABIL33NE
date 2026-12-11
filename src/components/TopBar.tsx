import { Download } from 'lucide-react';

interface TopBarProps {
  hasReport: boolean;
  isGenerating: boolean;
  onDownloadPdf: () => void;
  onNavigate: (sectionId: string) => void;
}

export function TopBar({ hasReport, isGenerating, onDownloadPdf, onNavigate }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E4E2DD] bg-[#F6F5F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#importar"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('importar');
          }}
          className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
        >
          Clareza Contábil
        </a>

        <nav
          aria-label="Seções principais"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]"
        >
          <button
            type="button"
            onClick={() => onNavigate('importar')}
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
          >
            Importar Planilha
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dados')}
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
          >
            Dados Carregados
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ajustes')}
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
          >
            Personalizar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('previa')}
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
          >
            Prévia Retrato
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={!hasReport || isGenerating}
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#152A4A] disabled:cursor-not-allowed disabled:bg-[#D4D2CC] disabled:text-[#71717A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Baixar PDF Retrato</span>
          </button>
        </div>
      </div>
    </header>
  );
}
