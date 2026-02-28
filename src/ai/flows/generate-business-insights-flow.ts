'use server';
/**
 * @fileOverview A Genkit flow for generating business insights and actionable recommendations
 * based on sales, expenses, and inventory data.
 *
 * - generateBusinessInsights - A function that handles the generation of business insights.
 * - GenerateBusinessInsightsInput - The input type for the generateBusinessInsights function.
 * - GenerateBusinessInsightsOutput - The return type for the generateBusinessInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const SalesEntrySchema = z.object({
  productName: z.string().describe('Name of the product sold.'),
  quantity: z.number().int().positive().describe('Quantity of the product sold.'),
  totalPrice: z.number().positive().describe('Total price of the sale.'),
  date: z.string().datetime().describe('Date and time of the sale in ISO format.'),
});

const ExpenseEntrySchema = z.object({
  title: z.string().describe('Title or description of the expense.'),
  amount: z.number().positive().describe('Amount of the expense.'),
  category: z.string().describe('Category of the expense (e.g., Rent, Supplies, Utilities).'),
  date: z.string().datetime().describe('Date and time of the expense in ISO format.'),
});

const InventoryEntrySchema = z.object({
  productName: z.string().describe('Name of the product in inventory.'),
  stock: z.number().int().min(0).describe('Current stock quantity of the product.'),
  price: z.number().positive().describe('Selling price of the product.'),
});

const GenerateBusinessInsightsInputSchema = z.object({
  salesData: z.array(SalesEntrySchema).describe('A list of sales transactions.'),
  expensesData: z.array(ExpenseEntrySchema).describe('A list of business expenses.'),
  inventoryData: z.array(InventoryEntrySchema).describe('A list of current inventory items and their stock levels.'),
});
export type GenerateBusinessInsightsInput = z.infer<typeof GenerateBusinessInsightsInputSchema>;

// Output Schema
const GenerateBusinessInsightsOutputSchema = z.object({
  summary: z.string().describe('A comprehensive summary of the business performance based on the provided data, highlighting key trends and observations.'),
  recommendations: z.array(z.string()).describe('A list of actionable recommendations and tips for optimizing business operations and profitability.'),
  trendAnalysis: z.object({
    bestSellingProducts: z.array(z.string()).describe('List of products with the highest sales volume.'),
    highestExpenseCategories: z.array(z.string()).describe('List of expense categories with the highest spending.'),
    lowStockProducts: z.array(z.string()).describe('List of products currently with low stock.'),
  }).optional().describe('Analysis of trends found in sales, expenses, and inventory.'),
  anomalyDetection: z.array(z.string()).optional().describe('Flags any unusual patterns or outliers in the data, e.g., unusually high expenses or low sales.'),
});
export type GenerateBusinessInsightsOutput = z.infer<typeof GenerateBusinessInsightsOutputSchema>;

export async function generateBusinessInsights(input: GenerateBusinessInsightsInput): Promise<GenerateBusinessInsightsOutput> {
  return generateBusinessInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBusinessInsightsPrompt',
  input: {schema: GenerateBusinessInsightsInputSchema},
  output: {schema: GenerateBusinessInsightsOutputSchema},
  prompt: `You are an expert business analyst for small businesses. Your goal is to analyze the provided sales, expense, and inventory data to provide comprehensive business insights and actionable recommendations for optimization.

Analyze the following data:

Sales Data:
{{{json salesData}}}

Expenses Data:
{{{json expensesData}}}

Inventory Data:
{{{json inventoryData}}}

Based on this data, provide:
1.  A concise summary of the overall business performance, highlighting key trends and observations.
2.  A list of actionable recommendations and tips for optimizing business operations and profitability.
3.  Optionally, a trend analysis including best-selling products, highest expense categories, and low stock products.
4.  Optionally, any detected anomalies or unusual patterns in the data.

Ensure your recommendations are specific, practical, and directly derived from the provided data.`,
});

const generateBusinessInsightsFlow = ai.defineFlow(
  {
    name: 'generateBusinessInsightsFlow',
    inputSchema: GenerateBusinessInsightsInputSchema,
    outputSchema: GenerateBusinessInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('The AI model did not return any output for business insights.');
    }
    return output;
  }
);
