"use client";

import { useState } from 'react';
import { useBusinessStore } from '@/hooks/use-business-store';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Receipt, Plus, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Expense } from '@/lib/types';

export default function ExpensesPage() {
  const { expenses, addExpense, isLoaded } = useBusinessStore();
  const { toast } = useToast();
  
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState<Expense['category']>('Supplies');

  const handleAddExpense = () => {
    if (!title || amount <= 0) return;
    
    addExpense({
      title,
      amount,
      category
    });

    toast({ title: "Expense recorded!" });
    setTitle("");
    setAmount(0);
  };

  if (!isLoaded) return null;

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Expense Tracking</h1>
          <p className="text-muted-foreground">Monitor your spending across different categories.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card className="border-none shadow-sm h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" /> Record Expense
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Description / Title</Label>
                <Input 
                  placeholder="e.g. Electricity Bill, Coffee Supplies" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount (₱)</Label>
                  <Input 
                    type="number" 
                    value={amount} 
                    onChange={(e) => setAmount(parseFloat(e.target.value))} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={(v: any) => setCategory(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Supplies">Supplies</SelectItem>
                      <SelectItem value="Rent">Rent</SelectItem>
                      <SelectItem value="Utilities">Utilities</SelectItem>
                      <SelectItem value="Salary">Salary</SelectItem>
                      <SelectItem value="Others">Others</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleAddExpense} className="w-full h-12" disabled={!title || amount <= 0}>
                Add Expense
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" /> Expense History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right pr-6">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                        No expenses recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    expenses.slice(0, 10).map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="pl-6">
                          <p className="font-medium">{expense.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {new Date(expense.date).toLocaleDateString()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground border">
                            {expense.category}
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-6 font-semibold text-destructive">
                          -₱{expense.amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}