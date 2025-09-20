import { GoogleGenerativeAI } from "@google/generative-ai";

// Prefer Vite env; fallback to provided key (updated)
const apiKey = (import.meta as any)?.env?.VITE_GEMINI_API_KEY || "AIzaSyDbmnxndQpZpQFSjX7ii5iZ4isf-q0wlVY";

export function getGenAI() {
  return new GoogleGenerativeAI(apiKey);
}

export function getModel(modelName: string = "gemini-2.0-flash-exp") {
  return getGenAI().getGenerativeModel({ model: modelName });
}

export async function generateWithRetry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; initialDelayMs?: number } = {}
): Promise<T> {
  const maxRetries = options.retries ?? 3;
  const initialDelayMs = options.initialDelayMs ?? 800;

  let attempt = 0;
  // Exponential backoff with jitter
  while (true) {
    try {
      return await fn();
    } catch (error: any) {
      attempt += 1;
      const isRateLimited =
        error?.status === 429 ||
        error?.code === 429 ||
        (typeof error?.message === 'string' && error.message.includes('429')) ||
        (typeof error?.message === 'string' && error.message.includes('RATE_LIMIT_EXCEEDED'));

      if (!isRateLimited || attempt > maxRetries) {
        throw error;
      }

      const delay = Math.round(initialDelayMs * Math.pow(2, attempt - 1) * (1 + Math.random() * 0.25));
      await new Promise((res) => setTimeout(res, delay));
    }
  }
}

export interface ConversationContext {
  doctors: any[];
  appointments: any[];
  currentUser: any;
}

const SYSTEM_PROMPT = `You are a helpful medical appointment booking assistant. 
You have access to the following information:
- List of doctors and their specializations
- Available appointment slots
- Current user's information

Please help users book appointments by:
1. Understanding their medical needs
2. Recommending appropriate doctors
3. Finding suitable time slots
4. Confirming appointment details

Keep responses concise and relevant. Always verify availability before confirming appointments.`;

export async function getGeminiResponse(
  userInput: string,
  context: ConversationContext
) {
  const model = getModel("gemini-2.0-flash-exp");

  const prompt = `
    ${SYSTEM_PROMPT}
    
    Current context:
    Doctors available: ${JSON.stringify(context.doctors)}
    User: ${JSON.stringify(context.currentUser)}
    Existing appointments: ${JSON.stringify(context.appointments)}
    
    User input: ${userInput}
    
    Please provide a helpful response to assist with the appointment booking process.
  `;

  try {
    const result = await generateWithRetry(() => model.generateContent(prompt));
    const response = await (result as any).response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return "I apologize, but I'm having trouble processing your request. Please try again.";
  }
}