
import React, { useState } from 'react';
import Header from './components/Header';
import Deck from './components/Deck';
import Mixer from './components/Mixer';
import { DeckState, PlaybackState } from './types';

const App: React.FC = () => {
  const [deckA, setDeckA] = useState<DeckState>({
    id: 'A',
    videoSrc: null,
    playbackState: PlaybackState.STOPPED,
    volume: 75,
    speed: 1.0,
    isLooping: false,
    currentTime: 0,
    duration: 0
  });

  const [deckB, setDeckB] = useState<DeckState>({
    id: 'B',
    videoSrc: null,
    playbackState: PlaybackState.STOPPED,
    volume: 75,
    speed: 1.0,
    isLooping: false,
    currentTime: 0,
    duration: 0
  });

  const [crossfader, setCrossfader] = useState(0);

  const updateDeckA = (updates: Partial<DeckState>) => setDeckA(prev => ({ ...prev, ...updates }));
  const updateDeckB = (updates: Partial<DeckState>) => setDeckB(prev => ({ ...prev, ...updates }));

  // Derived style for Master Preview based on crossfader
  // Crossfader range: -100 (A only) to 100 (B only)
  const opacityA = crossfader <= 0 ? 1 : 1 - (crossfader / 100);
  const opacityB = crossfader >= 0 ? 1 : 1 - (Math.abs(crossfader) / 100);

  return (
    <div className="min-h-screen flex flex-col bg-[#05070a] text-slate-200 select-none overflow-hidden">
      <Header />
      
      <main className="flex-1 flex p-6 gap-6 overflow-hidden">
        {/* Deck A */}
        <Deck state={deckA} onUpdate={updateDeckA} />

        {/* Center Mixer */}
        <Mixer 
          crossfader={crossfader} 
          onCrossfaderChange={setCrossfader} 
        />

        {/* Deck B */}
        <Deck state={deckB} onUpdate={updateDeckB} />
      </main>

      {/* Master Output Visualization Area */}
      <footer className="h-40 bg-[#0f172a] border-t border-slate-800 p-4 flex gap-6">
        <div className="flex-1 bg-black rounded-lg border border-slate-800 flex flex-col p-2 relative">
          <span className="absolute top-2 left-2 text-[9px] font-bold text-slate-500 uppercase">Master Output Preview</span>
          <div className="flex-1 flex items-center justify-center relative">
             <div className="absolute inset-0 flex items-center justify-center opacity-40">
                <div className="w-full h-px bg-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.3)]"></div>
             </div>
             <div className="z-10 text-center">
                {deckA.videoSrc || deckB.videoSrc ? (
                    <div className="flex gap-4 items-center">
                        <div className="w-24 aspect-video bg-slate-900 border border-blue-500/30 overflow-hidden flex items-center justify-center">
                           {deckA.videoSrc ? <video src={deckA.videoSrc} className="w-full h-full object-cover" muted style={{ opacity: opacityA }} autoPlay /> : <span className="text-[8px] text-slate-700">A</span>}
                        </div>
                        <div className="text-[10px] text-blue-500 font-mono tracking-widest">
                            {crossfader < 0 ? '← BLENDING A' : crossfader > 0 ? 'BLENDING B →' : 'CENTER MIX'}
                        </div>
                        <div className="w-24 aspect-video bg-slate-900 border border-pink-500/30 overflow-hidden flex items-center justify-center">
                           {deckB.videoSrc ? <video src={deckB.videoSrc} className="w-full h-full object-cover" muted style={{ opacity: opacityB }} autoPlay /> : <span className="text-[8px] text-slate-700">B</span>}
                        </div>
                    </div>
                ) : (
                    <p className="text-[10px] font-bold text-slate-600 uppercase">Load video on Decks to monitor output</p>
                )}
             </div>
          </div>
        </div>
        
        <div className="w-[300px] flex flex-col justify-center gap-2">
            <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-slate-400">MASTER GAIN</span>
                <span className="text-[10px] font-mono text-green-500">+1.2dB</span>
            </div>
            <div className="h-6 flex gap-1">
                {Array.from({length: 30}).map((_, i) => (
                    <div 
                        key={i} 
                        className={`flex-1 rounded-sm ${i > 24 ? 'bg-red-500' : i > 18 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                        style={{ height: `${Math.random() * 100}%` }}
                    ></div>
                ))}
            </div>
            <div className="flex justify-between text-[8px] text-slate-600">
                <span>-60dB</span>
                <span>-30dB</span>
                <span>-12dB</span>
                <span>-6dB</span>
                <span>0dB</span>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
