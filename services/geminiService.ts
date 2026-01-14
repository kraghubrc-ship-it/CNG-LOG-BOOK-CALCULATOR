import { GoogleGenAI } from "@google/genai";
import { InputState, CalculationData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartAnalysis = async (inputs: InputState, results: CalculationData): Promise<string> => {
  try {
    const prompt = `
      Act as a friendly, expert automotive financial advisor. 
      Analyze the following fuel savings data for a user in India.
      
      User Data:
      - Daily Travel: ${inputs.dailyDistance} km
      - Petrol Price: ₹${inputs.petrolPrice}/L, Mileage: ${inputs.petrolMileage} km/L
      - CNG Price: ₹${inputs.cngPrice}/kg, Mileage: ${inputs.cngMileage} km/kg
      - Calculated Monthly Savings: ₹${results.monthlySavings.toFixed(2)}
      - Calculated Yearly Savings: ₹${results.yearlySavings.toFixed(2)}
      
      Task:
      1. Provide a witty 1-sentence summary of their potential savings (or loss).
      2. If savings are positive, explain what they could buy with the yearly savings (e.g., "That's enough for a new smartphone!").
      3. Give 3 short, practical bullet points on how to maximize fuel efficiency for CNG vehicles.
      
      Keep the tone encouraging and professional but conversational. Markdown format.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Could not generate analysis at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the AI brain right now. Please try again later.";
  }
};