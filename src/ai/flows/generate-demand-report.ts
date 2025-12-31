'use server';

/**
 * @fileOverview A demand report generator AI agent.
 *
 * - generateDemandReport - A function that handles the demand report generation process.
 * - GenerateDemandReportInput - The input type for the generateDemandReport function.
 * - GenerateDemandReportOutput - The return type for the generateDemandReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDemandReportInputSchema = z.object({
  salesData: z
    .string()
    .describe("Inventory data in JSON format. This contains an array of medicine objects, including fields like 'medicineName', 'requiredQuantity', 'vendor', and 'urgency'."),
  reportType: z
    .enum(['low-stock', 'vendor-summary', 'product-trends'])
    .describe('The type of demand report to generate.'),
});
export type GenerateDemandReportInput = z.infer<typeof GenerateDemandReportInputSchema>;

const GenerateDemandReportOutputSchema = z.object({
  report: z.string().describe('The generated demand report with insights into product trends based on the inventory data.'),
});
export type GenerateDemandReportOutput = z.infer<typeof GenerateDemandReportOutputSchema>;

export async function generateDemandReport(input: GenerateDemandReportInput): Promise<GenerateDemandReportOutput> {
  return generateDemandReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDemandReportPrompt',
  input: {schema: GenerateDemandReportInputSchema},
  output: {schema: GenerateDemandReportOutputSchema},
  prompt: `You are an AI assistant for a pharmacy inventory management system. Your task is to analyze inventory data and generate a demand report.

You will analyze the provided inventory data and generate a report based on the specified report type. The 'requiredQuantity' can be interpreted as a proxy for demand or sales velocity.

Inventory Data: {{{salesData}}}
Report Type: {{{reportType}}}

Based on the inventory data, generate a concise and informative report. The report should be easy to understand and highlight key findings related to the specified report type.
For 'product-trends', analyze which items have high 'requiredQuantity'.
For 'low-stock', identify items that might need reordering (you can assume a threshold, e.g., requiredQuantity > 50 is high demand).
For 'vendor-summary', group items by vendor and summarize their demand.
`,
});

const generateDemandReportFlow = ai.defineFlow(
  {
    name: 'generateDemandReportFlow',
    inputSchema: GenerateDemandReportInputSchema,
    outputSchema: GenerateDemandReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
