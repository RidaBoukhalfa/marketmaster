import { GoogleGenAI } from "@google/genai";
import { Sale, Item } from "./types";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_API_KEY || "",
});

export const getSalesInsights = async (sales: Sale[], items: Item[]) => {
  if (sales.length === 0) {
    return "No sales data available for analysis.";
  }

  const totalRevenue = sales.reduce((sum, s) => sum + s.amount, 0).toFixed(2);

  const prompt = `
Analyze the following sales and inventory data for a marketplace:

Current Inventory Count: ${items.length}
Total Sales Records: ${sales.length}
Total Revenue: $${totalRevenue}

Sales List:
${sales.map(s => `- ${s.itemName} sold by ${s.sellerName} for $${s.amount}`).join("\n")}

Provide a concise 3-sentence business insight summary including performance highlights and areas of improvement.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI Insights temporarily unavailable.";
  }
};
