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

// Define a tool for the AI to get inventory data
const getInventoryData = ai.defineTool(
  {
    name: 'getInventoryData',
    description: 'Retrieves the current pharmacy inventory data.',
    inputSchema: z.object({}),
    outputSchema: z.any(),
  },
  async (input, context) => {
    // The data is passed through the context from the flow
    return context.inventoryData;
  }
);

const GenerateDemandReportInputSchema = z.object({
  inventoryData: z.string().describe("This should be a JSON string of all inventory data."),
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
  return generateDemandReportFlow(input, {
    // Pass the actual inventory data into the flow's context
    inventoryData: JSON.parse(input.inventoryData)
  });
}

const prompt = ai.definePrompt({
  name: 'generateDemandReportPrompt',
  input: {
    schema: z.object({
        reportType: GenerateDemandReportInputSchema.shape.reportType
    })
  },
  output: {schema: GenerateDemandReportOutputSchema},
  // Update the prompt to use the tool
  prompt: `You are an AI assistant for a pharmacy inventory management system. Your task is to analyze inventory data and generate a demand report.

You will use the getInventoryData tool to fetch the current inventory. The 'requiredQuantity' can be interpreted as a proxy for demand or sales velocity.

Report Type: {{{reportType}}}

Based on the inventory data you retrieve, generate a concise and informative report in plain text format. The report should be easy to understand and highlight key findings related to the specified report type.
- For 'product-trends', analyze which items have high 'requiredQuantity'.
- For 'low-stock', identify items that might need reordering (you can assume a threshold, e.g., requiredQuantity > 50 is high demand).
- For 'vendor-summary', group items by vendor and summarize their demand.
- Do not use markdown formatting like headings, bold text, or lists.
`,
  // Make the tool available to the prompt
  tools: [getInventoryData],
});

const generateDemandReportFlow = ai.defineFlow(
  {
    name: 'generateDemandReportFlow',
    inputSchema: GenerateDemandReportInputSchema,
    outputSchema: GenerateDemandReportOutputSchema,
  },
  async (input, context) => {
    // The flow now accepts a context object which holds the inventory data
    const {output} = await prompt(
      // Only pass the reportType to the prompt, as it will get the data itself
      { reportType: input.reportType },
      { context }
    );
    return output!;
  }
);
