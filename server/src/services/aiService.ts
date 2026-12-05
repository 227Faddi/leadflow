import { ApiError, GoogleGenAI } from "@google/genai";
import type { Industry } from "@leadflow/shared";
import { env } from "../config/index.ts";
import { AppError } from "../utils/errors.ts";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

// Sends a prompt to Gemini and turns its errors into AppErrors the client can show
const generate = async (
  prompt: string,
  task: "message" | "insights"
): Promise<string> => {
  let text: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: env.CURRENT_MODEL,
      contents: prompt,
    });
    text = response.text;
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("Gemini API Error:", error.status, error.message);
      if (error.status === 429) {
        throw new AppError(
          "AI service rate limit exceeded. Please try again later.",
          429
        );
      }
      if (error.status === 503) {
        throw new AppError(
          "AI service is currently overloaded. Please try again later.",
          503
        );
      }
    }
    console.error(`Unexpected error generating ${task}:`, error);
    throw new AppError(`Failed to generate ${task}.`);
  }

  if (!text) {
    console.error(`Gemini returned no text for ${task}`);
    throw new AppError(`Failed to generate ${task}.`);
  }
  return text;
};

export const generateLeadMessage = (lead: {
  name: string;
  industry: Industry;
  location: string;
}) => {
  const prompt = `
      Write a short, friendly sales email for ${lead.name} in the ${lead.industry} industry located in ${lead.location}. Follow this structure:  
      1. **Structure Flow**:  
      - Subject line: Mention ${lead.industry} and ${lead.location} (e.g., "Boost Your [Industry] Success in [City]").  
      - Opening: Greet ${lead.name}, introduce [Your Company], and mention how you help ${lead.industry} businesses (include [service details]).  
      - Hook: Reference ${lead.location}’s ${lead.industry} scene and hint at a result like [insert result].  
      - CTA: Ask to schedule a call.  
      - Sign-off: Close with "[Your Full Name]".  
      2. **Rules**:  
      - Keep [bracketed placeholders] for user inputs.  
      - Stay under 100 words.
    `;

  return generate(prompt, "message");
};

export const generateInsights = (data: {
  industries: object[];
  statuses: object[];
}) => {
  const { industries, statuses } = data;
  const prompt = `
      Analyze the following lead analytics data and provide a summary of key trends and insights. 
      Focus on identifying lead distribution patterns across industries and statuses, as well as suggesting opportunities for improvement. 
      Please provide a concise 3-4 sentence summary highlighting important findings.
      **Strictly stay under 100 words.**
      **Data**: 
      - Industries: ${JSON.stringify(industries)} 
      - Statuses: ${JSON.stringify(statuses)}
    `;

  return generate(prompt, "insights");
};
