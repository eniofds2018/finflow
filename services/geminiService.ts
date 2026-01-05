import { GoogleGenAI } from "@google/genai";
import { Transaction, TransactionType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getFinancialAdvice = async (transactions: Transaction[]): Promise<string> => {
  if (!apiKey) {
    return "API Key não configurada. Por favor, configure a chave da API para receber insights.";
  }

  if (transactions.length === 0) {
    return "Adicione algumas transações para que eu possa analisar seus hábitos financeiros.";
  }

  // Summarize data for the prompt to save tokens
  const summary = transactions.map(t => 
    `${t.date}: ${t.description} (${t.type}) - R$${t.amount.toFixed(2)} [${t.category}]`
  ).join('\n');

  const prompt = `
    Você é um consultor financeiro pessoal experiente. Analise as seguintes transações financeiras mensais de um usuário brasileiro:

    ${summary}

    Por favor, forneça:
    1. Uma breve análise do padrão de gastos.
    2. Duas sugestões práticas para economizar ou melhorar a saúde financeira.
    3. Um alerta se houver gastos excessivos em categorias supérfluas.

    Mantenha o tom profissional, encorajador e direto. Use formatação Markdown (negrito, listas). Responda em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Não foi possível gerar uma análise no momento.";
  } catch (error) {
    console.error("Erro ao chamar Gemini API:", error);
    return "Ocorreu um erro ao tentar gerar o conselho financeiro. Tente novamente mais tarde.";
  }
};