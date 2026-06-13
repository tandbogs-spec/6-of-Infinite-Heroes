
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { DEFAULT_PAGE_COUNT, INITIAL_PAGES, BATCH_SIZE, DECISION_PAGES, GENRES, TONES, AGE_RANGES, ComicFace, Beat, Persona, TrilingualText, LangCode, SeriesSaveData, EXPORT_FORMATS, ExportSettings } from './types';
import { Setup } from './Setup';
import { Book } from './Book';
import { useApiKey } from './useApiKey';
import { ApiKeyDialog } from './ApiKeyDialog';

// --- OFF-LINE STORY GENERATION FALLBACKS ---
const getOfflineBeats = (genre: string, totalPages: number, scriptText: string, heroName: string, friendName: string): Beat[] => {
    const beats: Beat[] = [];
    const cleanScript = scriptText.trim();

    if (cleanScript) {
        let parts: string[] = [];
        if (cleanScript.includes('---')) {
            parts = cleanScript.split('---').map(p => p.trim()).filter(Boolean);
        } else {
            const splitLines = cleanScript.split(/\n+/).map(l => l.trim()).filter(Boolean);
            parts = splitLines;
        }

        if (parts.length === 0) {
            parts = ["Nasza niesamowita historia się rozpoczyna."];
        }

        for (let i = 1; i <= totalPages; i++) {
            const partIndex = Math.min(i - 1, parts.length - 1);
            let rawText = parts[partIndex] || "Ciąg dalszy niesamowitej przygody...";
            const cleanText = rawText.replace(/^(strona|page|panel|slajd|część)\s*\d+[\s-:]*/i, '').trim();

            beats.push({
                caption: {
                    pl: cleanText,
                    fr: `[Traduction] ${cleanText}`,
                    en: cleanText
                },
                dialogue: {
                    pl: "",
                    fr: "",
                    en: ""
                },
                scene: `${cleanText}. Comic book art style, vivid, detailed.`,
                focus_char: 'hero',
                choices: i === 2 || i === 4 ? [
                    { pl: "Idź w lewo", fr: "Allez à gauche", en: "Go left" },
                    { pl: "Idź w prawo", fr: "Allez à droite", en: "Go right" }
                ] : []
            });
        }
        return beats;
    }

    const genreLower = genre.toLowerCase();
    let templates = [
        {
            pl: "Nasz bohater staje w obliczu wielkiego wyzwania w tajemniczej krainie.",
            en: "Our hero faces a great challenge in a mysterious land.",
            scene: "A superhero standing heroic on a skyscraper overlooking a futuristic neo-noir city."
        },
        {
            pl: "Nagle pojawia się niespodziewana przeszkoda utrudniająca dalszą drogę.",
            en: "Suddenly, an unexpected obstacle appears blocking the path ahead.",
            scene: "A dark shadowy monster blockading a neon lighted street alley, dramatic lighting."
        },
        {
            pl: "Bohater musi podjąć kluczową decyzję, która zaważy na losach misji.",
            en: "The hero must make a pivotal decision that will affect the entire mission.",
            scene: "The protagonist looking intensely at two glowing choice pads, action comic."
        },
        {
            pl: "Dzięki odwadze i sprytowi udaje się pokonać wszelkie trudności!",
            en: "Thanks to courage and cleverness, all difficulties are overcome!",
            scene: "The spectacular final battle climax with energy blasts and sparks flying, epic comic panel."
        }
    ];

    if (genreLower.includes("fantasy") || genreLower.includes("miecz") || genreLower.includes("rysunkowe") || genreLower.includes("kreskówka")) {
        templates = [
            {
                pl: `${heroName} wyrusza z zamku w kierunku Zakazanego Lasu w poszukiwaniu prawdy.`,
                en: `${heroName} sets forth from the castle towards the Forbidden Forest in search of truth.`,
                scene: `Epic fantasy adventure. ${heroName} wielding a gleaming sword, dense mystical glowing forest background.`
            },
            {
                pl: `W głębi kniei drogę zachodzi potężna, pradawna bestia pilnująca skarbów.`,
                en: `Deep in the thicket, a powerful, ancient beast guarding treasures blocks the way.`,
                scene: `Giant mossy forest golem with glowing green eyes looking down at ${heroName}.`
            },
            {
                pl: `W krytycznym momencie pojawia się ${friendName}, oferując niespodziewaną pomoc!`,
                en: `At a critical junction, ${friendName} appears, offering unexpected assistance!`,
                scene: `${friendName} casting a defensive light spell, supporting ${heroName} in a misty cavern.`
            },
            {
                pl: `Zwycięstwo! Wspólnie zdobywają starożytny artefakt. Ciąg dalszy nastąpi...`,
                en: `Victory! Together they retrieve the ancient artifact. To be continued...`,
                scene: `${heroName} and ${friendName} holding a glowing golden chalice, cheering inside the ruins.`
            }
        ];
    } else if (genreLower.includes("horror")) {
        templates = [
            {
                pl: `${heroName} wchodzi do starego, opuszczonego domu na skraju miasteczka.`,
                en: `${heroName} enters an old, abandoned house on the edge of town.`,
                scene: `Creepy horror comic scene. ${heroName} holding a flickering flashlight in a dusty, dark Victorian hallway.`
            },
            {
                pl: `Nagle drzwi zatrzaskują się z hukiem! W cieniu mignęła dziwna sylwetka.`,
                en: `Suddenly, the door slams shut with a bang! A strange silhouette moves in the shadows.`,
                scene: `Spooky dark room, a shadowy entity with pale glowing eyes appearing behind a dirty window pane.`
            },
            {
                pl: `${friendName} słyszy krzyki z zewnątrz, ale czy odważy się wejść do środka?`,
                en: `${friendName} hears screams from outside, but will they dare to enter?`,
                scene: `${friendName} looking terrified, standing at the cracked front door of the spooky house.`
            },
            {
                pl: `Przetrwanie nocy będzie najtrudniejszą próbą ich życia. Ciąg dalszy nastąpi...`,
                en: `Surviving the night will be the hardest trial of their life. To be continued...`,
                scene: `A terrifying cliffhanger. The flashlight falls to the floor, showing a terrifying claw stretching, cinematic.`
            }
        ];
    } else if (genreLower.includes("cyberpunk") || genreLower.includes("sci-fi") || genreLower.includes("kosmicz") || genreLower.includes("post-apo")) {
        templates = [
            {
                pl: `${heroName} loguje się do sieci, aby zhakować serwery megakorporacji.`,
                en: `${heroName} logs into the net to hack the megacorporation servers.`,
                scene: `Cyberpunk hacker workspace. ${heroName} with glowing futuristic glasses typing on holographic terminals.`
            },
            {
                pl: `Alarm błyska na czerwono! Cyber-strażnicy namierzyli IP i odcięli wyjście.`,
                en: `The alarm flashes red! Cyber-guards have traced the IP and locked down the exit.`,
                scene: `Security drones and neon red flashing security barriers closing down a futuristic corridor.`
            },
            {
                pl: `${friendName} odpala program deszyfrujący, żeby dać im dodatkowe kilka sekund.`,
                en: `${friendName} launches the decryption tool to buy them a few extra seconds.`,
                scene: `${friendName} hacking intensely on a companion deck, sparks flying from the console.`
            },
            {
                pl: `Ucieczka w ostatniej chwili! Dane są bezpieczne, ale pościg trwa. To be continued...`,
                en: `Escape at the very last second! The data is secure, but the chase is on. To be continued...`,
                scene: `A futuristic hovering bike speeding away through neon rainy skyscrapers, cinematic view.`
            }
        ];
    }

    for (let i = 1; i <= totalPages; i++) {
        const templateIndex = (i - 1) % templates.length;
        const template = templates[templateIndex];
        const isFinal = (i === totalPages);
        const polishText = isFinal ? `${template.pl} CIĄG DALSZY NASTĄPI...` : template.pl;
        const englishText = isFinal ? `${template.en} TO BE CONTINUED...` : template.en;
        const isDecision = i === 2 || i === 4;

        beats.push({
            caption: {
                pl: polishText,
                fr: `[Traduction] ${polishText}`,
                en: englishText
            },
            dialogue: {
                pl: i % 2 === 0 ? "Musimy się spieszyć!" : "Co to było?!",
                fr: i % 2 === 0 ? "Nous devons nous dépêcher!" : "Qu'est-ce que c'était?!",
                en: i % 2 === 0 ? "We must hurry!" : "What was that?!"
            },
            scene: template.scene,
            focus_char: i % 2 === 1 ? 'hero' : 'friend',
            choices: isDecision ? [
                { pl: "Unikaj walki i uciekaj", fr: "Évitez le combat et fuyez", en: "Avoid combat and escape" },
                { pl: "Staw czoła zagrożeniu", fr: "Affrontez la menace", en: "Confront the threat" }
            ] : []
        });
    }

    return beats;
};

const App: React.FC = () => {
  // --- API Key Hook ---
  const { validateApiKey, setShowApiKeyDialog, showApiKeyDialog, handleApiKeyDialogContinue } = useApiKey();

  const [hero, setHeroState] = useState<Persona | null>(null);
  const [friend, setFriendState] = useState<Persona | null>(null);
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [pageCount, setPageCount] = useState(DEFAULT_PAGE_COUNT);
  const [coloringPageCount, setColoringPageCount] = useState(0); 
  const [selectedAgeRange, setSelectedAgeRange] = useState(AGE_RANGES[1]);
  const [customPremise, setCustomPremise] = useState("");
  const [storyScript, setStoryScript] = useState("");
  const [timePeriod, setTimePeriod] = useState(""); // New State
  const [storyTone, setStoryTone] = useState(TONES[0]);
  const [richMode, setRichMode] = useState(false);
  const [displayLanguage, setDisplayLanguage] = useState<LangCode>('pl');
  const [customTitles, setCustomTitles] = useState<TrilingualText>({
      pl: "NIESKOŃCZONE OPOWIEŚCI",
      fr: "HISTOIRES INFINIES",
      en: "INFINITE STORIES"
  });
  
  // New States for Features
  const [tokenCount, setTokenCount] = useState(0);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editingNarrativeId, setEditingNarrativeId] = useState<string | null>(null);
  const [editingImagePromptId, setEditingImagePromptId] = useState<string | null>(null);
  const [tempTitles, setTempTitles] = useState<TrilingualText>({ pl: "", fr: "", en: "" });
  const [tempNarrative, setTempNarrative] = useState<{ caption: TrilingualText, dialogue: TrilingualText } | null>(null);
  const [tempScenePrompt, setTempScenePrompt] = useState("");
  const [previousContext, setPreviousContext] = useState<string>("");

  // ComfyUI and Manual Image Generation States
  const [imageGenMode, setImageGenMode] = useState<'gemini' | 'comfy_api' | 'manual'>('manual');
  const [comfyUrl, setComfyUrl] = useState('http://127.0.0.1:8188');
  const [comfyCheckpoint, setComfyCheckpoint] = useState('v1-5-pruned-emaonly.safetensors');
  const [offlineBeats, setOfflineBeatsState] = useState<Beat[]>([]);
  const offlineBeatsRef = useRef<Beat[]>([]);
  const setOfflineBeats = (beats: Beat[]) => {
      setOfflineBeatsState(beats);
      offlineBeatsRef.current = beats;
  };

  const handleManualImageUpload = (faceId: string, file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
          const base64data = reader.result as string;
          updateFaceState(faceId, { 
              imageUrl: base64data, 
              isLoading: false, 
              isManualPending: false, 
              isComfyError: false 
          });
      };
      reader.readAsDataURL(file);
  };

  // Export State
  const [showExportModal, setShowExportModal] = useState(false);
  const [targetExportLang, setTargetExportLang] = useState<LangCode>('pl');
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
      format: EXPORT_FORMATS[2], 
      useCustomSize: false,
      customWidth: 152.4,
      customHeight: 228.6,
      bleedMm: 3.2, 
      marginTopMm: 12.7,
      marginBottomMm: 12.7,
      marginOuterMm: 12.7,
      marginInnerMm: 19.05 
  });

  const heroRef = useRef<Persona | null>(null);
  const friendRef = useRef<Persona | null>(null);

  const setHero = (p: Persona | null) => { setHeroState(p); heroRef.current = p; };
  const setFriend = (p: Persona | null) => { setFriendState(p); friendRef.current = p; };
  
  const [comicFaces, setComicFaces] = useState<ComicFace[]>([]);
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  
  // --- Transition States ---
  const [showSetup, setShowSetup] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const generatingPages = useRef(new Set<number>());
  const historyRef = useRef<ComicFace[]>([]);

  // --- AI Helpers ---
  const handleAPIError = (e: any) => {
    const msg = String(e);
    console.error("API Error:", msg);
    if (
        msg.includes("429") || 
        msg.includes("quota") || 
        msg.includes("limit") || 
        msg.includes("QuotaExceeded") || 
        msg.includes("RESOURCE_EXHAUSTED") || 
        msg.includes("billing")
    ) {
        setShowApiKeyDialog(true);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const analyzeScriptForHero = async (script: string): Promise<string> => {
      try {
          const res = await fetch("/api/gemini/analyze-script", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ script })
          });
          if (!res.ok) throw new Error("Status: " + res.status);
          const data = await res.json();
          return data.text || "A brave protagonist";
      } catch (e) {
          console.error("Hero analysis failed", e);
          return "A generic comic book hero";
      }
  };

  const generateBeat = async (history: ComicFace[], isRightPage: boolean, pageNum: number, isDecisionPage: boolean): Promise<Beat> => {
    // If no hero defined yet (should not happen due to check), fallback
    if (!heroRef.current) throw new Error("Brak bohatera");

    const isFinalPage = pageNum === pageCount;

    // Get relevant history
    const relevantHistory = history
        .filter(p => p.type === 'story' && p.narrative && (p.pageIndex || 0) < pageNum)
        .sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));

    const historyText = relevantHistory.map(p => 
      `[Scene ${p.pageIndex}] [Focus: ${p.narrative?.focus_char}] (Desc: ${p.narrative?.scene}) ${p.resolvedChoice ? `-> USER CHOICE: "${p.resolvedChoice}"` : ''}`
    ).join('\n');

    let friendInstruction = "Not introduced yet.";
    const friendName = friendRef.current?.name || "The Companion";
    const heroName = heroRef.current?.name || "The Hero";

    if (friendRef.current) {
        friendInstruction = `ACTIVE and PRESENT. Name: ${friendName}.`;
    }

    let coreDriver = `GENRE: ${selectedGenre}. TONE: ${storyTone}. TARGET AUDIENCE: ${selectedAgeRange}.`;
    if (selectedGenre === 'Własny') {
        coreDriver = `STORY PREMISE: ${customPremise || "Unique adventure"}. TARGET AUDIENCE: ${selectedAgeRange}.`;
    }
    
    // STRICT SCRIPT INJECTION
    let scriptContext = "";
    if (storyScript.trim()) {
        scriptContext = `
        !!! STRICT ADAPTATION MODE !!!
        The user has provided a custom script. You MUST FOLLOW IT EXACTLY.
        DO NOT invent new plot points. DO NOT deviate.
        Just chunk the script into the next comic panel.
        
        FULL SCRIPT START:
        "${storyScript.substring(0, 6000)}"
        FULL SCRIPT END.
        
        Look at 'PREVIOUS' history to know where we are in the script. ADAPT THE NEXT PART.
        `;
    }

    let seriesContext = "";
    if (previousContext) {
        seriesContext = `SERIES CONTINUITY (Issue 2+): ${previousContext.substring(0, 3000)}`;
    }

    let instruction = `Continue the story. GENERATE TRILINGUAL TEXT (PL, FR, EN). ${coreDriver} ${seriesContext} ${scriptContext}`;
    if (richMode) {
        instruction += " NOVEL MODE ON. Generate VERY DETAILED, LONG captions (60-80 words).";
    }

    if (isFinalPage) {
        instruction += " FINAL PAGE. REQUIRED CLIFFHANGER. Text must end with 'TO BE CONTINUED...'";
    } else if (isDecisionPage) {
        instruction += " End with a PSYCHOLOGICAL CHOICE. Options must not be simple physical actions.";
    }

    try {
        const res = await fetch("/api/gemini/generate-beat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                pageNum,
                pageCount,
                historyText,
                heroName,
                friendName,
                friendInstruction,
                heroDesc: heroRef.current?.desc || null,
                friendDesc: friendRef.current?.desc || null,
                coreDriver,
                seriesContext,
                scriptContext,
                instruction,
                isDecisionPage,
                isFinalPage
            })
        });

        if (!res.ok) throw new Error("Status: " + res.status);
        const data = await res.json();

        let rawText = data.text || "{}";
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const parsed = JSON.parse(rawText);
        const clean = (s: string) => s ? s.replace(/^[\w\s\-]+:\s*/i, '').replace(/["']/g, '').trim() : "...";
        
        const beat: Beat = {
            caption: { pl: clean(parsed.caption_pl), fr: clean(parsed.caption_fr), en: clean(parsed.caption_en) },
            dialogue: { pl: parsed.dialogue_pl || "", fr: parsed.dialogue_fr || "", en: parsed.dialogue_en || "" }, // Allow empty dialogue
            scene: parsed.scene || "Scene",
            focus_char: ['hero', 'friend', 'other'].includes(parsed.focus_char) ? parsed.focus_char : 'hero',
            choices: []
        };

        if (isDecisionPage && !isFinalPage) {
            const cPl = parsed.choices_pl || ["Opcja A", "Opcja B"];
            const cFr = parsed.choices_fr || ["Option A", "Option B"];
            const cEn = parsed.choices_en || ["Option A", "Option B"];
            beat.choices = cPl.map((_: any, i: number) => ({
                pl: cPl[i] || "...",
                fr: cFr[i] || "...",
                en: cEn[i] || "..."
            }));
        }

        return beat;
    } catch (e) {
        console.error("Beat generation failed, falling back to offline content:", e);
        handleAPIError(e);
        
        const pageIdx = pageNum - 1;
        if (offlineBeatsRef.current && offlineBeatsRef.current[pageIdx]) {
            return offlineBeatsRef.current[pageIdx];
        }

        const fallbackHeroName = heroRef.current?.name || "Bohater";
        const fallbackFriendName = friendRef.current?.name || "Kompan";
        return { 
            caption: {
                pl: `Przygoda trwa mimo wszelkich przeszkód! (Kadr ${pageNum})`, 
                fr: `L'aventure continue malgré tous les obstacles! (Page ${pageNum})`, 
                en: `The adventure continues despite all obstacles! (Panel ${pageNum})`
            }, 
            dialogue: {pl: "", fr: "", en: ""},
            scene: `${fallbackHeroName} and ${fallbackFriendName} facing a new challenge in the style of ${selectedGenre || "comic adventure"}, panel ${pageNum}, comic art style.`, 
            focus_char: 'hero', 
            choices: isDecisionPage ? [
                { pl: "Idź naprzód", fr: "Allez de l'avant", en: "Go forward" },
                { pl: "Zbadaj otoczenie", fr: "Explorez les environs", en: "Explore surroundings" }
            ] : [] 
        };
    }
  };

  const generatePersona = async (desc: string): Promise<Persona> => {
      // If we are not using Gemini for image generation, do not make the API call which requires billing
      if (imageGenMode !== 'gemini') {
          return { desc }; // Pure text-based persona is fully supported
      }

      try {
          const res = await fetch("/api/gemini/generate-persona", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ desc, selectedGenre })
          });
          if (!res.ok) throw new Error("Status: " + res.status);
          const data = await res.json();
          return { 
              base64: data.base64,
              mimeType: data.mimeType,
              desc 
          };
      } catch (e) { 
          console.warn("Persona image generation skipped or failed, using text persona:", e);
          handleAPIError(e);
          return { desc }; 
      }
  };

  const fetchFromComfyUI = async (promptText: string, type: ComicFace['type']): Promise<string> => {
      // Standard workflow json payload for ComfyUI API
      const seed = Math.floor(Math.random() * 10000000);
      const isVertical = type === 'cover' || type === 'back_cover' || type === 'story' || type === 'coloring';
      const width = isVertical ? 512 : 768;
      const height = isVertical ? 768 : 512;

      // Simple, highly compatible standard workflow JSON
      const comfyPromptJson = {
        "3": {
          "class_type": "KSampler",
          "inputs": {
            "cfg": 8,
            "denoise": 1,
            "latent_image": ["5", 0],
            "model": ["4", 0],
            "negative": ["7", 0],
            "positive": ["6", 0],
            "sampler_name": "euler",
            "scheduler": "normal",
            "seed": seed,
            "steps": 20,
            "vae": ["8", 0]
          }
        },
        "4": {
          "class_type": "CheckpointLoaderSimple",
          "inputs": {
            "ckpt_name": comfyCheckpoint
          }
        },
        "5": {
          "class_type": "EmptyLatentImage",
          "inputs": {
            "batch_size": 1,
            "height": height,
            "width": width
          }
        },
        "6": {
          "class_type": "CLIPTextEncode",
          "inputs": {
            "text": promptText
          }
        },
        "7": {
          "class_type": "CLIPTextEncode",
          "inputs": {
            "text": "blurry, out of focus, low quality, deformed, text, watermark, borders, frames"
          }
        },
        "8": {
          "class_type": "VAEDecode",
          "inputs": {
            "samples": ["3", 0],
            "vae": ["4", 2]
          }
        },
        "9": {
          "class_type": "SaveImage",
          "inputs": {
            "filename_prefix": "UnlimitedStories",
            "images": ["8", 0]
          }
        }
      };

      const cleanUrl = comfyUrl.replace(/\/$/, "");
      const res = await fetch(`${cleanUrl}/prompt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: comfyPromptJson })
      });

      if (!res.ok) {
          throw new Error(`ComfyUI odpowiedział błędem: ${res.statusText} (${res.status})`);
      }

      const resData = await res.json();
      const promptId = resData.prompt_id;
      if (!promptId) {
          throw new Error("Brak prompt_id w odpowiedzi ComfyUI. Sprawdź konsolę ComfyUI.");
      }

      // Poll history for promptId
      let base64Url = "";
      const historyUrl = `${cleanUrl}/history/${promptId}`;
      let attempts = 0;
      
      while (attempts < 60) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          const hRes = await fetch(historyUrl);
          if (hRes.ok) {
              const hData = await hRes.json();
              if (hData[promptId]) {
                  const output = hData[promptId].outputs;
                  if (output) {
                      const nodeId = Object.keys(output)[0];
                      const images = output[nodeId]?.images;
                      if (images && images.length > 0) {
                          const img = images[0];
                          const viewImgUrl = `${cleanUrl}/view?filename=${encodeURIComponent(img.filename)}&type=${encodeURIComponent(img.type)}&subfolder=${encodeURIComponent(img.subfolder)}`;
                          
                          // Convert to base64 to prevent any subsequent HTTPS/HTTP CORS problems on image load
                          const blobRes = await fetch(viewImgUrl);
                          const blob = await blobRes.blob();
                          
                          base64Url = await new Promise((resolve, reject) => {
                              const reader = new FileReader();
                              reader.onloadend = () => resolve(reader.result as string);
                              reader.onerror = reject;
                              reader.readAsDataURL(blob);
                          });
                          break;
                      }
                  }
              }
          }
          attempts++;
      }

      if (!base64Url) {
          throw new Error("Przekroczono limit czasu oczekiwania na generowanie lub ComfyUI napotkał błąd.");
      }

      return base64Url;
  };

  const generateImage = async (beat: Beat, type: ComicFace['type']): Promise<string> => {
    if (type === 'text_only') return 'TEXT_ONLY_MODE';

    const heroName = heroRef.current?.name || "HERO";
    const friendName = friendRef.current?.name || "SIDEKICK";

    const hasUploadedHero = !!heroRef.current?.base64;
    const hasUploadedFriend = !!friendRef.current?.base64;

    // Strict Style Era enforcement
    const styleEra = timePeriod ? timePeriod : (selectedGenre === 'Własny' ? "Modern American" : selectedGenre);
    let stylePrompt = `STYLE: ${styleEra} comic book art.`;

    if (hasUploadedHero || hasUploadedFriend) {
        stylePrompt = `STYLE: You MUST match the precise artistic medium, rendering technique, outlines, line style, perspective and coloring style of REFERENCE 1 and REFERENCE 2. If REFERENCE 1 is a black and white hand-drawn pencil/ink sketch with paper texture, this whole panel MUST be 100% black and white detailed ink sketch with matching paper texture and zero color. If REFERENCE 1 is a colored sketch, match those colors. Do not use generic 3D digital colored styles if references are line art/drawings.`;
    }

    let promptText = "";
    
    if (type === 'coloring') {
        let complexity = "detailed lines";
        if (selectedAgeRange === "Maluchy (3-5 lat)") complexity = "very simple, thick lines, large shapes, no small details, cute style";
        else if (selectedAgeRange === "Dzieci (5-8 lat)") complexity = "simple lines, clear shapes, fun style";
        
        promptText = `STYLE: COLORING BOOK PAGE. Black and white ONLY. White background. ${complexity}. NO gray scale, NO shading. Pure outlines. `;
        promptText += `SCENE: ${beat.scene}. Draw [${heroName}] and [${friendName}] if mentioned. Happy and positive vibe.`;
    } else {
        // STANDARD COMIC PAGE
        const checkIfMono = () => {
            const hDesc = heroRef.current?.desc?.toLowerCase() || "";
            const fDesc = friendRef.current?.desc?.toLowerCase() || "";
            const keywords = ["black and white", "black & white", "monochrome", "crayon", "sketch", "pencil", "ink drawing", "engraving", "grayscale", "line art", "contour", "sketching", "no color", "mono", "hand-drawn"];
            return keywords.some(kw => hDesc.includes(kw) || fDesc.includes(kw));
        };
        const isMono = (hasUploadedHero || hasUploadedFriend) && checkIfMono();
        const colorStyle = isMono ? "Black and white hand-drawn sketch/ink illustration style only. Absolutely no color." : "Vibrant colors.";
        
        promptText = `${stylePrompt} Detailed ink, ${colorStyle} NO TEXT, NO SPEECH BUBBLES. `;
        promptText += `SETTING/ERA: ${timePeriod}. `; // Explicit ERA instruction
        
        // VISUAL ANCHOR (Especially important if no reference photo)
        const rawHeroDesc = heroRef.current?.desc || "";
        const cleanHeroDesc = (rawHeroDesc && !rawHeroDesc.includes("nie powiodła się") && !rawHeroDesc.includes("analizowanie")) ? rawHeroDesc : "";
        if (cleanHeroDesc) {
            promptText += `VISUAL ANCHOR: The Hero is ${cleanHeroDesc}. ALWAYS depict them exactly in this physical appearance, outfit and posture. `;
        }
        
        const rawFriendDesc = friendRef.current?.desc || "";
        const cleanFriendDesc = (rawFriendDesc && !rawFriendDesc.includes("nie powiodła się") && !rawFriendDesc.includes("analizowanie")) ? rawFriendDesc : "";
        if (cleanFriendDesc) {
            promptText += `VISUAL ANCHOR: The Friend is ${cleanFriendDesc}. ALWAYS depict them exactly in this physical appearance, outfit and posture. `;
        }
    }

    if (type === 'cover') {
        promptText += `TYPE: Comic Book Cover Art. Main visual: Dynamic action shot of [${heroName}] (highly detailed comic cover style). Make it iconic. NO TITLE TEXT, NO LOGOS, NO CAPTIONS.`;
    } else if (type === 'back_cover') {
        promptText += `TYPE: Comic Back Cover. FULL PAGE VERTICAL ART. Dramatic abstract composition.`;
    } else if (type !== 'coloring') {
        promptText += `TYPE: Vertical comic panel (aspectRatio: 3:4 portrait). SCENE: ${beat.scene}. `;
        promptText += `INSTRUCTIONS: Maintain strict character likeness and exact rendering style matching references.`;
    }

    try {
        const res = await fetch("/api/gemini/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                type,
                timePeriod,
                selectedGenre,
                selectedAgeRange,
                heroName,
                friendName,
                heroBase64: heroRef.current?.base64 || null,
                heroMimeType: heroRef.current?.mimeType || null,
                heroDesc: heroRef.current?.desc || null,
                friendBase64: friendRef.current?.base64 || null,
                friendMimeType: friendRef.current?.mimeType || null,
                scene: beat.scene,
                promptText
            })
        });

        if (!res.ok) {
            let errorText = "Status: " + res.status;
            try {
                const errData = await res.json();
                if (errData && errData.error) {
                    errorText = errData.error;
                }
            } catch (_) {}
            throw new Error(errorText);
        }
        const data = await res.json();
        return data.imageUrl || '';
    } catch (e) {
        handleAPIError(e);
        throw e;
    }
  };

  const updateFaceState = (id: string, updates: Partial<ComicFace>) => {
      setComicFaces(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
      const idx = historyRef.current.findIndex(f => f.id === id);
      if (idx !== -1) historyRef.current[idx] = { ...historyRef.current[idx], ...updates };
  };

  const generateSinglePage = async (faceId: string, pageNum: number, type: ComicFace['type'], providedBeat?: Beat) => {
      let beat: Beat = providedBeat || { 
          caption: {pl:"",fr:"",en:""}, 
          dialogue: {pl:"",fr:"",en:""}, 
          scene: "", 
          choices: [], 
          focus_char: 'other' 
      };

      const isDecision = DECISION_PAGES.includes(pageNum);
      
      const existingFace = comicFaces.find(f => f.id === faceId);
      if (existingFace && existingFace.narrative && !providedBeat) {
          beat = existingFace.narrative;
      } else if (!providedBeat) {
          if (type === 'cover') {
               const heroName = heroRef.current?.name || "Bohater";
               const friendName = friendRef.current?.name || "Kompan";
               beat = {
                   caption: { pl: customTitles.pl, fr: customTitles.fr, en: customTitles.en },
                   dialogue: { pl: "", fr: "", en: "" },
                   scene: `An epic and glorious comic book cover illustration featuring ${heroName}${friendRef.current ? ` and ${friendName}` : ""}. Dynamic pose, detailed and atmospheric background, grand and iconic composition matching the genre: ${selectedGenre}.`,
                   choices: [],
                   focus_char: 'hero'
               };
          } else if (type === 'back_cover') {
               beat = { caption: {pl:"",fr:"",en:""}, dialogue: {pl:"",fr:"",en:""}, scene: "Thematic teaser image", choices: [], focus_char: 'other' };
          } else if (type === 'coloring') {
               // Rotate characters for coloring pages to avoid repetition
               const roster = ['hero'];
               if(friendRef.current) roster.push('friend');
               const target = roster[pageNum % roster.length];
               const heroName = heroRef.current?.name || "Hero";
               const friendName = friendRef.current?.name || "Friend";
               const name = target === 'hero' ? heroName : friendName;

               beat = {
                   caption: {pl:"", fr:"", en:""},
                   dialogue: {pl:"", fr:"", en:""},
                   scene: `${name} posing happily or doing an activity related to ${selectedGenre}.`,
                   choices: [],
                   focus_char: target as any
               }
          } else {
               beat = await generateBeat(historyRef.current, pageNum % 2 === 0, pageNum, isDecision);
          }
      }

      if (beat.focus_char === 'friend' && !friendRef.current && (type === 'story' || type === 'text_only')) {
          try {
              const newSidekick = await generatePersona(selectedGenre === 'Własny' ? "A fitting sidekick" : `Sidekick for ${selectedGenre} story.`);
              newSidekick.name = "Sidekick";
              setFriend(newSidekick);
          } catch (e) { beat.focus_char = 'other'; }
      }
      
      updateFaceState(faceId, { narrative: beat, choices: beat.choices, isDecisionPage: isDecision });
      
      if (type === 'text_only') {
          updateFaceState(faceId, { isLoading: false });
          return;
      }

      if (imageGenMode === 'manual') {
          updateFaceState(faceId, { isManualPending: true, isLoading: false });
          return;
      }

      if (imageGenMode === 'comfy_api') {
          updateFaceState(faceId, { isLoading: true, isManualPending: false, isComfyError: false });
          try {
              const url = await fetchFromComfyUI(beat.scene, type);
              updateFaceState(faceId, { imageUrl: url, isLoading: false, isComfyError: false, isManualPending: false });
          } catch (err: any) {
              console.error("ComfyUI generation failed:", err);
              updateFaceState(faceId, { 
                  isManualPending: true, 
                  isLoading: false, 
                  isComfyError: true, 
                  comfyErrorMessage: String(err.message || err) 
              });
          }
          return;
      }

      updateFaceState(faceId, { isLoading: true, isImageError: false, imageErrorMessage: undefined });
      try {
          const url = await generateImage(beat, type);
          updateFaceState(faceId, { imageUrl: url, isLoading: false, isImageError: false, imageErrorMessage: undefined });
      } catch (err: any) {
          console.error("Gemini image generation failed:", err);
          const errMsg = String(err.message || err);
          updateFaceState(faceId, { 
              imageUrl: '',
              isLoading: false, 
              isImageError: true, 
              imageErrorMessage: errMsg 
          });
      }
  };

  const generateBatch = async (startBeat: number, count: number) => {
      const tasks: {id: string, pageNum: number, type: ComicFace['type'], beat?: Beat}[] = [];

      const totalStoryPages = pageCount;
      const totalPagesWithColoring = pageCount + coloringPageCount;

      for (let i = 0; i < count; i++) {
          const currentBeatNum = startBeat + i;
          
          if (currentBeatNum > totalPagesWithColoring) {
             if (!generatingPages.current.has(999)) {
                 const backId = 'page-back';
                 tasks.push({ id: backId, pageNum: 999, type: 'back_cover' });
                 generatingPages.current.add(999);
             }
             continue;
          }

          if (generatingPages.current.has(currentBeatNum)) continue;
          generatingPages.current.add(currentBeatNum);

          if (currentBeatNum > totalStoryPages && currentBeatNum <= totalPagesWithColoring) {
              const pageIdx = richMode ? (totalStoryPages * 2) + (currentBeatNum - totalStoryPages) : currentBeatNum;
              const id = `page-coloring-${currentBeatNum}`;
              tasks.push({ id: id, pageNum: currentBeatNum, type: 'coloring' });
              continue;
          }

          if (richMode) {
              const textPageIdx = (currentBeatNum * 2) - 1; 
              const imgPageIdx = currentBeatNum * 2;       

              const isDecision = DECISION_PAGES.includes(currentBeatNum);
              const beat = await generateBeat(historyRef.current, false, currentBeatNum, isDecision);
              
              tasks.push({ id: `page-${textPageIdx}`, pageNum: currentBeatNum, type: 'text_only', beat: beat });
              tasks.push({ id: `page-${imgPageIdx}`, pageNum: currentBeatNum, type: 'story', beat: beat });

          } else {
              const id = `page-${currentBeatNum}`;
              tasks.push({ id: id, pageNum: currentBeatNum, type: 'story' });
          }
      }
      
      if (tasks.length === 0) return;

      // Mark targeted prepopulated pages as currently loading
      const taskIds = new Set(tasks.map(t => t.id));
      setComicFaces(prev => prev.map(f => taskIds.has(f.id) ? { ...f, isLoading: true } : f));
      historyRef.current = historyRef.current.map(f => taskIds.has(f.id) ? { ...f, isLoading: true } : f);

      try {
          for (const task of tasks) {
              await generateSinglePage(task.id, task.pageNum, task.type, task.beat);
          }
      } catch (e) {
          console.error("Batch generation error", e);
      }
  }

  // --- AUTO-GENERATION LOGIC ---
  useEffect(() => {
      if (!isStarted) return;
      
      const pagesPerBeat = richMode ? 2 : 1;
      const visiblePageIndex = currentSheetIndex * 2; 
      const currentBeatReading = Math.ceil(visiblePageIndex / pagesPerBeat);
      
      // We look at furthest page index that is already in-pipeline (narrative is set)
      const maxPage = Math.max(0, ...comicFaces.filter(f => f.narrative !== undefined).map(f => f.pageIndex || 0));
      const maxBeatGenerated = Math.floor(maxPage / pagesPerBeat);

      const totalContentBeats = pageCount + coloringPageCount;

      if (maxBeatGenerated < currentBeatReading + 2 && maxBeatGenerated < totalContentBeats) {
          const nextBeat = maxBeatGenerated + 1;
          if(!generatingPages.current.has(nextBeat)) {
             generateBatch(nextBeat, 1); 
          }
      }
  }, [currentSheetIndex, comicFaces, isStarted, pageCount, richMode, coloringPageCount]);

  const launchStory = async () => {
    if (imageGenMode === 'gemini') {
      const hasKey = await validateApiKey();
      if (!hasKey) return; 
    }
    // Check if we have a hero or a script to generate one
    if (!heroRef.current && !storyScript.trim()) {
        alert("Wymagany jest Bohater lub Scenariusz!");
        return;
    }

    const initialHeroName = heroRef.current?.name || "Bohater";
    const initialFriendName = friendRef.current?.name || "Kompan";
    const generatedOffline = getOfflineBeats(selectedGenre, pageCount + coloringPageCount + 5, storyScript, initialHeroName, initialFriendName);
    setOfflineBeats(generatedOffline);
    
    setIsTransitioning(true);

    // If no hero provided but script exists, auto-generate hero description
    if (!heroRef.current && storyScript.trim()) {
        const generatedDesc = await analyzeScriptForHero(storyScript);
        const autoHero: Persona = {
            desc: generatedDesc,
            name: "Bohater", // Will be extracted or generic
            // No base64 implies strictly text-based generation
        };
        setHero(autoHero);
    }
    
    let availableTones = TONES;
    if (selectedGenre === "Dramat Nastoletni / Okruchy Życia" || selectedGenre === "Lekka Komedia") {
        availableTones = TONES.filter(t => t.includes("LUŹNY") || t.includes("POGODNY") || t.includes("DOWCIPNY"));
    } else if (selectedGenre === "Klasyczny Horror") {
        availableTones = TONES.filter(t => t.includes("WEWNĘTRZNY MONOLOG") || t.includes("OPEROWY"));
    }
    
    setStoryTone(availableTones[Math.floor(Math.random() * availableTones.length)]);

    const initialFaces: ComicFace[] = [];
    
    // 1. Cover Detail
    initialFaces.push({ id: 'cover', type: 'cover', choices: [], isLoading: true, pageIndex: 0 });

    const storyPagesEnd = richMode ? (pageCount * 2) : pageCount;
    
    // 2. Main Story Page Layout Blocks
    if (richMode) {
        for (let bNum = 1; bNum <= pageCount; bNum++) {
            const textPageIdx = (bNum * 2) - 1;
            const imgPageIdx = bNum * 2;
            initialFaces.push({ id: `page-${textPageIdx}`, type: 'text_only', choices: [], isLoading: false, pageIndex: textPageIdx });
            initialFaces.push({ id: `page-${imgPageIdx}`, type: 'story', choices: [], isLoading: false, pageIndex: imgPageIdx });
        }
    } else {
        for (let bNum = 1; bNum <= pageCount; bNum++) {
            initialFaces.push({ id: `page-${bNum}`, type: 'story', choices: [], isLoading: false, pageIndex: bNum });
        }
    }

    // 3. Optional Coloring Sheet Targets
    for (let colIdx = 1; colIdx <= coloringPageCount; colIdx++) {
        const pageIdx = storyPagesEnd + colIdx;
        const currentBeatNum = pageCount + colIdx;
        initialFaces.push({ id: `page-coloring-${currentBeatNum}`, type: 'coloring', choices: [], isLoading: false, pageIndex: pageIdx });
    }

    // 4. Back Cover Finisher page
    const backCoverIdx = storyPagesEnd + coloringPageCount + 1;
    initialFaces.push({ id: 'page-back', type: 'back_cover', choices: [], isLoading: false, pageIndex: backCoverIdx });

    setComicFaces(initialFaces);
    historyRef.current = [...initialFaces];
    generatingPages.current.add(0);

    generateSinglePage('cover', 0, 'cover').finally(() => generatingPages.current.delete(0));
    
    setTimeout(async () => {
        setIsStarted(true);
        setShowSetup(false);
        setIsTransitioning(false);
        await generateBatch(1, richMode ? 1 : INITIAL_PAGES); 
    }, 1100);
  };

  const handleChoice = async (pageIndex: number, choiceKey: string) => {
      const face = comicFaces.find(f => f.pageIndex === pageIndex);
      if(face) {
          updateFaceState(face.id, { resolvedChoice: choiceKey });
      }
  }

  // --- CUSTOM DIALOG FOR TITLE ---
  const handleOpenEditTitle = () => {
      setTempTitles(customTitles);
      setIsEditingTitle(true);
  };
  
  const handleSaveTitle = async () => {
      if (tempTitles.pl !== customTitles.pl && tempTitles.pl.length > 2) {
          try {
             const res = await fetch("/api/gemini/translate-title", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({ title: tempTitles.pl })
             });
             if (!res.ok) throw new Error("Status: " + res.status);
             const data = await res.json();
             const json = JSON.parse(data.text || "{}");
             setCustomTitles({
                 pl: tempTitles.pl,
                 fr: json.fr || tempTitles.fr || tempTitles.pl,
                 en: json.en || tempTitles.en || tempTitles.pl
             });
             setIsEditingTitle(false);
             return;
          } catch(e) { console.error(e); }
      }
      setCustomTitles(tempTitles);
      setIsEditingTitle(false);
  };

  // --- NARRATIVE EDITING ---
  const handleEditNarrative = (id: string) => {
      const face = comicFaces.find(f => f.id === id);
      if (face && face.narrative) {
          setEditingNarrativeId(id);
          setTempNarrative({
              caption: { ...face.narrative.caption },
              dialogue: { ...face.narrative.dialogue }
          });
      }
  };

  const handleSaveNarrative = () => {
      if (editingNarrativeId && tempNarrative) {
          const face = comicFaces.find(f => f.id === editingNarrativeId);
          if (face && face.narrative) {
              const updatedNarrative = {
                  ...face.narrative,
                  caption: tempNarrative.caption,
                  dialogue: tempNarrative.dialogue
              };
              updateFaceState(editingNarrativeId, { narrative: updatedNarrative });
              
              if (richMode) {
                  let siblingId = '';
                  if (face.type === 'text_only') {
                      siblingId = `page-${(face.pageIndex || 0) + 1}`;
                  } else {
                      siblingId = `page-${(face.pageIndex || 0) - 1}`;
                  }
                  const sibling = comicFaces.find(s => s.id === siblingId);
                  if (sibling) {
                      updateFaceState(siblingId, { narrative: updatedNarrative });
                  }
              }
          }
      }
      setEditingNarrativeId(null);
      setTempNarrative(null);
  };

  const handleEditImagePrompt = (id: string) => {
      const face = comicFaces.find(f => f.id === id);
      if (face && face.narrative) {
          setEditingImagePromptId(id);
          setTempScenePrompt(face.narrative.scene);
      }
  };

  const handleSaveImagePrompt = async () => {
      if (editingImagePromptId && tempScenePrompt) {
          const face = comicFaces.find(f => f.id === editingImagePromptId);
          if (face && face.narrative) {
               const updatedNarrative = { ...face.narrative, scene: tempScenePrompt };
               updateFaceState(editingImagePromptId, { narrative: updatedNarrative });
               setEditingImagePromptId(null);
               setTempScenePrompt("");
               handleRegenerateImage(editingImagePromptId);
          }
      } else {
          setEditingImagePromptId(null);
      }
  };

  const handleRegenerateImage = async (id: string) => {
      const face = comicFaces.find(f => f.id === id);
      if (face && !face.isLoading && face.type !== 'text_only') {
          updateFaceState(id, { isLoading: true, imageUrl: undefined, isManualPending: false, isComfyError: false });
          try {
              const currentNarrative = face.narrative;
              if (currentNarrative) {
                  if (imageGenMode === 'manual') {
                      updateFaceState(id, { isManualPending: true, isLoading: false });
                      return;
                  }
                  if (imageGenMode === 'comfy_api') {
                      try {
                          const url = await fetchFromComfyUI(currentNarrative.scene, face.type);
                          updateFaceState(id, { imageUrl: url, isLoading: false, isComfyError: false });
                      } catch (err: any) {
                          console.error("ComfyUI generation failed:", err);
                          updateFaceState(id, { 
                              isManualPending: true, 
                              isLoading: false, 
                              isComfyError: true, 
                              comfyErrorMessage: String(err.message || err) 
                          });
                      }
                      return;
                  }
                  const url = await generateImage(currentNarrative, face.type);
                  updateFaceState(id, { imageUrl: url, isLoading: false });
              }
          } catch(e) {
              console.error(e);
              updateFaceState(id, { isLoading: false });
          }
      }
  };

  const handleExportSeries = () => {
      if (!heroRef.current) return;
      
      const fullHistory = historyRef.current
        .filter(f => f.narrative)
        .map(f => `[${f.pageIndex}] ${f.narrative?.scene} (Caption: ${f.narrative?.caption.en})`)
        .join('\n');

      const saveData: SeriesSaveData = {
          title: customTitles.pl,
          timestamp: Date.now(),
          hero: heroRef.current,
          friend: friendRef.current,
          genre: selectedGenre,
          ageRange: selectedAgeRange,
          timePeriod: timePeriod,
          fullHistoryText: fullHistory
      };

      const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `seria_${heroRef.current.name || 'bohater'}_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
  };

  const handleLoadSeries = (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const data = JSON.parse(e.target?.result as string) as SeriesSaveData;
              setHero(data.hero);
              setFriend(data.friend);
              setSelectedGenre(data.genre);
              setSelectedAgeRange(data.ageRange);
              setTimePeriod(data.timePeriod || ""); // Load time period
              setPreviousContext(data.fullHistoryText || "");
              setCustomTitles({pl: data.title + " (CZ. 2)", fr: data.title + " (PT. 2)", en: data.title + " (PT. 2)"});
              alert(`Pomyślnie wczytano serię: ${data.title}. Rozpoczynasz kolejny zeszyt!`);
          } catch (err) {
              alert("Błąd wczytywania pliku zapisu.");
          }
      };
      reader.readAsText(file);
  };

  const resetApp = () => {
      setIsStarted(false);
      setShowSetup(true);
      setComicFaces([]);
      setCurrentSheetIndex(0);
      historyRef.current = [];
      generatingPages.current.clear();
      setHero(null);
      setFriend(null);
      setStoryScript("");
      setPreviousContext("");
      setTokenCount(0);
      setTimePeriod("");
  };

  // --- OPEN EXPORT DIALOG ---
  const handleExportPDF = (lang: LangCode) => {
      setTargetExportLang(lang);
      setShowExportModal(true);
  };

  // --- EXECUTE PRINT (GENERATE HTML FOR PDF) ---
  const executePrint = () => {
    const pagesToPrint = comicFaces
      .filter(face => (face.imageUrl || face.type === 'text_only') && !face.isLoading)
      .sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));

    if (pagesToPrint.length === 0) {
        alert("Najpierw wygeneruj przynajmniej jedną stronę!");
        return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Proszę zezwolić na wyskakujące okna, aby pobrać PDF.");
      return;
    }

    const lang = targetExportLang;
    const coverTitle = customTitles[lang];
    
    // --- CALCULATE DIMENSIONS ---
    const widthMm = exportSettings.useCustomSize ? exportSettings.customWidth : exportSettings.format.widthMm;
    const heightMm = exportSettings.useCustomSize ? exportSettings.customHeight : exportSettings.format.heightMm;
    const bleed = exportSettings.bleedMm;
    
    const totalWidth = widthMm + (2 * bleed);
    const totalHeight = heightMm + (2 * bleed);
    
    // NEW PDF CSS using Container Query Units (cqw) relative to page size
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Comic Export - ${lang.toUpperCase()} - ${exportSettings.format.name}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@400;700&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&display=swap');
          
          @page {
              size: ${totalWidth}mm ${totalHeight}mm;
              margin: 0;
          }

          body { margin: 0; padding: 0; background: #e0e0e0; font-family: 'Comic Neue', sans-serif; }
          
          .page-container {
            width: ${totalWidth}mm;
            height: ${totalHeight}mm;
            position: relative;
            page-break-after: always;
            overflow: hidden;
            background: #fff;
            margin: 0 auto;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            
            /* CRITICAL: Enable Container Queries for font sizing */
            container-type: inline-size;
          }
          @media print {
              .page-container { box-shadow: none; }
              body { background: none; }
          }

          /* --- CONTENT ZONES --- */
          .bleed-zone {
              position: absolute;
              top: 0; left: 0; width: 100%; height: 100%;
              z-index: 1;
          }
          .trim-zone {
              position: absolute;
              top: ${bleed}mm; left: ${bleed}mm;
              width: ${widthMm}mm; height: ${heightMm}mm;
              border: 0.5px solid rgba(0,0,0,0.1); 
              z-index: 2;
          }
          .safe-zone {
              position: absolute;
              top: ${bleed + exportSettings.marginTopMm}mm;
              left: ${bleed + exportSettings.marginOuterMm}mm;
              width: ${widthMm - exportSettings.marginOuterMm - exportSettings.marginInnerMm}mm;
              height: ${heightMm - exportSettings.marginTopMm - exportSettings.marginBottomMm}mm;
              z-index: 10;
              display: flex; flex-direction: column; justify-content: center; align-items: center;
          }
          
          .page-odd .safe-zone { left: ${bleed + exportSettings.marginInnerMm}mm; }
          .page-even .safe-zone { left: ${bleed + exportSettings.marginOuterMm}mm; }

          img { width: 100%; height: 100%; object-fit: cover; display: block; }
          
          /* TEXT SIZES USING CQW (Relative to container width) */
          .text-content {
             font-family: 'Cinzel', serif;
             font-size: 4.5cqw; /* ~4.5% of page width */
             line-height: 1.6;
             text-align: justify;
             color: #222;
          }
          .text-dialogue {
             margin-top: 5cqw;
             font-family: 'Comic Neue', sans-serif;
             font-size: 5cqw; /* ~5% of page width */
             font-style: italic;
             color: #000;
             text-align: center;
             border-left: 0.5cqw solid #facc15;
             padding-left: 2cqw;
          }

          /* Overlays for Comic Pages */
          .overlay-caption {
            position: absolute; top: 0; left: 0; right: 0;
            background: #facc15; border-bottom: 0.5cqw solid black; padding: 1.5cqw;
            font-family: 'Bangers', cursive; 
            font-size: 5cqw; /* Relative size */
            color: black;
            text-align: center;
            text-transform: uppercase;
            letter-spacing: 0.1cqw;
          }
          .overlay-dialogue {
            position: absolute; bottom: 0; left: 0; right: 0;
            background: white; border-top: 0.5cqw solid black; padding: 2cqw;
            font-family: 'Comic Neue', sans-serif; font-weight: bold; 
            font-size: 4.5cqw; /* Relative size */
            color: black;
            text-align: center;
          }

          .cover-title {
             position: absolute; top: 10%; left: 5%; right: 5%; text-align: center;
             font-family: 'Bangers', cursive; 
             font-size: 15cqw; /* HUGE relative title */
             color: #facc15;
             text-shadow: 0.5cqw 0.5cqw 0px black;
             z-index: 20; letter-spacing: 0.5cqw; line-height: 1;
          }
          
          .page-num {
             margin-top: auto; font-size: 3cqw; color: #999;
          }
        </style>
      </head>
      <body>
        ${pagesToPrint.map((face, index) => {
           let content = '';
           const isOdd = (index + 1) % 2 !== 0; 
           const pageClass = isOdd ? 'page-odd' : 'page-even';
           
           if (face.type === 'text_only') {
               const cap = face.narrative?.caption[lang];
               const dia = face.narrative?.dialogue[lang];
               content = `
                <div class="page-container ${pageClass}">
                   <div class="bleed-zone" style="background: #fdfbf7;"></div>
                   <div class="trim-zone"></div>
                   <div class="safe-zone">
                        <div class="text-content">${cap || ''}</div>
                        ${dia ? `<div class="text-dialogue">"${dia}"</div>` : ''}
                        <div class="page-num">- ${face.pageIndex} -</div>
                   </div>
                </div>
               `;
           } else {
               let overlays = '';
               if (face.type === 'cover') {
                   overlays += `<div class="cover-title" style="top: ${bleed + exportSettings.marginTopMm}mm;">${coverTitle}</div>`;
               } else if (face.narrative) {
                   if (!richMode) {
                        const cap = face.narrative.caption[lang];
                        const dia = face.narrative.dialogue[lang];
                        if (cap) overlays += `<div class="overlay-caption">${cap}</div>`;
                        if (dia) overlays += `<div class="overlay-dialogue">${dia}</div>`;
                   }
               }
               
               content = `
                <div class="page-container ${pageClass}">
                  <div class="bleed-zone">
                      <img src="${face.imageUrl}" style="${face.type === 'coloring' ? 'filter: grayscale(100%) contrast(120%);' : ''}" />
                  </div>
                  <div class="trim-zone"></div>
                  <div class="safe-zone" style="justify-content: space-between;">
                      <div style="position: relative; width: 100%; height: 100%;">
                          ${overlays}
                      </div>
                  </div>
                </div>
               `;
           }
           return content;
        }).join('')}
        <script>
           // Auto print disabled to allow preview
           // window.onload = () => { setTimeout(() => { window.print(); }, 1500); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setShowExportModal(false);
  };

  const handleHeroUpload = async (file: File) => {
       let base64 = "";
       try { 
           base64 = await fileToBase64(file); 
           setHero({ base64, mimeType: file.type, desc: "Trwa analizowanie postaci przez AI...", name: "" }); 
           const res = await fetch("/api/gemini/analyze-character", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ base64, mimeType: file.type })
           });
           if (!res.ok) throw new Error("Status: " + res.status);
           const data = await res.json();
           setHero({ base64, mimeType: file.type, desc: data.text, name: "" });
       } catch (e) { 
           console.error(e);
           if (base64) {
               setHero({ 
                   base64, 
                   mimeType: file.type, 
                   desc: "Postać z przesłanego zdjęcia (analiza nie powiodła się z uwagi na limit zapytań API - możesz kontynuować z samym zdjęciem)", 
                   name: "" 
               });
           }
       }
  };
  const handleFriendUpload = async (file: File) => {
       let base64 = "";
       try { 
           base64 = await fileToBase64(file); 
           setFriend({ base64, mimeType: file.type, desc: "Trwa analizowanie postaci przez AI...", name: "" }); 
           const res = await fetch("/api/gemini/analyze-character", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ base64, mimeType: file.type })
           });
           if (!res.ok) throw new Error("Status: " + res.status);
           const data = await res.json();
           setFriend({ base64, mimeType: file.type, desc: data.text, name: "" });
       } catch (e) { 
           console.error(e);
           if (base64) {
               setFriend({ 
                   base64, 
                   mimeType: file.type, 
                   desc: "Postać z przesłanego zdjęcia (analiza nie powiodła się z uwagi na limit zapytań API - możesz kontynuować z samym zdjęciem)", 
                   name: "" 
               });
           }
       }
  };
  const handleHeroName = (n: string) => { if(hero) setHero({...hero, name: n}); }
  const handleFriendName = (n: string) => { if(friend) setFriend({...friend, name: n}); }
  const handleHeroDesc = (d: string) => { if(hero) setHero({...hero, desc: d}); }
  const handleFriendDesc = (d: string) => { if(friend) setFriend({...friend, desc: d}); }

  const handleSheetClick = (index: number) => {
      if (!isStarted) return;
      if (index === 0 && currentSheetIndex === 0) return;
      if (index < currentSheetIndex) {
          setCurrentSheetIndex(index);
      } else if (index === currentSheetIndex) {
          setCurrentSheetIndex(prev => prev + 1);
      }
  };

  return (
    <div className="comic-scene">
      {showApiKeyDialog && (
        <ApiKeyDialog 
          onContinue={handleApiKeyDialogContinue} 
          onClose={() => setShowApiKeyDialog(false)} 
        />
      )}
      
      {/* --- EXPORT SETTINGS MODAL --- */}
      {showExportModal && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 overflow-y-auto">
              <div className="bg-white border-[6px] border-black p-6 w-full max-w-2xl shadow-[16px_16px_0px_white]">
                  <h3 className="font-comic text-4xl mb-6 text-center bg-yellow-400 border-b-4 border-black p-2">USTAWIENIA EKSPORTU (KDP/DRUK)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="flex flex-col gap-4">
                          <label className="font-bold">FORMAT PAPIERU</label>
                          <select 
                            value={exportSettings.useCustomSize ? 'custom' : exportSettings.format.name}
                            onChange={(e) => {
                                if (e.target.value === 'custom') {
                                    setExportSettings({...exportSettings, useCustomSize: true});
                                } else {
                                    const fmt = EXPORT_FORMATS.find(f => f.name === e.target.value);
                                    if (fmt) setExportSettings({...exportSettings, format: fmt, useCustomSize: false});
                                }
                            }}
                            className="border-4 border-black p-2 font-comic text-xl uppercase"
                          >
                              {EXPORT_FORMATS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                              <option value="custom">WŁASNY (Custom)</option>
                          </select>

                          {exportSettings.useCustomSize && (
                              <div className="flex gap-2">
                                  <div className="flex-1">
                                      <label className="text-xs font-bold">SZEROKOŚĆ (mm)</label>
                                      <input type="number" value={exportSettings.customWidth} onChange={e=>setExportSettings({...exportSettings, customWidth: Number(e.target.value)})} className="w-full border-2 border-black p-1" />
                                  </div>
                                  <div className="flex-1">
                                      <label className="text-xs font-bold">WYSOKOŚĆ (mm)</label>
                                      <input type="number" value={exportSettings.customHeight} onChange={e=>setExportSettings({...exportSettings, customHeight: Number(e.target.value)})} className="w-full border-2 border-black p-1" />
                                  </div>
                              </div>
                          )}
                          
                          <div className="bg-blue-50 p-3 border-2 border-blue-200 text-sm">
                              <p><strong>Wybrany format:</strong> {exportSettings.useCustomSize ? exportSettings.customWidth : exportSettings.format.widthMm}mm x {exportSettings.useCustomSize ? exportSettings.customHeight : exportSettings.format.heightMm}mm</p>
                              <p className="text-blue-600 mt-1">Tekst zostanie przeskalowany automatycznie do szerokości strony (CQW).</p>
                          </div>
                      </div>

                      <div className="flex flex-col gap-4">
                          <label className="font-bold">MARGINESY I SPADY (mm)</label>
                          <div className="grid grid-cols-2 gap-2">
                               <div>
                                  <label className="text-xs font-bold text-red-600">SPAD (BLEED)</label>
                                  <input type="number" step="0.1" value={exportSettings.bleedMm} onChange={e=>setExportSettings({...exportSettings, bleedMm: Number(e.target.value)})} className="w-full border-2 border-red-500 bg-red-50 p-1" />
                               </div>
                               <div>
                                  <label className="text-xs font-bold">WEWNĘTRZNY (Gutter)</label>
                                  <input type="number" step="0.1" value={exportSettings.marginInnerMm} onChange={e=>setExportSettings({...exportSettings, marginInnerMm: Number(e.target.value)})} className="w-full border-2 border-black p-1" />
                               </div>
                               <div>
                                  <label className="text-xs font-bold">ZEWNĘTRZNY</label>
                                  <input type="number" step="0.1" value={exportSettings.marginOuterMm} onChange={e=>setExportSettings({...exportSettings, marginOuterMm: Number(e.target.value)})} className="w-full border-2 border-black p-1" />
                               </div>
                               <div>
                                  <label className="text-xs font-bold">GÓRA/DÓŁ</label>
                                  <input type="number" step="0.1" value={exportSettings.marginTopMm} onChange={e=>setExportSettings({...exportSettings, marginTopMm: Number(e.target.value), marginBottomMm: Number(e.target.value)})} className="w-full border-2 border-black p-1" />
                               </div>
                          </div>
                      </div>
                  </div>

                  <div className="flex gap-4">
                      <button onClick={() => setShowExportModal(false)} className="comic-btn bg-gray-300 w-1/3 py-4 text-xl font-bold">ANULUJ</button>
                      <button onClick={executePrint} className="comic-btn bg-green-500 text-white w-2/3 py-4 text-xl font-bold hover:bg-green-400 shadow-[6px_6px_0px_black]">
                          GENERUJ PDF ({targetExportLang.toUpperCase()})
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* --- TITLE EDIT DIALOG --- */}
      {isEditingTitle && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-white border-[6px] border-black p-8 w-full max-w-lg shadow-[16px_16px_0px_rgba(0,0,0,1)]">
                  <h3 className="font-comic text-3xl mb-4 text-center">EDYTUJ TYTUŁ</h3>
                  <div className="flex flex-col gap-4 mb-6">
                      <div>
                          <label className="font-bold text-sm">POLSKI (Zmiana przetłumaczy resztę)</label>
                          <input 
                            value={tempTitles.pl}
                            onChange={(e) => setTempTitles({...tempTitles, pl: e.target.value})}
                            className="w-full border-2 border-black p-2 font-comic text-xl uppercase"
                            placeholder="Tytuł PL"
                          />
                      </div>
                      <div>
                          <label className="font-bold text-sm">FRANÇAIS</label>
                          <input 
                            value={tempTitles.fr}
                            onChange={(e) => setTempTitles({...tempTitles, fr: e.target.value})}
                            className="w-full border-2 border-black p-2 font-comic text-xl uppercase"
                            placeholder="Titre FR"
                          />
                      </div>
                      <div>
                          <label className="font-bold text-sm">ENGLISH</label>
                          <input 
                            value={tempTitles.en}
                            onChange={(e) => setTempTitles({...tempTitles, en: e.target.value})}
                            className="w-full border-2 border-black p-2 font-comic text-xl uppercase"
                            placeholder="Title EN"
                          />
                      </div>
                  </div>
                  <div className="flex gap-4">
                      <button onClick={() => setIsEditingTitle(false)} className="comic-btn bg-gray-200 w-1/2 py-3 text-xl font-bold">ANULUJ</button>
                      <button onClick={handleSaveTitle} className="comic-btn bg-yellow-400 w-1/2 py-3 text-xl font-bold">ZAPISZ</button>
                  </div>
              </div>
          </div>
      )}

      {/* --- IMAGE PROMPT EDIT DIALOG --- */}
      {editingImagePromptId && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-white border-[6px] border-black p-6 w-full max-w-lg shadow-[16px_16px_0px_rgba(0,0,0,1)]">
                  <h3 className="font-comic text-3xl mb-4 text-center">EDYTUJ OPIS SCENY</h3>
                  <textarea 
                      value={tempScenePrompt} 
                      onChange={(e) => setTempScenePrompt(e.target.value)}
                      className="w-full border-2 border-black p-3 h-32 text-sm mb-6 bg-gray-50"
                      placeholder="Opis sceny dla AI..."
                  />

                  <div className="flex gap-4">
                      <button onClick={() => setEditingImagePromptId(null)} className="comic-btn bg-gray-200 w-1/2 py-3 text-xl font-bold">ANULUJ</button>
                      <button onClick={handleSaveImagePrompt} className="comic-btn bg-purple-500 text-white w-1/2 py-3 text-xl font-bold">GENERUJ NOWY</button>
                  </div>
              </div>
          </div>
      )}

      {/* --- NARRATIVE EDIT DIALOG --- */}
      {editingNarrativeId && tempNarrative && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-white border-[6px] border-black p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-[16px_16px_0px_rgba(0,0,0,1)] flex flex-col">
                  <h3 className="font-comic text-3xl mb-4 text-center border-b-4 border-black pb-2">EDYTUJ TEKST (STRONA)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      {/* PL */}
                      <div className="flex flex-col gap-2">
                          <h4 className="font-bold text-center bg-red-100 border-2 border-black p-1">POLSKI</h4>
                          <textarea 
                              value={tempNarrative.caption.pl} 
                              onChange={(e) => setTempNarrative({...tempNarrative, caption: {...tempNarrative.caption, pl: e.target.value}})}
                              className="border-2 border-black p-2 h-32 text-sm" placeholder="Opis / Narracja"
                          />
                          <textarea 
                              value={tempNarrative.dialogue.pl} 
                              onChange={(e) => setTempNarrative({...tempNarrative, dialogue: {...tempNarrative.dialogue, pl: e.target.value}})}
                              className="border-2 border-black p-2 h-20 text-sm font-bold" placeholder="Dialog"
                          />
                      </div>
                       {/* FR */}
                      <div className="flex flex-col gap-2">
                          <h4 className="font-bold text-center bg-blue-100 border-2 border-black p-1">FRANÇAIS</h4>
                          <textarea 
                              value={tempNarrative.caption.fr} 
                              onChange={(e) => setTempNarrative({...tempNarrative, caption: {...tempNarrative.caption, fr: e.target.value}})}
                              className="border-2 border-black p-2 h-32 text-sm" placeholder="Description"
                          />
                          <textarea 
                              value={tempNarrative.dialogue.fr} 
                              onChange={(e) => setTempNarrative({...tempNarrative, dialogue: {...tempNarrative.dialogue, fr: e.target.value}})}
                              className="border-2 border-black p-2 h-20 text-sm font-bold" placeholder="Dialogue"
                          />
                      </div>
                       {/* EN */}
                      <div className="flex flex-col gap-2">
                          <h4 className="font-bold text-center bg-green-100 border-2 border-black p-1">ENGLISH</h4>
                          <textarea 
                              value={tempNarrative.caption.en} 
                              onChange={(e) => setTempNarrative({...tempNarrative, caption: {...tempNarrative.caption, en: e.target.value}})}
                              className="border-2 border-black p-2 h-32 text-sm" placeholder="Caption"
                          />
                          <textarea 
                              value={tempNarrative.dialogue.en} 
                              onChange={(e) => setTempNarrative({...tempNarrative, dialogue: {...tempNarrative.dialogue, en: e.target.value}})}
                              className="border-2 border-black p-2 h-20 text-sm font-bold" placeholder="Dialogue"
                          />
                      </div>
                  </div>

                  <div className="flex gap-4 mt-auto">
                      <button onClick={() => setEditingNarrativeId(null)} className="comic-btn bg-gray-200 w-1/3 py-3 text-xl font-bold">ANULUJ</button>
                      <button onClick={handleSaveNarrative} className="comic-btn bg-yellow-400 w-2/3 py-3 text-xl font-bold">ZATWIERDŹ ZMIANY</button>
                  </div>
              </div>
          </div>
      )}

      <Setup 
          show={showSetup}
          isTransitioning={isTransitioning}
          hero={hero}
          friend={friend}
          selectedGenre={selectedGenre}
          selectedAgeRange={selectedAgeRange}
          customPremise={customPremise}
          storyScript={storyScript}
          timePeriod={timePeriod}
          richMode={richMode}
          pageCount={pageCount}
          coloringPageCount={coloringPageCount}
          imageGenMode={imageGenMode}
          comfyUrl={comfyUrl}
          comfyCheckpoint={comfyCheckpoint}
          onHeroUpload={handleHeroUpload}
          onFriendUpload={handleFriendUpload}
          onGenreChange={setSelectedGenre}
          onAgeRangeChange={setSelectedAgeRange}
          onPremiseChange={setCustomPremise}
          onScriptChange={setStoryScript}
          onTimePeriodChange={setTimePeriod}
          onRichModeChange={setRichMode}
          onPageCountChange={setPageCount}
          onColoringPageCountChange={setColoringPageCount}
          onHeroNameChange={handleHeroName}
          onFriendNameChange={handleFriendName}
          onHeroDescChange={handleHeroDesc}
          onFriendDescChange={handleFriendDesc}
          onImageGenModeChange={setImageGenMode}
          onComfyUrlChange={setComfyUrl}
          onComfyCheckpointChange={setComfyCheckpoint}
          onLaunch={launchStory}
          onLoadSeries={handleLoadSeries}
      />
      
      <Book 
          comicFaces={comicFaces}
          currentSheetIndex={currentSheetIndex}
          isStarted={isStarted}
          isSetupVisible={showSetup && !isTransitioning}
          displayLanguage={displayLanguage}
          customTitle={customTitles[displayLanguage]}
          imageGenMode={imageGenMode}
          comfyUrl={comfyUrl}
          onSheetClick={handleSheetClick}
          onChoice={handleChoice}
          onOpenBook={() => setCurrentSheetIndex(1)}
          onDownload={() => {}} 
          onPrint={handleExportPDF} 
          onReset={resetApp}
          onLanguageChange={setDisplayLanguage}
          onRegenerate={handleRegenerateImage}
          onEditNarrative={handleEditNarrative}
          onEditImagePrompt={handleEditImagePrompt}
          onManualImageUpload={handleManualImageUpload}
      />

      {/* --- FIXED CONTROL BAR --- */}
      {isStarted && (
        <div className="fixed bottom-0 left-0 right-0 z-[100] bg-black border-t-4 border-yellow-400 p-2 md:p-3 flex flex-col items-center gap-2 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
            
            {/* Top Row: Tokens & Reset */}
            <div className="w-full flex justify-between items-center px-4 max-w-5xl">
                 <div className="flex items-center gap-2">
                     <span className="text-gray-400 font-mono text-sm">TOKENS:</span>
                     <span className="text-yellow-400 font-mono text-lg">{tokenCount.toLocaleString()}</span>
                     <button onClick={() => setTokenCount(0)} className="text-xs bg-gray-800 text-white px-2 py-1 ml-2 rounded border border-gray-600 hover:bg-red-900">RESET</button>
                 </div>
                 <div className="text-gray-500 text-xs hidden md:block">AUTOSAVE: ON</div>
            </div>

            {/* Bottom Row: Controls */}
            <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4 w-full">
                <span className="text-white font-comic text-xl hidden md:inline uppercase tracking-wider">
                    {displayLanguage === 'pl' ? 'POBIERZ:' : displayLanguage === 'fr' ? 'TÉLÉCHARGER:' : 'DOWNLOAD:'}
                </span>
                
                <div className="flex gap-2">
                    <button onClick={() => handleExportPDF('pl')} className="comic-btn bg-white text-black px-3 py-1 md:px-4 md:py-2 text-lg font-bold hover:bg-yellow-100 flex items-center gap-2">
                        <span className="hidden md:inline">PDF</span> <span className="text-xl">🇵🇱</span>
                    </button>
                    <button onClick={() => handleExportPDF('fr')} className="comic-btn bg-white text-black px-3 py-1 md:px-4 md:py-2 text-lg font-bold hover:bg-blue-100 flex items-center gap-2">
                        <span className="hidden md:inline">PDF</span> <span className="text-xl">🇫🇷</span>
                    </button>
                    <button onClick={() => handleExportPDF('en')} className="comic-btn bg-white text-black px-3 py-1 md:px-4 md:py-2 text-lg font-bold hover:bg-red-100 flex items-center gap-2">
                        <span className="hidden md:inline">PDF</span> <span className="text-xl">🇺🇸</span>
                    </button>
                </div>
                
                <div className="h-6 w-[2px] bg-gray-700 mx-1"></div>
                
                <button onClick={handleOpenEditTitle} className="comic-btn bg-blue-500 text-white px-3 py-1 md:px-4 md:py-2 text-lg font-bold hover:bg-blue-400 flex items-center gap-2">
                     <span>✏️ TYTUŁ</span>
                </button>

                <button onClick={handleExportSeries} className="comic-btn bg-purple-600 text-white px-3 py-1 md:px-4 md:py-2 text-lg font-bold hover:bg-purple-500 flex items-center gap-2" title="Zapisz Serię">
                     <span>💾 SERIA</span>
                </button>
                
                <button onClick={resetApp} className="comic-btn bg-red-600 text-white px-4 py-1 md:px-6 md:py-2 text-lg font-bold hover:bg-red-500">
                    {displayLanguage === 'pl' ? 'NOWA' : displayLanguage === 'fr' ? 'RESET' : 'RESET'}
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
