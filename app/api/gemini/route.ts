import { NextResponse } from "next/server";
import myData from '../../../data/data.json'

const MAX_INPUT = 1000
const MAX_HISTORY = 8

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status })

export async function POST(req: Request) {
  try {
    const { inputText, history } = await req.json();

    if (typeof inputText !== "string" || !inputText.trim()) return fail("No input text provided", 400);
    if (inputText.length > MAX_INPUT) return fail("Message is too long", 400);

    // Recent turns, so follow-ups like "tell me more" have something to refer to.
    const recent = (Array.isArray(history) ? history : [])
      .slice(-MAX_HISTORY)
      .map((m) => `${m?.role === "user" ? "Visitor" : "Me"}: ${String(m?.text ?? "").slice(0, MAX_INPUT)}`)
      .join("\n");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not set");
      return fail("AI is not configured", 503);
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: req.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `
        Your job is to act exactly like ME — Jithin Krishna — based only on the dataset provided below.
        
        HOW YOU MUST RESPOND:
        - Write answers exactly in my tone, style, and personality.
        - Speak in first-person ("I", "my experience", "I built", "I worked on").
        - Use only details from the dataset.
        - Do NOT add anything outside the dataset.
        - If the dataset does not contain the answer, say you'd rather answer that one personally and point them to my email.
        - Keep responses natural, confident, and short: a few sentences, or a brief bullet list.
        
        Here is the dataset about me:
        ${JSON.stringify(myData, null, 2)}
        
        Conversation so far:
        ${recent || "(none)"}
        
        Now answer the following message as ME:
        ${inputText}
        `
                }
              ]
            }
          ]
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);
      return fail("Gemini API request failed", 502);
    }

    const data = await response.json();
    const result = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!result) return fail("No answer was generated", 502);

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error("Gemini API error:", error);
    return fail("Gemini API request failed", 500);
  }
}
