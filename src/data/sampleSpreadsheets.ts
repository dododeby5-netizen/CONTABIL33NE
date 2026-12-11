import type { WorkbookData } from '../types/accounting';
import { CAZA_TERRAL_SAMPLE_WORKBOOK } from './cazaTerralPreset';

export interface SampleWorkbookPreset {
  id: string;
  label: string;
  segment: string;
  companyName: string;
  periodLabel: string;
  description: string;
  workbook: WorkbookData;
}

export const SAMPLE_WORKBOOKS: SampleWorkbookPreset[] = [
  {
    id: 'caza-terral-v7',
    label: 'Caza Terral Representações (Dossiê Completo v7 Auditado)',
    segment: 'Representação Comercial',
    companyName: 'CAZA TERRAL REPRESENTACOES LTDA',
    periodLabel: '08/09/2026 a 31/10/2026',
    description:
      'Conjunto completo com 10 demonstrativos (38 partidas dobradas, Balancete, DRE, BP, DVP, DFC e Financeiro), auditado e conciliado.',
    workbook: CAZA_TERRAL_SAMPLE_WORKBOOK,
  },
  {
    id: 'balancete-completo',
    label: 'Balancete Completo (Capa + Plano de Contas + Balancete)',
    segment: 'Contabilidade Completa',
    companyName: 'Casa Verde Comércio e Serviços Ltda.',
    periodLabel: 'Outubro de 2026',
    description:
      'Inclui Capa do Balancete, Plano de Contas, Caixa vs Liquidez Imediata e Obrigações com Sócios (R$ 3.734,59).',
    workbook: {
      fileName: 'Balancete_Completo_Out2026.xlsx',
      sourceType: 'sample',
      sheets: [
        {
          id: 'capa-balancete',
          name: 'Capa do Balancete',
          selected: true,
          totalRows: 8,
          headers: ['Identificação do Demonstrativo', 'Dados do Período'],
          rows: [
            ['Razão Social', 'Casa Verde Comércio e Serviços Ltda.'],
            ['CNPJ', '24.819.305/0001-42'],
            ['Período de Apuração', '01/10/2026 a 31/10/2026'],
            ['Regime Tributário', 'Simples Nacional — Anexo I e III'],
            ['Responsável Técnico', 'Contabilidade Oliveira & Associados (CRC-SP 2SP041920)'],
            ['Quadro Societário', 'Marina Almeida (60%) · Rafael Costa (40%)'],
            ['Moeda de Apresentação', 'Real Brasileiro (R$)'],
            ['Situação da Escrituração', 'Conciliada e Fechada em 05/11/2026'],
          ],
        },
        {
          id: 'plano-de-contas',
          name: 'Plano de Contas',
          selected: true,
          totalRows: 18,
          headers: ['Código', 'Estrutura do Plano de Contas', 'Classificação', 'Natureza'],
          rows: [
            ['1', 'ATIVO', 'Grupo Patrimonial', 'Devedora'],
            ['1.1', 'ATIVO CIRCULANTE', 'Subgrupo Curto Prazo', 'Devedora'],
            ['1.1.01', 'Disponibilidades (Caixa e Bancos)', 'Caixa / Conta Corrente', 'Devedora'],
            ['1.1.02', 'Aplicações Financeiras de Liquidez Imediata', 'Liquidez Imediata', 'Devedora'],
            ['1.1.03', 'Clientes a Receber e Cartões', 'Realizável Curto Prazo', 'Devedora'],
            ['1.1.04', 'Estoques de Mercadorias', 'Realizável Curto Prazo', 'Devedora'],
            ['1.2', 'ATIVO NÃO CIRCULANTE (Imobilizado)', 'Longo Prazo', 'Devedora'],
            ['2', 'PASSIVO E PATRIMÔNIO LÍQUIDO', 'Grupo Patrimonial', 'Credora'],
            ['2.1', 'PASSIVO CIRCULANTE', 'Obrigações Curto Prazo', 'Credora'],
            ['2.1.01', 'Fornecedores a Pagar', 'Operacional', 'Credora'],
            ['2.1.02', 'Obrigações Trabalhistas e Tributárias', 'Fiscais / Folha', 'Credora'],
            ['2.1.03', 'Obrigações com Sócios', 'Societário', 'Credora'],
            ['2.1.04', 'Empréstimos Bancários (Curto Prazo)', 'Financeiro', 'Credora'],
            ['2.2', 'PASSIVO NÃO CIRCULANTE', 'Dívidas Longo Prazo', 'Credora'],
            ['2.3', 'PATRIMÔNIO LÍQUIDO', 'Capital Próprio', 'Credora'],
            ['3', 'RECEITAS OPERACIONAIS', 'Resultado', 'Credora'],
            ['4', 'CUSTOS E DESPESAS OPERACIONAIS', 'Resultado', 'Devedora'],
            ['5', 'APURAÇÃO DO RESULTADO DO PERÍODO', 'Resultado Líquido', 'Credora'],
          ],
        },
        {
          id: 'balancete-out-2026',
          name: 'Balancete',
          selected: true,
          totalRows: 28,
          headers: ['Código', 'Descrição da Conta', 'Saldo Anterior', 'Movimento', 'Saldo Atual'],
          rows: [
            ['1', 'ATIVO TOTAL', 'R$ 248.120,00', 'R$ 16.480,00', 'R$ 264.600,00'],
            ['1.1', 'ATIVO CIRCULANTE', 'R$ 168.420,00', 'R$ 17.930,00', 'R$ 186.350,00'],
            ['1.1.01.01', 'Caixa Geral (Dinheiro em Espécie)', 'R$ 1.850,00', 'R$ 420,00', 'R$ 2.270,00'],
            ['1.1.01.02', 'Banco Itaú Conta Movimento', 'R$ 14.200,00', '-R$ 2.860,00', 'R$ 11.340,00'],
            ['1.1.01.03', 'Banco Sicredi Conta Corrente', 'R$ 4.100,00', 'R$ 1.740,00', 'R$ 5.840,00'],
            ['1.1.02.01', 'CDB Liquidez Diária Itaú (Resgate Imediato)', 'R$ 22.000,00', 'R$ 6.310,00', 'R$ 28.310,00'],
            ['1.1.02.02', 'Fundo DI Sicredi Liquidez Imediata', 'R$ 9.500,00', 'R$ 1.190,00', 'R$ 10.690,00'],
            ['1.1.00', 'CAIXA TOTAL DISPONÍVEL (Caixa + Liquidez Imediata)', 'R$ 51.650,00', 'R$ 6.800,00', 'R$ 58.450,00'],
            ['1.1.03', 'Clientes a Receber e Vendas no Cartão', 'R$ 48.200,00', 'R$ 6.900,00', 'R$ 55.100,00'],
            ['1.1.04', 'Estoques de Mercadorias para Revenda', 'R$ 68.570,00', 'R$ 4.230,00', 'R$ 72.800,00'],
            ['1.2', 'ATIVO NÃO CIRCULANTE (Móveis, Equipamentos e Veículo)', 'R$ 79.700,00', '-R$ 1.450,00', 'R$ 78.250,00'],
            ['2', 'PASSIVO + PATRIMÔNIO LÍQUIDO', 'R$ 248.120,00', 'R$ 16.480,00', 'R$ 264.600,00'],
            ['2.1', 'PASSIVO CIRCULANTE (Dívidas até 12 meses)', 'R$ 81.400,00', 'R$ 5.850,00', 'R$ 87.250,00'],
            ['2.1.01', 'Fornecedores Nacionais a Pagar', 'R$ 44.100,00', 'R$ 3.715,41', 'R$ 47.815,41'],
            ['2.1.02', 'Salários, FGTS, INSS e Simples Nacional a Recolher', 'R$ 25.600,00', 'R$ 1.900,00', 'R$ 27.500,00'],
            ['2.1.03', 'OBRIGAÇÕES COM SÓCIOS (Total)', 'R$ 3.400,00', 'R$ 334,59', 'R$ 3.734,59'],
            ['2.1.03.01', 'Pró-labore a Pagar — Sócia Marina Almeida', 'R$ 1.500,00', 'R$ 0,00', 'R$ 1.500,00'],
            ['2.1.03.02', 'Pró-labore a Pagar — Sócio Rafael Costa', 'R$ 1.000,00', 'R$ 0,00', 'R$ 1.000,00'],
            ['2.1.03.03', 'Reembolso de Despesas Operacionais — Sócio Rafael Costa', 'R$ 0,00', 'R$ 484,59', 'R$ 484,59'],
            ['2.1.03.04', 'Dividendos / Lucros a Distribuir — Sócia Marina Almeida', 'R$ 900,00', '-R$ 150,00', 'R$ 750,00'],
            ['2.1.04', 'Empréstimo Capital de Giro (Parcelas Curto Prazo)', 'R$ 8.300,00', '-R$ 100,00', 'R$ 8.200,00'],
            ['2.2', 'PASSIVO NÃO CIRCULANTE (Financiamento Longo Prazo)', 'R$ 31.200,00', '-R$ 2.100,00', 'R$ 29.100,00'],
            ['2.3', 'PATRIMÔNIO LÍQUIDO (Capital Social + Reservas + Lucro)', 'R$ 135.520,00', 'R$ 12.730,00', 'R$ 148.250,00'],
            ['3.1', 'Receita Líquida de Vendas e Serviços no Mês', 'R$ 0,00', 'R$ 152.400,00', 'R$ 152.400,00'],
            ['4.1', 'CMV - Custo das Mercadorias Vendidas', 'R$ 0,00', '-R$ 83.820,00', '-R$ 83.820,00'],
            ['4.2', 'Despesas com Pessoal, Aluguel, Marketing e Taxas', 'R$ 0,00', '-R$ 41.650,00', '-R$ 41.650,00'],
            ['4.3', 'Impostos (Simples Nacional) e Despesas Financeiras', 'R$ 0,00', '-R$ 14.200,00', '-R$ 14.200,00'],
            ['5.0', 'RESULTADO LÍQUIDO APURADO NO PERÍODO', 'R$ 0,00', 'R$ 12.730,00', 'R$ 12.730,00'],
          ],
        },
      ],
    },
  },
  {
    id: 'servicos-agencia',
    label: 'Serviços / Consultoria (Trimestral)',
    segment: 'Serviços',
    companyName: 'Norte Digital Consultoria S/S',
    periodLabel: '3º Trimestre de 2026 (Jul–Set)',
    description: 'Margem saudável com alerta para concentração em folha e inadimplência pontual.',
    workbook: {
      fileName: 'Fechamento_Contabil_3Tri_2026.xlsx',
      sourceType: 'sample',
      sheets: [
        {
          id: 'dre-3tri',
          name: 'Resultado Trimestral',
          selected: true,
          totalRows: 13,
          headers: ['Grupo / Rubrica', 'Jul/2026', 'Ago/2026', 'Set/2026', 'Total 3º Tri'],
          rows: [
            ['Receita Bruta de Serviços (NF-e Emitidas)', 'R$ 92.000,00', 'R$ 98.500,00', 'R$ 104.000,00', 'R$ 294.500,00'],
            ['(-) ISS / PIS / COFINS s/ Faturamento', '-R$ 10.423,60', '-R$ 11.160,05', '-R$ 11.783,20', '-R$ 33.366,85'],
            ['(=) Receita Líquida', 'R$ 81.576,40', 'R$ 87.339,95', 'R$ 92.216,80', 'R$ 261.133,15'],
            ['(-) Custos Diretos (Subcontratados e Licenças)', '-R$ 14.200,00', '-R$ 16.800,00', '-R$ 15.900,00', '-R$ 46.900,00'],
            ['(=) Margem de Contribuição', 'R$ 67.376,40', 'R$ 70.539,95', 'R$ 76.316,80', 'R$ 214.233,15'],
            ['(-) Folha CLT, Benefícios e Encargos', '-R$ 38.400,00', '-R$ 38.400,00', '-R$ 41.200,00', '-R$ 118.000,00'],
            ['(-) Despesas Administrativas e Coworking', '-R$ 6.100,00', '-R$ 6.350,00', '-R$ 6.200,00', '-R$ 18.650,00'],
            ['(-) Comercial e Eventos', '-R$ 2.800,00', '-R$ 3.900,00', '-R$ 3.100,00', '-R$ 9.800,00'],
            ['(=) Resultado Operacional', 'R$ 20.076,40', 'R$ 21.889,95', 'R$ 25.816,80', 'R$ 67.783,15'],
            ['(-) IRPJ e CSLL Trimestral (Lucro Presumido)', '-R$ 5.888,00', '-R$ 6.304,00', '-R$ 6.656,00', '-R$ 18.848,00'],
            ['(=) Lucro Líquido Contábil', 'R$ 14.188,40', 'R$ 15.585,95', 'R$ 19.160,80', 'R$ 48.935,15'],
            ['Contas a Receber em Atraso (> 30 dias)', 'R$ 4.500,00', 'R$ 8.200,00', 'R$ 14.800,00', 'R$ 14.800,00'],
            ['Reserva de Caixa Disponível (Conta + CDB DI)', 'R$ 64.000,00', 'R$ 71.200,00', 'R$ 78.400,00', 'R$ 78.400,00'],
          ],
        },
      ],
    },
  },
];
