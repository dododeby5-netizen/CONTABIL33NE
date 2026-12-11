import type { WorkbookData } from '../types/accounting';

/**
 * Base auditada real da Caza Terral Representações Ltda. (08/09/2026 a 31/10/2026 - v7),
 * com reconciliação das partidas dobradas, DRE, DFC, DVP, Financeiro e Aquisições Ativadas.
 */
export const CAZA_TERRAL_SAMPLE_WORKBOOK: WorkbookData = {
  "fileName": "Contabilidade_Caza_Terral_2026_v7.xlsx",
  "sourceType": "sample",
  "sheets": [
    {
      "id": "sheet-0-plano-de-contas",
      "name": "Plano de Contas",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "PLANO DE CONTAS CONTÁBIL",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "Grau",
        "Tipo",
        "Grupo / Classe",
        "Descrição da Conta Contábil",
        "Natureza"
      ],
      "rows": [
        [
          "1",
          "1",
          "Sintética",
          "Ativo",
          "ATIVO",
          "Devedora"
        ],
        [
          "1.1",
          "2",
          "Sintética",
          "Ativo",
          "ATIVO CIRCULANTE",
          "Devedora"
        ],
        [
          "1.1.1",
          "3",
          "Sintética",
          "Ativo",
          "CAIXA E EQUIVALENTES DE CAIXA",
          "Devedora"
        ],
        [
          "1.1.1.01",
          "4",
          "Analítica",
          "Ativo",
          "Caixa Geral",
          "Devedora"
        ],
        [
          "1.1.1.02",
          "4",
          "Analítica",
          "Ativo",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "Devedora"
        ],
        [
          "1.1.1.03",
          "4",
          "Analítica",
          "Ativo",
          "Aplicação Financeira RDB - Nubank",
          "Devedora"
        ],
        [
          "1.1.2",
          "3",
          "Sintética",
          "Ativo",
          "CRÉDITOS COM PARTES RELACIONADAS",
          "Devedora"
        ],
        [
          "1.1.2.01",
          "4",
          "Analítica",
          "Ativo",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "Devedora"
        ],
        [
          "1.1.3",
          "3",
          "Sintética",
          "Ativo",
          "ESTOQUES E MOSTRUÁRIOS",
          "Devedora"
        ],
        [
          "1.1.3.01",
          "4",
          "Analítica",
          "Ativo",
          "Materiais de Mostruário e Exposição",
          "Devedora"
        ],
        [
          "1.2",
          "2",
          "Sintética",
          "Ativo",
          "ATIVO NÃO CIRCULANTE",
          "Devedora"
        ],
        [
          "1.2.1",
          "3",
          "Sintética",
          "Ativo",
          "IMOBILIZADO",
          "Devedora"
        ],
        [
          "1.2.1.01",
          "4",
          "Analítica",
          "Ativo",
          "Computadores, Periféricos e Equipamentos de TI",
          "Devedora"
        ],
        [
          "2",
          "1",
          "Sintética",
          "Passivo",
          "PASSIVO E PATRIMÔNIO LÍQUIDO",
          "Credora"
        ],
        [
          "2.1",
          "2",
          "Sintética",
          "Passivo",
          "PASSIVO CIRCULANTE",
          "Credora"
        ],
        [
          "2.1.1",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES COM SÓCIOS / PARTES RELACIONADAS",
          "Credora"
        ],
        [
          "2.1.1.01",
          "4",
          "Analítica",
          "Passivo",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "Credora"
        ],
        [
          "2.1.1.02",
          "4",
          "Analítica",
          "Passivo",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "Credora"
        ],
        [
          "2.1.1.03",
          "4",
          "Analítica",
          "Passivo",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "Credora"
        ],
        [
          "2.1.2",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES SOCIAIS E TRABALHISTAS",
          "Credora"
        ],
        [
          "2.1.2.01",
          "4",
          "Analítica",
          "Passivo",
          "INSS sobre Pró-Labore a Recolher",
          "Credora"
        ],
        [
          "2.1.2.02",
          "4",
          "Analítica",
          "Passivo",
          "Pró-Labore a Pagar - Sócios",
          "Credora"
        ],
        [
          "2.1.3",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES COM CARTÕES DE CRÉDITO EMPRESARIAIS",
          "Credora"
        ],
        [
          "2.1.3.01",
          "4",
          "Analítica",
          "Passivo",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "Credora"
        ],
        [
          "2.3",
          "2",
          "Sintética",
          "Patrimônio Líquido",
          "PATRIMÔNIO LÍQUIDO",
          "Credora"
        ],
        [
          "2.3.1",
          "3",
          "Sintética",
          "Patrimônio Líquido",
          "CAPITAL SOCIAL",
          "Credora"
        ],
        [
          "2.3.1.01",
          "4",
          "Analítica",
          "Patrimônio Líquido",
          "Capital Social Subscrito e Integralizado",
          "Credora"
        ],
        [
          "2.3.2",
          "3",
          "Sintética",
          "Patrimônio Líquido",
          "LUCROS OU PREJUÍZOS ACUMULADOS",
          "Devedora/Credora"
        ],
        [
          "2.3.2.01",
          "4",
          "Analítica",
          "Patrimônio Líquido",
          "Prejuízos Acumulados do Exercício",
          "Devedora"
        ],
        [
          "3",
          "1",
          "Sintética",
          "Receita",
          "RECEITAS",
          "Credora"
        ],
        [
          "3.1",
          "2",
          "Sintética",
          "Receita",
          "RECEITA OPERACIONAL BRUTA",
          "Credora"
        ],
        [
          "3.1.1",
          "3",
          "Sintética",
          "Receita",
          "RECEITA DE REPRESENTAÇÃO COMERCIAL",
          "Credora"
        ],
        [
          "3.1.1.01",
          "4",
          "Analítica",
          "Receita",
          "Comissões sobre Representação Comercial",
          "Credora"
        ],
        [
          "3.2",
          "2",
          "Sintética",
          "Receita",
          "RECEITAS FINANCEIRAS",
          "Credora"
        ],
        [
          "3.2.1.01",
          "4",
          "Analítica",
          "Receita",
          "Rendimentos de Aplicações Financeiras",
          "Credora"
        ],
        [
          "4",
          "1",
          "Sintética",
          "Despesa",
          "DESPESAS OPERACIONAIS",
          "Devedora"
        ],
        [
          "4.1",
          "2",
          "Sintética",
          "Despesa",
          "DESPESAS ADMINISTRATIVAS E GERAIS",
          "Devedora"
        ],
        [
          "4.1.1",
          "3",
          "Sintética",
          "Despesa",
          "REMUNERAÇÃO DA ADMINISTRAÇÃO E ENCARGOS",
          "Devedora"
        ],
        [
          "4.1.1.01",
          "4",
          "Analítica",
          "Despesa",
          "Pró-Labore dos Sócios",
          "Devedora"
        ],
        [
          "4.1.1.02",
          "4",
          "Analítica",
          "Despesa",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          "Devedora"
        ],
        [
          "4.1.2",
          "3",
          "Sintética",
          "Despesa",
          "SERVIÇOS DE TERCEIROS E MATERIAIS",
          "Devedora"
        ],
        [
          "4.1.2.01",
          "4",
          "Analítica",
          "Despesa",
          "Assessoria Contábil",
          "Devedora"
        ],
        [
          "4.1.2.02",
          "4",
          "Analítica",
          "Despesa",
          "Materiais Utilitários e Suprimentos de Informática",
          "Devedora"
        ],
        [
          "4.2",
          "2",
          "Sintética",
          "Despesa",
          "DESPESAS COMERCIAIS E DE VIAGENS",
          "Devedora"
        ],
        [
          "4.2.1",
          "3",
          "Sintética",
          "Despesa",
          "DESPESAS DE REPRESENTAÇÃO E VIAGEM",
          "Devedora"
        ],
        [
          "4.2.1.01",
          "4",
          "Analítica",
          "Despesa",
          "Alimentação em Viagem / Representação",
          "Devedora"
        ],
        [
          "4.2.1.02",
          "4",
          "Analítica",
          "Despesa",
          "Hospedagem em Viagem / Representação",
          "Devedora"
        ],
        [
          "4.2.1.03",
          "4",
          "Analítica",
          "Despesa",
          "Combustíveis e Deslocamentos",
          "Devedora"
        ]
      ],
      "totalRows": 48,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "1",
          "1",
          "Sintética",
          "Ativo",
          "ATIVO",
          "Devedora"
        ],
        [
          "1.1",
          "2",
          "Sintética",
          "Ativo",
          "ATIVO CIRCULANTE",
          "Devedora"
        ],
        [
          "1.1.1",
          "3",
          "Sintética",
          "Ativo",
          "CAIXA E EQUIVALENTES DE CAIXA",
          "Devedora"
        ],
        [
          "1.1.1.01",
          "4",
          "Analítica",
          "Ativo",
          "Caixa Geral",
          "Devedora"
        ],
        [
          "1.1.1.02",
          "4",
          "Analítica",
          "Ativo",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "Devedora"
        ],
        [
          "1.1.1.03",
          "4",
          "Analítica",
          "Ativo",
          "Aplicação Financeira RDB - Nubank",
          "Devedora"
        ],
        [
          "1.1.2",
          "3",
          "Sintética",
          "Ativo",
          "CRÉDITOS COM PARTES RELACIONADAS",
          "Devedora"
        ],
        [
          "1.1.2.01",
          "4",
          "Analítica",
          "Ativo",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "Devedora"
        ],
        [
          "1.1.3",
          "3",
          "Sintética",
          "Ativo",
          "ESTOQUES E MOSTRUÁRIOS",
          "Devedora"
        ],
        [
          "1.1.3.01",
          "4",
          "Analítica",
          "Ativo",
          "Materiais de Mostruário e Exposição",
          "Devedora"
        ],
        [
          "1.2",
          "2",
          "Sintética",
          "Ativo",
          "ATIVO NÃO CIRCULANTE",
          "Devedora"
        ],
        [
          "1.2.1",
          "3",
          "Sintética",
          "Ativo",
          "IMOBILIZADO",
          "Devedora"
        ],
        [
          "1.2.1.01",
          "4",
          "Analítica",
          "Ativo",
          "Computadores, Periféricos e Equipamentos de TI",
          "Devedora"
        ],
        [
          "2",
          "1",
          "Sintética",
          "Passivo",
          "PASSIVO E PATRIMÔNIO LÍQUIDO",
          "Credora"
        ],
        [
          "2.1",
          "2",
          "Sintética",
          "Passivo",
          "PASSIVO CIRCULANTE",
          "Credora"
        ],
        [
          "2.1.1",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES COM SÓCIOS / PARTES RELACIONADAS",
          "Credora"
        ],
        [
          "2.1.1.01",
          "4",
          "Analítica",
          "Passivo",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "Credora"
        ],
        [
          "2.1.1.02",
          "4",
          "Analítica",
          "Passivo",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "Credora"
        ],
        [
          "2.1.1.03",
          "4",
          "Analítica",
          "Passivo",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "Credora"
        ],
        [
          "2.1.2",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES SOCIAIS E TRABALHISTAS",
          "Credora"
        ],
        [
          "2.1.2.01",
          "4",
          "Analítica",
          "Passivo",
          "INSS sobre Pró-Labore a Recolher",
          "Credora"
        ],
        [
          "2.1.2.02",
          "4",
          "Analítica",
          "Passivo",
          "Pró-Labore a Pagar - Sócios",
          "Credora"
        ],
        [
          "2.1.3",
          "3",
          "Sintética",
          "Passivo",
          "OBRIGAÇÕES COM CARTÕES DE CRÉDITO EMPRESARIAIS",
          "Credora"
        ],
        [
          "2.1.3.01",
          "4",
          "Analítica",
          "Passivo",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "Credora"
        ],
        [
          "2.3",
          "2",
          "Sintética",
          "Patrimônio Líquido",
          "PATRIMÔNIO LÍQUIDO",
          "Credora"
        ],
        [
          "2.3.1",
          "3",
          "Sintética",
          "Patrimônio Líquido",
          "CAPITAL SOCIAL",
          "Credora"
        ],
        [
          "2.3.1.01",
          "4",
          "Analítica",
          "Patrimônio Líquido",
          "Capital Social Subscrito e Integralizado",
          "Credora"
        ],
        [
          "2.3.2",
          "3",
          "Sintética",
          "Patrimônio Líquido",
          "LUCROS OU PREJUÍZOS ACUMULADOS",
          "Devedora/Credora"
        ],
        [
          "2.3.2.01",
          "4",
          "Analítica",
          "Patrimônio Líquido",
          "Prejuízos Acumulados do Exercício",
          "Devedora"
        ],
        [
          "3",
          "1",
          "Sintética",
          "Receita",
          "RECEITAS",
          "Credora"
        ],
        [
          "3.1",
          "2",
          "Sintética",
          "Receita",
          "RECEITA OPERACIONAL BRUTA",
          "Credora"
        ],
        [
          "3.1.1",
          "3",
          "Sintética",
          "Receita",
          "RECEITA DE REPRESENTAÇÃO COMERCIAL",
          "Credora"
        ],
        [
          "3.1.1.01",
          "4",
          "Analítica",
          "Receita",
          "Comissões sobre Representação Comercial",
          "Credora"
        ],
        [
          "3.2",
          "2",
          "Sintética",
          "Receita",
          "RECEITAS FINANCEIRAS",
          "Credora"
        ],
        [
          "3.2.1.01",
          "4",
          "Analítica",
          "Receita",
          "Rendimentos de Aplicações Financeiras",
          "Credora"
        ],
        [
          "4",
          "1",
          "Sintética",
          "Despesa",
          "DESPESAS OPERACIONAIS",
          "Devedora"
        ],
        [
          "4.1",
          "2",
          "Sintética",
          "Despesa",
          "DESPESAS ADMINISTRATIVAS E GERAIS",
          "Devedora"
        ],
        [
          "4.1.1",
          "3",
          "Sintética",
          "Despesa",
          "REMUNERAÇÃO DA ADMINISTRAÇÃO E ENCARGOS",
          "Devedora"
        ],
        [
          "4.1.1.01",
          "4",
          "Analítica",
          "Despesa",
          "Pró-Labore dos Sócios",
          "Devedora"
        ],
        [
          "4.1.1.02",
          "4",
          "Analítica",
          "Despesa",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          "Devedora"
        ],
        [
          "4.1.2",
          "3",
          "Sintética",
          "Despesa",
          "SERVIÇOS DE TERCEIROS E MATERIAIS",
          "Devedora"
        ],
        [
          "4.1.2.01",
          "4",
          "Analítica",
          "Despesa",
          "Assessoria Contábil",
          "Devedora"
        ],
        [
          "4.1.2.02",
          "4",
          "Analítica",
          "Despesa",
          "Materiais Utilitários e Suprimentos de Informática",
          "Devedora"
        ],
        [
          "4.2",
          "2",
          "Sintética",
          "Despesa",
          "DESPESAS COMERCIAIS E DE VIAGENS",
          "Devedora"
        ],
        [
          "4.2.1",
          "3",
          "Sintética",
          "Despesa",
          "DESPESAS DE REPRESENTAÇÃO E VIAGEM",
          "Devedora"
        ],
        [
          "4.2.1.01",
          "4",
          "Analítica",
          "Despesa",
          "Alimentação em Viagem / Representação",
          "Devedora"
        ],
        [
          "4.2.1.02",
          "4",
          "Analítica",
          "Despesa",
          "Hospedagem em Viagem / Representação",
          "Devedora"
        ],
        [
          "4.2.1.03",
          "4",
          "Analítica",
          "Despesa",
          "Combustíveis e Deslocamentos",
          "Devedora"
        ]
      ]
    },
    {
      "id": "sheet-1-livro-raz-o",
      "name": "Livro Razão",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "LIVRO DIÁRIO E RAZÃO ANALÍTICO",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Nº",
        "Data",
        "Cód. Débito",
        "Conta Débito",
        "Cód. Crédito",
        "Conta Crédito",
        "Favorecido",
        "Forma",
        "Histórico",
        "Valor (R$)",
        "Doc. / Status"
      ],
      "rows": [
        [
          "1",
          "08/09/2026",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          "CAZA TERRAL",
          "PAGO PELO SÓCIO WELLINGTON",
          "CAPITAL INICIAL DA EMPRESA",
          "5.000,00",
          "Comprovado"
        ],
        [
          "2",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.359",
          "79,97",
          "Comprovado"
        ],
        [
          "3",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.364",
          "79,97",
          "Comprovado"
        ],
        [
          "4",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.365",
          "79,97",
          "Comprovado"
        ],
        [
          "5",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.366",
          "79,97",
          "Comprovado"
        ],
        [
          "6",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.360",
          "79,97",
          "Comprovado"
        ],
        [
          "7",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "AMAZON",
          "PAGO PELO SÓCIO WELLINGTON",
          "KIT COM 20 CABIDES SLIM COM PRESILHAS (COMPRA AMAZON) — CONF. RESUMO DO PEDIDO",
          "115,99",
          "Comprovado (Pedido)"
        ],
        [
          "8",
          "16/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "MERCADO LIVRE",
          "CARTÃO PJ NUBANK 7749 (6X)",
          "KIT 50 CABIDES DE VELUDO PRESILHA PRETO (6X) CONF. NF 000.054.848",
          "349,90",
          "Comprovado"
        ],
        [
          "9",
          "19/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "REAL CABIDES LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT DE 30 CABIDES DE VELUDO PRESÍLIAS PRETO",
          "222,90",
          "Comprovado"
        ],
        [
          "10",
          "20/10/2026",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "DÉBITO EM CONTA / BOLETO",
          "PAGAMENTO DARF INSS RETIDO S/ PRÓ-LABORE (11% DE 2 SÓCIOS: 2 x R$ 178,31)",
          "356,62",
          "Comprovado"
        ],
        [
          "11",
          "20/10/2026",
          "1.2.1.01",
          "Computadores, Periféricos e Equipamentos de TI",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "FORNECEDOR NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A AQUISIÇÃO DE UM NOTEBOOK ASUS VIVOBOOK GO 15E1504 PARA EMPRESA CONF. NF 165.486.355",
          "3.299,00",
          "Comprovado"
        ],
        [
          "12",
          "20/10/2026",
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "FORNECEDOR NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A AQUISIÇÃO DE LEITOR SEM FIO QR CODE 2D PARA EMPRESA CONF. NF 000.359.757",
          "176,40",
          "Comprovado"
        ],
        [
          "13",
          "21/10/2026",
          "1.1.2.01",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "GALPAO VIDAS EM SOLO - 52.642.327/0001-60",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA ENVIADA PELO PIX — RETIRADA DO SÓCIO WELINGTON NÃO TRATAR COMO REEMBOLSO",
          "98,70",
          "Comprovado"
        ],
        [
          "14",
          "22/10/2026",
          "4.1.2.01",
          "Assessoria Contábil",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA ENVIADA PELO PIX — SERVIÇOS CONTÁBEIS OUTUBRO/2026",
          "300,00",
          "Comprovado"
        ],
        [
          "15",
          "23/10/2026",
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "FORNECEDOR NÃO IDENTIFICADO",
          "CARTÃO PJ NUBANK 7749 (1X)",
          "REFERENTE A CASE PARA NOTEBOOK ANTI IMPACTO 15.6 PARA NOTEBOOK ASUS VIVOBOOK CONF. NF 001.763.654",
          "116,00",
          "Comprovado"
        ],
        [
          "16",
          "23/10/2026",
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "ICARO QUEIROGA BARROS",
          "FOLHA / PROVISÃO",
          "APROPRIAÇÃO PRÓ-LABORE BRUTO SÓCIO ÍCARO (COMPETÊNCIA OUTUBRO/2026)",
          "1.620,11",
          "Comprovado"
        ],
        [
          "17",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "RETENÇÃO EM FOLHA (11%)",
          "RETENÇÃO DE INSS (11%) S/ PRÓ-LABORE SÓCIO ÍCARO (BASE R$ 1.620,11)",
          "178,31",
          "Comprovado"
        ],
        [
          "18",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "ICARO QUEIROGA BARROS",
          "TRANSFERÊNCIA PIX NUBANK",
          "PAGAMENTO LÍQUIDO DE PRÓ-LABORE SÓCIO ÍCARO (R$ 1.620,11 - R$ 178,31 INSS)",
          "1.441,80",
          "Comprovado"
        ],
        [
          "19",
          "23/10/2026",
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "JOSE WELINGTON LANDIM FILHO",
          "FOLHA / PROVISÃO",
          "APROPRIAÇÃO PRÓ-LABORE BRUTO SÓCIO WELINGTON (COMPETÊNCIA OUTUBRO/2026)",
          "1.620,11",
          "Comprovado"
        ],
        [
          "20",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "RETENÇÃO EM FOLHA (11%)",
          "RETENÇÃO DE INSS (11%) S/ PRÓ-LABORE SÓCIO WELINGTON (BASE R$ 1.620,11)",
          "178,31",
          "Comprovado"
        ],
        [
          "21",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "JOSE WELINGTON LANDIM FILHO",
          "TRANSFERÊNCIA PIX NUBANK",
          "PAGAMENTO LÍQUIDO DE PRÓ-LABORE SÓCIO WELINGTON (R$ 1.620,11 - R$ 178,31 INSS)",
          "1.441,80",
          "Comprovado"
        ],
        [
          "22",
          "29/10/2026",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "2.1.1.03",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "JOSE WELINGTON LANDIM FILHO",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA RECEBIDA PELO PIX — EMPRÉSTIMO DO SÓCIO WELINGTON PARA CONTA NUBANK",
          "10.000,00",
          "Comprovado"
        ],
        [
          "23",
          "30/10/2026",
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "NU FINANCEIRA / NUBANK",
          "APLICAÇÃO RDB NUBANK",
          "APLICAÇÃO RDB EM CONTA NUBANK (CONFORME EXTRATO 30/10/2026)",
          "5.000,00",
          "Comprovado"
        ],
        [
          "24",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "64,30",
          "Comprovado"
        ],
        [
          "25",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "COMPRA (LANCHE/MERCADO)",
          "32,00",
          "Comprovado"
        ],
        [
          "26",
          "30/10/2026",
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "HOSPEDAGEM",
          "123,00",
          "Comprovado"
        ],
        [
          "27",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "COMBUSTÍVEL",
          "299,67",
          "Comprovado"
        ],
        [
          "28",
          "30/10/2026",
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "HOSPEDAGEM",
          "142,00",
          "Comprovado"
        ],
        [
          "29",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "POSTO (ÁGUA / LANCHE)",
          "8,00",
          "Comprovado"
        ],
        [
          "30",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "POSTO (ÁGUA / LANCHE)",
          "8,00",
          "Comprovado"
        ],
        [
          "31",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "54,00",
          "Comprovado"
        ],
        [
          "32",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "MERCADO PAGO",
          "PAGO PELO SÓCIO ÍCARO",
          "PAGAMENTO MERCADO PAGO (LANCHE/SERVIÇO)",
          "12,00",
          "Comprovado"
        ],
        [
          "33",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "59,50",
          "Comprovado"
        ],
        [
          "34",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "COMBUSTÍVEL",
          "278,59",
          "Comprovado"
        ],
        [
          "35",
          "31/10/2026",
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          "3.2.1.01",
          "Rendimentos de Aplicações Financeiras",
          "NUBANK (NU FINANCEIRA S.A.)",
          "RENDIMENTO RDB NUBANK",
          "RENDIMENTO LÍQUIDO DA APLICAÇÃO RDB CONFORME EXTRATO OUTUBRO/2026",
          "0,36",
          "Comprovado"
        ],
        [
          "36",
          "08/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LINK SHADOW S SPORT",
          "CARTÃO PJ NUBANK 7749 (4X)",
          "REFERENTE A COMPRA DE MALAS SHADOW PARA MOSTRUÁRIO (4X) CONF. NF 47.586",
          "2.472,91",
          "Comprovado"
        ],
        [
          "37",
          "20/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LEROY MERLIN",
          "CARTÃO PJ NUBANK ADIC. 1183 (4X)",
          "REFERENTE A AQUISIÇÃO DE ARARAS PARA MOSTRUÁRIO (4X) — NF A ANEXAR",
          "414,68",
          "Pendente NF"
        ],
        [
          "38",
          "20/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LEROY MERLIN",
          "CARTÃO PJ NUBANK ADIC. 1183 (3X)",
          "REFERENTE A AQUISIÇÃO DE ARARAS PARA MOSTRUÁRIO (3X) CONF. NFC-e 000.031.932",
          "361,48",
          "Comprovado"
        ],
        [
          "TOTAL GERAL DAS PARTIDAS DOBRADAS (DÉBITOS = CRÉDITOS)",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "RAZÃO ANALÍTICO POR CONTA CONTÁBIL",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Código",
          "Conta Contábil",
          null,
          null,
          null,
          "Natureza",
          "Saldo Ant.",
          "Débitos",
          "Créditos",
          "Saldo Final",
          "D/C"
        ],
        [
          "1.1.1.01",
          "Caixa Geral",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.2.01",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.2.1.01",
          "Computadores, Periféricos e Equipamentos de TI",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.03",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3.2.01",
          "Prejuízos Acumulados do Exercício",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3.1.1.01",
          "Comissões sobre Representação Comercial",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3.2.1.01",
          "Rendimentos de Aplicações Financeiras",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.02",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.01",
          "Assessoria Contábil",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "TOTAIS DO RAZÃO ANALÍTICO",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          null,
          "CRC-CE 029771/O-3",
          null,
          null,
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          null,
          "Sócio Administrador",
          null,
          null,
          null,
          "Contador Responsável",
          null,
          null,
          null
        ]
      ],
      "totalRows": 69,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "1",
          "08/09/2026",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          "CAZA TERRAL",
          "PAGO PELO SÓCIO WELLINGTON",
          "CAPITAL INICIAL DA EMPRESA",
          "5,000.00",
          "Comprovado"
        ],
        [
          "2",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.359",
          "79.97",
          "Comprovado"
        ],
        [
          "3",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.364",
          "79.97",
          "Comprovado"
        ],
        [
          "4",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.365",
          "79.97",
          "Comprovado"
        ],
        [
          "5",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.366",
          "79.97",
          "Comprovado"
        ],
        [
          "6",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "BIODONT INDUSTRIA, COMERCIO, IMPORTACAO E EXPORTACAO LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT COM 50 CABIDES DE VELUDO ANTIDESLIZANTES CONF. NF 000.023.360",
          "79.97",
          "Comprovado"
        ],
        [
          "7",
          "15/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "AMAZON",
          "PAGO PELO SÓCIO WELLINGTON",
          "KIT COM 20 CABIDES SLIM COM PRESILHAS (COMPRA AMAZON) — CONF. RESUMO DO PEDIDO",
          "115.99",
          "Comprovado (Pedido)"
        ],
        [
          "8",
          "16/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "MERCADO LIVRE",
          "CARTÃO PJ NUBANK 7749 (6X)",
          "KIT 50 CABIDES DE VELUDO PRESILHA PRETO (6X) CONF. NF 000.054.848",
          "349.90",
          "Comprovado"
        ],
        [
          "9",
          "19/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "REAL CABIDES LTDA",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A COMPRA DE KIT DE 30 CABIDES DE VELUDO PRESÍLIAS PRETO",
          "222.90",
          "Comprovado"
        ],
        [
          "10",
          "20/10/2026",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "DÉBITO EM CONTA / BOLETO",
          "PAGAMENTO DARF INSS RETIDO S/ PRÓ-LABORE (11% DE 2 SÓCIOS: 2 x R$ 178,31)",
          "356.62",
          "Comprovado"
        ],
        [
          "11",
          "20/10/2026",
          "1.2.1.01",
          "Computadores, Periféricos e Equipamentos de TI",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "FORNECEDOR NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A AQUISIÇÃO DE UM NOTEBOOK ASUS VIVOBOOK GO 15E1504 PARA EMPRESA CONF. NF 165.486.355",
          "3,299.00",
          "Comprovado"
        ],
        [
          "12",
          "20/10/2026",
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "FORNECEDOR NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO WELLINGTON",
          "REFERENTE A AQUISIÇÃO DE LEITOR SEM FIO QR CODE 2D PARA EMPRESA CONF. NF 000.359.757",
          "176.40",
          "Comprovado"
        ],
        [
          "13",
          "21/10/2026",
          "1.1.2.01",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "GALPAO VIDAS EM SOLO - 52.642.327/0001-60",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA ENVIADA PELO PIX — RETIRADA DO SÓCIO WELINGTON NÃO TRATAR COMO REEMBOLSO",
          "98.70",
          "Comprovado"
        ],
        [
          "14",
          "22/10/2026",
          "4.1.2.01",
          "Assessoria Contábil",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA ENVIADA PELO PIX — SERVIÇOS CONTÁBEIS OUTUBRO/2026",
          "300.00",
          "Comprovado"
        ],
        [
          "15",
          "23/10/2026",
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "FORNECEDOR NÃO IDENTIFICADO",
          "CARTÃO PJ NUBANK 7749 (1X)",
          "REFERENTE A CASE PARA NOTEBOOK ANTI IMPACTO 15.6 PARA NOTEBOOK ASUS VIVOBOOK CONF. NF 001.763.654",
          "116.00",
          "Comprovado"
        ],
        [
          "16",
          "23/10/2026",
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "ICARO QUEIROGA BARROS",
          "FOLHA / PROVISÃO",
          "APROPRIAÇÃO PRÓ-LABORE BRUTO SÓCIO ÍCARO (COMPETÊNCIA OUTUBRO/2026)",
          "1,620.11",
          "Comprovado"
        ],
        [
          "17",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "RETENÇÃO EM FOLHA (11%)",
          "RETENÇÃO DE INSS (11%) S/ PRÓ-LABORE SÓCIO ÍCARO (BASE R$ 1.620,11)",
          "178.31",
          "Comprovado"
        ],
        [
          "18",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "ICARO QUEIROGA BARROS",
          "TRANSFERÊNCIA PIX NUBANK",
          "PAGAMENTO LÍQUIDO DE PRÓ-LABORE SÓCIO ÍCARO (R$ 1.620,11 - R$ 178,31 INSS)",
          "1,441.80",
          "Comprovado"
        ],
        [
          "19",
          "23/10/2026",
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "JOSE WELINGTON LANDIM FILHO",
          "FOLHA / PROVISÃO",
          "APROPRIAÇÃO PRÓ-LABORE BRUTO SÓCIO WELINGTON (COMPETÊNCIA OUTUBRO/2026)",
          "1,620.11",
          "Comprovado"
        ],
        [
          "20",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          "SECRETARIA DA RECEITA FEDERAL DO BRASIL",
          "RETENÇÃO EM FOLHA (11%)",
          "RETENÇÃO DE INSS (11%) S/ PRÓ-LABORE SÓCIO WELINGTON (BASE R$ 1.620,11)",
          "178.31",
          "Comprovado"
        ],
        [
          "21",
          "23/10/2026",
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "JOSE WELINGTON LANDIM FILHO",
          "TRANSFERÊNCIA PIX NUBANK",
          "PAGAMENTO LÍQUIDO DE PRÓ-LABORE SÓCIO WELINGTON (R$ 1.620,11 - R$ 178,31 INSS)",
          "1,441.80",
          "Comprovado"
        ],
        [
          "22",
          "29/10/2026",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "2.1.1.03",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "JOSE WELINGTON LANDIM FILHO",
          "TRANSFERÊNCIA PIX NUBANK",
          "TRANSFERÊNCIA RECEBIDA PELO PIX — EMPRÉSTIMO DO SÓCIO WELINGTON PARA CONTA NUBANK",
          "10,000.00",
          "Comprovado"
        ],
        [
          "23",
          "30/10/2026",
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "NU FINANCEIRA / NUBANK",
          "APLICAÇÃO RDB NUBANK",
          "APLICAÇÃO RDB EM CONTA NUBANK (CONFORME EXTRATO 30/10/2026)",
          "5,000.00",
          "Comprovado"
        ],
        [
          "24",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "64.30",
          "Comprovado"
        ],
        [
          "25",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "COMPRA (LANCHE/MERCADO)",
          "32.00",
          "Comprovado"
        ],
        [
          "26",
          "30/10/2026",
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "HOSPEDAGEM",
          "123.00",
          "Comprovado"
        ],
        [
          "27",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "COMBUSTÍVEL",
          "299.67",
          "Comprovado"
        ],
        [
          "28",
          "30/10/2026",
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "HOSPEDAGEM",
          "142.00",
          "Comprovado"
        ],
        [
          "29",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "POSTO (ÁGUA / LANCHE)",
          "8.00",
          "Comprovado"
        ],
        [
          "30",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "POSTO (ÁGUA / LANCHE)",
          "8.00",
          "Comprovado"
        ],
        [
          "31",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "54.00",
          "Comprovado"
        ],
        [
          "32",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "MERCADO PAGO",
          "PAGO PELO SÓCIO ÍCARO",
          "PAGAMENTO MERCADO PAGO (LANCHE/SERVIÇO)",
          "12.00",
          "Comprovado"
        ],
        [
          "33",
          "30/10/2026",
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "ESTABELECIMENTO NÃO IDENTIFICADO",
          "PAGO PELO SÓCIO ÍCARO",
          "REFEIÇÃO",
          "59.50",
          "Comprovado"
        ],
        [
          "34",
          "30/10/2026",
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "POSTO DE COMBUSTÍVEL",
          "PAGO PELO SÓCIO ÍCARO",
          "COMBUSTÍVEL",
          "278.59",
          "Comprovado"
        ],
        [
          "35",
          "31/10/2026",
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          "3.2.1.01",
          "Rendimentos de Aplicações Financeiras",
          "NUBANK (NU FINANCEIRA S.A.)",
          "RENDIMENTO RDB NUBANK",
          "RENDIMENTO LÍQUIDO DA APLICAÇÃO RDB CONFORME EXTRATO OUTUBRO/2026",
          "0.36",
          "Comprovado"
        ],
        [
          "36",
          "08/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LINK SHADOW S SPORT",
          "CARTÃO PJ NUBANK 7749 (4X)",
          "REFERENTE A COMPRA DE MALAS SHADOW PARA MOSTRUÁRIO (4X) CONF. NF 47.586",
          "2,472.91",
          "Comprovado"
        ],
        [
          "37",
          "20/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LEROY MERLIN",
          "CARTÃO PJ NUBANK ADIC. 1183 (4X)",
          "REFERENTE A AQUISIÇÃO DE ARARAS PARA MOSTRUÁRIO (4X) — NF A ANEXAR",
          "414.68",
          "Pendente NF"
        ],
        [
          "38",
          "20/10/2026",
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "LEROY MERLIN",
          "CARTÃO PJ NUBANK ADIC. 1183 (3X)",
          "REFERENTE A AQUISIÇÃO DE ARARAS PARA MOSTRUÁRIO (3X) CONF. NFC-e 000.031.932",
          "361.48",
          "Comprovado"
        ],
        [
          "TOTAL GERAL DAS PARTIDAS DOBRADAS (DÉBITOS = CRÉDITOS)",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "RAZÃO ANALÍTICO POR CONTA CONTÁBIL",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Código",
          "Conta Contábil",
          null,
          null,
          null,
          "Natureza",
          "Saldo Ant.",
          "Débitos",
          "Créditos",
          "Saldo Final",
          "D/C"
        ],
        [
          "1.1.1.01",
          "Caixa Geral",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.02",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.03",
          "Aplicação Financeira RDB - Nubank",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.2.01",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.2.1.01",
          "Computadores, Periféricos e Equipamentos de TI",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.03",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.01",
          "INSS sobre Pró-Labore a Recolher",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.02",
          "Pró-Labore a Pagar - Sócios",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3.2.01",
          "Prejuízos Acumulados do Exercício",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3.1.1.01",
          "Comissões sobre Representação Comercial",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3.2.1.01",
          "Rendimentos de Aplicações Financeiras",
          null,
          null,
          null,
          "Credora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.02",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.01",
          "Assessoria Contábil",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          null,
          null,
          null,
          "Devedora",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "TOTAIS DO RAZÃO ANALÍTICO",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          null,
          "CRC-CE 029771/O-3",
          null,
          null,
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          null,
          "Sócio Administrador",
          null,
          null,
          null,
          "Contador Responsável",
          null,
          null,
          null
        ]
      ]
    },
    {
      "id": "sheet-2-balancete",
      "name": "Balancete",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "BALANCETE DE VERIFICAÇÃO (ANTES DO ENCERRAMENTO)",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "Grau",
        "Descrição da Conta Contábil",
        "Saldo Anterior",
        "Débitos",
        "Créditos",
        "Saldo Atual",
        "Nat."
      ],
      "rows": [
        [
          "1",
          "1",
          "ATIVO",
          null,
          "27.735,77",
          "8.638,92",
          "19.096,85",
          "D"
        ],
        [
          "1.1",
          "2",
          "ATIVO CIRCULANTE",
          null,
          "24.436,77",
          "8.638,92",
          "15.797,85",
          "D"
        ],
        [
          "1.1.1",
          "3",
          "CAIXA E EQUIVALENTES DE CAIXA",
          null,
          "20.000,36",
          "8.638,92",
          "11.361,44",
          "D"
        ],
        [
          "1.1.1.01",
          "4",
          "Caixa Geral",
          "0,00",
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "1.1.1.02",
          "4",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "0,00",
          "15.000,00",
          "8.638,92",
          "6.361,08",
          "D"
        ],
        [
          "1.1.1.03",
          "4",
          "Aplicação Financeira RDB - Nubank",
          "0,00",
          "5.000,36",
          "0,00",
          "5.000,36",
          "D"
        ],
        [
          "1.1.2",
          "3",
          "CRÉDITOS COM PARTES RELACIONADAS",
          null,
          "98,70",
          "0,00",
          "98,70",
          "D"
        ],
        [
          "1.1.2.01",
          "4",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "0,00",
          "98,70",
          "0,00",
          "98,70",
          "D"
        ],
        [
          "1.1.3",
          "3",
          "ESTOQUES E MOSTRUÁRIOS",
          null,
          "4.337,71",
          "0,00",
          "4.337,71",
          "D"
        ],
        [
          "1.1.3.01",
          "4",
          "Materiais de Mostruário e Exposição",
          "0,00",
          "4.337,71",
          "0,00",
          "4.337,71",
          "D"
        ],
        [
          "1.2",
          "2",
          "ATIVO NÃO CIRCULANTE",
          null,
          "3.299,00",
          "0,00",
          "3.299,00",
          "D"
        ],
        [
          "1.2.1",
          "3",
          "IMOBILIZADO",
          null,
          "3.299,00",
          "0,00",
          "3.299,00",
          "D"
        ],
        [
          "1.2.1.01",
          "4",
          "Computadores, Periféricos e Equipamentos de TI",
          "0,00",
          "3.299,00",
          "0,00",
          "3.299,00",
          "D"
        ],
        [
          "2",
          "1",
          "PASSIVO E PATRIMÔNIO LÍQUIDO",
          null,
          "3.596,84",
          "27.607,01",
          "24.010,17",
          "C"
        ],
        [
          "2.1",
          "2",
          "PASSIVO CIRCULANTE",
          null,
          "3.596,84",
          "22.607,01",
          "19.010,17",
          "C"
        ],
        [
          "2.1.1",
          "3",
          "OBRIGAÇÕES COM SÓCIOS / PARTES RELACIONADAS",
          null,
          "0,00",
          "15.295,20",
          "15.295,20",
          "C"
        ],
        [
          "2.1.1.01",
          "4",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "0,00",
          "0,00",
          "4.214,14",
          "4.214,14",
          "C"
        ],
        [
          "2.1.1.02",
          "4",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "0,00",
          "0,00",
          "1.081,06",
          "1.081,06",
          "C"
        ],
        [
          "2.1.1.03",
          "4",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "0,00",
          "0,00",
          "10.000,00",
          "10.000,00",
          "C"
        ],
        [
          "2.1.2",
          "3",
          "OBRIGAÇÕES SOCIAIS E TRABALHISTAS",
          null,
          "3.596,84",
          "3.596,84",
          "0,00",
          "—"
        ],
        [
          "2.1.2.01",
          "4",
          "INSS sobre Pró-Labore a Recolher",
          "0,00",
          "356,62",
          "356,62",
          "0,00",
          "—"
        ],
        [
          "2.1.2.02",
          "4",
          "Pró-Labore a Pagar - Sócios",
          "0,00",
          "3.240,22",
          "3.240,22",
          "0,00",
          "—"
        ],
        [
          "2.1.3",
          "3",
          "OBRIGAÇÕES COM CARTÕES DE CRÉDITO EMPRESARIAIS",
          null,
          "0,00",
          "3.714,97",
          "3.714,97",
          "C"
        ],
        [
          "2.1.3.01",
          "4",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "0,00",
          "0,00",
          "3.714,97",
          "3.714,97",
          "C"
        ],
        [
          "2.3",
          "2",
          "PATRIMÔNIO LÍQUIDO",
          null,
          "0,00",
          "5.000,00",
          "5.000,00",
          "C"
        ],
        [
          "2.3.1",
          "3",
          "CAPITAL SOCIAL",
          null,
          "0,00",
          "5.000,00",
          "5.000,00",
          "C"
        ],
        [
          "2.3.1.01",
          "4",
          "Capital Social Subscrito e Integralizado",
          "0,00",
          "0,00",
          "5.000,00",
          "5.000,00",
          "C"
        ],
        [
          "2.3.2",
          "3",
          "LUCROS OU PREJUÍZOS ACUMULADOS",
          null,
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "2.3.2.01",
          "4",
          "Prejuízos Acumulados do Exercício",
          "0,00",
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "3",
          "1",
          "RECEITAS",
          null,
          "0,00",
          "0,36",
          "0,36",
          "C"
        ],
        [
          "3.1",
          "2",
          "RECEITA OPERACIONAL BRUTA",
          null,
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "3.1.1",
          "3",
          "RECEITA DE REPRESENTAÇÃO COMERCIAL",
          null,
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "3.1.1.01",
          "4",
          "Comissões sobre Representação Comercial",
          "0,00",
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "3.2",
          "2",
          "RECEITAS FINANCEIRAS",
          null,
          "0,00",
          "0,36",
          "0,36",
          "C"
        ],
        [
          "3.2.1.01",
          "4",
          "Rendimentos de Aplicações Financeiras",
          "0,00",
          "0,00",
          "0,36",
          "0,36",
          "C"
        ],
        [
          "4",
          "1",
          "DESPESAS OPERACIONAIS",
          null,
          "4.913,68",
          "0,00",
          "4.913,68",
          "D"
        ],
        [
          "4.1",
          "2",
          "DESPESAS ADMINISTRATIVAS E GERAIS",
          null,
          "3.832,62",
          "0,00",
          "3.832,62",
          "D"
        ],
        [
          "4.1.1",
          "3",
          "REMUNERAÇÃO DA ADMINISTRAÇÃO E ENCARGOS",
          null,
          "3.240,22",
          "0,00",
          "3.240,22",
          "D"
        ],
        [
          "4.1.1.01",
          "4",
          "Pró-Labore dos Sócios",
          "0,00",
          "3.240,22",
          "0,00",
          "3.240,22",
          "D"
        ],
        [
          "4.1.1.02",
          "4",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          "0,00",
          "0,00",
          "0,00",
          "0,00",
          "—"
        ],
        [
          "4.1.2",
          "3",
          "SERVIÇOS DE TERCEIROS E MATERIAIS",
          null,
          "592,40",
          "0,00",
          "592,40",
          "D"
        ],
        [
          "4.1.2.01",
          "4",
          "Assessoria Contábil",
          "0,00",
          "300,00",
          "0,00",
          "300,00",
          "D"
        ],
        [
          "4.1.2.02",
          "4",
          "Materiais Utilitários e Suprimentos de Informática",
          "0,00",
          "292,40",
          "0,00",
          "292,40",
          "D"
        ],
        [
          "4.2",
          "2",
          "DESPESAS COMERCIAIS E DE VIAGENS",
          null,
          "1.081,06",
          "0,00",
          "1.081,06",
          "D"
        ],
        [
          "4.2.1",
          "3",
          "DESPESAS DE REPRESENTAÇÃO E VIAGEM",
          null,
          "1.081,06",
          "0,00",
          "1.081,06",
          "D"
        ],
        [
          "4.2.1.01",
          "4",
          "Alimentação em Viagem / Representação",
          "0,00",
          "221,80",
          "0,00",
          "221,80",
          "D"
        ],
        [
          "4.2.1.02",
          "4",
          "Hospedagem em Viagem / Representação",
          "0,00",
          "265,00",
          "0,00",
          "265,00",
          "D"
        ],
        [
          "4.2.1.03",
          "4",
          "Combustíveis e Deslocamentos",
          "0,00",
          "594,26",
          "0,00",
          "594,26",
          "D"
        ],
        [
          "TOTAIS GERAIS DE VERIFICAÇÃO (DÉBITOS = CRÉDITOS)",
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null,
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null,
          null
        ]
      ],
      "totalRows": 53,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "1",
          "1",
          "ATIVO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.1",
          "2",
          "ATIVO CIRCULANTE",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1",
          "3",
          "CAIXA E EQUIVALENTES DE CAIXA",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.01",
          "4",
          "Caixa Geral",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.02",
          "4",
          "Banco Nubank - Ag. 0001 C/C 143611588-4",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.1.03",
          "4",
          "Aplicação Financeira RDB - Nubank",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.2",
          "3",
          "CRÉDITOS COM PARTES RELACIONADAS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.1.2.01",
          "4",
          "Adiantamento / Retirada Sócio - José Welington Landim Filho",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.1.3",
          "3",
          "ESTOQUES E MOSTRUÁRIOS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.1.3.01",
          "4",
          "Materiais de Mostruário e Exposição",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "1.2",
          "2",
          "ATIVO NÃO CIRCULANTE",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.2.1",
          "3",
          "IMOBILIZADO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "1.2.1.01",
          "4",
          "Computadores, Periféricos e Equipamentos de TI",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2",
          "1",
          "PASSIVO E PATRIMÔNIO LÍQUIDO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.1",
          "2",
          "PASSIVO CIRCULANTE",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1",
          "3",
          "OBRIGAÇÕES COM SÓCIOS / PARTES RELACIONADAS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.01",
          "4",
          "Reembolsos a Pagar - Sócio José Welington Landim Filho",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.02",
          "4",
          "Reembolsos a Pagar - Sócio Ícaro Queiroga Barros",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.1.03",
          "4",
          "Mútuo / Empréstimo Sócio - José Welington Landim Filho",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2",
          "3",
          "OBRIGAÇÕES SOCIAIS E TRABALHISTAS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.01",
          "4",
          "INSS sobre Pró-Labore a Recolher",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.2.02",
          "4",
          "Pró-Labore a Pagar - Sócios",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.1.3",
          "3",
          "OBRIGAÇÕES COM CARTÕES DE CRÉDITO EMPRESARIAIS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.1.3.01",
          "4",
          "Cartão de Crédito a Pagar - Nubank PJ (Final 7749 / Adic. 1183)",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3",
          "2",
          "PATRIMÔNIO LÍQUIDO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.3.1",
          "3",
          "CAPITAL SOCIAL",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.3.1.01",
          "4",
          "Capital Social Subscrito e Integralizado",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "2.3.2",
          "3",
          "LUCROS OU PREJUÍZOS ACUMULADOS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2.3.2.01",
          "4",
          "Prejuízos Acumulados do Exercício",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3",
          "1",
          "RECEITAS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "3.1",
          "2",
          "RECEITA OPERACIONAL BRUTA",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "3.1.1",
          "3",
          "RECEITA DE REPRESENTAÇÃO COMERCIAL",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "3.1.1.01",
          "4",
          "Comissões sobre Representação Comercial",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "3.2",
          "2",
          "RECEITAS FINANCEIRAS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "3.2.1.01",
          "4",
          "Rendimentos de Aplicações Financeiras",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4",
          "1",
          "DESPESAS OPERACIONAIS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.1",
          "2",
          "DESPESAS ADMINISTRATIVAS E GERAIS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1",
          "3",
          "REMUNERAÇÃO DA ADMINISTRAÇÃO E ENCARGOS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.01",
          "4",
          "Pró-Labore dos Sócios",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.1.02",
          "4",
          "Encargos Sociais - INSS Patronal / Pró-Labore",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2",
          "3",
          "SERVIÇOS DE TERCEIROS E MATERIAIS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.01",
          "4",
          "Assessoria Contábil",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.1.2.02",
          "4",
          "Materiais Utilitários e Suprimentos de Informática",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2",
          "2",
          "DESPESAS COMERCIAIS E DE VIAGENS",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1",
          "3",
          "DESPESAS DE REPRESENTAÇÃO E VIAGEM",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.01",
          "4",
          "Alimentação em Viagem / Representação",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.02",
          "4",
          "Hospedagem em Viagem / Representação",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "4.2.1.03",
          "4",
          "Combustíveis e Deslocamentos",
          "0.00",
          null,
          null,
          null,
          null
        ],
        [
          "TOTAIS GERAIS DE VERIFICAÇÃO (DÉBITOS = CRÉDITOS)",
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null,
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null,
          null
        ]
      ]
    },
    {
      "id": "sheet-3-financeiro",
      "name": "Financeiro",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRATIVO FINANCEIRO E CONCILIAÇÃO BANCÁRIA",
        "Extrato Nubank: 01/10/2026 a 31/10/2026 | Moeda: BRL (R$)",
        "1. EXTRATO CONCILIADO — NUBANK AG. 0001 C/C 143611588-4"
      ],
      "headers": [
        "Data",
        "Favorecido / Histórico",
        "Tipo",
        "Meio",
        "Entradas (R$)",
        "Saídas (R$)",
        "Saldo (R$)"
      ],
      "rows": [
        [
          "01/10/2026",
          "Saldo inicial do período",
          "Saldo inicial",
          "Extrato",
          "5.000,00",
          "0,00",
          "5.000,00"
        ],
        [
          "20/10/2026",
          "RECEITA FED-DARF NUM (INSS s/ Pró-Labore)",
          "Boleto",
          "Débito em conta",
          "0,00",
          "356,62",
          "4.643,38"
        ],
        [
          "21/10/2026",
          "GALPAO VIDAS EM SOLO (52.642.327/0001-60)",
          "Retirada sócio",
          "Pix",
          "0,00",
          "98,70",
          "4.544,68"
        ],
        [
          "22/10/2026",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          "Assessoria contábil",
          "Pix",
          "0,00",
          "300,00",
          "4.244,68"
        ],
        [
          "23/10/2026",
          "Ícaro Queiroga Barros",
          "Pró-labore",
          "Pix",
          "0,00",
          "1.441,80",
          "2.802,88"
        ],
        [
          "23/10/2026",
          "JOSE WELINGTON LANDIM FILHO",
          "Pró-labore",
          "Pix",
          "0,00",
          "1.441,80",
          "1.361,08"
        ],
        [
          "29/10/2026",
          "JOSE WELINGTON LANDIM FILHO",
          "Empréstimo/Mútuo",
          "Pix recebido",
          "10.000,00",
          "0,00",
          "11.361,08"
        ],
        [
          "30/10/2026",
          "Aplicação RDB",
          "Aplicação RDB",
          "Nubank",
          "0,00",
          "5.000,00",
          "6.361,08"
        ],
        [
          "SALDO FINAL CONTA CORRENTE NUBANK (31/10/2026)",
          null,
          null,
          null,
          "15.000,00",
          "8.638,92",
          "6.361,08"
        ],
        [
          "Disponibilidade total em 31/10/2026: R$ 11.361,44 (R$ 6.361,08 em conta corrente + R$ 5.000,36 em Aplicação RDB).",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2. POSIÇÃO COM SÓCIOS (REEMBOLSOS, MÚTUOS E RETIRADAS)",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Sócio",
          "Operação",
          "Conta",
          "Valor Bruto",
          "Compensação",
          "Saldo Líquido",
          "Status"
        ],
        [
          "José Welington Landim Filho",
          "Reembolsos a pagar (aquisições/materiais)",
          "2.1.1.01",
          "4.214,14",
          "0,00",
          "4.214,14",
          "A pagar"
        ],
        [
          "José Welington Landim Filho",
          "Mútuo / Empréstimo (Pix 29/10)",
          "2.1.1.03",
          "10.000,00",
          "0,00",
          "10.000,00",
          "A pagar"
        ],
        [
          "José Welington Landim Filho",
          "Retirada / Adiantamento (Pix 21/10)",
          "1.1.2.01",
          "-98,70",
          "0,00",
          "-98,70",
          "Retirada"
        ],
        [
          "Ícaro Queiroga Barros",
          "Reembolsos a pagar (viagens/representação)",
          "2.1.1.02",
          "1.081,06",
          "0,00",
          "1.081,06",
          "A pagar"
        ],
        [
          "SALDO LÍQUIDO COM SÓCIOS (31/10/2026)",
          null,
          null,
          "15.295,20",
          "-98,70",
          "15.196,50",
          "Líquido"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          null,
          "Contador Responsável",
          null
        ]
      ],
      "totalRows": 21,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "01/10/2026",
          "Saldo inicial do período",
          "Saldo inicial",
          "Extrato",
          "5,000.00",
          "0.00",
          null
        ],
        [
          "20/10/2026",
          "RECEITA FED-DARF NUM (INSS s/ Pró-Labore)",
          "Boleto",
          "Débito em conta",
          "0.00",
          "356.62",
          null
        ],
        [
          "21/10/2026",
          "GALPAO VIDAS EM SOLO (52.642.327/0001-60)",
          "Retirada sócio",
          "Pix",
          "0.00",
          "98.70",
          null
        ],
        [
          "22/10/2026",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          "Assessoria contábil",
          "Pix",
          "0.00",
          "300.00",
          null
        ],
        [
          "23/10/2026",
          "Icaro Queiroga Barros",
          "Pró-labore",
          "Pix",
          "0.00",
          "1,441.80",
          null
        ],
        [
          "23/10/2026",
          "JOSE WELINGTON LANDIM FILHO",
          "Pró-labore",
          "Pix",
          "0.00",
          "1,441.80",
          null
        ],
        [
          "29/10/2026",
          "JOSE WELINGTON LANDIM FH",
          "Empréstimo/Mútuo",
          "Pix recebido",
          "10,000.00",
          "0.00",
          null
        ],
        [
          "30/10/2026",
          "Aplicação RDB",
          "Aplicação RDB",
          "Nubank",
          "0.00",
          "5,000.00",
          null
        ],
        [
          "SALDO FINAL CONTA CORRENTE NUBANK (31/10/2026)",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Disponibilidade total em 31/10/2026: R$ 11.361,44 (R$ 6.361,08 em conta corrente + R$ 5.000,36 em Aplicação RDB).",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2. POSIÇÃO COM SÓCIOS (REEMBOLSOS, MÚTUOS E RETIRADAS)",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Sócio",
          "Operação",
          "Conta",
          "Valor Bruto",
          "Compensação",
          "Saldo Líquido",
          "Status"
        ],
        [
          "José Welington Landim Filho",
          "Reembolsos a pagar (aquisições/materiais)",
          "2.1.1.01",
          null,
          "0.00",
          null,
          "A pagar"
        ],
        [
          "José Welington Landim Filho",
          "Mútuo / Empréstimo (Pix 29/10)",
          "2.1.1.03",
          null,
          "0.00",
          null,
          "A pagar"
        ],
        [
          "José Welington Landim Filho",
          "Retirada / Adiantamento (Pix 21/10)",
          "1.1.2.01",
          null,
          "0.00",
          null,
          "Retirada"
        ],
        [
          "Ícaro Queiroga Barros",
          "Reembolsos a pagar (viagens/representação)",
          "2.1.1.02",
          null,
          "0.00",
          null,
          "A pagar"
        ],
        [
          "SALDO LÍQUIDO COM SÓCIOS (31/10/2026)",
          null,
          null,
          null,
          null,
          null,
          "Líquido"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          null,
          "Contador Responsável",
          null
        ]
      ]
    },
    {
      "id": "sheet-4-demonstrativo-de-despesa",
      "name": "Demonstrativo de Despesa",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRATIVO DE DESPESAS E ATIVAÇÕES",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)",
        "1. DESPESAS OPERACIONAIS (COMPETÊNCIA DRE — GRUPO 4)"
      ],
      "headers": [
        "Código",
        "Grupo",
        "Conta Analítica",
        "Qtd.",
        "Meio",
        "Valor (R$)",
        "% Part."
      ],
      "rows": [
        [
          "4.1.1.01",
          "Administração",
          "Pró-Labore dos Sócios",
          2,
          "Folha / Pix Nubank",
          "3.240,22",
          "65,9%"
        ],
        [
          "4.1.1.02",
          "Administração",
          "Encargos Sociais - INSS Patronal (CPP)",
          0,
          "Boleto Nubank",
          "0,00",
          "0,0%"
        ],
        [
          "4.1.2.01",
          "Administrativas",
          "Assessoria Contábil",
          1,
          "Pix Nubank",
          "300,00",
          "6,1%"
        ],
        [
          "4.1.2.02",
          "Administrativas",
          "Materiais Utilitários e Suprimentos de Informática",
          2,
          "Reemb. Well / Cartão PJ",
          "292,40",
          "6,0%"
        ],
        [
          "4.2.1.01",
          "Comerciais e Viagens",
          "Alimentação em Viagem / Representação",
          5,
          "Reembolso Ícaro",
          "221,80",
          "4,5%"
        ],
        [
          "4.2.1.02",
          "Comerciais e Viagens",
          "Hospedagem em Viagem / Representação",
          2,
          "Reembolso Ícaro",
          "265,00",
          "5,4%"
        ],
        [
          "4.2.1.03",
          "Comerciais e Viagens",
          "Combustíveis e Deslocamentos",
          4,
          "Reembolso Ícaro",
          "594,26",
          "12,1%"
        ],
        [
          "TOTAL DESPESAS OPERACIONAIS (DRE)",
          null,
          null,
          null,
          null,
          "4.913,68",
          null
        ],
        [
          "2. AQUISIÇÕES PATRIMONIAIS / ATIVADAS NO BALANÇO",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Código",
          "Grupo",
          "Conta Analítica",
          "Qtd.",
          "Meio",
          "Valor (R$)",
          "% Part."
        ],
        [
          "1.1.3.01",
          "Estoques / Mostruário",
          "Materiais de Mostruário e Exposição",
          11,
          "Reemb. Well / Cartão PJ",
          "4.337,71",
          "56,8%"
        ],
        [
          "1.2.1.01",
          "Imobilizado",
          "Computadores, Periféricos e Equipamentos de TI",
          1,
          "Reembolso Welington",
          "3.299,00",
          "43,2%"
        ],
        [
          "TOTAL AQUISIÇÕES ATIVADAS",
          null,
          null,
          null,
          null,
          "7.636,71",
          "100,0%"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          null,
          "Contador Responsável",
          null
        ]
      ],
      "totalRows": 17,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "4.1.1.01",
          "Administração",
          "Pró-Labore dos Sócios",
          null,
          "Folha / Pix Nubank",
          null,
          null
        ],
        [
          "4.1.1.02",
          "Administração",
          "Encargos Sociais - INSS Patronal (CPP)",
          null,
          "Boleto Nubank",
          null,
          null
        ],
        [
          "4.1.2.01",
          "Administrativas",
          "Assessoria Contábil",
          null,
          "Pix Nubank",
          null,
          null
        ],
        [
          "4.1.2.02",
          "Administrativas",
          "Materiais Utilitários e Suprimentos de Informática",
          null,
          "Reemb. Well / Cartão PJ",
          null,
          null
        ],
        [
          "4.2.1.01",
          "Comerciais e Viagens",
          "Alimentação em Viagem / Representação",
          null,
          "Reembolso Ícaro",
          null,
          null
        ],
        [
          "4.2.1.02",
          "Comerciais e Viagens",
          "Hospedagem em Viagem / Representação",
          null,
          "Reembolso Ícaro",
          null,
          null
        ],
        [
          "4.2.1.03",
          "Comerciais e Viagens",
          "Combustíveis e Deslocamentos",
          null,
          "Reembolso Ícaro",
          null,
          null
        ],
        [
          "TOTAL DESPESAS OPERACIONAIS (DRE)",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "2. AQUISIÇÕES PATRIMONIAIS / ATIVADAS NO BALANÇO",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Código",
          "Grupo",
          "Conta Analítica",
          "Qtd.",
          "Meio",
          "Valor (R$)",
          "% Part."
        ],
        [
          "1.1.3.01",
          "Estoques / Mostruário",
          "Materiais de Mostruário e Exposição",
          null,
          "Reemb. Well / Cartão PJ",
          null,
          null
        ],
        [
          "1.2.1.01",
          "Imobilizado",
          "Computadores, Periféricos e Equipamentos de TI",
          null,
          "Reembolso Welington",
          null,
          null
        ],
        [
          "TOTAL AQUISIÇÕES ATIVADAS",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          null,
          "Contador Responsável",
          null
        ]
      ]
    },
    {
      "id": "sheet-5-demonstrativo-de-receita",
      "name": "Demonstrativo de Receita",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRATIVO DE RECEITAS",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "Grupo",
        "Conta Analítica",
        "Qtd.",
        "Valor (R$)",
        "% Part."
      ],
      "rows": [
        [
          "3.1.1.01",
          "Receita Operacional Bruta",
          "Comissões sobre Representação Comercial",
          null,
          "0,00",
          null
        ],
        [
          "3.2.1.01",
          "Receitas Financeiras",
          "Rendimentos de Aplicações Financeiras",
          null,
          "0,36",
          null
        ],
        [
          "TOTAL DAS RECEITAS NO PERÍODO",
          null,
          null,
          null,
          "0,36",
          null
        ],
        [
          "Receita financeira de R$ 0,36 conforme extrato Nubank (out/2026); sem comissões faturadas no período inicial.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ],
      "totalRows": 8,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "3.1.1.01",
          "Receita Operacional Bruta",
          "Comissões sobre Representação Comercial",
          null,
          null,
          null
        ],
        [
          "3.2.1.01",
          "Receitas Financeiras",
          "Rendimentos de Aplicações Financeiras",
          null,
          null,
          null
        ],
        [
          "TOTAL DAS RECEITAS NO PERÍODO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Receita financeira de R$ 0,36 conforme extrato Nubank (out/2026); sem comissões faturadas no período inicial.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ]
    },
    {
      "id": "sheet-6-dre",
      "name": "DRE",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "Rubrica",
        "Ref.",
        "2026 (R$)",
        "Coluna 5"
      ],
      "rows": [
        [
          "3.1",
          "RECEITA OPERACIONAL BRUTA",
          null,
          "0,00",
          null
        ],
        [
          "3.1.1.01",
          "Comissões sobre Representação Comercial",
          "Receitas",
          "0,00",
          null
        ],
        [
          null,
          "(-) Deduções da Receita Bruta",
          null,
          "0,00",
          null
        ],
        [
          null,
          "(=) RECEITA OPERACIONAL LÍQUIDA",
          null,
          "0,00",
          null
        ],
        [
          null,
          "(-) Custo dos Serviços Prestados",
          null,
          "0,00",
          null
        ],
        [
          null,
          "(=) LUCRO BRUTO",
          null,
          "0,00",
          null
        ],
        [
          "4",
          "(-) DESPESAS OPERACIONAIS",
          null,
          "-4.913,68",
          null
        ],
        [
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "Despesas",
          "-3.240,22",
          null
        ],
        [
          "4.1.1.02",
          "Encargos Sociais - INSS s/ Pró-Labore",
          "Despesas",
          "0,00",
          null
        ],
        [
          "4.1.2.01",
          "Assessoria Contábil",
          "Despesas",
          "-300,00",
          null
        ],
        [
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "Despesas",
          "-292,40",
          null
        ],
        [
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "Despesas",
          "-221,80",
          null
        ],
        [
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "Despesas",
          "-265,00",
          null
        ],
        [
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "Despesas",
          "-594,26",
          null
        ],
        [
          null,
          "(=) RESULTADO OPERACIONAL (EBIT)",
          null,
          "-4.913,68",
          null
        ],
        [
          "3.2.1.01",
          "(+/-) Resultado Financeiro Líquido (RDB)",
          "Extrato",
          "0,36",
          null
        ],
        [
          null,
          "(=) RESULTADO ANTES DO IRPJ/CSLL",
          null,
          "-4.913,32",
          null
        ],
        [
          null,
          "(-) IRPJ e CSLL",
          null,
          "0,00",
          null
        ],
        [
          null,
          "(=) LUCRO / (PREJUÍZO) LÍQUIDO DO PERÍODO",
          "PL",
          "-4.913,32",
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          "JOSE WELINGTON LANDIM FILHO",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          "CPF: 024.850.513-05",
          "CRC-CE 029771/O-3",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA"
        ],
        [
          "Sócio / Responsável Técnico",
          "Sócio Administrador",
          "Contador Responsável",
          null,
          "CRC-CE 029771/O-3"
        ],
        [
          null,
          null,
          null,
          null,
          "Contador Responsável"
        ]
      ],
      "totalRows": 24,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "3.1",
          "RECEITA OPERACIONAL BRUTA",
          null,
          null,
          null
        ],
        [
          "3.1.1.01",
          "Comissões sobre Representação Comercial",
          "Receitas",
          null,
          null
        ],
        [
          null,
          "(-) Deduções da Receita Bruta",
          null,
          "-",
          null
        ],
        [
          null,
          "(=) RECEITA OPERACIONAL LÍQUIDA",
          null,
          null,
          null
        ],
        [
          null,
          "(-) Custo dos Serviços Prestados",
          null,
          "-",
          null
        ],
        [
          null,
          "(=) LUCRO BRUTO",
          null,
          null,
          null
        ],
        [
          "4",
          "(-) DESPESAS OPERACIONAIS",
          null,
          null,
          null
        ],
        [
          "4.1.1.01",
          "Pró-Labore dos Sócios",
          "Despesas",
          null,
          null
        ],
        [
          "4.1.1.02",
          "Encargos Sociais - INSS s/ Pró-Labore",
          "Despesas",
          null,
          null
        ],
        [
          "4.1.2.01",
          "Assessoria Contábil",
          "Despesas",
          null,
          null
        ],
        [
          "4.1.2.02",
          "Materiais Utilitários e Suprimentos de Informática",
          "Despesas",
          null,
          null
        ],
        [
          "4.2.1.01",
          "Alimentação em Viagem / Representação",
          "Despesas",
          null,
          null
        ],
        [
          "4.2.1.02",
          "Hospedagem em Viagem / Representação",
          "Despesas",
          null,
          null
        ],
        [
          "4.2.1.03",
          "Combustíveis e Deslocamentos",
          "Despesas",
          null,
          null
        ],
        [
          null,
          "(=) RESULTADO OPERACIONAL (EBIT)",
          null,
          null,
          null
        ],
        [
          "3.2.1.01",
          "(+/-) Resultado Financeiro Líquido (RDB)",
          "Extrato",
          null,
          null
        ],
        [
          null,
          "(=) RESULTADO ANTES DO IRPJ/CSLL",
          null,
          null,
          null
        ],
        [
          null,
          "(-) IRPJ e CSLL",
          null,
          "-",
          null
        ],
        [
          null,
          "(=) LUCRO / (PREJUÍZO) LÍQUIDO DO PERÍODO",
          "PL",
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          "JOSE WELINGTON LANDIM FILHO",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          "CPF: 024.850.513-05",
          "CRC-CE 029771/O-3",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA"
        ],
        [
          "Sócio / Responsável Técnico",
          "Sócio Administrador",
          "Contador Responsável",
          null,
          "CRC-CE 029771/O-3"
        ],
        [
          null,
          null,
          null,
          null,
          "Contador Responsável"
        ]
      ]
    },
    {
      "id": "sheet-7-balan-o-patrimonial",
      "name": "Balanço Patrimonial",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "BALANÇO PATRIMONIAL",
        "Encerrado em 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "ATIVO",
        "31/10/2026 (R$)",
        "Código",
        "PASSIVO E PATRIMÔNIO LÍQUIDO",
        "31/10/2026 (R$)"
      ],
      "rows": [
        [
          "1.1",
          "ATIVO CIRCULANTE",
          "15.797,85",
          "2.1",
          "PASSIVO CIRCULANTE",
          "19.010,17"
        ],
        [
          "1.1.1",
          "Caixa e Equivalentes de Caixa",
          "11.361,44",
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio Welington",
          "4.214,14"
        ],
        [
          "1.1.1.02",
          "Banco Nubank (C/C 143611588-4)",
          "6.361,08",
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro",
          "1.081,06"
        ],
        [
          "1.1.1.03",
          "Aplicação Financeira RDB",
          "5.000,36",
          "2.1.1.03",
          "Mútuo / Empréstimo - Sócio Welington",
          "10.000,00"
        ],
        [
          "1.1.2.01",
          "Adiantamento / Retirada Sócio",
          "98,70",
          "2.1.2",
          "Obrigações Sociais e Trabalhistas",
          "0,00"
        ],
        [
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          "4.337,71",
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ",
          "3.714,97"
        ],
        [
          null,
          null,
          null,
          "2.3",
          "PATRIMÔNIO LÍQUIDO",
          "86,68"
        ],
        [
          "1.2",
          "ATIVO NÃO CIRCULANTE",
          "3.299,00",
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          "5.000,00"
        ],
        [
          "1.2.1.01",
          "Imobilizado - Equipamentos de TI",
          "3.299,00",
          "2.3.2.01",
          "(-) Prejuízos Acumulados do Período",
          "-4.913,32"
        ],
        [
          "1",
          "TOTAL DO ATIVO",
          "19.096,85",
          "2",
          "TOTAL DO PASSIVO E PATRIMÔNIO LÍQUIDO",
          "19.096,85"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ],
      "totalRows": 14,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "1.1",
          "ATIVO CIRCULANTE",
          null,
          "2.1",
          "PASSIVO CIRCULANTE",
          null
        ],
        [
          "1.1.1",
          "Caixa e Equivalentes de Caixa",
          null,
          "2.1.1.01",
          "Reembolsos a Pagar - Sócio Welington",
          null
        ],
        [
          "1.1.1.02",
          "Banco Nubank (C/C 143611588-4)",
          null,
          "2.1.1.02",
          "Reembolsos a Pagar - Sócio Ícaro",
          null
        ],
        [
          "1.1.1.03",
          "Aplicação Financeira RDB",
          null,
          "2.1.1.03",
          "Mútuo / Empréstimo - Sócio Welington",
          null
        ],
        [
          "1.1.2.01",
          "Adiantamento / Retirada Sócio",
          null,
          "2.1.2",
          "Obrigações Sociais e Trabalhistas",
          null
        ],
        [
          "1.1.3.01",
          "Materiais de Mostruário e Exposição",
          null,
          "2.1.3.01",
          "Cartão de Crédito a Pagar - Nubank PJ",
          null
        ],
        [
          null,
          null,
          null,
          "2.3",
          "PATRIMÔNIO LÍQUIDO",
          null
        ],
        [
          "1.2",
          "ATIVO NÃO CIRCULANTE",
          null,
          "2.3.1.01",
          "Capital Social Subscrito e Integralizado",
          null
        ],
        [
          "1.2.1.01",
          "Imobilizado - Equipamentos de TI",
          null,
          "2.3.2.01",
          "(-) Prejuízos Acumulados do Período",
          null
        ],
        [
          "1",
          "TOTAL DO ATIVO",
          null,
          "2",
          "TOTAL DO PASSIVO E PATRIMÔNIO LÍQUIDO",
          null
        ],
        [
          "Ativo Circulante",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Ativo Não Circulante",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Passivo Circulante",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Patrimônio Líquido",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ]
    },
    {
      "id": "sheet-8-das-varia--es-patrimoniais",
      "name": "Das Variações Patrimoniais",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRAÇÃO DAS VARIAÇÕES PATRIMONIAIS",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Evento / Mutação",
        "Capital Social",
        "(-) A Integralizar",
        "Reservas",
        "Lucros/(Prej.) Acum.",
        "Total PL (R$)"
      ],
      "rows": [
        [
          "Saldo inicial na abertura (08/09/2026)",
          "-",
          "-",
          "-",
          "-",
          null
        ],
        [
          "Subscrição e integralização de capital social",
          "5.000,00",
          "-",
          "-",
          "-",
          "5.000,00"
        ],
        [
          "Resultado líquido do período (DRE)",
          "-",
          "-",
          "-",
          "-4.913,32",
          "-4.913,32"
        ],
        [
          "Distribuição de lucros / dividendos",
          "-",
          "-",
          "-",
          "-",
          null
        ],
        [
          "SALDO FINAL DO PATRIMÔNIO LÍQUIDO",
          "5.000,00",
          null,
          null,
          "-4.913,32",
          "86,68"
        ],
        [
          "VARIAÇÕES PATRIMONIAIS AUMENTATIVAS (VPA) E DIMINUTIVAS (VPD)",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Natureza",
          "Grupo",
          "VPA (R$)",
          "VPD (R$)",
          "Resultado (R$)",
          "Detalhe"
        ],
        [
          "VPA - Variações Aumentativas",
          "Receitas Financeiras",
          "0,36",
          "-",
          "0,36",
          "Rendimento RDB"
        ],
        [
          "VPD - Variações Diminutivas",
          "Despesas Operacionais",
          "-",
          "4.913,68",
          "-4.913,68",
          "Despesas do período"
        ],
        [
          "RESULTADO PATRIMONIAL (VPA - VPD)",
          "Líquido",
          "0,36",
          "4.913,68",
          "-4.913,32",
          "Igual à DRE"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ],
      "totalRows": 14,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "Saldo inicial na abertura (08/09/2026)",
          "-",
          "-",
          "-",
          "-",
          null
        ],
        [
          "Subscrição e integralização de capital social",
          null,
          "-",
          "-",
          "-",
          null
        ],
        [
          "Resultado líquido do período (DRE)",
          "-",
          "-",
          "-",
          null,
          null
        ],
        [
          "Distribuição de lucros / dividendos",
          "-",
          "-",
          "-",
          "-",
          null
        ],
        [
          "SALDO FINAL DO PATRIMÔNIO LÍQUIDO",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "VARIAÇÕES PATRIMONIAIS AUMENTATIVAS (VPA) E DIMINUTIVAS (VPD)",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "Natureza",
          "Grupo",
          "VPA (R$)",
          "VPD (R$)",
          "Resultado (R$)",
          "Detalhe"
        ],
        [
          "VPA - Variações Aumentativas",
          "Receitas Financeiras",
          null,
          "-",
          null,
          "Rendimento RDB"
        ],
        [
          "VPD - Variações Diminutivas",
          "Despesas Operacionais",
          "-",
          null,
          null,
          "Despesas do período"
        ],
        [
          "RESULTADO PATRIMONIAL (VPA - VPD)",
          "Líquido",
          null,
          null,
          null,
          "Igual à DRE"
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          null,
          "JOSE WELINGTON LANDIM FILHO",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null
        ],
        [
          "CPF: 033.064.433-52",
          null,
          "CPF: 024.850.513-05",
          null,
          "CRC-CE 029771/O-3",
          null
        ],
        [
          "Sócio / Responsável Técnico",
          null,
          "Sócio Administrador",
          null,
          "Contador Responsável",
          null
        ]
      ]
    },
    {
      "id": "sheet-9-fluxo-de-caixa",
      "name": "Fluxo de Caixa",
      "bannerLines": [
        "CAZA TERRAL REPRESENTACOES LTDA",
        "CNPJ: 69.021.793/0001-21 | Abertura: 08/09/2026 | CNAE: 46.16-8-00 | Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
        "DEMONSTRAÇÃO DOS FLUXOS DE CAIXA (MÉTODO DIRETO)",
        "Período: 08/09/2026 a 31/10/2026 | Moeda: BRL (R$)"
      ],
      "headers": [
        "Código",
        "Descrição",
        "Origem",
        "2026 (R$)",
        "Coluna 5"
      ],
      "rows": [
        [
          "1",
          "ATIVIDADES OPERACIONAIS",
          null,
          "-3.539,86",
          null
        ],
        [
          "1.1",
          "(+) Recebimentos de Clientes / Comissões",
          "Nubank",
          "0,00",
          null
        ],
        [
          "1.2",
          "(+) Rendimentos Líquidos Aplicações",
          "Nubank",
          "0,36",
          null
        ],
        [
          "1.3",
          "(-) Pagamento de Pró-Labore",
          "Pix Nubank",
          "-2.883,60",
          null
        ],
        [
          "1.4",
          "(-) Pagamento de INSS s/ Pró-Labore",
          "Boleto",
          "-356,62",
          null
        ],
        [
          "1.5",
          "(-) Pagamento de Serviços Contábeis",
          "Pix Nubank",
          "-300,00",
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades Operacionais",
          null,
          "-3.539,86",
          null
        ],
        [
          "2",
          "ATIVIDADES DE INVESTIMENTO",
          null,
          "0,00",
          null
        ],
        [
          "2.1",
          "(-) Aquisições Pagas pelo Caixa",
          "Nubank",
          "0,00",
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades de Investimento",
          null,
          "0,00",
          null
        ],
        [
          "3",
          "ATIVIDADES DE FINANCIAMENTO",
          null,
          "14.901,30",
          null
        ],
        [
          "3.1",
          "(+) Integralização de Capital Social",
          "Nubank",
          "5.000,00",
          null
        ],
        [
          "3.2",
          "(+) Ingresso de Mútuo / Empréstimo Sócio",
          "Pix Nubank",
          "10.000,00",
          null
        ],
        [
          "3.3",
          "(-) Retirada / Adiantamento a Sócio",
          "Pix Nubank",
          "-98,70",
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades de Financiamento",
          null,
          "14.901,30",
          null
        ],
        [
          null,
          "VARIAÇÃO LÍQUIDA DE CAIXA E EQUIVALENTES",
          null,
          "11.361,44",
          null
        ],
        [
          null,
          "Saldo Inicial (08/09/2026)",
          "Abertura",
          "0,00",
          null
        ],
        [
          null,
          "SALDO FINAL DE CAIXA E EQUIVALENTES (C/C + RDB)",
          "BP",
          "11.361,44",
          null
        ],
        [
          "Saldo final conciliado de R$ 11.361,44 = R$ 6.361,08 (Banco Nubank - Ag. 0001 C/C 143611588-4) + R$ 5.000,36 (Aplicação Financeira RDB - Nubank). Caixa Operacional de -R$ 3.539,86 (incluindo -R$ 2.883,60 de pró-labore e -R$ 356,62 de DARF INSS) + Financiamento de R$ 14.901,30.",
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          "JOSE WELINGTON LANDIM FILHO",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          "CPF: 024.850.513-05",
          "CRC-CE 029771/O-3",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA"
        ],
        [
          "Sócio / Responsável Técnico",
          "Sócio Administrador",
          "Contador Responsável",
          null,
          "CRC-CE 029771/O-3"
        ],
        [
          null,
          null,
          null,
          null,
          "Contador Responsável"
        ]
      ],
      "totalRows": 24,
      "selected": true,
      "rawRowsBeforeReconciliation": [
        [
          "1",
          "ATIVIDADES OPERACIONAIS",
          null,
          null,
          null
        ],
        [
          "1.1",
          "(+) Recebimentos de Clientes / Comissões",
          "Nubank",
          "-",
          null
        ],
        [
          "1.2",
          "(+) Rendimentos Líquidos Aplicações",
          "Nubank",
          null,
          null
        ],
        [
          "1.3",
          "(-) Pagamento de Pró-Labore",
          "Pix Nubank",
          null,
          null
        ],
        [
          "1.4",
          "(-) Pagamento de INSS s/ Pró-Labore",
          "Boleto",
          null,
          null
        ],
        [
          "1.5",
          "(-) Pagamento de Serviços Contábeis",
          "Pix Nubank",
          null,
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades Operacionais",
          null,
          null,
          null
        ],
        [
          "2",
          "ATIVIDADES DE INVESTIMENTO",
          null,
          null,
          null
        ],
        [
          "2.1",
          "(-) Aquisições Pagas pelo Caixa",
          "Nubank",
          "-",
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades de Investimento",
          null,
          null,
          null
        ],
        [
          "3",
          "ATIVIDADES DE FINANCIAMENTO",
          null,
          null,
          null
        ],
        [
          "3.1",
          "(+) Integralização de Capital Social",
          "Nubank",
          null,
          null
        ],
        [
          "3.2",
          "(+) Ingresso de Mútuo / Empréstimo Sócio",
          "Pix Nubank",
          null,
          null
        ],
        [
          "3.3",
          "(-) Retirada / Adiantamento a Sócio",
          "Pix Nubank",
          null,
          null
        ],
        [
          null,
          "(=) Caixa Líquido das Atividades de Financiamento",
          null,
          null,
          null
        ],
        [
          null,
          "VARIAÇÃO LÍQUIDA DE CAIXA E EQUIVALENTES",
          null,
          null,
          null
        ],
        [
          null,
          "Saldo Inicial (08/09/2026)",
          "Abertura",
          "-",
          null
        ],
        [
          null,
          "SALDO FINAL DE CAIXA E EQUIVALENTES (C/C + RDB)",
          "BP",
          null,
          null
        ],
        [
          "Saldo final de R$ 11.361,44 = R$ 6.361,08 (Conta Corrente Nubank) + R$ 5.000,36 (RDB). Compras pagas pelos sócios (R$ 5.295,20) e no Cartão PJ Nubank (R$ 3.714,97) constam no Passivo Circulante.",
          null,
          null,
          null,
          null
        ],
        [
          "Fortaleza/CE, 31 de outubro de 2026.",
          null,
          null,
          null,
          null
        ],
        [
          "ICARO QUEIROGA BARROS",
          "JOSE WELINGTON LANDIM FILHO",
          "MARCIO DOUGLAS SILVA DE SOUSA",
          null,
          null
        ],
        [
          "CPF: 033.064.433-52",
          "CPF: 024.850.513-05",
          "CRC-CE 029771/O-3",
          null,
          "MARCIO DOUGLAS SILVA DE SOUSA"
        ],
        [
          "Sócio / Responsável Técnico",
          "Sócio Administrador",
          "Contador Responsável",
          null,
          "CRC-CE 029771/O-3"
        ],
        [
          null,
          null,
          null,
          null,
          "Contador Responsável"
        ]
      ]
    }
  ],
  "parsedAt": "2026-12-11T04:26:05.411Z",
  "auditSummary": {
    "totalChecks": 8,
    "passedChecks": 2,
    "criticalCount": 3,
    "warningCount": 2,
    "infoCount": 1,
    "issues": [
      {
        "id": "chk-1",
        "severity": "ok",
        "sheetName": "Livro Razão",
        "title": "Partidas dobradas fechadas (38 lançamentos)",
        "expectedValue": "R$ 36.246,29",
        "foundValue": "R$ 36.246,29",
        "description": "Todos os débitos e créditos do Livro Razão conferem integralmente.",
        "correctionApplied": "Nenhuma correção necessária — base íntegra."
      },
      {
        "id": "chk-2",
        "severity": "critical",
        "sheetName": "Demonstrativo de Despesa",
        "code": "1.1.3 / 1.2",
        "title": "Total de Aquisições Ativadas divergente no demonstrativo original",
        "expectedValue": "R$ 7.636,71",
        "foundValue": "Não calculado",
        "difference": 7636.71,
        "description": "O total de Aquisições Ativadas na planilha não conferia com a soma de Mostruário + Imobilizado.",
        "correctionApplied": "Recalculado automaticamente para R$ 7.636,71 (100% isolado das despesas da DRE)."
      },
      {
        "id": "chk-3",
        "severity": "critical",
        "sheetName": "DRE",
        "code": "4 / DRE",
        "title": "Resultado Líquido da DRE divergente dos lançamentos contábeis",
        "expectedValue": "-R$ 4.913,32",
        "foundValue": "Em branco",
        "description": "O resultado líquido apurado originalmente na DRE diferia da diferença entre receitas (Grupo 3) e despesas (Grupo 4).",
        "correctionApplied": "Resultado líquido da DRE recalculado e travado em -R$ 4.913,32."
      },
      {
        "id": "chk-4",
        "severity": "critical",
        "sheetName": "Fluxo de Caixa",
        "code": "1.3 / 1.4 / 1.1.1",
        "title": "Fluxo de Caixa (DFC) omitia saídas de Pró-Labore/INSS e não fechava com o Saldo Bancário",
        "expectedValue": "R$ 11.361,44 (Pró-Labore -R$ 2.883,60 | INSS -R$ 356,62)",
        "foundValue": "Em branco (Pró-Labore R$ 0,00 | INSS R$ 0,00)",
        "description": "As fórmulas SUMIFS de liquidação de Pró-Labore (2.1.2.02) e DARF INSS (2.1.2.01) não estavam sendo apuradas, superestimando o caixa final e distorcendo o Caixa Operacional.",
        "correctionApplied": "DFC reconstituída pelo método direto a partir do Razão: Caixa Operacional -R$ 3.539,86, Financiamento R$ 14.901,30 e Saldo Final R$ 11.361,44."
      },
      {
        "id": "chk-5",
        "severity": "ok",
        "sheetName": "Balanço Patrimonial",
        "title": "Equação Patrimonial fechada (Ativo = Passivo + PL)",
        "expectedValue": "R$ 19.096,85",
        "foundValue": "R$ 19.096,85",
        "description": "Ativo (R$ 19.096,85) = Passivo Circulante (R$ 19.010,17) + Patrimônio Líquido (R$ 86,68).",
        "correctionApplied": "Linhas auxiliares de gráfico removidas e estrutura alinhada."
      },
      {
        "id": "chk-6",
        "severity": "warning",
        "sheetName": "Livro Razão",
        "code": "COMPLIANCE NF",
        "title": "1 lançamento(s) com documento fiscal pendente (\"Pendente NF\")",
        "expectedValue": "100% com NF-e / NFC-e / Recibo",
        "foundValue": "1 pendência(s) somando R$ 414,68",
        "description": "#37 (20/10/2026) LEROY MERLIN: R$ 414,68",
        "correctionApplied": "Registrado na contabilidade e sinalizado no parecer e recomendações para regularização fiscal."
      },
      {
        "id": "chk-7",
        "severity": "warning",
        "sheetName": "Financeiro",
        "code": "1.1.2.01",
        "title": "Adiantamento / retirada de sócio registrada no Ativo (R$ 98,70)",
        "expectedValue": "R$ 0,00",
        "foundValue": "R$ 98,70",
        "description": "Há saída da conta bancária PJ em benefício particular de sócio classificada como Adiantamento a Compensar no Ativo (não é reembolso nem despesa dedutível).",
        "correctionApplied": "Compensação evidenciada no Saldo Líquido com Sócios (R$ 15.196,50). Recomenda-se devolução ou desconto no próximo pró-labore/reembolso."
      },
      {
        "id": "chk-8",
        "severity": "info",
        "sheetName": "Balanço Patrimonial",
        "code": "2.1.1.03",
        "title": "Saldo de Mútuo com Sócio em aberto (R$ 10.000,00)",
        "expectedValue": "Contrato de Mútuo assinado",
        "foundValue": "R$ 10.000,00 no Passivo Circulante",
        "description": "Ingresso relevante de recursos via empréstimo de sócio exige contrato formal de mútuo para comprovar origem lícita e evitar tributação como receita omitida.",
        "correctionApplied": "Recomendação incluída no relatório gerencial e parecer técnico."
      }
    ],
    "doubleEntryBalanced": true,
    "ledgerTotalDebits": 36246.29,
    "ledgerTotalCredits": 36246.29,
    "balanceSheetBalanced": true,
    "totalAssets": 19096.85,
    "totalLiabilitiesAndEquity": 19096.85,
    "cashReconciled": true,
    "cashBalance": 11361.44,
    "dfcFinalCash": 11361.44,
    "dreNetResult": -4913.32,
    "pendingDocumentsCount": 1,
    "pendingDocumentsTotal": 414.68
  },
  "companyMetadata": {
    "companyName": "CAZA TERRAL REPRESENTACOES LTDA",
    "cnpj": "69.021.793/0001-21",
    "period": "08/09/2026 a 31/10/2026",
    "address": "Av. Washington Soares, 55, Sala 516, Edson Queiroz, Fortaleza/CE",
    "cnae": "46.16-8-00",
    "openingDate": "08/09/2026",
    "cityState": "Fortaleza/CE",
    "locationDate": "Fortaleza/CE, 31 de outubro de 2026"
  }
};
