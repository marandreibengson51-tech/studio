"use client";

import { useBusinessStore } from '@/hooks/use-business-store';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, Info } from 'lucide-react';

export default function ReportsPage() {
  const { sales, expenses, isLoaded } = useBusinessStore();

  if (!isLoaded) return null;

  // Process data for Area Chart (History)
  // Group by date
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toLocaleDateString();
  });

  const timelineData = last7Days.map(date => {
    const daySales = sales
      .filter(s => new Date(s.date).toLocaleDateString() === date)
      .reduce((sum, s) => sum + s.totalPrice, 0);
    const dayExpenses = expenses
      .filter(e => new Date(e.date).toLocaleDateString() === date)
      .reduce((sum, e) => sum + e.amount, 0);
    
    return {
      date: date.split('/')[1] + '/' + date.split('/')[0], // M/D format
      sales: daySales,
      expenses: dayExpenses,
      profit: daySales - dayExpenses
    };
  });

  // Expense Categories Pie Chart
  const categoryTotals = expenses.reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));
  const COLORS = ['#339966', '#59DB4D', '#ff8042', '#0088FE', '#FFBB28'];

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Business Reports</h1>
          <p className="text-muted-foreground">Visualize your performance trends over time.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Performance Trend
              </CardTitle>
              <CardDescription>Sales vs Expenses (Last 7 Days)</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1} 
                    fill="url(#colorSales)" 
                    strokeWidth={3}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="hsl(var(--destructive))" 
                    fill="transparent" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Expenses by Category</CardTitle>
              <CardDescription>Distribution of spending</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] flex flex-col items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center space-y-2 opacity-50">
                  <BarChart3 className="w-12 h-12 mx-auto" />
                  <p className="text-sm">Not enough expense data</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm bg-primary/5">
          <CardHeader>
            <CardTitle className="text-md flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" /> Report Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Sales (History)</p>
                <p className="text-2xl font-bold font-headline">₱{sales.reduce((sum, s) => sum + s.totalPrice, 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Expenses (History)</p>
                <p className="text-2xl font-bold font-headline">₱{expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Lifetime Profit</p>
                <p className="text-2xl font-bold font-headline text-primary">
                  ₱{(sales.reduce((sum, s) => sum + s.totalPrice, 0) - expenses.reduce((sum, e) => sum + e.amount, 0)).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}