"use client";

import { useState, useEffect } from 'react';
import { Product, Sale, Expense, BusinessData } from '@/lib/types';

const STORAGE_KEY = 'trackwise_data';

const DEFAULT_DATA: BusinessData = {
  products: [
    { id: '1', name: 'Premium Coffee Beans', price: 450, stock: 15, category: 'Supplies' },
    { id: '2', name: 'Paper Cups (100pcs)', price: 200, stock: 5, category: 'Supplies' },
  ],
  sales: [],
  expenses: [],
};

export function useBusinessStore() {
  const [data, setData] = useState<BusinessData>(DEFAULT_DATA);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse stored data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, products: [...prev.products, newProduct] }));
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setData(prev => ({
      ...prev,
      products: prev.products.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const addSale = (sale: Omit<Sale, 'id' | 'date'>) => {
    const product = data.products.find(p => p.id === sale.productId);
    if (!product || product.stock < sale.quantity) return false;

    const newSale = {
      ...sale,
      id: crypto.randomUUID(),
      date: new Date().toISOString()
    };

    setData(prev => ({
      ...prev,
      sales: [newSale, ...prev.sales],
      products: prev.products.map(p => 
        p.id === sale.productId ? { ...p, stock: p.stock - sale.quantity } : p
      )
    }));
    return true;
  };

  const addExpense = (expense: Omit<Expense, 'id' | 'date'>) => {
    const newExpense = {
      ...expense,
      id: crypto.randomUUID(),
      date: new Date().toISOString()
    };
    setData(prev => ({ ...prev, expenses: [newExpense, ...prev.expenses] }));
  };

  return {
    ...data,
    addProduct,
    updateProduct,
    addSale,
    addExpense,
    isLoaded
  };
}