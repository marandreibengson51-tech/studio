"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Lightbulb, TrendingUp, AlertTriangle } from 'lucide-react';
import { generateBusinessInsights, GenerateBusinessInsightsOutput } from '@/ai/flows/generate-business-insights-flow';
import { Product, Sale, Expense } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface AIInsightsPanelProps {
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
}

export function AIInsightsPanel({ products, sales, expenses }: AIInsightsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<GenerateBusinessInsightsOutput | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const inventoryData = products.map(p => ({
        productName: p.name,
        stock: p.stock,
        price: p.price
      }));
      
      const salesData = sales.map(s => ({
        productName: s.productName,
        quantity: s.quantity,
        totalPrice: s.totalPrice,
        date: s.date
      }));

      const expensesData = expenses.map(e => ({
        title: e.title,
        amount: e.amount,
        category: e.category,
        date: e.date
      }));

      const result = await generateBusinessInsights({
        salesData,
        expensesData,
        inventoryData
      });
      setInsight(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-none shadow-md bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <CardTitle className="font-headline">Smart Business Insights</CardTitle>
          </div>
          <CardDescription>Get AI-powered recommendations based on your recent activity</CardDescription>
        </div>
        <Button 
          onClick={handleGenerate} 
          disabled={loading || (sales.length === 0 && expenses.length === 0)}
          className="shadow-sm shadow-primary/20"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
          {insight ? "Refresh Analysis" : "Analyze My Data"}
        </Button>
      </CardHeader>
      
      <CardContent>
        {!insight && !loading && (
          <div className="flex flex-col items-center justify-center py-8 text-center opacity-60">
            <Sparkles className="w-12 h-12 text-primary/20 mb-4" />
            <p className="text-sm font-medium">Click the button above to discover trends and tips for your business.</p>
          </div>
        )}

        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-20 bg-muted rounded" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-16 bg-muted rounded" />
              <div className="h-16 bg-muted rounded" />
            </div>
          </div>
        )}

        {insight && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="p-4 bg-primary/10 rounded-xl border border-primary/10">
              <h4 className="text-sm font-bold flex items-center gap-2 mb-2 text-primary">
                <TrendingUp className="w-4 h-4" /> Performance Summary
              </h4>
              <p className="text-sm leading-relaxed">{insight.summary}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="text-sm font-bold flex items-center gap-2 text-primary">
                  <Lightbulb className="w-4 h-4 text-accent-foreground" /> Recommendations
                </h4>
                <ul className="space-y-2">
                  {insight.recommendations.map((rec, i) => (
                    <li key={i} className="text-xs bg-white/50 p-2 rounded-lg border flex items-start gap-2">
                      <span className="w-1 h-1 bg-primary rounded-full mt-1.5 shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>

              {insight.anomalyDetection && insight.anomalyDetection.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold flex items-center gap-2 text-destructive">
                    <AlertTriangle className="w-4 h-4" /> Alerts
                  </h4>
                  <ul className="space-y-2">
                    {insight.anomalyDetection.map((alert, i) => (
                      <li key={i} className="text-xs bg-destructive/5 p-2 rounded-lg border border-destructive/10 flex items-start gap-2">
                        <span className="w-1 h-1 bg-destructive rounded-full mt-1.5 shrink-0" />
                        {alert}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            {insight.trendAnalysis && (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                {insight.trendAnalysis.bestSellingProducts.slice(0, 2).map(p => (
                  <Badge key={p} variant="secondary" className="bg-accent/20 text-accent-foreground border-accent/20">
                    Hot: {p}
                  </Badge>
                ))}
                {insight.trendAnalysis.lowStockProducts.map(p => (
                  <Badge key={p} variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">
                    Restock: {p}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}