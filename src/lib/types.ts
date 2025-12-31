import { z } from 'zod';

export type Medicine = {
  id: string;
  name: string;
  description: string;
  vendor: string;
  requiredQuantity: number | string;
  urgency: string;
  remarks: string;
};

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

export const ChatInputSchema = z.object({
  message: z.string().describe("The user's message to the chatbot."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export const ChatResponseSchema = z.object({
  message: z.string().describe("The chatbot's response."),
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;
