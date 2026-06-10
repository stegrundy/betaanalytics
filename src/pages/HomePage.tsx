import React, { useState } from 'react';
import { DashboardHeader } from '@/components/DashboardHeader';
import { MetricCards } from '@/components/MetricCards';
import { BetaCharts } from '@/components/BetaCharts';
import { useBetaData, Timeframe } from '@/lib/finance';

export function HomePage() {
  const [ticker, setTicker] = useState('AAPL');
  const [timeframe, setTimeframe] = useState<Timeframe>('1Y');

  const { data, isLoading } = useBetaData(ticker, timeframe);

  return (
    <div className="flex flex-col min-h-screen w-full">
      <DashboardHeader 
        ticker={ticker} 
        setTicker={setTicker} 
        timeframe={timeframe} 
        setTimeframe={setTimeframe} 
      />
      
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        <div className="mb-6 md:hidden">
          {/* Mobile timeframe toggle could go here if needed, but we'll keep it simple */}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <BetaCharts data={data} isLoading={isLoading} ticker={ticker} />
          </div>
          <div className="lg:col-span-1">
            <MetricCards data={data} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}