
import React from 'react';
import { GameState } from '../types';

interface UIOverlayProps {
  gameState: GameState;
  score: number;
  bestScore: number;
  onStart: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ gameState, score, bestScore, onStart }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-8">
      
      {/* Score Header */}
      <div className="w-full flex justify-between items-start pt-4">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
          <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Score</span>
          <span className="text-white text-4xl font-black">{score}</span>
        </div>
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
          <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Best</span>
          <span className="text-white text-4xl font-black">{bestScore}</span>
        </div>
      </div>

      {/* Center Modals */}
      <div className="flex-1 flex items-center justify-center w-full pointer-events-auto">
        {gameState === GameState.START && (
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/40 mb-2 italic">
                STACK
            </h1>
            <p className="text-white/60 text-sm md:text-base font-medium tracking-[0.3em] uppercase mb-8">
              Tower Master
            </p>
            <button 
              onClick={onStart}
              className="bg-white text-black font-black text-xl px-12 py-4 rounded-full shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all uppercase tracking-widest"
            >
              Tap to Play
            </button>
            <div className="mt-12 space-y-2">
                <p className="text-white/30 text-[10px] uppercase tracking-widest">Controls</p>
                <p className="text-white/50 text-xs">Tap Screen / Spacebar</p>
            </div>
          </div>
        )}

        {gameState === GameState.GAME_OVER && (
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 text-center shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-500 max-w-sm w-full">
            <h2 className="text-white/40 text-sm font-bold uppercase tracking-[0.2em] mb-2">Game Over</h2>
            <div className="mb-8">
                <span className="text-7xl font-black text-white block leading-tight">{score}</span>
                <span className="text-white/60 text-xs uppercase tracking-widest">Blocks Stacked</span>
            </div>
            
            {score === bestScore && score > 0 && (
                <div className="bg-yellow-400/20 border border-yellow-400/40 rounded-full py-1 px-4 inline-block mb-8">
                    <span className="text-yellow-400 text-[10px] font-black uppercase tracking-widest">New Best Score!</span>
                </div>
            )}

            <button 
              onClick={onStart}
              className="w-full bg-white text-black font-black text-lg py-5 rounded-3xl hover:bg-slate-200 active:scale-95 transition-all uppercase tracking-widest mb-4"
            >
              Try Again
            </button>
            <p className="text-white/30 text-[10px] uppercase tracking-widest">Offline Challenge</p>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="pb-4">
        <p className="text-white/10 text-[10px] uppercase tracking-[0.5em] font-medium">
          Powered by React-Three-Fiber
        </p>
      </div>
    </div>
  );
};

export default UIOverlay;
