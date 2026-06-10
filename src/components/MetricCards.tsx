import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StockMetrics } from '@/lib/finance';
import { motion, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MetricCardsProps {
  data?: StockMetrics;
  isLoading: boolean;
}

function AnimatedNumber({ value, format = (v: number) => v.toFixed(2) }: { value: number, format?: (v: number) => string }) {
  const spring = useSpring(0, { mass: 1, stiffness: 100, damping: 20 });
  const display = useTransform(spring, (current) => format(current));
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    spring.set(value);
  }, [value, spring]);

  if (!isMounted) return <span>{format(0)}</span>;

  return <motion.span>{display}</motion.span>;
}

export function MetricCards({ data, isLoading }: MetricCardsProps) {
  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const betaColor = data.beta > 1.2 ? 'text-destructive' : data.beta < 0.8 ? 'text-emerald-500' : 'text-foreground';

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Beta Coefficient</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={cn("text-3xl font-bold font-mono", betaColor)}>
            <AnimatedNumber value={data.beta} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Volatility relative to S&P 500
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Alpha (Annualized)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono">
            <AnimatedNumber value={data.alpha} format={(v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Excess return vs expected
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">R-Squared</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono">
            <AnimatedNumber value={data.rSquared} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Correlation to market movements
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Risk Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {data.riskProfile}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Based on historical volatility
          </p>
        </CardContent>
      </Card>
    </div>
  );
}