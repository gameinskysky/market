export interface MarketImpact {
  sentiment: 'positive' | 'negative' | 'neutral';
  reasoning: string;
}

export interface AnalysisEvent {
  id: string;
  title: string;
  time: string;           // Event timestamp
  source: string;         // Origin/Source of the news
  category: 'Finance' | 'Politics' | 'Military' | 'Other';
  summary: string;
  impact: {
    us: MarketImpact;
    japan: MarketImpact;
    china: MarketImpact;
  };
  chinaSpecifics: string; // Specifics for A-shares, Futures, Gold, etc.
  deepDive: string;       // Detailed analysis paragraph
  rawText?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AnalysisResult {
  events: AnalysisEvent[];
  groundingChunks: GroundingChunk[];
  timestamp: Date;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';