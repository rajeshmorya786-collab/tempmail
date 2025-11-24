import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Email } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

const emailSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING, description: "The subject line of the email" },
    senderName: { type: Type.STRING, description: "Full name of the sender" },
    senderEmail: { type: Type.STRING, description: "Email address of the sender" },
    body: { type: Type.STRING, description: "The full body content of the email, formatted with basic HTML tags (<p>, <br>, <strong>, <ul>, <li>, etc.) for readability." },
    preview: { type: Type.STRING, description: "A short 1-sentence preview of the email content" },
  },
  required: ["subject", "senderName", "senderEmail", "body", "preview"],
};

export const GeminiService = {
  /**
   * Generates a synthetic incoming email based on a user prompt/scenario.
   */
  async generateIncomingEmail(scenario: string): Promise<Partial<Email>> {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate a realistic incoming email based on the following scenario: "${scenario}". 
                   The email should look authentic. Return a JSON object.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: emailSchema,
          systemInstruction: "You are a sophisticated data generator engine designed to create realistic email datasets for testing applications.",
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      return JSON.parse(text) as Partial<Email>;
    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw error;
    }
  },

  /**
   * Generates a response from a "recipient" after the user "sends" an email.
   * Simulates a two-way conversation.
   */
  async generateAutoReply(originalSubject: string, originalBody: string, recipientEmail: string): Promise<Partial<Email>> {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `You are the owner of the email address "${recipientEmail}". 
                   Your name is implied by this email (e.g. if it is bob.smith@company.com, you are Bob Smith).
                   You just received an email with Subject: "${originalSubject}" and Body: "${originalBody}".
                   Generate a realistic reply to this email in JSON format.
                   The senderName should be your name.
                   The senderEmail should be "${recipientEmail}".`,
        config: {
          responseMimeType: "application/json",
          responseSchema: emailSchema,
          systemInstruction: "You are simulating a human (or automated system) replying to an email. Keep the tone consistent with the context.",
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");

      return JSON.parse(text) as Partial<Email>;
    } catch (error) {
      console.error("Gemini Reply Generation Error:", error);
      throw error;
    }
  },

  /**
   * Helps the user draft an email content.
   */
  async draftEmailContent(topic: string, tone: 'professional' | 'casual' | 'urgent'): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Write a ${tone} email body about: ${topic}. Keep it concise and formatted with simple HTML (<p>, <br>). Do not include subject line or headers, just the body.`,
      });
      return response.text || "";
    } catch (error) {
      console.error("Gemini Draft Error:", error);
      return "";
    }
  }
};