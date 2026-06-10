import React, { useState } from 'react';
import { Search, Activity } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { toast } from 'sonner';
import { Timeframe } from '@/lib/finance';

interface DashboardHeaderProps {
  ticker: string;
  setTicker: (ticker: string) => void;
  timeframe: Timeframe;
  setTimeframe: (timeframe: Timeframe) => void;
}

export function DashboardHeader({ ticker, setTicker, timeframe, setTimeframe }: DashboardHeaderProps) {
  const [searchInput, setSearchInput] = useState(ticker);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      toast.error('Please enter a valid ticker symbol');
      return;
    }
    setTicker(searchInput.toUpperCase());
  };

  return (
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-semibold text-lg">
          <Activity className="w-6 h-6 text-primary" />
          <span className="hidden sm:inline">BetaSense</span>
        </div>
        
        <form onSubmit={handleSearch} className="flex-1 max-w-md flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search NYSE ticker (e.g., AAPL)"
              className="pl-9 uppercase"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">Analyze</Button>
        </form>

        <ToggleGroup 
          type="single" 
          value={timeframe} 
          onValueChange={(v) => v && setTimeframe(v as Timeframe)}
          className="hidden md:flex"
        >
          <ToggleGroupItem value="6M" aria-label="6 Months">6M</ToggleGroupItem>
          <ToggleGroupItem value="1Y" aria-label="1 Year">1Y</ToggleGroupItem>
          <ToggleGroupItem value="3Y" aria-label="3 Years">3Y</ToggleGroupItem>
          <ToggleGroupItem value="5Y" aria-label="5 Years">5Y</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}