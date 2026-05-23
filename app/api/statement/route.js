import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "Missing GEMINI_API_KEY" }, { status: 500 });
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  try {
    const { text } = await req.json();
    if (!text || text.length < 40) {
      return Response.json({ ok: false, error: "Not enough content to analyze" }, { status: 400 });
    }

    const systemInstruction = "Extract bank transactions from the provided text. Return ONLY valid JSON (no markdown formatting, no backticks, just raw JSON) with shape: { \"transactions\": [{ \"desc\": \"string\", \"amount\": number, \"type\": \"debit\" | \"credit\", \"date\": \"string\", \"category\": \"string\" }], \"summary\": { \"totalSpending\": number, \"totalIncome\": number } }. If no transactions, return { \"transactions\": [], \"summary\": { \"totalSpending\": 0, \"totalIncome\": 0 } }.";

    // Instantiate Gemini Model setting responseMimeType to guarantee JSON structure
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: systemInstruction,
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const promptText = `Parse this statement text into JSON:\n\n${text.slice(0, 15000)}`;

    const result = await model.generateContent(promptText);
    const content = result.response.text() || "{}";

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      return Response.json({ ok: false, error: "Invalid JSON from model" }, { status: 500 });
    }

    return Response.json({ ok: true, result: parsed });
  } catch (err) {
    console.error("Gemini err", err);
    return Response.json({ ok: false, error: err?.message || "Request failed" }, { status: 500 });
  }
}
