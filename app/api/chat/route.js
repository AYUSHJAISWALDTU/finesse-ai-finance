import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "Missing GEMINI_API_KEY" }, { status: 500 });
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  try {
    const { message, context } = await req.json();
    if (!message) return Response.json({ ok: false, error: "Missing message" }, { status: 400 });

    const systemInstruction = "You are a helpful personal finance analyst. Answer concisely, use INR amounts when possible, and avoid legal/financial advice disclaimers unless asked. If you need data you don’t have, ask a short clarifying question.";
    
    // Instantiate the model and set the system instruction 
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash", 
      systemInstruction: systemInstruction 
    });

    const promptText = context
      ? `Context data for context:\n${context}\n\nUser Question: ${message}`
      : message;

    const result = await model.generateContent(promptText);
    const content = result.response.text() || "";
    
    return Response.json({ ok: true, content });
  } catch (err) {
    console.error("Gemini err", err);
    return Response.json({ ok: false, error: err?.message || "Request failed" }, { status: 500 });
  }
}
