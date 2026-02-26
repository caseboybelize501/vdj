
import React, { useRef, useEffect } from 'react';
import { Play, Pause, Square, Repeat, Music, FolderOpen, Video, XCircle } from 'lucide-react';
import { PlaybackState, DeckState } from '../types';

interface DeckProps {
  state: DeckState;
  onUpdate: (updates: Partial<DeckState>) => void;
}

const Deck: React.FC<DeckProps> = ({ state, onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!videoRef.current) return;
    
    if (state.playbackState === PlaybackState.PLAYING) {
      videoRef.current.play().catch(() => {});
    } else if (state.playbackState === PlaybackState.PAUSED) {
      videoRef.current.pause();
    } else {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [state.playbackState]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = state.volume / 100;
      videoRef.current.playbackRate = state.speed;
      videoRef.current.loop = state.isLooping;
    }
  }, [state.volume, state.speed, state.isLooping]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onUpdate({ videoSrc: url, playbackState: PlaybackState.STOPPED });
    }
    // Reset input so the same file can be re-selected if needed
    if (e.target) e.target.value = '';
  };

  const handleEject = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.src = "";
    }
    onUpdate({ 
      videoSrc: null, 
      playbackState: PlaybackState.STOPPED,
      currentTime: 0,
      duration: 0
    });
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      onUpdate({
        currentTime: videoRef.current.currentTime,
        duration: videoRef.current.duration || 0
      });
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
    onUpdate({ currentTime: time });
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 bg-slate-900/60 rounded-xl border border-slate-800 p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-2">
        <h3 className="text-xl font-bold tracking-widest text-slate-300">DECK {state.id}</h3>
        <div className="flex items-center gap-3">
          {state.videoSrc && (
            <button 
              onClick={handleEject}
              title="Eject File"
              className="flex items-center gap-1.5 px-2 py-1 bg-red-900/20 hover:bg-red-500/30 border border-red-800/50 rounded text-[9px] font-black text-red-400 uppercase transition-all"
            >
              <XCircle size={12} />
              Eject
            </button>
          )}
          {state.isLooping && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>}
          <div className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${state.playbackState === PlaybackState.PLAYING ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
            {state.playbackState}
          </div>
        </div>
      </div>

      {/* Video Preview */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-slate-700 flex items-center justify-center group shadow-inner">
        {state.videoSrc ? (
          <video
            ref={videoRef}
            src={state.videoSrc}
            className="w-full h-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleTimeUpdate}
          />
        ) : (
          <div className="flex flex-col items-center gap-4 text-slate-500">
            <Video size={48} className="opacity-20 animate-pulse" />
            <div className="text-center">
              <p className="text-sm font-bold tracking-tight text-slate-400">No Video Loaded</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 px-6 py-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 rounded text-[10px] font-black text-white uppercase transition-all"
              >
                Browse Video
              </button>
            </div>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="video/*" 
          onChange={handleFileChange} 
        />
      </div>

      {/* Queue Section - Now Functional */}
      <div className="flex flex-col gap-2">
        {[1, 2, 3].map((i) => (
          <button 
            key={i} 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-3 p-2 bg-slate-800/40 border border-dashed border-slate-700/50 rounded-md hover:bg-blue-900/20 hover:border-blue-500/40 transition-all group"
          >
            <div className="text-[10px] font-black text-slate-600 group-hover:text-blue-400 px-1">Q{i}</div>
            <div className="flex items-center gap-3 flex-1">
              <FolderOpen size={16} className="text-orange-400/50 group-hover:text-orange-400 transition-colors" />
              <div className="text-left">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Next Track</p>
                <p className="text-[9px] font-bold text-slate-600 group-hover:text-slate-500">Click to load</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-between gap-2 mt-2">
        <button 
          onClick={() => onUpdate({ playbackState: PlaybackState.PLAYING })}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border transition-all ${state.playbackState === PlaybackState.PLAYING ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
        >
          <Play size={18} fill={state.playbackState === PlaybackState.PLAYING ? 'currentColor' : 'none'} />
          <span className="text-[9px] font-black uppercase tracking-widest">Play</span>
        </button>
        <button 
          onClick={() => onUpdate({ playbackState: PlaybackState.PAUSED })}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border transition-all ${state.playbackState === PlaybackState.PAUSED ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
        >
          <Pause size={18} />
          <span className="text-[9px] font-black uppercase tracking-widest">Pause</span>
        </button>
        <button 
          onClick={() => onUpdate({ playbackState: PlaybackState.STOPPED })}
          className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 transition-all"
        >
          <Square size={18} fill="currentColor" />
          <span className="text-[9px] font-black uppercase tracking-widest">Stop</span>
        </button>
        <button 
          onClick={() => onUpdate({ isLooping: !state.isLooping })}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border transition-all ${state.isLooping ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
        >
          <Repeat size={18} />
          <span className="text-[9px] font-black uppercase tracking-widest">Loop</span>
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        {/* Seek Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase">
            <span className="tracking-tighter">Seek Control</span>
            <span className="font-mono text-blue-400">{formatTime(state.currentTime)} <span className="text-slate-700">/</span> {formatTime(state.duration)}</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max={state.duration || 0} 
            step="0.1"
            value={state.currentTime} 
            onChange={handleSeek}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 transition-all"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase">
            <span>Level</span>
            <span className="text-blue-500">{state.volume}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={state.volume} 
            onChange={(e) => onUpdate({ volume: parseInt(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase">
            <span>Tempo</span>
            <span className="text-blue-500">{state.speed.toFixed(2)}x</span>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="2.0" 
            step="0.01"
            value={state.speed} 
            onChange={(e) => onUpdate({ speed: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>

      {/* UI Accents */}
      <div className="flex justify-between text-[8px] font-black text-slate-700 uppercase tracking-widest mt-auto">
        <span>Channel A Output</span>
        <span>Low Latency Engined</span>
      </div>
    </div>
  );
};

export default Deck;
