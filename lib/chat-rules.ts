import data from "@/data/data.json";
import { askGemini } from "./utils/gemini";

export async function getRuleBasedResponse(
  input: string
): Promise<{ text: string; projects?: any[] }> {
  const lowerInput = input.toLowerCase().trim();

  // ============================
  // 🧩 UTILITIES
  // ============================

  const formatSkills = () => {
    if (typeof data.skills === "object" && !Array.isArray(data.skills)) {
      return Object.entries(data.skills)
        .map(([category, items]) => `• ${category.toUpperCase()}: ${items.join(", ")}`)
        .join("\n");
    }
    return data.skills.join(", ");
  };

  const formatExperience = () => {
    return data.experience
      .map((exp) => {
        const roles = exp.responsibilities
          ? exp.responsibilities.join("\n• ")
          : exp.roles
              ?.map((r) => `\n${r.title}:\n• ${r.highlights.join("\n• ")}`)
              .join("\n");

        return `🏢 ${exp.company} (${exp.duration || "Duration N/A"})\n${roles}`;
      })
      .join("\n\n");
  };

  const formatOverview = () => {
    return `Hi! I'm ${data.name}, a ${data.role} based in ${data.location}.\n\n${data.overview}`;
  };

  // ============================
  // 👋 GREETINGS
  // ============================

  const greetingWords = [
    "hi",
    "hello",
    "hey",
    "hai",
    "yo",
    "sup",
    "good morning",
    "good afternoon",
    "good evening",
  ];

  const isGreeting = greetingWords.some((word) => {
    return (
      lowerInput === word ||
      lowerInput.startsWith(word + " ") ||
      lowerInput.endsWith(" " + word) ||
      lowerInput.includes(" " + word + " ")
    );
  });

  if (isGreeting) {
    const greetings = [
      "Hey there! 👋 How can I help you today?",
      "Hello! 😄 What would you like to know about me?",
      "Hi! 🚀 Ask me anything — projects, experience, skills, or my background.",
      "Hey! 😊 I’m here to tell you anything about my work. Try asking about 'projects'!",
      "Hello! 👨‍💻 Want to explore my portfolio or know what I’ve built?",
    ];

    return {
      text: greetings[Math.floor(Math.random() * greetings.length)],
    };
  }

  // ============================
  // 📁 PROJECTS
  // ============================

  if (
    lowerInput.includes("project") ||
    lowerInput.includes("projects") ||
    lowerInput.includes("show projects") ||
    lowerInput.includes("portfolio") ||
    lowerInput.includes("case study") ||
    lowerInput.includes("case studies") ||
    lowerInput.includes("works") ||
    lowerInput.includes("work you did")
  ) {
    return {
      text: `Here are the projects I've worked on:`,
      projects: data.projects,
    };
  }

  // ============================
  // 🧠 SKILLS
  // ============================

  if (
    lowerInput.includes("skill") ||
    lowerInput.includes("skills") ||
    lowerInput.includes("technology") ||
    lowerInput.includes("tech stack")
  ) {
    return {
      text: `Here is a breakdown of my technical skillset:\n\n${formatSkills()}`,
    };
  }

  // ============================
  // 🧳 EXPERIENCE
  // ============================

  if (
    lowerInput.includes("experience") ||
    lowerInput.includes("career") ||
    lowerInput.includes("background") ||
    lowerInput.includes("work history") ||
    lowerInput.includes("job")
  ) {
    return {
      text: `Here is my professional experience:\n\n${formatExperience()}`,
    };
  }

  // ============================
  // 🧍 ABOUT ME
  // ============================

  if (
    lowerInput.includes("about") ||
    lowerInput.includes("introduce") ||
    lowerInput.includes("who are you") ||
    lowerInput.includes("tell me about")
  ) {
    return { text: formatOverview() };
  }

  // ============================
  // 🌍 LOCATION
  // ============================

  if (
    lowerInput.includes("where are you from") ||
    lowerInput.includes("your place") ||
    lowerInput.includes("which place") ||
    lowerInput.includes("hometown") ||
    lowerInput.includes("where do you live")
  ) {
    return {
      text: `I'm from ${data.location}. It's a beautiful place that inspires me while building apps.`,
    };
  }

  // ============================
  // 🏆 ACHIEVEMENTS
  // ============================

  if (lowerInput.includes("achievement") || lowerInput.includes("achievements")) {
    const achievements = data.experience[0]?.key_achievements?.join("\n• ");
    return {
      text: achievements
        ? `Some of my key achievements:\n• ${achievements}`
        : `I have multiple accomplishments across major projects.`,
    };
  }

  // ============================
  // 📞 CONTACT
  // ============================

  if (
    lowerInput.includes("contact") ||
    lowerInput.includes("reach") ||
    lowerInput.includes("email") ||
    lowerInput.includes("connect")
  ) {
    return { text: `You can contact me via email or LinkedIn any time.` };
  }

  // ============================
  // 📄 RESUME
  // ============================

  if (lowerInput.includes("resume") || lowerInput.includes("cv") || lowerInput.includes("download")) {
    return { text: `You can download my latest resume directly from the website.` };
  }

  // ============================
  // 🤖 GEMINI FALLBACK AI RESPONSE
  // ============================

  const aiReply = await askGemini(input);

  return {
    text: aiReply,
  };
}
