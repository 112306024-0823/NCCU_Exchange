
import { GoogleGenAI, Type } from "@google/genai";
import { ExchangeReport } from "../types";

export const summarizeReports = async (reports: ExchangeReport[]) => {
  // Always use a named parameter for the API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const reportsText = reports.map(r => 
    `University: ${r.universityName}\nCountry: ${r.country}\nCost: ${r.cost}\nHousing: ${r.housing}\nVisa: ${r.visaProcess}\nCourses: ${r.courses.join(", ")}\nSummary: ${r.summary}\nFull Content: ${r.content}`
  ).join("\n\n---\n\n");

  const prompt = `
    Compare and summarize the following exchange reports for a student. 
    Highlight key differences in:
    1. Financial burden
    2. Academic difficulty
    3. Life quality/Housing
    4. Visa complexity
    Provide a final recommendation based on these reports.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      // contents should be a Content object with a parts array for multiple pieces of text
      contents: { parts: [{ text: prompt }, { text: reportsText }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            comparisonTable: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  analysis: { type: Type.STRING }
                },
                required: ["category", "analysis"]
              }
            },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendation: { type: Type.STRING }
          },
          required: ["comparisonTable", "pros", "cons", "recommendation"]
        }
      }
    });
    
    // response.text is a property, not a method
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};

export const getRelatedInfo = async (bookmarks: ExchangeReport[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const userContext = bookmarks.map(b => `${b.universityName} (${b.country})`).join(", ");
    
    const prompt = `Based on the student's interest in ${userContext}, provide 3-5 high-level tips or trending information for these locations or exchange students in general. Focus on things like:
    - Recent visa policy changes
    - Currency trends
    - Scholarship opportunities (e.g. Erasmus, JASSO)
    Return the response in a structured Markdown format with headings.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });

        // Extract grounding URLs as required by guidelines when using googleSearch
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const urls = groundingChunks
            .map((chunk: any) => chunk.web?.uri)
            .filter((uri: any): uri is string => typeof uri === 'string');

        return {
            text: response.text || "No information found.",
            urls: Array.from(new Set(urls)) // Unique URLs
        };
    } catch (error) {
        console.error("Gemini Search Error:", error);
        return { text: "無法獲取相關資訊，請稍後再試。", urls: [] };
    }
}
