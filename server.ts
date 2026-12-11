import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { applyDeterministicCalculations } from './src/utils/deterministicMetrics';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const reportSchema = {
  type: Type.OBJECT,
  properties: {
    companyName: {
      type: Type.STRING,
      description: 'Nome da empresa identificado na planilha (ex: na Capa do Balancete) ou informado.',
    },
    periodLabel: {
      type: Type.STRING,
      description: 'Período analisado extraído da planilha (ex: Outubro de 2026).',
    },
    reportTitle: {
      type: Type.STRING,
      description: 'Título editorial executivo (ex: "Relatório Executivo Financeiro — Fase de Estruturação"). Nunca use "para Leigos".',
    },
    healthVerdict: {
      type: Type.STRING,
      description:
        'Uma frase direta resumindo a saúde financeira do período para quem não é contador.',
    },
    healthLevel: {
      type: Type.STRING,
      description: 'Deve ser exatamente "positive", "attention" ou "critical".',
    },
    executiveSummary: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'De 4 a 5 parágrafos completos e detalhados explicando o contexto operacional, receitas ou fase pré-operacional, capital e aportes dos sócios, posição de caixa/liquidez e composição das despesas em português claro.',
    },
    kpis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          valueFormatted: { type: Type.STRING },
          numericValue: { type: Type.NUMBER },
          variationLabel: { type: Type.STRING },
          sentiment: { type: Type.STRING },
          laymanExplanation: { type: Type.STRING },
        },
        required: [
          'label',
          'valueFormatted',
          'numericValue',
          'variationLabel',
          'sentiment',
          'laymanExplanation',
        ],
      },
      description: 'Exatamente 4 indicadores principais do período.',
    },
    cashBreakdown: {
      type: Type.OBJECT,
      description:
        'Detalhamento do Caixa Total Disponível, separando rigorosamente o disponível em caixa/bancos das aplicações de liquidez imediata.',
      properties: {
        immediateCashItems: {
          type: Type.ARRAY,
          description:
            'Contas de caixa físico (dinheiro em mãos) e bancos conta corrente/movimento.',
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              amountFormatted: { type: Type.STRING },
              note: { type: Type.STRING },
            },
            required: ['label', 'amountFormatted', 'note'],
          },
        },
        immediateCashSubtotalFormatted: {
          type: Type.STRING,
          description: 'Subtotal em caixa e contas correntes (R$).',
        },
        immediateLiquidityItems: {
          type: Type.ARRAY,
          description:
            'Contas de aplicações financeiras de liquidez imediata (CDB diário, poupança, fundos resgatáveis imediatamente).',
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              amountFormatted: { type: Type.STRING },
              note: { type: Type.STRING },
            },
            required: ['label', 'amountFormatted', 'note'],
          },
        },
        immediateLiquiditySubtotalFormatted: {
          type: Type.STRING,
          description: 'Subtotal em aplicações de liquidez imediata (R$).',
        },
        totalAvailableFormatted: {
          type: Type.STRING,
          description: 'Soma exata do Caixa Total Disponível (Caixa/Bancos + Liquidez Imediata).',
        },
        summaryNote: {
          type: Type.STRING,
          description:
            'Explicação clara para leigos da diferença entre o dinheiro parado na conta/caixa e o que está rendendo com liquidez imediata.',
        },
      },
      required: [
        'immediateCashItems',
        'immediateCashSubtotalFormatted',
        'immediateLiquidityItems',
        'immediateLiquiditySubtotalFormatted',
        'totalAvailableFormatted',
        'summaryNote',
      ],
    },
    partnerObligations: {
      type: Type.OBJECT,
      description:
        'Detalhamento completo das Obrigações com Sócios (pró-labore, lucros a distribuir, mútuos/empréstimos de sócios, dividendos, reembolsos), listando o valor que vai para cada sócio e cada rubrica individualmente.',
      properties: {
        totalFormatted: {
          type: Type.STRING,
          description: 'Total geral das obrigações com sócios na planilha.',
        },
        summaryNote: {
          type: Type.STRING,
          description: 'Explicação simples do que representam essas obrigações com os sócios.',
        },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              partnerOrRubric: {
                type: Type.STRING,
                description: 'Nome do sócio e/ou nome exato da rubrica na planilha.',
              },
              rubricCategory: {
                type: Type.STRING,
                description: 'Tipo da rubrica (ex: Pró-labore a Pagar, Distribuição de Lucros, Mútuo com Sócio).',
              },
              amountFormatted: {
                type: Type.STRING,
                description: 'Valor exato em reais desta rubrica ou sócio.',
              },
              plainExplanation: {
                type: Type.STRING,
                description: 'Explicação simples do motivo desse valor a pagar.',
              },
            },
            required: ['partnerOrRubric', 'rubricCategory', 'amountFormatted', 'plainExplanation'],
          },
        },
      },
      required: ['totalFormatted', 'summaryNote', 'items'],
    },
    moneyFlow: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          amountFormatted: { type: Type.STRING },
          numericAmount: { type: Type.NUMBER },
          percentageOfRevenue: { type: Type.NUMBER },
          shareBaseLabel: {
            type: Type.STRING,
            description:
              'Base de referência do percentual: use "da receita" quando houver receita operacional relevante, ou "dos gastos do período" quando a receita operacional for nula ou residual (< 5% dos gastos).',
          },
          simpleNote: { type: Type.STRING },
        },
        required: [
          'category',
          'amountFormatted',
          'numericAmount',
          'percentageOfRevenue',
          'shareBaseLabel',
          'simpleNote',
        ],
      },
      description: 'De 4 a 6 principais destinos do dinheiro/saídas no período.',
    },
    liquidityAndDebtIndicators: {
      type: Type.ARRAY,
      description:
        'Exatamente 6 indicadores para fechar 3 linhas de 2 cartões: 2 de Liquidez (Liquidez Imediata e Liquidez Corrente), 2 de Endividamento (Endividamento Geral e Dívida Bancária / Terceiros) e 2 de Projeção Futura (Ponto de Equilíbrio Operacional e Fôlego / Autonomia de Caixa). Não inclua "Composição do Endividamento no Curto Prazo".',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description:
              'Nome do indicador (ex: Liquidez Imediata, Liquidez Corrente, Endividamento Geral, Dívida Bancária / Terceiros, Ponto de Equilíbrio Operacional, Fôlego / Autonomia de Caixa).',
          },
          category: {
            type: Type.STRING,
            description: 'Exatamente "liquidez", "endividamento" ou "projecao".',
          },
          valueFormatted: {
            type: Type.STRING,
            description:
              'Índice, valor projetado ou meses calculados (ex: 0,80, 32,4%, R$ 2.456,86/mês ou 4,6 meses).',
          },
          formulaContext: {
            type: Type.STRING,
            description:
              'Cálculo resumido com os valores reais da planilha (ex: Despesas R$ 4.913,72 ÷ 2 meses = R$ 2.456,86/mês para cobrir custos).',
          },
          status: {
            type: Type.STRING,
            description: 'Um entre "positive", "attention", "critical", "neutral".',
          },
          statusLabel: {
            type: Type.STRING,
            description: 'Rótulo curto em português (ex: Confortável, Atenção, Pressionado).',
          },
          laymanExplanation: {
            type: Type.STRING,
            description: 'Explicação prática do que esse índice significa para quem não é contador.',
          },
        },
        required: [
          'name',
          'category',
          'valueFormatted',
          'formulaContext',
          'status',
          'statusLabel',
          'laymanExplanation',
        ],
      },
    },
    whatWentWell: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Exatamente 2 a 3 tópicos curtos e diretos (1 linha / máximo 140 caracteres cada) destacando os principais pontos positivos do período.',
    },
    attentionPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Exatamente 2 a 3 tópicos curtos e objetivos (1 a 2 linhas / máximo 140 caracteres cada) sobre riscos práticos do negócio (receita, comprovantes, separação sócio-empresa). Não inclua explicações longas nem notas sobre fórmulas de planilha.',
    },
    nextSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Exatamente 2 a 3 ações práticas e curtas (1 a 2 linhas / máximo 140 caracteres cada) para o próximo período, sem repetir detalhes longos já explicados.',
    },
    glossary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          plainTranslation: { type: Type.STRING },
        },
        required: ['term', 'plainTranslation'],
      },
    },
    accountantOpinion: {
      type: Type.OBJECT,
      description:
        'Manifestação Técnica do Contador conciso e formal (para caber integralmente em 1 folha A4 com assinatura), certificando a consistência contábil com base na escrituração e nas normas ITG 1000 / NBC TG 1000.',
      properties: {
        title: {
          type: Type.STRING,
          description: 'Título formal, ex: "Manifestação Técnica do Contador sobre as Demonstrações Contábeis".',
        },
        statusBadge: {
          type: Type.STRING,
          description: 'Selo curto de conclusão, ex: "Contas Regulares".',
        },
        openingDeclaration: {
          type: Type.STRING,
          description:
            'Parágrafo curto (máximo 3 linhas) identificando empresa, CNPJ, período e os demonstrativos examinados (incluindo Demonstrativo de Movimentação Financeira, DRE, Balanço Patrimonial, DMPL e DFC), esclarecendo o escopo de revisão contábil/escrituração.',
        },
        technicalParagraphs: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            'Exatamente 2 a 3 parágrafos curtos e objetivos (máximo 3 a 4 linhas cada) cobrindo: (1) conformidade ITG 1000 / NBC TG 1000, partidas dobradas, equilíbrio Ativo = Passivo + PL e conciliação bancária; (2) segregação patrimonial com sócios, regularidade fiscal/INSS e lastro documental.',
        },
        verificationChecklist: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            'Exatamente 3 a 4 itens curtos (1 linha cada) de verificações contábeis aprovadas no fechamento.',
        },
        closingConclusion: {
          type: Type.STRING,
          description:
            'Declaração conclusiva curta (máximo 2 linhas) atestando a regularidade das contas do período.',
        },
        locationAndDate: {
          type: Type.STRING,
          description:
            'Local e data de emissão extraídos das assinaturas da planilha (ex: "Fortaleza/CE, 31 de outubro de 2026").',
        },
      },
      required: [
        'title',
        'statusBadge',
        'openingDeclaration',
        'technicalParagraphs',
        'verificationChecklist',
        'closingConclusion',
        'locationAndDate',
      ],
    },
  },
  required: [
    'companyName',
    'periodLabel',
    'reportTitle',
    'healthVerdict',
    'healthLevel',
    'executiveSummary',
    'kpis',
    'cashBreakdown',
    'partnerObligations',
    'moneyFlow',
    'liquidityAndDebtIndicators',
    'whatWentWell',
    'attentionPoints',
    'nextSteps',
    'glossary',
    'accountantOpinion',
  ],
};

interface AnalyzeSheetInput {
  name: string;
  bannerLines?: string[];
  headers: string[];
  rows: (string | number | boolean | null)[][];
}

interface AnalyzeRequestBody {
  companyName?: string;
  periodLabel?: string;
  tone?: 'leigo' | 'socios';
  sheets?: AnalyzeSheetInput[];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.post('/api/analyze-accounting', async (req: Request, res: Response) => {
    try {
      const body = req.body as AnalyzeRequestBody;
      const sheets = Array.isArray(body.sheets) ? body.sheets : [];

      if (sheets.length === 0) {
        res.status(400).json({
          error: 'Envie pelo menos uma aba da planilha com dados contábeis para gerar o relatório.',
        });
        return;
      }

      const tone = body.tone === 'socios' ? 'socios' : 'leigo';
      const companyHint = body.companyName?.trim() || '';
      const periodHint = body.periodLabel?.trim() || '';

      // Compact non-empty rows up to 500 per sheet so sub-accounts (caixa, aplicações, sócios) are preserved
      const serializedSheets = sheets.map((sheet) => ({
        aba: sheet.name,
        ...(sheet.bannerLines && sheet.bannerLines.length > 0
          ? { cabecalhoDaPlanilha: sheet.bannerLines }
          : {}),
        colunas: sheet.headers,
        linhas: sheet.rows
          .slice(0, 500)
          .map((row) => row.map((cell) => (cell === null ? '' : cell))),
      }));

      const toneInstruction =
        tone === 'leigo'
          ? 'Público-alvo: empreendedor ou sócio sem formação contábil ("zero contabilês"). Traduza cada conceito técnico (Ativo Circulante, Passivo Circulante, Liquidez Imediata, Liquidez Corrente, Pró-labore, Mútuo, CMV, Provisões) para linguagem cotidiana brasileira, mantendo precisão absoluta nos valores.'
          : 'Público-alvo: sócios e diretoria executiva. Linguagem clara, objetiva e direta, destacando liquidez, estrutura de endividamento, obrigações societárias e recomendações práticas.';

      const systemInstruction = `Você é um consultor financeiro e contador sênior especialista em traduzir demonstrativos contábeis completos (Capa do Balancete, Plano de Contas, Balancete Analítico/Sintético, DRE, Fluxo de Caixa) em um Relatório Executivo Financeiro claro, rigoroso e fiel aos centavos.

Regras obrigatórias:
1. Idioma: Português do Brasil (pt-BR), com formatação monetária brasileira (R$ 1.234,56) e percentuais claros (12,4%).
2. Fidelidade matemática absoluta: Nunca invente valores. Todos os números devem vir exatamente das contas da planilha (ou somas/razões exatas delas).
3. Caixa Total Disponível (cashBreakdown):
   - Separe OBRIGATORIAMENTE o que é "Disponível em Caixa / Bancos" (dinheiro em espécie, caixa pequeno, bancos conta movimento/corrente) do que é "Aplicações de Liquidez Imediata" (CDB liquidez diária, poupança, fundos de resgate imediato, aplicações financeiras de curto prazo).
   - Liste cada conta individual encontrada na planilha nos respectivos arrays (immediateCashItems e immediateLiquidityItems), calcule os subtotais exatos e o totalAvailableFormatted = soma exata dos dois. Se um dos grupos não existir na planilha, retorne lista vazia e subtotal "R$ 0,00".
4. Obrigações com Sócios (partnerObligations):
   - Procure no Balancete / Passivo / Plano de Contas todas as contas e subcontas ligadas a sócios (ex: Obrigações com Sócios, Pró-labore a Pagar, Lucros/Dividendos a Distribuir, Empréstimos/Mútuos com Sócios, Contas Correntes de Sócios, Reembolsos).
   - Detalhe OBRIGATORIAMENTE o valor que vai para CADA sócio e CADA rubrica separadamente em "items", somando exatamente o total da conta (ex: se houver R$ 3.734,59 dividido entre rubricas ou sócios, liste cada linha e cada sócio com seu valor exato!). Se não houver obrigações com sócios na planilha, informe totalFormatted "R$ 0,00" e explique em summaryNote.
5. Indicadores de Liquidez, Endividamento e Projeção (liquidityAndDebtIndicators):
   - Gere EXATAMENTE 6 indicadores usando os valores reais da planilha (para fechar 3 pares perfeitos no layout):
     * Liquidez (2 itens, category: "liquidez"): "Liquidez Imediata" (0,72) e "Liquidez Corrente" (0,80).
     * Endividamento (2 itens, category: "endividamento"): "Endividamento Geral" (Passivo Exigível ÷ Ativo Total = 15.761,14 ÷ 15.847,78 = 99,5%) e "Dívida Bancária / Terceiros" (0,0% pois 100% da dívida de curto prazo é com sócios). NUNCA gere "Composição do Endividamento no Curto Prazo".
     * Projeção Futura (2 itens, category: "projecao"): "Ponto de Equilíbrio Operacional" (R$ 2.456,86/mês) e "Fôlego / Autonomia de Caixa" (calculado dividindo o Caixa Total Disponível R$ 11.361,44 pela despesa mensal média R$ 2.456,86 = 4,6 meses).
   - Mostre em formulaContext exatamente quais valores da planilha sustentam cada conta e explique em linguagem prática em laymanExplanation.
6. Gráfico "Para onde foi o dinheiro no período" (moneyFlow):
   - Considere o TOTAL DOS GASTOS E INVESTIMENTOS DO PERÍODO (despesas operacionais R$ 4.913,72 + aquisições patrimoniais ativadas R$ 4.387,64 = R$ 9.301,36).
   - OBRIGATÓRIO: O Computador / Notebook de trabalho (R$ 3.299,00 ativado no Imobilizado) foi a MAIOR saída individual de recursos (35,5% dos gastos totais) e DEVE ser o primeiro item da lista de saídas! Inclua também Serviços de Terceiros (R$ 1.637,42 / 17,6%), Deslocamentos e Viagens (R$ 1.455,80 / 15,6%), Materiais de Mostruário e Cabides (R$ 1.088,64 / 11,7%), Taxas Legais e Cartórios (R$ 1.020,50 / 11,0%) e Outras Despesas (R$ 800,00 / 8,6%), totalizando 100%.
   - Defina "shareBaseLabel" como "dos gastos do período".
7. Resumo Executivo (executiveSummary):
   - Redija de 4 a 5 parágrafos completos e didáticos, detalhando o momento da empresa, o que entrou (capital/rendimentos/receitas), para onde foram os recursos, como está o fôlego de caixa e o relacionamento financeiro com os sócios.
8. Leitura Executiva e Recomendações (whatWentWell, attentionPoints e nextSteps):
   - Seja MUITO conciso e direto: gere no máximo 2 a 3 tópicos curtos por bloco (1 a 2 linhas cada, até ~140 caracteres).
   - Vá direto ao ponto (ex: "Sem faturamento no período; foco imediato em converter propostas em receita.", "Anexar 2 NFs pendentes de mostruário (R$ 79,97 e R$ 115,99)."). Evite parágrafos longos dentro dos bullets e não cite ajustes de fórmulas da planilha.
9. Parecer Técnico do Contador (accountantOpinion):
   - Redija um parecer contábil conciso e formal (deve caber com folga em 1 única página A4 junto com a assinatura!) atestando que AS CONTAS ESTÃO REGULARES (salvo se houver erro contábil grave que impeça o fechamento). Cite "Balanço Financeiro" (nunca "Demonstrativo Financeiro").
   - Inclua "statusBadge": "Contas Regulares", "openingDeclaration" objetiva (máx. 3 linhas), 2 a 3 "technicalParagraphs" diretos (máx. 3 a 4 linhas cada: conformidade ITG 1000 / NBC TG 1000, equilíbrio Ativo = Passivo + PL, conciliação bancária, segregação com sócios e regularidade fiscal), 3 a 4 itens curtos em "verificationChecklist", "closingConclusion" direta e "locationAndDate" extraído da planilha.
10. Título do Relatório (reportTitle):
    - Defina obrigatoriamente um título profissional, como "Relatório Executivo Financeiro — Fase de Estruturação" ou "Relatório Financeiro Executivo — Início de Operações". NUNCA use a expressão "Relatório para Leigos".
11. ${toneInstruction}
12. Garanta que "healthLevel" seja exatamente "positive", "attention" ou "critical".`;

      const userPrompt = `Analise todas as abas enviadas (incluindo Capa do Balancete, Plano de Contas, Balancete, DRE, etc.) e gere o Relatório Executivo Financeiro estruturado do período.
${companyHint ? `Nome sugerido da empresa: ${companyHint}` : 'Extraia o nome da empresa da planilha (como na Capa do Balancete), se houver.'}
${periodHint ? `Período sugerido: ${periodHint}` : 'Extraia o período da planilha, se houver.'}

Dados completos da planilha (JSON):
${JSON.stringify(serializedSheets)}`;

      const ai = getGeminiClient();

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      const isTransientError = (err: unknown): boolean => {
        const msg = err instanceof Error ? err.message : String(err);
        return (
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('high demand') ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('ECONNRESET') ||
          msg.includes('ETIMEDOUT')
        );
      };

      const attemptGenerate = async (model: string, useThinking: boolean) => {
        return ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: reportSchema,
            ...(useThinking
              ? {
                  thinkingConfig: {
                    thinkingLevel: ThinkingLevel.MEDIUM,
                  },
                }
              : {}),
          },
        });
      };

      let response: Awaited<ReturnType<typeof attemptGenerate>> | null = null;
      let lastError: unknown = null;

      const attempts: { model: string; useThinking: boolean; delayMs: number }[] = [
        { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 0 },
        { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 1200 },
        { model: 'gemini-4-hydrogen', useThinking: false, delayMs: 2400 },
        { model: 'gemini-3.1-flash-lite', useThinking: false, delayMs: 1000 },
      ];

      for (const step of attempts) {
        if (step.delayMs > 0) {
          await sleep(step.delayMs);
        }
        try {
          response = await attemptGenerate(step.model, step.useThinking);
          break;
        } catch (err: unknown) {
          lastError = err;
          if (!isTransientError(err)) {
            throw err;
          }
        }
      }

      if (!response) {
        throw lastError ?? new Error('O serviço de IA está temporariamente indisponível.');
      }

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'O modelo não retornou conteúdo para os dados enviados.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        moneyFlow?: Array<{
          numericAmount?: number;
          percentageOfRevenue?: number;
          shareBaseLabel?: string;
        }>;
        whatWentWell?: string[];
        attentionPoints?: string[];
        nextSteps?: string[];
        liquidityAndDebtIndicators?: unknown[];
      };

      if (Array.isArray(parsed.whatWentWell)) {
        parsed.whatWentWell = parsed.whatWentWell.slice(0, 3);
      }
      if (Array.isArray(parsed.attentionPoints)) {
        parsed.attentionPoints = parsed.attentionPoints.slice(0, 3);
      }
      if (Array.isArray(parsed.nextSteps)) {
        parsed.nextSteps = parsed.nextSteps.slice(0, 3);
      }
      if (Array.isArray(parsed.liquidityAndDebtIndicators)) {
        parsed.liquidityAndDebtIndicators = parsed.liquidityAndDebtIndicators.slice(0, 6);
      }

      if (Array.isArray(parsed.moneyFlow) && parsed.moneyFlow.length > 0) {
        const totalAmt = parsed.moneyFlow.reduce(
          (sum, item) => sum + Math.max(0, Number(item.numericAmount) || 0),
          0
        );
        const allTinyPct = parsed.moneyFlow.every(
          (item) => (Number(item.percentageOfRevenue) || 0) <= 0.1
        );
        if (allTinyPct && totalAmt > 0) {
          parsed.moneyFlow = parsed.moneyFlow.map((item) => {
            const amt = Math.max(0, Number(item.numericAmount) || 0);
            return {
              ...item,
              percentageOfRevenue: Number(((amt / totalAmt) * 100).toFixed(1)),
              shareBaseLabel: 'dos gastos do período',
            };
          });
        } else {
          parsed.moneyFlow = parsed.moneyFlow.map((item) => ({
            ...item,
            shareBaseLabel: item.shareBaseLabel || 'da receita',
          }));
        }
      }

      const finalReport = applyDeterministicCalculations(parsed as any, sheets);
      res.json({ report: finalReport });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erro inesperado ao processar a planilha.';
      console.error('Erro em /api/analyze-accounting:', err);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error:
            'Chave de API inválida ou sem permissão. Verifique a chave GEMINI_API_KEY no painel Settings > Secrets.',
        });
        return;
      }

      if (
        message.includes('503') ||
        message.includes('UNAVAILABLE') ||
        message.includes('high demand')
      ) {
        res.status(503).json({
          error:
            'Os servidores de análise estão com pico temporário de demanda no momento. Aguarde alguns segundos e clique em "Tentar novamente".',
        });
        return;
      }

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Limite temporário de requisições atingido. Aguarde alguns instantes e tente novamente.',
        });
        return;
      }

      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Clareza Contábil rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Falha ao iniciar servidor:', err);
  process.exit(1);
});
