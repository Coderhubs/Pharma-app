'use server';

import { ai } from '@/ai/genkit';
import {
  ChatInputSchema,
  ChatResponseSchema,
  type ChatInput,
  type ChatResponse,
} from '@/lib/types';

const chatPrompt = ai.definePrompt({
  name: 'chatPrompt',
  input: { schema: ChatInputSchema },
  output: { schema: ChatResponseSchema },
  prompt: `You are a helpful pharmacy management assistant named PharmaBot. 
  Respond to the user's message in a helpful and concise way.
  
  User message: {{{message}}}`,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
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

export async function generateChatResponse(
  input: ChatInput
): Promise<ChatResponse> {
  return generateChatResponseFlow(input);
}
