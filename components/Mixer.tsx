
import React, { useState, useEffect, useRef } from 'react';
import { Layers, Volume2, Bell, Zap, Sword, Radio, Music, Cpu, Waves, Wind, Speaker, Activity } from 'lucide-react';
import { getMixSuggestion } from '../services/geminiService';

interface MixerProps {
  crossfader: number;
  onCrossfaderChange: (val: number) => void;
}

const Mixer: React.FC<MixerProps> = ({ crossfader, onCrossfaderChange }) => {
  const [suggestion, setSuggestion] = useState("Initializing AI Mix Assistant...");
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [activePad, setActivePad] = useState<string | null>(null);
  const [midiStatus, setMidiStatus] = useState<'disconnected' | 'connected'>('disconnected');
  const audioCtxRef = useRef<AudioContext | null>(null);

  const fetchSuggestion = async () => {
    setLoadingSuggestion(true);
    const text = await getMixSuggestion("energetic, EDM, high tempo");
    setSuggestion(text || "Try a smooth blend transition.");
    setLoadingSuggestion(false);
  };

  useEffect(() => {
    fetchSuggestion();
    
    // MIDI Access for OMNIS-DUO and other professional controllers
    if (navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess().then((access) => {
        setMidiStatus(access.inputs.size > 0 ? 'connected' : 'disconnected');
        access.onstatechange = (e) => {
          setMidiStatus(access.inputs.size > 0 ? 'connected' : 'disconnected');
        };
        
        for (const input of access.inputs.values()) {
          input.onmidimessage = (message) => {
            const [status, note, velocity] = message.data;
            
            // OMNIS-DUO Mapping Logic:
            // Channel 1 (0x90/144) = Deck A Pads
            // Channel 2 (0x91/145) = Deck B Pads
            // Pad Notes usually start from 0-7 or 8-15 depending on mode
            const isNoteOn = (status & 0xF0) === 0x90 && velocity > 0;
            const channel = status & 0x0F;

            if (isNoteOn) {
              // Map OMNIS-DUO 8-pad layout across our 12 visual pads
              // Deck A (Channel 0) maps to pads 0-5, Deck B (Channel 1) maps to 6-11
              let padIndex = -1;
              if (channel === 0) { // Deck A pads
                padIndex = note % 6; 
              } else if (channel === 1) { // Deck B pads
                padIndex = (note % 6) + 6;
              } else {
                // Fallback for generic controllers
                padIndex = note % 12;
              }
              
              const pad = soundPads[padIndex];
              if (pad) handlePadClick(pad.id, pad.name);
            }
          };
        }
      });
    }

    // Keyboard Performance Shortcuts (1-8, Q, W, E, R)
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: { [key: string]: number } = {
        '1': 0, '2': 1, '3': 2, '4': 3,
        'q': 4, 'w': 5, 'e': 6, 'r': 7,
        'a': 8, 's': 9, 'd': 10, 'f': 11
      };
      if (keyMap[e.key.toLowerCase()] !== undefined) {
        const pad = soundPads[keyMap[e.key.toLowerCase()]];
        handlePadClick(pad.id, pad.name);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playSound = (id: string) => {
    initAudio();
    const ctx = audioCtxRef.current!;
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.5, now);
    masterGain.connect(ctx.destination);

    switch (id) {
      case 'Alarm': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1600, now + 0.1);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(now + 0.5);
        break;
      }
      case 'airhorn': {
        for (let i = 0; i < 3; i++) {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(100 + (i * 50), now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.2, now);
          g.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
          osc.connect(g);
          g.connect(masterGain);
          osc.start();
          osc.stop(now + 1.2);
        }
        break;
      }
      case 'gunshot': {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        noise.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        noise.start();
        break;
      }
      case 'kick': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.1);
        g.gain.setValueAtTime(1, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(now + 0.1);
        break;
      }
      default: {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.setValueAtTime(440, now);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(now + 0.2);
      }
    }
  };

  const soundPads = [
    { name: 'Echo 1', icon: Radio, id: 'echo1', color: 'blue' },
    { name: 'Echo 1/2', icon: Radio, id: 'echo2', color: 'blue' },
    { name: 'Alarm', icon: Bell, id: 'Alarm', color: 'red' },
    { name: 'Airhorn', icon: Speaker, id: 'airhorn', color: 'yellow' },
    { name: 'Gunshot', icon: Zap, id: 'gunshot', color: 'red' },
    { name: 'Knife', icon: Sword, id: 'knife', color: 'red' },
    { name: 'Reverb', icon: Waves, id: 'reverb', color: 'purple' },
    { name: 'Scratch', icon: Music, id: 'scratch', color: 'green' },
    { name: 'Kick', icon: Activity, id: 'kick', color: 'green' },
    { name: 'Swoosh', icon: Wind, id: 'swoosh', color: 'blue' },
    { name: 'Impact', icon: Zap, id: 'impact', color: 'yellow' },
    { name: 'Voc-Hey', icon: Music, id: 'vox', color: 'purple' },
  ];

  const handlePadClick = (id: string, name: string) => {
    setActivePad(name);
    playSound(id);
    setTimeout(() => setActivePad(null), 150);
  };

  const getColorStyles = (color: string, active: boolean) => {
    const colors: any = {
      blue: active ? 'bg-blue-500 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.6)]' : 'bg-[#1e293b]/40 border-slate-800 hover:border-blue-500/50',
      red: active ? 'bg-red-500 border-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.6)]' : 'bg-[#1e293b]/40 border-slate-800 hover:border-red-500/50',
      green: active ? 'bg-green-500 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.6)]' : 'bg-[#1e293b]/40 border-slate-800 hover:border-green-500/50',
      yellow: active ? 'bg-yellow-500 border-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.6)]' : 'bg-[#1e293b]/40 border-slate-800 hover:border-yellow-500/50',
      purple: active ? 'bg-purple-500 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)]' : 'bg-[#1e293b]/40 border-slate-800 hover:border-purple-500/50',
    };
    return colors[color];
  };

  return (
    <div className="w-[420px] flex flex-col gap-6 px-4">
      {/* V-Transition Section */}
      <div className="bg-[#0f172a]/80 border border-slate-800/80 rounded-xl p-4 flex flex-col gap-3 shadow-lg">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-blue-400 font-black tracking-[0.25em] text-[9px] uppercase">V-TRANSITION</h4>
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${midiStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-slate-700'}`}></div>
            <span className="text-[8px] font-bold text-slate-500 uppercase">MIDI: {midiStatus}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 bg-gradient-to-br from-pink-500/20 to-blue-500/20 border border-pink-500/40 rounded-lg py-2.5 flex items-center justify-center gap-2 hover:brightness-125 transition-all">
            <Layers size={14} className="text-pink-400" />
            <span className="text-[10px] font-black uppercase">Alpha Blend</span>
          </button>
          <button className="flex-1 bg-slate-800/80 border border-slate-700 rounded-lg py-2.5 flex items-center justify-center gap-2 hover:bg-slate-700 transition-colors text-slate-400">
            <Volume2 size={14} />
            <span className="text-[10px] font-black uppercase">Audio Cut</span>
          </button>
        </div>
      </div>

      {/* Industry Standard Sound Pads */}
      <div className="bg-[#0f172a]/60 border border-slate-800/50 rounded-2xl p-5 flex flex-col gap-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <Music size={120} />
        </div>
        <h4 className="flex items-center justify-center gap-3 text-slate-200 font-black tracking-[0.3em] text-[11px] uppercase relative z-10">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-700"></div>
          SOUND PADS
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-700"></div>
        </h4>
        
        <div className="grid grid-cols-4 gap-2.5 relative z-10">
          {soundPads.map((pad) => (
            <button 
              key={pad.id} 
              onMouseDown={() => handlePadClick(pad.id, pad.name)}
              className={`group flex flex-col items-center justify-center gap-1.5 h-20 rounded-lg border transition-all duration-75 active:scale-90 ${getColorStyles(pad.color, activePad === pad.name)}`}
            >
              <pad.icon size={16} className={`${activePad === pad.name ? 'text-inherit' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="text-[9px] font-black uppercase tracking-tighter truncate w-full px-1 text-center">
                {pad.name}
              </span>
            </button>
          ))}
        </div>
        <div className="text-center text-[8px] font-bold text-slate-600 tracking-widest mt-1">
          OMNIS-DUO / PERFORMANCE MODE ENABLED
        </div>
      </div>

      {/* Pro Crossfader */}
      <div className="flex flex-col items-center gap-6 mt-2">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
        <div className="w-full px-8 relative group">
          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1 bg-slate-900 border-y border-white/5 rounded-full"></div>
          <input 
            type="range" 
            min="-100" 
            max="100" 
            value={crossfader} 
            onChange={(e) => onCrossfaderChange(parseInt(e.target.value))}
            className="relative z-10 w-full h-10 bg-transparent appearance-none cursor-pointer accent-blue-600 
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-14 [&::-webkit-slider-thumb]:h-6 
            [&::-webkit-slider-thumb]:bg-[#f8fafc] [&::-webkit-slider-thumb]:rounded-sm [&::-webkit-slider-thumb]:shadow-[0_0_15px_rgba(255,255,255,0.3),inset_0_0_2px_rgba(0,0,0,0.5)]
            [&::-webkit-slider-thumb]:border-x-4 [&::-webkit-slider-thumb]:border-slate-400
            hover:[&::-webkit-slider-thumb]:brightness-110"
          />
          <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2 px-1">
            <span className={crossfader < 0 ? 'text-blue-500' : ''}>Deck A</span>
            <span className="text-slate-700">|</span>
            <span className={crossfader > 0 ? 'text-blue-500' : ''}>Deck B</span>
          </div>
        </div>
      </div>

      {/* Master Logic Buttons */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button className="py-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-center gap-2 text-blue-400 hover:bg-slate-800 transition-all font-black text-[10px] uppercase tracking-wider">
          <Cpu size={14} />
          Auto Loop
        </button>
        <button className="py-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-center gap-2 text-pink-500 hover:bg-slate-800 transition-all font-black text-[10px] uppercase tracking-wider">
          <Music size={14} />
          Beat Sync
        </button>
      </div>

      {/* AI Assistant - Refined */}
      <div className="mt-auto bg-blue-950/20 border border-blue-500/20 rounded-xl p-4 shadow-xl backdrop-blur-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-500/10 border border-blue-500/30 rounded shadow-inner">
              <Cpu size={14} className="text-blue-400" />
            </div>
            <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest">GEMINI MIX AI</span>
          </div>
          <button 
            onClick={fetchSuggestion}
            disabled={loadingSuggestion}
            className="text-[9px] font-black text-slate-600 hover:text-white transition-colors"
          >
            {loadingSuggestion ? "SCANNING BPM..." : "GENERATE TRANSITION"}
          </button>
        </div>
        <div className="bg-black/40 rounded-lg p-3.5 border border-white/5 shadow-inner">
          <p className="text-[11px] text-slate-300 leading-relaxed font-bold italic tracking-tight">
            "{suggestion}"
          </p>
        </div>
      </div>
    </div>
  );
};

export default Mixer;
