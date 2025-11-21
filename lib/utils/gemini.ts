// utils/gemini.ts

export async function askGemini(prompt: string): Promise<string> {
  try {
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputText: prompt }),
    });

    const data = await res.json();

    if (!data.success) {
      return "I'm having trouble generating a response right now.";
    }

    return data.result || "I couldn't think of a response!";
  } catch (err) {
    console.error("Gemini error:", err);
    return "Something went wrong while generating AI response.";
  }
}
