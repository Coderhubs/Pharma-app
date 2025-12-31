'use server';
/**
 * @fileOverview A flow for generating demand reports for pharmacy inventory.
 *
 * - generateDemandReport - A function that handles the report generation process.
 * - GenerateDemandReportInput - The input type for the generateDemandReport function.
 * - GenerateDemandReportOutput - The return type for the generateDemandReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateDemandReportInputSchema = z.object({
  reportType: z
    .enum(['low-stock', 'vendor-summary', 'product-trends'])
    .describe('The type of report to generate.'),
  inventoryData: z
    .string()
    .describe('A JSON string representing the pharmacy inventory data.'),
});
export type GenerateDemandReportInput = z.infer<
  typeof GenerateDemandReportInputSchema
>;

export const GenerateDemandReportOutputSchema = z.object({
  report: z.string().describe('The generated report in markdown format.'),
});
export type GenerateDemandReportOutput = z.infer<
  typeof GenerateDemandReportOutputSchema
>;

const reportGenerationPrompt = ai.definePrompt({
  name: 'demandReportPrompt',
  input: { schema: GenerateDemandReportInputSchema },
  output: { schema: GenerateDemandReportOutputSchema },
  prompt: `You are a pharmacy inventory analyst. Your task is to generate a '{{reportType}}' report based on the provided inventory data.
Analyze the data and provide a concise, insightful report in markdown format.

- For 'low-stock', identify items with a required quantity that might be considered low and suggest reorder actions.
- For 'vendor-summary', provide a summary of items and quantities per vendor.
- For 'product-trends', analyze the required quantity and urgency to identify any potential trends in demand.

Inventory Data (JSON):
\`\`\`json
{{{inventoryData}}}
\`\`\`

Generate the report now.
`,
});

const generateDemandReportFlow = ai.defineFlow(
  {
    name: 'generateDemandReportFlow',
    inputSchema: GenerateDemandReportInputSchema,
    outputSchema: GenerateDemandReportOutputSchema,
  },
  async (input) => {
    const { output } = await reportGenerationPrompt(input);
    if (!output) {
      return { report: 'Error: Could not generate report.' };
    }
    return output;
  }
);

export async function generateDemandReport(
  input: GenerateDemandReportInput
): Promise<GenerateDemandReportOutput> {
  return generateDemandReportFlow(input);
}
