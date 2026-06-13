
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// Limits are now dynamic, but we keep defaults
export const DEFAULT_PAGE_COUNT = 10;
export const INITIAL_PAGES = 2;
export const GATE_PAGE = 2;
export const BATCH_SIZE = 2; // Reduced batch size for smoother streaming
export const DECISION_PAGES = [3]; // Simplified for now

export const GENRES = [
    "Kreskówka / Rysunkowe",
    "Klasyczny Horror", 
    "Superbohaterowie Akcji", 
    "Mroczne Sci-Fi", 
    "High Fantasy", 
    "Neon Noir Detektywistyczny", 
    "Post-Apo", 
    "Lekka Komedia", 
    "Dramat Nastoletni / Okruchy Życia", 
    "Własny"
];

export const AGE_RANGES = [
    "Maluchy (3-5 lat)",
    "Dzieci (5-8 lat)",
    "Wczesnoszkolny (9-12 lat)",
    "Młodzież (13-17 lat)",
    "Dorośli (18+)"
];

export const TONES = [
    "DUŻO AKCJI (Krótkie, dynamiczne dialogi. Skupienie na ruchu.)",
    "WEWNĘTRZNY MONOLOG (Dużo przemyśleń w ramkach narracyjnych.)",
    "DOWCIPNY (Postacie używają humoru jako mechanizmu obronnego.)",
    "OPEROWY (Wielkie, dramatyczne deklaracje i wysoka stawka.)",
    "LUŹNY (Naturalne dialogi, skupienie na relacjach.)",
    "POGODNY (Ciepły, delikatny, optymistyczny.)"
];

export type LangCode = 'pl' | 'fr' | 'en';

export const LANGUAGES = [
    { code: 'pl', name: 'Polski' },
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English (US)' }
];

export interface TrilingualText {
    pl: string;
    fr: string;
    en: string;
}

export interface ComicFace {
  id: string;
  type: 'cover' | 'story' | 'back_cover' | 'text_only' | 'coloring';
  imageUrl?: string;
  narrative?: Beat;
  choices?: TrilingualText[]; // Array of trilingual choices
  resolvedChoice?: string; // We store the key or the PL version as ID
  isLoading: boolean;
  pageIndex?: number;
  isDecisionPage?: boolean;
  isManualPending?: boolean;
  isComfyError?: boolean;
  comfyErrorMessage?: string;
  isImageError?: boolean;
  imageErrorMessage?: string;
}

export interface Beat {
  caption: TrilingualText;
  dialogue: TrilingualText;
  scene: string;
  choices: TrilingualText[];
  focus_char: 'hero' | 'friend' | 'other';
}

export interface Persona {
  base64?: string; // Optional now for text-only heroes
  mimeType?: string; // Correct MIME type (image/png, image/jpeg, etc.)
  desc: string;
  name?: string;
}

export interface SeriesSaveData {
    title: string;
    timestamp: number;
    hero: Persona;
    friend: Persona | null;
    genre: string;
    ageRange: string;
    timePeriod?: string; // New field
    fullHistoryText: string; // The accumulated narrative from previous issues
}

// --- EXPORT TYPES ---
export interface ExportFormat {
    name: string;
    widthMm: number;
    heightMm: number;
}

export const EXPORT_FORMATS: ExportFormat[] = [
    { name: "A4", widthMm: 210, heightMm: 297 },
    { name: "A5", widthMm: 148, heightMm: 210 },
    { name: "Amazon KDP 6\" x 9\"", widthMm: 152.4, heightMm: 228.6 },
    { name: "Amazon KDP 8.5\" x 11\"", widthMm: 215.9, heightMm: 279.4 },
    { name: "Kwadrat 8.5\" x 8.5\"", widthMm: 215.9, heightMm: 215.9 },
];

export interface ExportSettings {
    format: ExportFormat;
    useCustomSize: boolean;
    customWidth: number;
    customHeight: number;
    bleedMm: number; // Spad
    marginTopMm: number;
    marginBottomMm: number;
    marginOuterMm: number;
    marginInnerMm: number; // Gutter
}
