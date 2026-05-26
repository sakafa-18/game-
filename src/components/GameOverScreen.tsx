import React from "react";
import { RotateCcw, AlertOctagon, Heart, Eye } from "lucide-react";
import { sfx } from "../audio";

interface GameOverScreenProps {
  playerName: string;
  deathHour: number;
  onRetry: () => void;
}

export default function GameOverScreen({ playerName, deathHour, onRetry }: GameOverScreenProps) {
  
  const getHourString = (hour: number) => {
    if (hour === 0) return "12:00 AM (Midnight)";
    return `0${hour}:00 AM`;
  };

  const handleRetry = () => {
    sfx.playClick();
    sfx.startDrone();
    onRetry();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      
      {/* Glitch Overlay Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] z-50"></div>
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient-vignette opacity-80 border-[24px] border-red-950"></div>

      <div className="w-full max-w-md bg-neutral-900 border-2 border-red-700/80 p-6 md:p-8 rounded-lg shadow-2xl flex flex-col items-center text-center relative z-10">
        
        {/* Warning Icon Badge */}
        <div className="w-16 h-16 bg-red-950/50 border-2 border-red-700 rounded-full flex items-center justify-center p-3 animate-pulse text-red-500 mb-6 shadow-[0_0_15px_rgba(220,38,38,0.3)]">
          <AlertOctagon className="w-10 h-10" />
        </div>

        {/* Chilling retro PS1-style text */}
        <h1 className="text-3xl sm:text-4xl font-black text-red-600 tracking-tighter uppercase mb-2 animate-pulse">
          DIKEPUNG KEGELAPAN
        </h1>
        <p className="text-[11px] text-neutral-400 uppercase tracking-widest border-b border-neutral-800 pb-4 mb-4 w-full">
          STATUS PEGAWAI: KORBAN WAS-WAS
        </p>

        {/* Death Stats */}
        <div className="w-full bg-neutral-950 p-4 border border-neutral-800 rounded text-left space-y-2.5 text-xs mb-6">
          <div className="flex justify-between">
            <span className="text-neutral-500">PENJAGA:</span>
            <span className="text-neutral-200 font-bold uppercase">{playerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">TEROR BERAKHIR:</span>
            <span className="text-red-500 font-black tracking-wider uppercase">{getHourString(deathHour)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">PENYEBAB KEMATIAN:</span>
            <span className="text-neutral-300 font-semibold italic text-right uppercase">Gagal menghindari Entitas</span>
          </div>
          <div className="border-t border-neutral-800 pt-2.5 text-[10px] text-neutral-400 text-center leading-relaxed">
            "Senter Anda mati... Sinyal ponsel menghilang... Suara senandung wanita mendekat untuk mengucapkan salam terakhir..."
          </div>
        </div>

        {/* Retry Trigger button */}
        <button
          id="failed-retry-btn"
          onClick={handleRetry}
          className="w-full bg-red-800 hover:bg-red-750 font-bold text-xs tracking-widest py-3 text-neutral-950 uppercase flex items-center justify-center gap-2 border-2 border-red-950 hover:border-red-600 rounded cursor-pointer transition-colors active:scale-95"
        >
          <RotateCcw className="w-4 h-4" /> RE-ATTEMPT SHIFT MALAM (RETRY)
        </button>

        <p className="text-[9px] text-neutral-600 uppercase mt-4">
          DEPT. KESELAMATAN KERJA CANDI CIPTA © 1998
        </p>
      </div>
    </div>
  );
}
