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
import { ShoppingCart, Plus, History, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SalesPage() {
  const { products, sales, addSale, isLoaded } = useBusinessStore();
  const { toast } = useToast();
  
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const selectedProduct = products.find(p => p.id === selectedProductId);
  const total = selectedProduct ? selectedProduct.price * quantity : 0;

  const handleAddSale = () => {
    if (!selectedProductId) return;
    
    const success = addSale({
      productId: selectedProductId,
      productName: selectedProduct?.name || "",
      quantity,
      totalPrice: total
    });

    if (success) {
      toast({ title: "Sale recorded successfully!" });
      setQuantity(1);
      setSelectedProductId("");
    } else {
      toast({ title: "Insufficient stock!", variant: "destructive" });
    }
  };

  if (!isLoaded) return null;

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Sales Tracking</h1>
          <p className="text-muted-foreground">Record daily transactions and view sales history.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card className="border-none shadow-sm h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" /> New Transaction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Product</Label>
                <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} (₱{p.price} - {p.stock} in stock)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input 
                  type="number" 
                  min="1" 
                  value={quantity} 
                  onChange={(e) => setQuantity(parseInt(e.target.value))} 
                />
              </div>

              <div className="p-4 bg-muted rounded-xl flex justify-between items-center">
                <span className="text-sm font-medium">Total Amount:</span>
                <span className="text-xl font-bold text-primary font-headline">₱{total.toLocaleString()}</span>
              </div>

              <Button 
                onClick={handleAddSale} 
                className="w-full h-12" 
                disabled={!selectedProductId || (selectedProduct && selectedProduct.stock < quantity)}
              >
                Complete Sale
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" /> Recent History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Product</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead className="text-right pr-6">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                        No transactions recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sales.slice(0, 10).map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="pl-6">
                          <p className="font-medium">{sale.productName}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {new Date(sale.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                        </TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell className="text-right pr-6 font-semibold">₱{sale.totalPrice.toLocaleString()}</TableCell>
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