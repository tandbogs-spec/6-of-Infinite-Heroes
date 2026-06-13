
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { ComicFace, LangCode } from './types';
import { Panel } from './Panel';

interface BookProps {
    comicFaces: ComicFace[];
    currentSheetIndex: number;
    isStarted: boolean;
    isSetupVisible: boolean;
    displayLanguage: LangCode;
    customTitle?: string;
    imageGenMode: 'gemini' | 'comfy_api' | 'manual';
    comfyUrl: string;
    onSheetClick: (index: number) => void;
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

export const Book: React.FC<BookProps> = (props) => {
    // Dynamic max pages isn't strictly enforced in rendering loop here (it's safe to loop over whatever comicFaces exist)
    const sheetsToRender = [];
    
    // Always render at least cover
    if (props.comicFaces.length > 0) {
        // Page 0 is cover. Page 1 is Back of cover.
        // In Normal: Page 1 is Story 1.
        // In Rich: Page 1 is Text 1.
        sheetsToRender.push({ front: props.comicFaces[0], back: props.comicFaces.find(f => f.pageIndex === 1) });
        
        // Find max page index to know how many sheets to render
        const maxIdx = Math.max(...props.comicFaces.map(f => f.pageIndex || 0));
        
        for (let i = 2; i <= maxIdx + 1; i += 2) {
            sheetsToRender.push({ front: props.comicFaces.find(f => f.pageIndex === i), back: props.comicFaces.find(f => f.pageIndex === i + 1) });
        }
    } else if (props.isSetupVisible) {
        sheetsToRender.push({ front: undefined, back: undefined });
    }

    return (
        <div className={`book ${props.currentSheetIndex > 0 ? 'opened' : ''} transition-all duration-1000 ease-in-out`}
           style={ (props.isSetupVisible) ? { transform: 'translateZ(-600px) translateY(-100px) rotateX(20deg) scale(0.9)', filter: 'blur(6px) brightness(0.7)', pointerEvents: 'none' } : {}}>
          {sheetsToRender.map((sheet, i) => (
              <div key={i} className={`paper ${i < props.currentSheetIndex ? 'flipped' : ''}`} style={{ zIndex: i < props.currentSheetIndex ? i : sheetsToRender.length - i }}
                   onClick={() => props.onSheetClick(i)}>
                  <div className="front">
                      <Panel face={sheet.front} allFaces={props.comicFaces} displayLanguage={props.displayLanguage} customTitle={props.customTitle} imageGenMode={props.imageGenMode} comfyUrl={props.comfyUrl} onChoice={props.onChoice} onOpenBook={props.onOpenBook} onDownload={props.onDownload} onPrint={props.onPrint} onReset={props.onReset} onLanguageChange={props.onLanguageChange} onRegenerate={props.onRegenerate} onEditNarrative={props.onEditNarrative} onEditImagePrompt={props.onEditImagePrompt} onManualImageUpload={props.onManualImageUpload} />
                  </div>
                  <div className="back">
                      <Panel face={sheet.back} allFaces={props.comicFaces} displayLanguage={props.displayLanguage} customTitle={props.customTitle} imageGenMode={props.imageGenMode} comfyUrl={props.comfyUrl} onChoice={props.onChoice} onOpenBook={props.onOpenBook} onDownload={props.onDownload} onPrint={props.onPrint} onReset={props.onReset} onLanguageChange={props.onLanguageChange} onRegenerate={props.onRegenerate} onEditNarrative={props.onEditNarrative} onEditImagePrompt={props.onEditImagePrompt} onManualImageUpload={props.onManualImageUpload} />
                  </div>
              </div>
          ))}
      </div>
    );
}
