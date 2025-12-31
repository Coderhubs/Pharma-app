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
    .describe("Sales data in JSON format. Should include medicine name, quantity sold, and date of sale."),
  reportType: z
    .enum(['low-stock', 'vendor-summary', 'product-trends'])
    .describe('The type of demand report to generate.'),
});
export type GenerateDemandReportInput = z.infer<typeof GenerateDemandReportInputSchema>;

const GenerateDemandReportOutputSchema = z.object({
  report: z.string().describe('The generated demand report with insights into product trends.'),
});
export type GenerateDemandReportOutput = z.infer<typeof GenerateDemandReportOutputSchema>;

export async function generateDemandReport(input: GenerateDemandReportInput): Promise<GenerateDemandReportOutput> {
  return generateDemandReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDemandReportPrompt',
  input: {schema: GenerateDemandReportInputSchema},
  output: {schema: GenerateDemandReportOutputSchema},
  prompt: `You are an AI assistant designed to generate demand reports for a pharmacy.

You will analyze the provided sales data and generate a report based on the specified report type.

Sales Data: {{{salesData}}}
Report Type: {{{reportType}}}

Based on the sales data, generate a concise and informative report that provides insights into product trends.
The report should be easy to understand and highlight key findings related to the specified report type.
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
