import React from "react";
import { CheckCircle2, Award, Calendar, ExternalLink } from "lucide-react";
import { sfx } from "../audio";

interface VictoryScreenProps {
  playerName: string;
  notesFound: string[];
  onRestart: () => void;
}

export default function VictoryScreen({ playerName, notesFound, onRestart }: VictoryScreenProps) {
  
  const handleRestart = () => {
    sfx.playClick();
    sfx.stopAll();
    onRestart();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-300 font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      
      {/* Morning sunbeam glow effect in background */}
      <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-yellow-700/15 via-red-950/10 to-transparent blur-3xl rounded-full z-0"></div>

      {/* CRT Scanlines Option */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] z-50"></div>
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient-vignette opacity-50"></div>

      <div className="w-full max-w-xl bg-neutral-900 border-2 border-yellow-750/80 p-6 md:p-8 rounded-lg shadow-2xl relative z-10">
        
        {/* Victory Ribbon Badge */}
        <div className="w-16 h-16 bg-yellow-950/40 border-2 border-yellow-600 rounded-full flex items-center justify-center p-3 text-yellow-500 mb-6 mx-auto shadow-[0_0_20px_rgba(234,179,8,0.25)] animate-bounce">
          <Award className="w-10 h-10" />
        </div>

        {/* Chilling retro PS1-style text */}
        <div className="text-center">
          <h1 className="text-2xl sm:text-4xl font-black text-yellow-500 tracking-tighter uppercase mb-1">
            06:00 AM - FAJAR TIBA
          </h1>
          <p className="text-[10px] text-green-500 font-extrabold uppercase tracking-widest border-b border-neutral-800 pb-4 mb-4">
            STATUS: SHIFT SELESAI & SELAMAT (SURVIVED)
          </p>
        </div>

        {/* Shift Logging details */}
        <div className="bg-neutral-955 border border-neutral-800 p-4 rounded mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-b border-neutral-800/60 pb-3">
            <div>
              <span className="text-neutral-500 block uppercase text-[10px]">PENJAGA:</span>
              <span className="text-neutral-200 font-bold uppercase">{playerName}</span>
            </div>
            <div>
              <span className="text-neutral-500 block uppercase text-[10px]">WAKTU TUGAS:</span>
              <span className="text-yellow-500 font-bold uppercase">12 AM - 06 AM</span>
            </div>
            <div>
              <span className="text-neutral-500 block uppercase text-[10px]">HASIL PERSIDANGAN:</span>
              <span className="text-green-500 font-bold uppercase">BERHASIL KABUR</span>
            </div>
            <div>
              <span className="text-neutral-500 block uppercase text-[10px]">RECOVERY LORE:</span>
              <span className="text-neutral-200 font-bold uppercase">{notesFound.length} Berkas Rahasia</span>
            </div>
          </div>

          {/* Lore Found List */}
          <div>
            <span className="text-[10.5px] text-yellow-600 font-bold uppercase tracking-wider block mb-2">
              📂 CATATAN MISTERI YANG DITEMUKAN:
            </span>
            {notesFound.length === 0 ? (
              <p className="text-[10px] text-neutral-500 italic uppercase">
                Anda tidak mengoleksi rahasia apapun dari laci laci malam ini. Anda hanya lari demi nyawa.
              </p>
            ) : (
              <ul className="space-y-1.5 text-[10px] max-h-24 overflow-y-auto pr-1">
                {notesFound.map((note, index) => (
                  <li key={index} className="flex gap-2 items-start text-neutral-300 bg-neutral-950 p-2 border border-neutral-900 rounded">
                    <span className="text-yellow-500 font-black">#0{index + 1}</span>
                    <span className="italic leading-normal select-text">"{note}"</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-neutral-950 p-3 border border-neutral-900 rounded text-[10px] text-neutral-400 italic leading-relaxed select-text">
            "Sembari sinar matahari pagi menerobos sela-sela kusen kayu, rasa dingin di pundakmu melayang pergi. Kamu bergegas menyerahkan laporan shift jaga malam kepada pimpinan, mematikan baterai senter, dan bertekad untuk tidak pernah lagi menginjakkan kaki di rumah ini..."
          </div>
        </div>

        {/* Action Button */}
        <button
          id="victory-restart-btn"
          onClick={handleRestart}
          className="w-full bg-yellow-500 hover:bg-yellow-450 font-bold text-xs tracking-widest py-3 text-neutral-950 uppercase flex items-center justify-center gap-2 rounded cursor-pointer transition-colors active:scale-95 shadow-md shadow-yellow-550/25"
        >
          <CheckCircle2 className="w-4 h-4" /> KEMBALI KE MENU UTAMA (RETURN)
        </button>

        <div className="text-center mt-4">
          <p className="text-[9px] text-neutral-600 uppercase">
            CANDI CIPTA INC © 1998 PORTFOLIO WORK
          </p>
        </div>
      </div>
    </div>
  );
}
