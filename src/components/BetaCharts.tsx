import React from 'react';
import { 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine,
  LineChart, Line, Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StockMetrics } from '@/lib/finance';

interface BetaChartsProps {
  data?: StockMetrics;
  isLoading: boolean;
  ticker: string;
}

export function BetaCharts({ data, isLoading, ticker }: BetaChartsProps) {
  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="w-full aspect-video" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="w-full aspect-video" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate trendline points for Scatter Chart
  const marketReturns = data.dataPoints.map(d => d.marketReturn);
  const minX = Math.min(...marketReturns);
  const maxX = Math.max(...marketReturns);
  
  // y = alpha + beta * x
  // alpha is annualized, so daily alpha is alpha / 252
  const dailyAlpha = data.alpha / 252;
  const minY = dailyAlpha + data.beta * minX;
  const maxY = dailyAlpha + data.beta * maxX;

  // Normalize prices for Line Chart (start at 100)
  const firstMarketPrice = data.dataPoints[0].marketPrice;
  const firstStockPrice = data.dataPoints[0].stockPrice;
  
  const normalizedData = data.dataPoints.map(d => ({
    ...d,
    marketNormalized: (d.marketPrice / firstMarketPrice) * 100,
    stockNormalized: (d.stockPrice / firstStockPrice) * 100,
  }));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Beta Sensitivity Scatter Plot</CardTitle>
          <CardDescription>Daily Returns: {ticker} vs S&P 500</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full aspect-video min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  type="number" 
                  dataKey="marketReturn" 
                  name="Market Return" 
                  unit="%" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  type="number" 
                  dataKey="stockReturn" 
                  name="Stock Return" 
                  unit="%" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <RechartsTooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '0.5rem' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Scatter name={ticker} data={data.dataPoints} fill="hsl(var(--muted-foreground))" opacity={0.5} />
                <ReferenceLine 
                  segment={[{ x: minX, y: minY }, { x: maxX, y: maxY }]} 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historical Performance</CardTitle>
          <CardDescription>Normalized Price History (Base 100)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full aspect-video min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={normalizedData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(val) => {
                    const date = new Date(val);
                    return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(2)}`;
                  }}
                  minTickGap={30}
                />
                <YAxis 
                  domain={['auto', 'auto']}
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '0.5rem' }}
                  labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '0.25rem' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="stockNormalized" 
                  name={ticker} 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2} 
                  dot={false} 
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="marketNormalized" 
                  name="S&P 500" 
                  stroke="hsl(var(--muted-foreground))" 
                  strokeWidth={2} 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}