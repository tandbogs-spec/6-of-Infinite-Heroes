import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Gemini AI SDK with User-Agent for AI Studio telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// --- API ENDPOINTS FOR GEMINI ---

// 1. Analyze script to extract Hero description
app.post("/api/gemini/analyze-script", async (req, res) => {
  try {
    const { script } = req.body;
    if (!script) {
      return res.status(400).json({ error: "Script is required" });
    }
    const prompt = `Analyze this script. Extract the physical description of the MAIN HERO.
    SCRIPT: "${script.substring(0, 1000)}..."
    OUTPUT: A concise visual description (approx 30 words). Focus on hair, clothes, age, gender. NO NAME, JUST VISUALS.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ text: response.text?.trim() || "A brave protagonist" });
  } catch (err: any) {
    console.error("Error in analyze-script:", err);
    res.status(500).json({ error: String(err) });
  }
});

// 2. Generate Story Beat
app.post("/api/gemini/generate-beat", async (req, res) => {
  try {
    const {
      pageNum,
      pageCount,
      historyText,
      heroName,
      friendName,
      friendInstruction,
      heroDesc,
      friendDesc,
      coreDriver,
      seriesContext,
      scriptContext,
      instruction,
      isDecisionPage,
      isFinalPage
    } = req.body;

    const cleanHeroDesc = (heroDesc && !heroDesc.includes("nie powiodła się") && !heroDesc.includes("analizowanie")) 
      ? heroDesc 
      : "A hero matching the story's aesthetic";
    const cleanFriendDesc = (friendDesc && !friendDesc.includes("nie powiodła się") && !friendDesc.includes("analizowanie")) 
      ? friendDesc 
      : "A brave companion matching the story's aesthetic";

    const finalInstruction = instruction || `Continue the story. GENERATE TRILINGUAL TEXT (PL, FR, EN). ${coreDriver} ${seriesContext} ${scriptContext}`;

    const prompt = `
You are a comic writer. BEAT ${pageNum} of ${pageCount}.
${coreDriver}

CHARACTERS:
- HERO: Name: "${heroName}". Physical & Visual description: ${cleanHeroDesc}.
- CO-STAR: Name: "${friendName}". Presence: ${friendInstruction}. Physical & Visual description: ${cleanFriendDesc}.

PREVIOUS:
${historyText ? historyText : "Start the adventure."}

INSTRUCTION: ${finalInstruction}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption_pl: { type: Type.STRING, description: "Polish caption of the comic frame/page (do not prefix with 'Caption:' or 'Kadr:')" },
            caption_fr: { type: Type.STRING, description: "French caption of the comic frame/page" },
            caption_en: { type: Type.STRING, description: "English caption of the comic frame/page" },
            dialogue_pl: { type: Type.STRING, description: "Polish dialogue text or leave blank if none" },
            dialogue_fr: { type: Type.STRING, description: "French dialogue text or leave blank if none" },
            dialogue_en: { type: Type.STRING, description: "English dialogue text or leave blank if none" },
            scene: { type: Type.STRING, description: "Detailed visual description in English for image generator. Explicitly mention character names of who is in the panel." },
            focus_char: { 
              type: Type.STRING, 
              description: "Focus character who should be featured, must be either 'hero' or 'friend' or 'other'" 
            },
            choices_pl: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of Polish choice options (exactly 2 options if isDecisionPage is true, otherwise empty array)"
            },
            choices_fr: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of French choice options (exactly 2 options if isDecisionPage is true, otherwise empty array)"
            },
            choices_en: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of English choice options (exactly 2 options if isDecisionPage is true, otherwise empty array)"
            }
          },
          required: [
            "caption_pl", "caption_fr", "caption_en",
            "dialogue_pl", "dialogue_fr", "dialogue_en",
            "scene", "focus_char"
          ]
        }
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error in generate-beat:", err);
    res.status(500).json({ error: String(err) });
  }
});

// 2.5. Analyze uploaded character image (Gnome / Ostrich sketches etc.)
app.post("/api/gemini/analyze-character", async (req, res) => {
  try {
    const { base64, mimeType } = req.body;
    if (!base64) {
      return res.status(400).json({ error: "Image is required" });
    }
    const prompt = `Analyze this character image. Provide a highly accurate, brief visual description of the character (around 30-40 words) for an image generator prompt. Identify species or creatures (e.g. gnome, dwarf, bird, human, robot). Describe clothing, posture, and accessories. Crucially, detect and describe the artistic medium/style (e.g. "detailed black and white hand-drawn ink engraving/sketch on beige canvas, fine hatching lines, classic storybook style" or "colorful cartoon style"). DO NOT use names, focus only on visual/style traits.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: prompt },
        { inlineData: { mimeType: mimeType || 'image/jpeg', data: base64 } }
      ]
    });

    res.json({ text: response.text?.trim() || "A hand-drawn black and white character sketch" });
  } catch (err: any) {
    console.error("Error in analyze-character:", err);
    res.status(500).json({ error: String(err) });
  }
});

// 3. Generate Persona (character sheet image)
app.post("/api/gemini/generate-persona", async (req, res) => {
  try {
    const { desc, selectedGenre } = req.body;
    const style = selectedGenre === 'Własny' ? "Modern American comic book art" : `${selectedGenre} comic`;
    
    // Using gemini-2.5-flash-image for character generation
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { text: `STYLE: Masterpiece ${style} character sheet, detailed ink, neutral background. FULL BODY. Character: ${desc}` },
      config: { imageConfig: { aspectRatio: '1:1' } }
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData?.data) {
      return res.json({
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType,
        desc
      });
    }

    throw new Error("Failed to generate character image in model response");
  } catch (err: any) {
    console.error("Error in generate-persona:", err);
    res.status(500).json({ error: String(err) });
  }
});

// 4. Generate Comic Panel Image
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const {
      type,
      timePeriod,
      selectedGenre,
      selectedAgeRange,
      heroName,
      friendName,
      heroBase64,
      heroMimeType,
      heroDesc,
      friendBase64,
      friendMimeType,
      scene,
      promptText
    } = req.body;

    if (type === 'text_only') {
      return res.json({ imageUrl: 'TEXT_ONLY_MODE' });
    }

    const parts: any[] = [];

    // Provide extremely clear reference guidelines to the image generator model
    if (heroBase64) {
      parts.push({ text: `[CRITICAL CHARACTER LIKENESS INSTRUCTION]
REFERENCE IMAGE 1 is the EXACT visual reference for the protagonist: "${heroName || "Hero"}".
You MUST carefully analyze and duplicate this character's hair style, hair color, skin tone, clothing items, age, facial features, and the precise hand-drawn draft/line-art sketching style or medium. Do not invent a generic figure. Your output is a continuation panel featuring this exact protagonist. Keep facial geometry and outline style fully consistent.\n` });
      parts.push({
        inlineData: {
          mimeType: heroMimeType || 'image/jpeg',
          data: heroBase64
        }
      });
    }
    if (friendBase64) {
      parts.push({ text: `[CRITICAL CHARACTER LIKENESS INSTRUCTION]
REFERENCE IMAGE 2 is the EXACT visual reference for the helper/co-star: "${friendName || "Companion"}".
You MUST analyze and duplicate their appearance, clothing, colors, line art detail, and species/traits identically in the new scene. Keep them fully recognizable.\n` });
      parts.push({
        inlineData: {
          mimeType: friendMimeType || 'image/jpeg',
          data: friendBase64
        }
      });
    }

    parts.push({ text: `ACTION & INSTRUCTION FOR THE NEW SCENE:
Using the visual style and characters from REFERENCE IMAGE 1 and REFERENCE IMAGE 2 above, generate a new single panel illustrating this scene:
${promptText}` });

    // Use high-quality image model gemini-2.5-flash-image
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: parts },
      config: {
        imageConfig: {
          aspectRatio: '3:4'
        }
      }
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData?.data) {
      return res.json({
        imageUrl: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
      });
    }

    throw new Error("No image data generated by the model");
  } catch (err: any) {
    console.error("Error in generate-image:", err);
    res.status(500).json({ error: String(err) });
  }
});

// 5. Translate title to French & English
app.post("/api/gemini/translate-title", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }
    const prompt = `Translate this comic title to French and English. Keep it punchy. Input: "${title}" Output JSON: { "fr": "...", "en": "..." }`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error in translate-title:", err);
    res.status(500).json({ error: String(err) });
  }
});

// --- VITE MIDDLEWARE SETUP ---

async function setupAndStart() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to port 3000 and interface 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupAndStart().catch((err) => {
  console.error("Failed to start server:", err);
});
