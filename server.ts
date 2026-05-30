import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client (safe check in case API key is missing during cold bootstraps)
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Warning: GEMINI_API_KEY environment variable is not set!");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY_FOR_BUILD",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Map of category names in Kurdish and English for highly targeted Gemini prompt
const categoryPrompts: Record<string, { en: string; ku: string }> = {
  tajweed: {
    en: "Tajweed rules of the Holy Quran, such as Noon Sakinah, Meem Sakinah, Madd rules, Qalqalah, Izhar, Idgham, or correct pronunciation guidelines",
    ku: "یاساکانی تەجویدی قورئانی پیرۆز، وەک حوکمەکانی نوونی ساکین، میمی ساکین، مەدەکان، قەڵقەڵە، ئاشکراکردن (إظهار)، تێهەلکێشکردن (إدغام)، یان شێوازی خوێندنەوەی دروست",
  },
  names_of_allah: {
    en: "The beautiful Names of Allah (Asma-ul-Husna), their profound meanings, textual evidence, or theological implications",
    ku: "ناوە پیرۆز و دڵڕفێنەکانی خودای میهرەبان (ئەسماولحوسنا)، مانا قووڵەکانیان، یان بەڵگە و کاریگەری بڕوادارییان",
  },
  battles: {
    en: "Major battles of Islamic history during the Prophet Muhammad (PBUH) era and the Rightly Guided Caliphs, such as Badr, Uhud, Khandaq, Hunayn, Yarmouk, or Qadissiyah",
    ku: "غەزوا وبەسەرهات و جەنگە گەورەکانی مێژووی ئیسلام لە سەردەمی پێغەمبەر (د.خ) و خەلیفەکانی ڕاشدین، وەک بەدر، ئوحود، خەندەق، حونەین، یەرمووک، یان قادسیە",
  },
  sahaba: {
    en: "The Companions of the Prophet (Sahabah), their biographies, unique merits, sacrifices, quotes, or historical roles in spreading Islam",
    ku: "ژیاننامە، فەزڵ، قوربانیدان و مێژووی هاوەڵانی بەڕێزی پێغەمبەری خودا (د.خ)، وەک ئەبوبەکر، عومەر، عوسمان، عەلی، یان سەرکردە و موسڵمانە خۆنەویستەکان",
  },
  prophets: {
    en: "Stories of the prophets in Islam from Adam to Muhammad (PBUH), their nations, divine miracles, and the lessons from their struggles",
    ku: "چیرۆک، پەند، کارامەیی و پەرجووی (معجزة) پێغەمبەرانی خودا لە حەزرەتی ئادەمەوە تا دوایەمین پێغەمبەر موحەممەد (د.خ)",
  },
  quran: {
    en: "General knowledge about the Holy Quran, Surahs, Ayahs, revelation events (Asbab al-Nuzul), Makki and Madani chapters, or central Quranic guidance",
    ku: "زانیاری گشتی دەربارەی قورئانی پیرۆز، ناوەڕۆکی سورەتەکان، هۆکاری دابەزینی ئایەتەکان، جیاوازی سورەتە مەککی و مەدەنییەکان",
  },
};

// API: Generate questions dynamically using Gemini API in the requested language
app.post("/api/generate-questions", async (req, res) => {
  const { categoryId, quantity = 5, lang = "ku" } = req.body;

  if (!categoryId || !categoryPrompts[categoryId]) {
    return res.status(400).json({ error: "Invalid or missing categoryId." });
  }

  const categoryInfo = categoryPrompts[categoryId];
  const numQuestions = Math.min(Math.max(Number(quantity), 1), 10); // clamp quantity to 1-10

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is missing. Please set it in Settings > Secrets.",
      });
    }

    const ai = getAiClient();
    
    // Set language instructions depending on selected language
    let langInstruction = "";
    if (lang === "ar") {
      langInstruction = `
1. You are an expert Islamic scholar and a native Arabic speaker.
2. Every question and all its parts must be written in beautiful, clear, grammatically correct classical Arabic (Fusha - الفصحى).
3. The explanation MUST be in clear classical Arabic, citing authentic historical references or theological rationale.
`;
    } else if (lang === "en") {
      langInstruction = `
1. You are an expert Islamic scholar and a fluent English speaker.
2. Every question and all its parts must be written in professional, clear, grammatically perfect English.
3. The explanation MUST be in clear, educational English, explaining why the answer is correct or providing helpful context.
`;
    } else {
      langInstruction = `
1. You are an expert Islamic scholar and a native Kurdish (Sorani Kurdish) teacher.
2. Every question and all its parts must be written in beautiful, clear, grammatically correct Syrian/Iraqi Sorani Kurdish (using Arabic-Kurdish alphabet, likeە,ێ,ۆ,ڕ,ڵ,ڤ,چ,پ,ژ,گ).
3. The explanation MUST be in clear Sorani Kurdish, explaining why the answer is correct or providing helpful historical background.
`;
    }

    const prompt = `You are an expert Islamic system generator.
Your task is to generate ${numQuestions} high-quality, authentic, and historically accurate multiple-choice quiz questions for the category containing: "${categoryInfo.en}" (${categoryInfo.ku}).

Strict Rules:
${langInstruction}
4. The questions must be factual, accurate, and aligned with orthodox Islamic history and teachings.
5. Every question must have exactly 4 choices in the 'options' array.
6. Set 'correctIndex' to the correct index in the 'options' array (0, 1, 2, or 3).
7. Return the response as a JSON array of questions according to the specified schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: `List of generated ${lang} Islamic questions`,
          items: {
            type: Type.OBJECT,
            properties: {
              questionText: {
                type: Type.STRING,
                description: `The text of the quiz question in the target language: ${lang}.`,
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: `Exactly 4 options in the target language: ${lang} representing possible answers.`,
              },
              correctIndex: {
                type: Type.INTEGER,
                description: "The 0-based index of the correct answer (from 0 to 3).",
              },
              explanation: {
                type: Type.STRING,
                description: `Short educational explanation of the correct answer in the target language: ${lang}.`,
              },
            },
            required: ["questionText", "options", "correctIndex", "explanation"],
          },
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text returned from Gemini API");
    }

    const questions = JSON.parse(responseText.trim());
    
    // Inject dynamic id and categoryId
    const mappedQuestions = questions.map((q: any, i: number) => ({
      ...q,
      id: `generated_${categoryId}_${Date.now()}_${i}`,
      categoryId,
      isUserAdded: true, // Marked to distinguish it
    }));

    res.json({ questions: mappedQuestions });
  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    res.status(500).json({
      error: "Failed to generate questions using Gemini AI model.",
      details: err.message,
    });
  }
});

// Configure Vite middleware or serve static files based on environment
if (process.env.NODE_ENV !== "production") {
  const startDev = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[Development] Server running on http://localhost:${PORT}`);
    });
  };
  startDev();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Production] Server running on http://localhost:${PORT}`);
  });
}
