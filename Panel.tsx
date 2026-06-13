
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { ComicFace, INITIAL_PAGES, GATE_PAGE, LangCode } from './types';
import { LoadingFX } from './LoadingFX';

interface PanelProps {
    face?: ComicFace;
    allFaces: ComicFace[];
    displayLanguage: LangCode;
    customTitle?: string;
    imageGenMode: 'gemini' | 'comfy_api' | 'manual';
    comfyUrl: string;
    onChoice: (pageIndex: number, choice: string) => void;
    onOpenBook: () => void;
    onDownload: () => void;
    onPrint: (lang: LangCode) => void;
    onReset: () => void;
    onLanguageChange: (lang: LangCode) => void;
    onRegenerate: (id: string) => void;
    onEditNarrative: (id: string) => void;
    onEditImagePrompt: (id: string) => void;
    onManualImageUpload: (id: string, file: File) => void;
}

export const Panel: React.FC<PanelProps> = ({ face, allFaces, displayLanguage, customTitle, imageGenMode, comfyUrl, onChoice, onOpenBook, onDownload, onPrint, onReset, onLanguageChange, onRegenerate, onEditNarrative, onEditImagePrompt, onManualImageUpload }) => {
    if (!face) return <div className="w-full h-full bg-gray-950" />;

    const handleDownloadImage = () => {
        if (!face?.imageUrl) return;
        const a = document.createElement('a');
        a.href = face.imageUrl;
        a.download = `komiks_strona_${face.pageIndex || 'cover'}.png`;
        a.click();
    };
    
    // Loading State
    const isGeminiLoading = imageGenMode === 'gemini' && face.isLoading && !face.imageUrl;
    const isNoNarrativeLoading = !face.narrative && face.type !== 'cover' && face.type !== 'back_cover';
    if ((isGeminiLoading || isNoNarrativeLoading) && face.type !== 'text_only') {
        return <LoadingFX />;
    }
    if (face.isLoading && face.type === 'text_only' && !face.narrative) return <LoadingFX />; 
    
    const isFullBleed = face.type === 'cover' || face.type === 'back_cover';

    // Text Content based on language
    const caption = face.narrative?.caption?.[displayLanguage];
    const dialogue = face.narrative?.dialogue?.[displayLanguage];
    
    // Choices based on language
    const choices = face.choices?.map(c => c[displayLanguage]) || [];

    // Title Strategy: Prop > Map > Fallback
    const titleMap = { pl: "NIESKOŃCZONE OPOWIEŚCI", fr: "HISTOIRES INFINIES", en: "INFINITE STORIES" };
    const title = customTitle || titleMap[displayLanguage];

    // --- TEXT ONLY PAGE RENDER (Novel Mode) ---
    // FIXED: Strictly centered flex layout within border constraints
    if (face.type === 'text_only') {
        return (
            <div className="panel-container relative bg-[#fdfbf7] border-[16px] border-[#1a1a1a] flex flex-col justify-center items-center p-8 md:p-12 overflow-hidden shadow-inner group">
                <style>{`
                  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&display=swap');
                `}</style>
                <div className="absolute inset-0 opacity-10 pointer-events-none" 
                     style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}}>
                </div>
                
                <div className="relative z-10 w-full h-full flex flex-col justify-center items-center">
                    <div className="max-w-[90%] text-center">
                         <p className="font-serif text-2xl md:text-3xl leading-loose text-gray-900 drop-shadow-sm font-[Cinzel] mb-8">
                            {caption}
                         </p>
                    </div>
                    {dialogue && (
                        <div className="border-t-2 border-b-2 border-yellow-500 py-6 px-8 bg-yellow-50/80 max-w-[85%]">
                            <p className="font-comic text-2xl md:text-3xl italic text-gray-800 text-center leading-normal">
                                "{dialogue}"
                            </p>
                        </div>
                    )}
                </div>
                {/* Page Number */}
                <div className="absolute bottom-4 text-center font-serif font-bold text-gray-400">
                    - {face.pageIndex} -
                </div>

                {/* Edit Button for Text Page */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onEditNarrative(face.id); }}
                    className="absolute top-4 right-4 bg-white border-2 border-black p-2 opacity-0 group-hover:opacity-100 hover:bg-yellow-200 transition-opacity z-50 rounded-full shadow-md"
                    title="Edytuj Tekst"
                >
                    ✏️
                </button>
            </div>
        );
    }

    // --- NORMAL IMAGE PANEL RENDER ---
    return (
        <div className={`panel-container relative group ${isFullBleed ? '!p-0 !bg-[#0a0a0a]' : ''}`}>
            <div className="gloss"></div>
            {face.imageUrl ? (
                <img src={face.imageUrl} alt="Comic panel" className={`panel-image ${isFullBleed ? '!object-cover' : ''}`} />
            ) : (
                <div 
                  className="absolute inset-0 bg-[#f3f7fa] border-4 border-black border-dashed m-3 p-4 flex flex-col justify-between items-center text-center overflow-y-auto"
                  style={{
                      backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                      backgroundSize: '16px 16px'
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file && file.type.startsWith('image/')) {
                          onManualImageUpload(face.id, file);
                      }
                  }}
                  onPaste={(e) => {
                      const items = e.clipboardData?.items;
                      if (items) {
                          for (const item of Array.from(items)) {
                              const typedItem = item as DataTransferItem;
                              if (typedItem.type.startsWith('image/')) {
                                  const file = typedItem.getAsFile();
                                  if (file) {
                                      onManualImageUpload(face.id, file);
                                  }
                              }
                          }
                      }
                  }}
                >
                    {/* Header */}
                    <div className="w-full">
                        <div className="font-comic text-2xl text-blue-900 uppercase font-bold tracking-tight rotate-[1deg] bg-yellow-300 border-2 border-black px-2 mt-2 inline-block">
                            SZKIC STRONY #{face.pageIndex}
                        </div>
                        <p className="text-xs uppercase font-mono tracking-wider text-blue-500 mt-2 font-bold block">
                            {imageGenMode === 'comfy_api' 
                              ? (face.isLoading ? '⚡ Generowanie w ComfyUI...' : face.isComfyError ? '🔴 Błąd ComfyUI / Tryb Ręczny' : '⚙️ Tryb ComfyUI')
                              : '📁 Tryb Ręczny: Wgraj swój plik'}
                        </p>
                    </div>

                    {/* Central visual indicator / error / dropzone */}
                    <div className="my-2 flex-1 flex flex-col justify-center items-center w-full max-w-sm px-2">
                        {face.isComfyError ? (
                            <div className="bg-red-50 border-2 border-red-500 p-2 text-red-700 text-xs text-left leading-normal rounded w-full mb-2">
                                <b>Błąd połączenia z ComfyUI:</b>
                                <p className="font-mono mt-1 text-[10px] break-all leading-relaxed bg-white p-1 border">{face.comfyErrorMessage || 'Network connection failed'}</p>
                            </div>
                        ) : null}

                        {face.isImageError ? (
                            <div className="bg-amber-50 border-2 border-amber-600 p-3 text-amber-900 text-xs text-left leading-relaxed rounded-md w-full mb-3 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                                <b className="text-red-700 uppercase block mb-1">⚠️ Przekroczono darmowy limit API / Quota Exceeded</b>
                                <p className="font-semibold text-gray-800">
                                  Darmowy limit generowania obrazów został wyczerpany lub wystąpił błąd serwera.
                                </p>
                                <ul className="list-disc pl-4 mt-2 space-y-1 text-[11px] text-gray-700">
                                  <li>
                                    Możesz wgrać <b>własną grafikę</b> lub <b>szkic</b> przeciągając plik tutaj.
                                  </li>
                                  <li>
                                    Skopiuj angielski prompt poniżej i wygeneruj go w darmowym generatorze (np. <i>Bing Image Creator, Leonardo AI</i>), a następnie wklej go tutaj!
                                  </li>
                                  <li>
                                    Możesz też zmienić w ustawieniach opcję rysowania na <b>ComfyUI</b> lub <b>Manualną</b>.
                                  </li>
                                </ul>
                                <details className="mt-2 text-[10px] text-gray-500">
                                  <summary className="cursor-pointer font-mono font-bold hover:text-black">Pokaż szczegóły błędu</summary>
                                  <p className="font-mono mt-1 break-all bg-white p-1 border">{face.imageErrorMessage || 'Quota Exhausted'}</p>
                                </details>
                            </div>
                        ) : null}

                        {/* Drop / Paste/ Upload box */}
                        <label className="border-4 border-dashed border-blue-300 bg-white hover:bg-blue-50/50 hover:border-blue-500 p-4 w-full flex flex-col items-center justify-center cursor-pointer transition-colors shadow-sm">
                            <span className="text-4xl mb-1">🖼️</span>
                            <span className="font-bold text-sm text-blue-950 block">Upuść tutaj wygenerowany obraz</span>
                            <span className="text-[10px] text-gray-500 block mt-1">(lub kliknij / wklej skrótem Ctrl + V)</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) onManualImageUpload(face.id, file);
                              }} 
                            />
                        </label>
                    </div>

                    {/* Footer: English Prompt copier */}
                    {face.narrative?.scene && (
                        <div className="w-full bg-slate-100 border-2 border-black p-2 text-left">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-[10px] uppercase font-mono font-bold text-gray-500">ANGIELSKI PROMPT DLA AI:</span>
                                <button 
                                  onClick={(e) => {
                                      e.stopPropagation();
                                      navigator.clipboard.writeText(face.narrative?.scene || '');
                                      alert("Prompt skopiowany do schowka!");
                                  }}
                                  className="text-xs bg-yellow-400 font-bold border border-black hover:bg-yellow-300 px-2 py-0.5"
                                >
                                    📋 KOPIUJ PROMPT
                                </button>
                            </div>
                            <p className="text-xs font-mono text-gray-700 line-clamp-3 bg-white p-1 border select-all" title={face.narrative.scene}>
                                {face.narrative.scene}
                            </p>
                        </div>
                    )}
                </div>
            )}
            
            {/* Coloring Badge */}
            {face.type === 'coloring' && (
                <div className="absolute top-4 right-4 bg-white border-2 border-black px-3 py-1 font-comic text-sm z-30 shadow-sm rotate-3">
                    🖍️ KOLOROWANKA
                </div>
            )}

            {/* --- HTML TEXT OVERLAYS - DOCKED TO EDGES TO AVOID COVERING CHARACTERS --- */}
            
            {/* Caption Box - Docked Top */}
            {face.type === 'story' && caption && !allFaces.some(f => f.type === 'text_only') && (
                <div className="absolute top-0 inset-x-0 bg-yellow-400 border-b-[3px] border-black p-3 shadow-md z-10 flex justify-center">
                    <p className="font-comic text-xl leading-tight text-black tracking-wide uppercase text-center max-w-[95%]">
                        {caption}
                    </p>
                </div>
            )}

            {/* Dialogue Bubble - Docked Bottom */}
            {face.type === 'story' && dialogue && !allFaces.some(f => f.type === 'text_only') && (
                <div className="absolute bottom-0 inset-x-0 bg-white border-t-[3px] border-black p-4 z-10 shadow-[0_-4px_10px_rgba(0,0,0,0.3)] min-h-[80px] flex items-center justify-center">
                    <p className="font-sans font-bold text-xl leading-tight text-black text-center max-w-[90%]">
                        {dialogue}
                    </p>
                </div>
            )}

            {/* HOVER CONTROLS: REGENERATE & EDIT TEXT - NOW AVAILABLE ON ALL PAGES */}
            <div className="absolute top-16 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-40">
                {/* Cover controls */}
                {face.type === 'cover' && (
                    <>
                        <label className="bg-white border-2 border-black w-14 h-14 md:w-10 md:h-10 rounded-full hover:bg-yellow-200 flex items-center justify-center shadow-md font-bold text-xl cursor-pointer animate-pulse" title="Wgraj obraz okładki">
                            📁
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) onManualImageUpload(face.id, file);
                              }} 
                            />
                        </label>
                        {face.imageUrl && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleDownloadImage(); }}
                                className="bg-white border-2 border-black w-14 h-14 md:w-10 md:h-10 rounded-full hover:bg-green-200 flex items-center justify-center shadow-md font-bold text-xl"
                                title="Pobierz ten obraz"
                            >
                                💾
                            </button>
                        )}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onPrint(displayLanguage); }}
                            className="bg-white border-2 border-black w-14 h-14 md:w-10 md:h-10 rounded-full hover:bg-rose-200 flex items-center justify-center shadow-md font-bold text-xl"
                            title="Eksportuj do PDF"
                        >
                            🖨️
                        </button>
                        {imageGenMode === 'gemini' && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onRegenerate(face.id); }}
                                className="bg-white border-2 border-black w-14 h-14 md:w-10 md:h-10 rounded-full hover:bg-blue-200 flex items-center justify-center shadow-md font-bold text-xl"
                                title="Generuj obraz okładki przez AI"
                            >
                                🔄
                            </button>
                        )}
                    </>
                )}
                
                {/* Standard pages controls */}
                {!face.type.includes('cover') && (
                    <>
                        {face.type !== 'coloring' && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onEditNarrative(face.id); }}
                                className="bg-white border-2 border-black w-10 h-10 rounded-full hover:bg-yellow-200 flex items-center justify-center shadow-md font-bold text-xl"
                                title="Edytuj Tekst"
                            >
                                ✏️
                            </button>
                        )}
                        <label className="bg-white border-2 border-black w-10 h-10 rounded-full hover:bg-green-200 flex items-center justify-center shadow-md font-bold text-xl cursor-pointer" title="Wgraj własny obraz strony">
                            📁
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) onManualImageUpload(face.id, file);
                              }} 
                            />
                        </label>
                        {face.imageUrl && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleDownloadImage(); }}
                                className="bg-white border-2 border-black w-10 h-10 rounded-full hover:bg-teal-200 flex items-center justify-center shadow-md font-bold text-xl"
                                title="Pobierz ten obraz"
                            >
                                💾
                            </button>
                        )}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onEditImagePrompt(face.id); }}
                            className="bg-white border-2 border-black w-10 h-10 rounded-full hover:bg-purple-200 flex items-center justify-center shadow-md font-bold text-xl"
                            title="Edytuj Obraz (Prompt)"
                        >
                            🎨
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onRegenerate(face.id); }}
                            className="bg-white border-2 border-black w-10 h-10 rounded-full hover:bg-blue-200 flex items-center justify-center shadow-md font-bold text-xl"
                            title="Przerysuj (Regenerate)"
                        >
                            🔄
                        </button>
                    </>
                )}
            </div>

            {/* Decision Buttons */}
            {face.isDecisionPage && choices.length > 0 && (
                <div className={`absolute bottom-0 inset-x-0 p-6 pb-12 flex flex-col gap-3 items-center justify-end transition-opacity duration-500 ${face.resolvedChoice ? 'opacity-0 pointer-events-none' : 'opacity-100'} bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20`}>
                    <p className="text-white font-comic text-2xl uppercase tracking-widest animate-pulse">
                        {displayLanguage === 'pl' ? 'Co robisz?' : displayLanguage === 'fr' ? 'Que faites-vous?' : 'What do you do?'}
                    </p>
                    {choices.map((choiceText, i) => (
                        <button key={i} onClick={(e) => { e.stopPropagation(); if(face.pageIndex) onChoice(face.pageIndex, choiceText); }}
                          className={`comic-btn w-full py-3 text-xl font-bold tracking-wider ${i===0?'bg-yellow-400 hover:bg-yellow-300':'bg-blue-500 text-white hover:bg-blue-400'}`}>
                            {choiceText}
                        </button>
                    ))}
                </div>
            )}

            {/* Cover Action & Title */}
            {face.type === 'cover' && (
                 <>
                    <div className="absolute top-12 inset-x-0 flex justify-center z-20 px-4 pointer-events-none">
                        <h1 className="font-comic text-6xl md:text-8xl text-yellow-400 text-center leading-none" 
                            style={{textShadow: '4px 4px 0px black, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000'}}>
                            {title}
                        </h1>
                    </div>

                     <div className="absolute bottom-20 inset-x-0 flex justify-center z-20">
                         <button onClick={(e) => { e.stopPropagation(); onOpenBook(); }}
                          
                          className="comic-btn bg-yellow-400 px-10 py-4 text-3xl font-bold hover:scale-105 animate-bounce">
                             {false ? 
                                (displayLanguage === 'pl' ? 'PISANIE...' : displayLanguage === 'fr' ? 'ÉCRITURE...' : 'WRITING...') 
                                : 
                                (displayLanguage === 'pl' ? 'CZYTAJ' : displayLanguage === 'fr' ? 'LIRE' : 'READ')}
                         </button>
                     </div>
                 </>
            )}

            {/* Back Cover Actions */}
            {face.type === 'back_cover' && (
                <div className="absolute bottom-12 inset-x-0 flex flex-col items-center gap-4 z-20 px-4">
                    <p className="font-comic text-white text-3xl mb-4 text-center">
                        {displayLanguage === 'pl' ? 'KONIEC...?' : displayLanguage === 'fr' ? 'FIN...?' : 'THE END...?'}
                    </p>
                    <button onClick={(e) => { e.stopPropagation(); onReset(); }} className="comic-btn bg-green-500 text-white px-8 py-4 text-2xl font-bold hover:scale-105 mt-4 shadow-[6px_6px_0px_black]">
                        {displayLanguage === 'pl' ? 'NOWA PRZYGODA' : displayLanguage === 'fr' ? 'NOUVELLE AVENTURE' : 'NEW ADVENTURE'}
                    </button>
                </div>
            )}

            {/* Language Toggles (Top Right) */}
            <div className="absolute top-3 right-3 flex gap-2 z-30 opacity-80 hover:opacity-100 transition-opacity">
                <button onClick={(e)=>{e.stopPropagation(); onLanguageChange('pl')}} className={`w-10 h-8 border-2 border-black bg-white rounded flex items-center justify-center text-xl transition-transform ${displayLanguage==='pl'?'scale-125 shadow-md z-10':''}`}>🇵🇱</button>
                <button onClick={(e)=>{e.stopPropagation(); onLanguageChange('fr')}} className={`w-10 h-8 border-2 border-black bg-white rounded flex items-center justify-center text-xl transition-transform ${displayLanguage==='fr'?'scale-125 shadow-md z-10':''}`}>🇫🇷</button>
                <button onClick={(e)=>{e.stopPropagation(); onLanguageChange('en')}} className={`w-10 h-8 border-2 border-black bg-white rounded flex items-center justify-center text-xl transition-transform ${displayLanguage==='en'?'scale-125 shadow-md z-10':''}`}>🇺🇸</button>
            </div>
        </div>
    );
}
