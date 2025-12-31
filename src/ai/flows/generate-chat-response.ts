'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const ChatInputSchema = z.object({
  message: z.string().describe('The user\'s message to the chatbot.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export const ChatResponseSchema = z.object({
  message: z.string().describe('The chatbot\'s response.'),
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

const chatPrompt = ai.definePrompt({
  name: 'chatPrompt',
  input: { schema: ChatInputSchema },
  output: { schema: ChatResponseSchema },
  prompt: `You are a helpful pharmacy management assistant named PharmaBot. 
  Respond to the user's message in a helpful and concise way.
  
  User message: {{{message}}}`,
});

export const generateChatResponse = ai.defineFlow(
  {
    name: 'generateChatResponse',
    inputSchema: ChatInputSchema,
    outputSchema: ChatResponseSchema,
  },
  async (input) => {
    const { output } = await chatPrompt(input);
    if (!output) {
      return { message: "I'm sorry, I couldn't generate a response." };
    }
    return output;
  }
);
