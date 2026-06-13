
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { GENRES, AGE_RANGES, Persona, DEFAULT_PAGE_COUNT } from './types';

interface SetupProps {
    show: boolean;
    isTransitioning: boolean;
    hero: Persona | null;
    friend: Persona | null;
    selectedGenre: string;
    selectedAgeRange: string;
    customPremise: string;
    storyScript: string;
    timePeriod: string;
    richMode: boolean;
    pageCount: number;
    coloringPageCount: number;
    imageGenMode: 'gemini' | 'comfy_api' | 'manual';
    comfyUrl: string;
    comfyCheckpoint: string;
    onHeroUpload: (file: File) => void;
    onFriendUpload: (file: File) => void;
    onGenreChange: (val: string) => void;
    onAgeRangeChange: (val: string) => void;
    onPremiseChange: (val: string) => void;
    onScriptChange: (val: string) => void;
    onTimePeriodChange: (val: string) => void;
    onRichModeChange: (val: boolean) => void;
    onPageCountChange: (val: number) => void;
    onColoringPageCountChange: (val: number) => void;
    onHeroNameChange: (val: string) => void;
    onFriendNameChange: (val: string) => void;
    onHeroDescChange: (val: string) => void;
    onFriendDescChange: (val: string) => void;
    onImageGenModeChange: (val: 'gemini' | 'comfy_api' | 'manual') => void;
    onComfyUrlChange: (val: string) => void;
    onComfyCheckpointChange: (val: string) => void;
    onLaunch: () => void;
    onLoadSeries: (file: File) => void;
}

const Footer = () => {
  const [remixIndex, setRemixIndex] = useState(0);
  const remixes = [
    "Dodaj dźwięki do paneli",
    "Animuj panele za pomocą Veo 3",
    "Dodaj generator złoczyńców",
    "Drukuj fizyczne kopie",
    "Dodaj narrację głosową",
    "Stwórz wspólne uniwersum"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setRemixIndex(prev => (prev + 1) % remixes.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black text-white py-4 px-8 flex flex-col md:flex-row justify-between items-center z-[300] border-t-4 border-yellow-400 font-comic">
        <div className="flex items-center gap-3 text-xl md:text-2xl">
            <span className="text-yellow-400 font-bold">POMYSŁ NA REMIX:</span>
            <span className="animate-pulse">{remixes[remixIndex]}</span>
        </div>
        <div className="flex items-center gap-6 mt-3 md:mt-0">
            <span className="text-gray-400 text-base hidden md:inline">Zbudowane z Gemini</span>
            <a href="https://x.com/ammaar" target="_blank" rel="noopener noreferrer" className="text-white hover:text-yellow-400 transition-colors text-2xl">Stworzone przez @ammaar</a>
        </div>
    </div>
  );
};

export const Setup: React.FC<SetupProps> = (props) => {
    if (!props.show && !props.isTransitioning) return null;

    // Launch is enabled if: Hero Photo IS present OR Script IS present.
    const canLaunch = !!props.hero || !!props.storyScript.trim();

    return (
        <>
        <style>{`
             @keyframes knockout-exit {
                0% { transform: scale(1) rotate(1deg); }
                15% { transform: scale(1.1) rotate(-5deg); }
                100% { transform: translateY(-200vh) rotate(1080deg) scale(0.5); opacity: 1; }
             }
             @keyframes pow-enter {
                 0% { transform: translate(-50%, -50%) scale(0) rotate(-45deg); opacity: 0; }
                 30% { transform: translate(-50%, -50%) scale(1.5) rotate(10deg); opacity: 1; }
                 100% { transform: translate(-50%, -50%) scale(1.8) rotate(0deg); opacity: 0; }
             }
          `}</style>
        {props.isTransitioning && (
            <div className="fixed top-1/2 left-1/2 z-[210] pointer-events-none" style={{ animation: 'pow-enter 1s forwards ease-out' }}>
                <svg viewBox="0 0 200 150" className="w-[600px] h-[500px] drop-shadow-[0_10px_0_rgba(0,0,0,0.5)]">
                    <path d="M95.7,12.8 L110.2,48.5 L148.5,45.2 L125.6,74.3 L156.8,96.8 L119.4,105.5 L122.7,143.8 L92.5,118.6 L60.3,139.7 L72.1,103.2 L34.5,108.8 L59.9,79.9 L24.7,57.3 L62.5,54.4 L61.2,16.5 z" fill="#FFD700" stroke="black" strokeWidth="4"/>
                    <text x="100" y="95" textAnchor="middle" fontFamily="'Bangers', cursive" fontSize="60" fill="#DC2626" stroke="black" strokeWidth="2" transform="rotate(-5 100 75)">START!</text>
                </svg>
            </div>
        )}
        
        <div className={`fixed inset-0 z-[200] overflow-y-auto`}
             style={{
                 background: props.isTransitioning ? 'transparent' : 'rgba(0,0,0,0.9)', 
                 backdropFilter: props.isTransitioning ? 'none' : 'blur(8px)',
                 animation: props.isTransitioning ? 'knockout-exit 1s forwards cubic-bezier(.6,-0.28,.74,.05)' : 'none',
                 pointerEvents: props.isTransitioning ? 'none' : 'auto'
             }}>
          <div className="min-h-full flex items-center justify-center p-6 pb-40 md:pb-32">
            <div className="max-w-[1200px] w-full bg-white p-6 md:p-8 rotate-1 border-[8px] border-black shadow-[16px_16px_0px_rgba(0,0,0,0.6)] text-center relative">
                
                {/* --- HEADER --- */}
                <h1 className="font-comic text-6xl md:text-7xl text-red-600 leading-none mb-2 tracking-wide inline-block mr-4" style={{textShadow: '3px 3px 0px black'}}>NIESKOŃCZONE</h1>
                <h1 className="font-comic text-6xl md:text-7xl text-yellow-400 leading-none mb-8 tracking-wide inline-block" style={{textShadow: '3px 3px 0px black'}}>OPOWIEŚCI</h1>
                
                {/* --- LOAD SERIES BAR --- */}
                <div className="w-full bg-purple-100 border-4 border-black border-dashed p-4 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-left">
                        <h3 className="font-comic text-2xl text-purple-900 font-bold">KONTYNUUJ SERIĘ</h3>
                        <p className="text-sm text-purple-700">Wczytaj plik z poprzedniej sesji, aby zachować bohaterów i historię.</p>
                    </div>
                    <label className="comic-btn bg-purple-500 text-white text-xl px-6 py-3 cursor-pointer hover:bg-purple-400 shadow-[4px_4px_0px_black]">
                        📂 WCZYTAJ PLIK ZAPISU (.JSON)
                        <input type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && props.onLoadSeries(e.target.files[0])} />
                    </label>
                </div>

                <div className="flex flex-col md:flex-row gap-8 mb-8 text-left">
                    
                    {/* Left Column: Cast */}
                    <div className="flex-1 flex flex-col gap-4">
                        <div className="font-comic text-3xl text-black border-b-4 border-black mb-2">1. OBSADA</div>
                        
                        {/* HERO UPLOAD */}
                        <div className={`p-4 border-4 border-dashed ${props.hero ? 'border-green-500 bg-green-50' : 'border-blue-300 bg-blue-50'} transition-colors relative group`}>
                            <div className="flex justify-between items-center mb-2">
                                <p className="font-comic text-2xl uppercase font-bold text-blue-900">
                                    BOHATER <span className="text-sm text-black font-normal normal-case">(Opcjonalne, jeśli jest scenariusz)</span>
                                </p>
                                {props.hero && <span className="text-green-600 font-bold font-comic text-lg animate-pulse">✓ FOTO</span>}
                            </div>
                            
                            {props.hero && props.hero.base64 ? (
                                <div className="flex flex-col gap-2 mt-2">
                                     <div className="flex gap-4 items-center">
                                        <img src={`data:image/jpeg;base64,${props.hero.base64}`} alt="Hero Preview" className="w-20 h-20 object-cover border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,0.2)] bg-white rotate-[-2deg]" />
                                        <label className="cursor-pointer comic-btn bg-yellow-400 text-black text-sm px-3 py-1 hover:bg-yellow-300 uppercase">
                                            Zmień FOTO
                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onHeroUpload(e.target.files[0])} />
                                        </label>
                                     </div>
                                     <input 
                                        type="text" 
                                        placeholder="Imię Bohatera"
                                        value={props.hero.name || ''}
                                        onChange={(e) => props.onHeroNameChange(e.target.value)}
                                        className="w-full p-2 border-2 border-black font-comic text-lg uppercase"
                                     />
                                     <div className="flex flex-col gap-1 mt-1 text-left">
                                         <span className="text-xs font-bold text-gray-700">✍️ WYGLĄD/RYSOPIS:</span>
                                         <textarea 
                                             placeholder="Opisz wygląd bohatera (np. czerwony kaptur, długa broda)"
                                             value={props.hero.desc || ''}
                                             onChange={(e) => props.onHeroDescChange(e.target.value)}
                                             className="w-full p-2 border-2 border-black font-sans text-xs bg-white h-16 resize-none shadow-[2px_2px_0px_black] focus:ring-2 focus:ring-blue-500"
                                         />
                                     </div>
                                </div>
                            ) : (
                                <label className="comic-btn bg-blue-500 text-white text-2xl px-4 py-6 block w-full hover:bg-blue-400 cursor-pointer text-center">
                                    DODAJ ZDJĘCIE (OPCJA)
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onHeroUpload(e.target.files[0])} />
                                </label>
                            )}
                            <p className="text-xs text-gray-500 mt-2">Jeśli nie dodasz zdjęcia, stworzymy bohatera na podstawie Twojego scenariusza.</p>
                        </div>

                        {/* CO-STAR UPLOAD */}
                        <div className={`p-4 border-4 border-dashed ${props.friend ? 'border-green-500 bg-green-50' : 'border-purple-300 bg-purple-50'} transition-colors`}>
                            <div className="flex justify-between items-center mb-2">
                                <p className="font-comic text-2xl uppercase font-bold text-purple-900">WSPÓŁBOHATER (OPCJA)</p>
                                {props.friend && <span className="text-green-600 font-bold font-comic text-lg animate-pulse">✓ FOTO</span>}
                            </div>

                            {props.friend ? (
                                <div className="flex flex-col gap-2 mt-2">
                                    <div className="flex gap-4 items-center">
                                        <img src={`data:image/jpeg;base64,${props.friend.base64}`} alt="Co-Star Preview" className="w-20 h-20 object-cover border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,0.2)] bg-white rotate-[2deg]" />
                                        <label className="cursor-pointer comic-btn bg-yellow-400 text-black text-sm px-3 py-1 hover:bg-yellow-300 uppercase">
                                            Zmień FOTO
                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onFriendUpload(e.target.files[0])} />
                                        </label>
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Imię Współbohatera"
                                        value={props.friend.name || ''}
                                        onChange={(e) => props.onFriendNameChange(e.target.value)}
                                        className="w-full p-2 border-2 border-black font-comic text-lg uppercase"
                                     />
                                     <div className="flex flex-col gap-1 mt-1 text-left">
                                         <span className="text-xs font-bold text-gray-700">✍️ WYGLĄD/RYSOPIS:</span>
                                         <textarea 
                                             placeholder="Opisz wygląd współbohatera (np. zielony stworek, metalowy ramię)"
                                             value={props.friend.desc || ''}
                                             onChange={(e) => props.onFriendDescChange(e.target.value)}
                                             className="w-full p-2 border-2 border-black font-sans text-xs bg-white h-16 resize-none shadow-[2px_2px_0px_black] focus:ring-2 focus:ring-purple-500"
                                         />
                                     </div>
                                </div>
                            ) : (
                                <label className="comic-btn bg-purple-500 text-white text-2xl px-4 py-6 block w-full hover:bg-purple-400 cursor-pointer text-center">
                                    DODAJ ZDJĘCIE 
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onFriendUpload(e.target.files[0])} />
                                </label>
                            )}
                        </div>

                        {/* METODA GENEROWANIA OBRAZÓW */}
                        <div className="font-comic text-3xl text-black border-b-4 border-black mb-2 mt-4">2b. METODA GENEROWANIA OBRAZÓW</div>
                        <div className="bg-blue-50 border-4 border-black p-4 flex flex-col gap-3 shadow-[6px_6px_0px_black] relative rotate-[-1deg]">
                            <p className="text-sm font-sans text-gray-700 leading-normal mb-1">
                                Wybierz jak chcesz tworzyć rysunki. Opcje <b>ComfyUI</b> oraz <b>Ręczna</b> pozwalają na bezpłatną produkcję (bez płatnego konta Gemini!).
                            </p>
                            
                            {/* Option 1: Gemini */}
                            <label className={`flex items-start gap-3 p-3 border-2 border-black cursor-pointer bg-white transition-colors hover:bg-yellow-50 ${props.imageGenMode === 'gemini' ? 'bg-yellow-100 border-yellow-500 shadow-[2px_2px_0px_black]' : ''}`}>
                                <input type="radio" name="imageGenMode" checked={props.imageGenMode === 'gemini'} onChange={() => props.onImageGenModeChange('gemini')} className="mt-1 w-5 h-5 accent-black" />
                                <div className="text-left">
                                    <div className="font-comic font-bold text-lg leading-tight uppercase">🌟 Gemini 3 Pro (Płatny / Standardowy)</div>
                                    <p className="text-xs text-gray-600 font-sans mt-0.5">Automatyczne i szybkie generowanie w chmurze przy pomocy API Google.</p>
                                </div>
                            </label>

                            {/* Option 2: ComfyUI API */}
                            <label className={`flex items-start gap-3 p-3 border-2 border-black cursor-pointer bg-white transition-colors hover:bg-yellow-50 ${props.imageGenMode === 'comfy_api' ? 'bg-yellow-100 border-yellow-500 shadow-[2px_2px_0px_black]' : ''}`}>
                                <input type="radio" name="imageGenMode" checked={props.imageGenMode === 'comfy_api'} onChange={() => props.onImageGenModeChange('comfy_api')} className="mt-1 w-5 h-5 accent-black" />
                                <div className="text-left">
                                    <div className="font-comic font-bold text-lg leading-tight uppercase">⚙️ Automatyczny ComfyUI API</div>
                                    <p className="text-xs text-gray-600 font-sans mt-0.5">Twoje lokalne ComfyUI. Wymaga uruchomienia z flagą <code className="bg-gray-100 px-1 font-bold">--allow-cors</code> na Twoim komputerze.</p>
                                </div>
                            </label>

                            {/* Option 3: Manual / Upload */}
                            <label className={`flex items-start gap-3 p-3 border-2 border-black cursor-pointer bg-white transition-colors hover:bg-yellow-50 ${props.imageGenMode === 'manual' ? 'bg-yellow-100 border-yellow-500 shadow-[2px_2px_0px_black]' : ''}`}>
                                <input type="radio" name="imageGenMode" checked={props.imageGenMode === 'manual'} onChange={() => props.onImageGenModeChange('manual')} className="mt-1 w-5 h-5 accent-black" />
                                <div className="text-left">
                                    <div className="font-comic font-bold text-lg leading-tight uppercase">📁 Ręczna wrzutka (Zalecane / Darmowe)</div>
                                    <p className="text-xs text-gray-600 font-sans mt-0.5">100% darmowy, stabilny tryb. Kopiujesz gotowy angielski prompt, tworzysz obraz w swoim ComfyUI i przeciągasz plik prosto na planszę!</p>
                                </div>
                            </label>

                            {/* ComfyUI Settings Inputs */}
                            {props.imageGenMode === 'comfy_api' && (
                                <div className="mt-2 p-3 bg-white border-2 border-black flex flex-col gap-2 font-sans text-sm animate-fadeIn">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Lokalny adres URL ComfyUI:</label>
                                        <input type="text" value={props.comfyUrl} onChange={e => props.onComfyUrlChange(e.target.value)} placeholder="http://127.0.0.1:8188" className="w-full border border-black p-1 font-mono text-xs bg-gray-50 focus:bg-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-70 w-full">Nazwa modelu (Check-point):</label>
                                        <input type="text" value={props.comfyCheckpoint} onChange={e => props.onComfyCheckpointChange(e.target.value)} placeholder="v1-5-pruned-emaonly.safetensors" className="w-full border border-black p-1 font-mono text-xs bg-gray-50" />
                                        <span className="text-[10px] text-gray-500 block mt-0.5 leading-tight">Upewnij się, że masz ten model w folderze <code className="bg-gray-100 px-0.5 text-red-500 font-mono">models/checkpoints</code> w ComfyUI.</span>
                                    </div>
                                    
                                    <div className="bg-red-55 border border-red-200 text-red-800 p-2 text-xs leading-normal mt-1 rounded">
                                        ⚠️ <b>Uwaga o przeglądarce:</b> HTTPS uniemożliwi bezpośrednie pobranie obrazów z lokalnego adresu http (błąd Mixed Content), chyba że wyłączysz CORS/Mixed-content w przeglądarce lub wybierzesz stabilny i super wygodny <b>TRYB RĘCZNY</b>!
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Settings */}
                    <div className="flex-1 flex flex-col gap-4">
                        <div className="font-comic text-3xl text-black border-b-4 border-black mb-2">2. KONFIGURACJA</div>
                        
                        <div className="bg-yellow-50 p-6 border-4 border-black h-full flex flex-col gap-4 shadow-[8px_8px_0px_rgba(0,0,0,0.1)]">
                            {/* TIME PERIOD INPUT */}
                            <div>
                                <p className="font-comic text-xl mb-2 font-bold text-gray-800">CZAS AKCJI / EPOKA (STYL)</p>
                                <input 
                                    value={props.timePeriod} 
                                    onChange={(e) => props.onTimePeriodChange(e.target.value)} 
                                    placeholder="np. Współczesna Polska, Lata 80. USA, Średniowiecze, Cyberpunk..." 
                                    className="w-full p-2 border-4 border-black font-comic text-lg shadow-[4px_4px_0px_rgba(0,0,0,0.2)] bg-white" 
                                />
                                <p className="text-xs text-gray-500">To ustawienie wymusi spójność wizualną (ubrania, tła, pojazdy).</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="font-comic text-xl mb-2 font-bold text-gray-800">GATUNEK KOMIKSU</p>
                                    <select value={props.selectedGenre} onChange={(e) => props.onGenreChange(e.target.value)} className="w-full font-comic text-2xl p-3 border-4 border-black uppercase bg-white text-black cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.2)] focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-none transition-all h-14">
                                        {GENRES.map(g => <option key={g} value={g} className="text-black">{g}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <p className="font-comic text-xl mb-2 font-bold text-gray-800">PRZEDZIAŁ WIEKOWY</p>
                                    <select value={props.selectedAgeRange} onChange={(e) => props.onAgeRangeChange(e.target.value)} className="w-full font-comic text-2xl p-3 border-4 border-black uppercase bg-white text-black cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.2)] focus:outline-none h-14">
                                        {AGE_RANGES.map(a => <option key={a} value={a} className="text-black">{a}</option>)}
                                    </select>
                                </div>
                            </div>
                            
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-comic text-xl font-bold text-gray-800">ILOŚĆ STRON KOMIKSU</p>
                                    <span className="font-comic text-xl bg-white border-2 border-black px-2">{props.pageCount}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="4" 
                                    max="24" 
                                    step="2" 
                                    value={props.pageCount} 
                                    onChange={(e) => props.onPageCountChange(parseInt(e.target.value))}
                                    className="w-full h-4 bg-gray-200 rounded-lg appearance-none cursor-pointer border-2 border-black accent-red-600"
                                />
                                <div className="flex justify-between text-xs font-bold mt-1">
                                    <span>4</span>
                                    <span>24</span>
                                </div>
                            </div>

                            <div className="border-t-2 border-black pt-4">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-comic text-xl font-bold text-purple-800">ILOŚĆ KOLOROWANEK</p>
                                    <span className="font-comic text-xl bg-white border-2 border-purple-800 px-2 text-purple-800">{props.coloringPageCount}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="10" 
                                    step="1" 
                                    value={props.coloringPageCount} 
                                    onChange={(e) => props.onColoringPageCountChange(parseInt(e.target.value))}
                                    className="w-full h-4 bg-gray-200 rounded-lg appearance-none cursor-pointer border-2 border-black accent-purple-600"
                                />
                                <div className="flex justify-between text-xs font-bold mt-1 text-purple-900">
                                    <span>0 (Brak)</span>
                                    <span>10</span>
                                </div>
                            </div>

                            <label className="flex items-center gap-3 font-comic text-xl cursor-pointer text-black p-3 hover:bg-yellow-100 rounded border-2 border-transparent hover:border-yellow-300 transition-colors bg-white border-dashed border-gray-400">
                                <input type="checkbox" checked={props.richMode} onChange={(e) => props.onRichModeChange(e.target.checked)} className="w-6 h-6 accent-black" />
                                <div className="flex flex-col text-left">
                                    <span className="text-black font-bold">TRYB POWIEŚCIOWY</span>
                                    <span className="text-xs text-gray-600 font-sans normal-case">Układ: Tekst (Lewa) + Obraz (Prawa).</span>
                                </div>
                            </label>

                            {/* PREMISE OR SCRIPT TOGGLE */}
                            {props.selectedGenre === 'Własny' && (
                                <div>
                                    <p className="font-comic text-xl mb-2 font-bold text-gray-800">OGÓLNY POMYSŁ (Krótki opis)</p>
                                    <input value={props.customPremise} onChange={(e) => props.onPremiseChange(e.target.value)} placeholder="Np. Cyberpunkowe krasnoludy..." className="w-full p-2 border-4 border-black font-comic text-lg shadow-[4px_4px_0px_rgba(0,0,0,0.2)]" />
                                </div>
                            )}
                            
                            {/* FULL SCRIPT INPUT */}
                            <div className="flex-1 flex flex-col">
                                <p className="font-comic text-xl mb-2 font-bold text-gray-800 flex justify-between items-center">
                                    WKLEJ SWÓJ SCENARIUSZ <span className="text-xs font-sans font-normal text-red-500">(AI będzie się go trzymać!)</span>
                                </p>
                                <textarea 
                                    value={props.storyScript} 
                                    onChange={(e) => props.onScriptChange(e.target.value)} 
                                    placeholder="Wklej tutaj swój scenariusz lub historię. AI podzieli ją na strony i wygeneruje obrazy..." 
                                    className="w-full p-3 border-4 border-black font-sans text-base h-40 resize-none shadow-[4px_4px_0px_rgba(0,0,0,0.2)] focus:bg-yellow-50" 
                                />
                            </div>

                        </div>
                    </div>
                </div>

                <button onClick={props.onLaunch} disabled={!canLaunch || props.isTransitioning} className="comic-btn bg-red-600 text-white text-4xl px-10 py-6 w-full hover:bg-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed uppercase tracking-wider shadow-[8px_8px_0px_black] hover:shadow-[10px_10px_0px_black]">
                    {props.isTransitioning ? 'RYSOWANIE...' : 'ROZPOCZNIJ PRZYGODĘ!'}
                </button>
            </div>
          </div>
        </div>

        {/* Footer is only visible when setup is active */}
        <Footer />
        </>
    );
}
