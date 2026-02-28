"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet, AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";

interface StatsGridProps {
  totalSales: number;
  totalExpenses: number;
  netProfit: number;
  lowStockCount: number;
}

export function StatsGrid({ totalSales, totalExpenses, netProfit, lowStockCount }: StatsGridProps) {
  const stats = [
    {
      title: "Total Sales",
      value: `₱${totalSales.toLocaleString()}`,
      description: "Revenue earned today",
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Total Expenses",
      value: `₱${totalExpenses.toLocaleString()}`,
      description: "Total spending today",
      icon: TrendingDown,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      title: "Net Profit",
      value: `₱${netProfit.toLocaleString()}`,
      description: "Profit after expenses",
      icon: Wallet,
      color: "text-accent-foreground",
      bg: "bg-accent/20",
    },
    {
      title: "Low Stock Items",
      value: lowStockCount,
      description: "Require attention",
      icon: AlertCircle,
      color: lowStockCount > 0 ? "text-orange-500" : "text-green-500",
      bg: lowStockCount > 0 ? "bg-orange-100" : "bg-green-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={cn("p-2 rounded-lg transition-transform group-hover:scale-110", stat.bg)}>
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}