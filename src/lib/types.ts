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

export const ChatInputSchema = z.object({
  message: z.string().describe("The user's message to the chatbot."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export const ChatResponseSchema = z.object({
  message: z.string().describe("The chatbot's response."),
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;
