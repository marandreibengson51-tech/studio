"use client";

import { useBusinessStore } from '@/hooks/use-business-store';
import { AppShell } from '@/components/layout/app-shell';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import { AIInsightsPanel } from '@/components/dashboard/ai-insights-panel';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Loader2, Package, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Dashboard() {
  const { sales, expenses, products, isLoaded } = useBusinessStore();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate today's metrics
  const today = new Date().toLocaleDateString();
  const todaySales = sales
    .filter(s => new Date(s.date).toLocaleDateString() === today)
    .reduce((acc, curr) => acc + curr.totalPrice, 0);
  const todayExpenses = expenses
    .filter(e => new Date(e.date).toLocaleDateString() === today)
    .reduce((acc, curr) => acc + curr.amount, 0);
  
  const lowStockCount = products.filter(p => p.stock <= 5).length;

  // Simple Chart Data
  const chartData = [
    { name: 'Sales', amount: todaySales, color: 'hsl(var(--primary))' },
    { name: 'Expenses', amount: todayExpenses, color: 'hsl(var(--destructive))' },
  ];

  return (
    <AppShell>
      <div className="space-y-8 animate-in fade-in duration-700">
        <div>
          <h1 className="text-3xl font-bold font-headline text-foreground tracking-tight">Store Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's how your business is doing today.</p>
        </div>

        <StatsGrid 
          totalSales={todaySales}
          totalExpenses={todayExpenses}
          netProfit={todaySales - todayExpenses}
          lowStockCount={lowStockCount}
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Daily Snapshot</CardTitle>
              <CardDescription>Comparison of revenue vs costs today</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <RechartsTooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={60}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm h-full">
              <CardHeader>
                <CardTitle className="font-headline text-lg flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start gap-2 h-12" asChild>
                  <Link href="/sales">
                    <ShoppingCart className="w-4 h-4" /> Record New Sale
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2 h-12" asChild>
                  <Link href="/inventory">
                    <Package className="w-4 h-4" /> Restock Items
                  </Link>
                </Button>
                {lowStockCount > 0 && (
                  <div className="mt-4 p-4 rounded-xl bg-orange-50 border border-orange-100">
                    <p className="text-xs font-semibold text-orange-600 mb-1">Low Stock Warning</p>
                    <p className="text-xs text-orange-700">
                      {lowStockCount} items are running low. Consider ordering supplies soon.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <AIInsightsPanel 
          products={products}
          sales={sales}
          expenses={expenses}
        />
      </div>
    </AppShell>
  );
}