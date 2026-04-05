import { Hono } from 'hono';
import { streamText, convertToModelMessages } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import catchAsync from '../utils/catchAsync.ts';
import ApiError from '../utils/ApiError.ts';

const aiRoutes = new Hono();

aiRoutes.post('/chat', catchAsync(async (c) => {
  const body = await c.req.json();
  const { messages } = body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    throw new ApiError(400, 'Messages array is required and must not be empty');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_google_api_key_here') {
    throw new ApiError(500, 'GEMINI_API_KEY is not configured. Please set a valid API key in .env');
  }

  const google = createGoogleGenerativeAI({
    apiKey,
  });

  // Extract system prompt if present in messages
  const systemMessage = messages.find((m: any) => m.role === 'system');
  const systemPrompt = systemMessage ? (systemMessage.content || systemMessage.text) : undefined;
  
  // Filter out the system message from the history passed to convertToModelMessages
  const historyMessages = messages.filter((m: any) => m.role !== 'system');

  // Convert UI messages (with id, parts, etc.) to ModelMessages (role + content only)
  const modelMessages = await convertToModelMessages(historyMessages);
  
  const result = streamText({
    model: google('gemini-2.5-flash'),
    system: (systemPrompt || "") + "\n\nCRITICAL: You MUST output a JSON object with the requested keys. Do not wrap it in another object. Be concise (max 3000 chars).",
    messages: modelMessages,
    temperature: 0.1,
    maxOutputTokens: 8192,
  });

  return result.toUIMessageStreamResponse();
}));

export default aiRoutes;
