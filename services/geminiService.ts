import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, AnalysisEvent, MarketImpact, GroundingChunk } from "../types";

const parseSentiment = (text: string): 'positive' | 'negative' | 'neutral' => {
  if (text.includes('利好') || text.includes('正面') || text.includes('上涨') || text.includes('Positive')) return 'positive';
  if (text.includes('利空') || text.includes('负面') || text.includes('下跌') || text.includes('Negative')) return 'negative';
  return 'neutral';
};

const parseImpactLine = (line: string): MarketImpact => {
  // Expected format: "* **Region:** [Sentiment] - Reasoning"
  const parts = line.split(/[:：-]/);
  // Try to find the sentiment keyword in the second part usually
  const sentimentPart = parts.length > 1 ? parts[1] : '';
  const sentiment = parseSentiment(sentimentPart);
  
  // The rest is reasoning
  const reasoning = parts.slice(2).join(':').trim() || parts.slice(1).join(':').trim() || line;
  
  return { sentiment, reasoning };
};

export const fetchMarketAnalysis = async (targetDate?: string, targetTime?: string, keyword?: string): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  let timeContext = '';
  
  if (targetDate) {
    if (targetTime) {
       // Specific Date and Time window
       timeContext = `请搜索 **${targetDate} ${targetTime}** 这一特定时间点前后 6 小时内发生的`;
    } else {
       // Full day
       timeContext = `请搜索 **${targetDate}** 当天（00:00 - 23:59）发生的`;
    }
  } else {
    // Default "Latest" - "past few hours" per user request. 
    timeContext = `请搜索过去 6-12 小时内发生的`;
  }

  // Incorporate keyword into the prompt context
  const topicContext = keyword 
    ? `关于 **“${keyword}”** 的` 
    : `全球范围内的最新重大`;

  const prompt = `
    ${timeContext}${topicContext}金融、政治和军事新闻。
    请务必广泛搜索并涵盖 **中国、美国、日本、韩国、欧洲、俄罗斯** 以及中东等地区的关键事件${keyword ? `（必须与“${keyword}”紧密相关）` : ''}。
    
    对于每一个事件，请分析其对 **美国股市 (US)**、**日本股市 (Japan)** 和 **中国股市 (China)** 的潜在影响。
    
    **特别指令 - 深度中国市场分析：**
    1. 重点深入分析对 **中国金融市场** 的影响。
    2. 必须具体提到对 **A股板块、期货市场、黄金、有色金属、主要指数（如沪深300）** 的具体影响预测。
    3. 提供一个“深度分析”段落，用于二级页面展示，详细阐述逻辑。

    请严格按照以下格式输出每一个事件（不要使用 JSON，使用 Markdown）：

    ---EVENT_START---
    Title: [事件标题，包含国家/地区前缀]
    Time: [发生时间，格式 YYYY-MM-DD HH:MM。注意：必须是事件发生的真实时间，严禁使用当前生成报告的时间]
    Source: [主要信息来源机构，例如：Reuters, Bloomberg, Xinhua, CNN, WSJ 等]
    Category: [金融/政治/军事]
    Summary: [简要摘要，50字以内]
    Impact-US: [利好/利空/中性] - [简短理由]
    Impact-JP: [利好/利空/中性] - [简短理由]
    Impact-CN: [利好/利空/中性] - [简短理由]
    China-Assets: [具体的中国资产影响分析。例如：黄金看涨，有色金属承压，A股新能源板块利好。请尽量具体。]
    Deep-Dive: [详细的深度研判，包括背景、传导路径、逻辑推演、长期影响。200-300字。请保持在一段内，不要换行。]
    ---EVENT_END---

    请提供至少 6-8 个关键事件${keyword ? `（如果关于该主题的事件较少，请提供最相关的事件，不一定要达到8个）` : ''}，确保覆盖上述提到的不同区域（不仅仅是中美）。确保信息来源真实可靠，并在 Source 字段中准确标注。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];

    // Manual Parsing logic to convert structured text into objects
    const events: AnalysisEvent[] = [];
    const rawEvents = text.split('---EVENT_START---');

    rawEvents.forEach((rawEvent, index) => {
      if (!rawEvent.includes('---EVENT_END---')) return;

      const content = rawEvent.split('---EVENT_END---')[0].trim();
      const lines = content.split('\n').map(l => l.trim()).filter(l => l);
      
      const eventObj: any = {
        id: `evt-${index}-${Date.now()}`,
        title: '未知事件',
        time: '', // Leave empty initially to check if model provided it
        source: 'Aggregated News',
        category: 'Other',
        summary: 'No summary available.',
        impact: {
          us: { sentiment: 'neutral', reasoning: 'No data' },
          japan: { sentiment: 'neutral', reasoning: 'No data' },
          china: { sentiment: 'neutral', reasoning: 'No data' },
        },
        chinaSpecifics: '暂无具体资产分析',
        deepDive: '暂无深度分析',
        rawText: content
      };

      lines.forEach(line => {
        if (line.startsWith('Title:')) eventObj.title = line.replace('Title:', '').trim();
        else if (line.startsWith('Time:')) eventObj.time = line.replace('Time:', '').trim();
        else if (line.startsWith('Source:')) eventObj.source = line.replace('Source:', '').trim();
        else if (line.startsWith('Category:')) {
          const cat = line.replace('Category:', '').trim();
          if (cat.includes('金融')) eventObj.category = 'Finance';
          else if (cat.includes('政治')) eventObj.category = 'Politics';
          else if (cat.includes('军事')) eventObj.category = 'Military';
          else eventObj.category = 'Other';
        }
        else if (line.startsWith('Summary:')) eventObj.summary = line.replace('Summary:', '').trim();
        else if (line.startsWith('Impact-US:')) eventObj.impact.us = parseImpactLine(line.replace('Impact-US:', ''));
        else if (line.startsWith('Impact-JP:')) eventObj.impact.japan = parseImpactLine(line.replace('Impact-JP:', ''));
        else if (line.startsWith('Impact-CN:')) eventObj.impact.china = parseImpactLine(line.replace('Impact-CN:', ''));
        else if (line.startsWith('China-Assets:')) eventObj.chinaSpecifics = line.replace('China-Assets:', '').trim();
        else if (line.startsWith('Deep-Dive:')) eventObj.deepDive = line.replace('Deep-Dive:', '').trim();
      });

      // Fallback for time if the model completely failed to output "Time:"
      // We avoid using current time unless strictly necessary to prevent misrepresentation.
      if (!eventObj.time) {
        if (targetDate) {
           eventObj.time = `${targetDate} ${targetTime || '12:00'}`;
        } else {
           // Only if we have absolutely no time info, we use current timestamp for sorting purposes,
           // but the UI might show it differently if we flagged it. 
           // However, with the strict prompt, this should be rare.
           eventObj.time = new Date().toISOString(); 
        }
      }

      if (eventObj.title !== '未知事件') {
        events.push(eventObj as AnalysisEvent);
      }
    });

    return {
      events,
      groundingChunks,
      timestamp: new Date(),
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};