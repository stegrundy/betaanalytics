import { useQuery } from '@tanstack/react-query';

export type Timeframe = '6M' | '1Y' | '3Y' | '5Y';

export interface DataPoint {
  date: string;
  marketReturn: number;
  stockReturn: number;
  marketPrice: number;
  stockPrice: number;
}

export interface StockMetrics {
  beta: number;
  alpha: number;
  rSquared: number;
  riskProfile: string;
  dataPoints: DataPoint[];
}

// Deterministic hash function for ticker
function hashTicker(ticker: string): number {
  let hash = 0;
  for (let i = 0; i < ticker.length; i++) {
    hash = ticker.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export async function fetchBetaData(ticker: string, timeframe: Timeframe): Promise<StockMetrics> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const hash = hashTicker(ticker.toUpperCase());
  
  // Base beta between 0.5 and 2.5
  const baseBeta = 0.5 + (hash % 200) / 100;
  
  // Base alpha between -5% and +5%
  const baseAlpha = -0.05 + (hash % 100) / 1000;
  
  // R-squared between 0.3 and 0.9
  const rSquared = 0.3 + (hash % 60) / 100;

  let days = 252; // 1Y default
  if (timeframe === '6M') days = 126;
  if (timeframe === '3Y') days = 252 * 3;
  if (timeframe === '5Y') days = 252 * 5;

  // Generate data points
  const dataPoints: DataPoint[] = [];
  let currentMarketPrice = 100;
  let currentStockPrice = 100;
  
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    // Daily market return: normal distribution approx, mean 0.0003, stddev 0.01
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    const marketReturn = 0.0003 + 0.01 * z0;
    
    // Stock return = Alpha/252 + Beta * MarketReturn + Idiosyncratic Risk
    const idiosyncraticRisk = 0.015 * Math.sqrt(1 - rSquared) * (Math.random() - 0.5) * 2;
    const stockReturn = (baseAlpha / 252) + baseBeta * marketReturn + idiosyncraticRisk;

    currentMarketPrice *= (1 + marketReturn);
    currentStockPrice *= (1 + stockReturn);

    dataPoints.push({
      date: date.toISOString().split('T')[0],
      marketReturn: marketReturn * 100, // as percentage
      stockReturn: stockReturn * 100, // as percentage
      marketPrice: currentMarketPrice,
      stockPrice: currentStockPrice
    });
  }

  let riskProfile = 'Moderate';
  if (baseBeta > 1.5) riskProfile = 'High Volatility';
  else if (baseBeta < 0.8) riskProfile = 'Defensive';

  return {
    beta: Number(baseBeta.toFixed(2)),
    alpha: Number((baseAlpha * 100).toFixed(2)),
    rSquared: Number(rSquared.toFixed(2)),
    riskProfile,
    dataPoints
  };
}

export function useBetaData(ticker: string, timeframe: Timeframe) {
  return useQuery({
    queryKey: ['betaData', ticker, timeframe],
    queryFn: () => fetchBetaData(ticker, timeframe),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}