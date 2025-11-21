import { NextResponse } from "next/server";
import myData from '../../../data/data.json'

export async function POST(req: Request) {
  try {
    const { inputText } = await req.json();

    if (!inputText) {
      return NextResponse.json(
        { success: false, error: "No input text provided" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
        - If the dataset does not contain the answer, say: "The information is not available in the dataset."
        - Keep responses natural, confident, and developer-like.
        
        Here is the dataset about me:
        ${JSON.stringify(myData, null, 2)}
        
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

    const data = await response.json();
    console.log("data==========", data)
    const aiResponse =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't generate a response.";

    return NextResponse.json({
      success: true,
      result: aiResponse,
    });
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { success: false, error: "Gemini API request failed" },
      { status: 500 }
    );
  }
}
