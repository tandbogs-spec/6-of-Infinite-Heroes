
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';

interface ApiKeyDialogProps {
  onContinue: () => void;
  onClose?: () => void;
}

export const ApiKeyDialog: React.FC<ApiKeyDialogProps> = ({ onContinue, onClose }) => {
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative max-w-lg w-full bg-white border-[6px] border-black shadow-[16px_16px_0px_rgba(0,0,0,1)] p-8 rotate-1 animate-in fade-in zoom-in duration-300">
        
        {/* Close Button if onClose is provided */}
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute top-2 right-3 font-mono font-bold text-2xl text-black hover:text-red-600 cursor-pointer select-none transition-colors"
            title="Zamknij"
          >
            ✖
          </button>
        )}

        {/* Floating Icon Badge */}
        <div className="absolute -top-8 -left-8 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] animate-bounce w-[96px] h-[96px]">
           <span className="text-5xl">🔑</span>
        </div>

        <h2 className="font-comic text-5xl text-red-600 mb-4 uppercase tracking-wide leading-none" style={{textShadow: '2px 2px 0px black'}}>
          Wymagana Tajna Tożsamość!
        </h2>
        
        <p className="font-comic text-xl text-black mb-6 leading-relaxed">
          Stój, Obywatelu! Aby uzyskać dostęp do nieskończonego multiwersum (i automatycznie generować te niesamowite komiksy w chmurze Gemini), potrzebujesz <span className="font-bold bg-yellow-200 px-1 border border-black">Płatnego klucza API</span>.
        </p>

        <div className="bg-gray-100 border-2 border-black border-dashed p-4 mb-6 text-left relative">
             <div className="absolute -top-3 left-4 bg-black text-white px-2 font-comic text-sm uppercase">Odprawa Misji</div>
             <p className="font-sans text-sm text-gray-800 leading-relaxed">
                Gemini 3 Pro Image Preview to potężny model, który wymaga projektu z włączonymi płatnościami. 
                <br/>
                Opcjonalnie możesz zmienić w ustawieniach metodę rysowania na <b>ComfyUI</b> lub <b>Ręczna wrzutka</b>, aby tworzyć obrazki w 100% za darmo!
             </p>
        </div>

        <div className="flex flex-col gap-2">
          <button 
            onClick={onContinue}
            className="comic-btn bg-blue-500 text-white text-2xl px-8 py-4 w-full hover:bg-blue-400 transition-transform active:scale-95 uppercase tracking-widest"
          >
            Odblokuj Multiwersum
          </button>
          
          {onClose && (
            <button 
              onClick={onClose}
              className="border-2 border-black bg-gray-200 text-black text-sm py-2 px-4 hover:bg-gray-300 font-bold uppercase transition-all"
            >
              Użyj trybu darmowego (ComfyUI / Ręcznie)
            </button>
          )}
        </div>
        
        <p className="text-center text-xs text-gray-400 mt-4 font-mono">ERROR_CODE: PAYWALL_VILLAIN_DETECTED</p>
      </div>
    </div>
  );
};