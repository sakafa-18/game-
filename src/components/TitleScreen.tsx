import React, { useState } from "react";
import { Play, Shield, HelpCircle, Eye, Volume2 } from "lucide-react";
import { sfx } from "../audio";

interface TitleScreenProps {
  onStartGame: (playerName: string, difficulty: string) => void;
}

export default function TitleScreen({ onStartGame }: TitleScreenProps) {
  const [playerName, setPlayerName] = useState("Septian");
  const [selectedTitleId, setSelectedTitleId] = useState("kentara");
  const [difficulty, setDifficulty] = useState("NORMAL");

  const titleIdeas = [
    {
      id: "kentara",
      title: "KENTARA: Shift Malam",
      sub: "Bahasa Indonesia untuk 'Terlihat' / 'Nyata'",
      desc: "Sangat ironis karena kengerian sesungguhnya bersembunyi dalam bayangan. Format 'Shift Malam' memberikan nuansa 'blue-collar horror' yang sangat laku di Steam (seperti *The Mortuary Assistant* atau *FNAF*).",
      tag: "Terlaris (Cocky Irony)"
    },
    {
      id: "sinyal",
      title: "SINYAL MATI (No Signal: 1998)",
      sub: "Fokus pada HP tua nirkabel analog",
      desc: "Menjual estetika analog horror / VHS yang sangat populer bagi kalangan gamer retro indie abad ini. Menempatkan tahun '1998' menyiratkan lore lawas.",
      tag: "Retro Aesthetic"
    },
    {
      id: "rongga",
      title: "RONGGA SUNYI (The Void)",
      sub: "Faktual & Mencekam",
      desc: "Menyampaikan rasa klaustrofobia, seolah-olah rumah kosong tersebut adalah rongga besar yang menghisap kewarasan pemain secara perlahan.",
      tag: "Atmospheric"
    },
    {
      id: "vigil",
      title: "VIGIL SENYAP: 12 to 6",
      sub: "Definisi menjaga / berjaga",
      desc: "Sangat menarik untuk pemain yang menyukai tantangan berbasis waktu yang ketat. Angka '12 to 6' merupakan indikator gameplay yang sangat dicari di YouTube horror.",
      tag: "Actionable Goal"
    }
  ];

  const handleStart = () => {
    sfx.playClick();
    sfx.startDrone();
    onStartGame(playerName || "Guard", difficulty);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* CRT Scanline and Screen Flicker Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[size:100%_4px,3px_100%] z-50"></div>
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient-vignette opacity-45"></div>

      {/* Floating dust/noise effect */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] animate-[pulse_3s_infinite]"></div>

      <div className="w-full max-w-5xl z-10 flex flex-col md:flex-row gap-8 items-stretch">
        
        {/* Play Config & Title Main */}
        <div className="flex-1 bg-neutral-900/80 border-2 border-red-950/80 p-6 md:p-8 rounded-lg flex flex-col justify-between shadow-2xl shadow-red-900/10 backdrop-blur-sm relative">
          
          <div className="absolute top-3 right-4 flex items-center gap-1.5 text-[10px] text-red-600/60 font-semibold tracking-widest">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
            LIVE FEED: GUARD_STATION_3
          </div>

          <div>
            {/* Retro PS1 Engine Logo Grid */}
            <div className="mb-4">
              <span className="bg-red-950 border border-red-800 text-red-500 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-widest">
                RETRO horror INTERACTIVE
              </span>
            </div>

            {/* Title Render */}
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tighter text-red-600 uppercase drop-shadow-[0_4px_10px_rgba(220,38,38,0.3)] animate-pulse">
              {titleIdeas.find(t => t.id === selectedTitleId)?.title.split(" (")[0] || "KENTARA"}
            </h1>
            <p className="text-xs text-neutral-400 mt-1 italic uppercase tracking-wider">
              "{titleIdeas.find(t => t.id === selectedTitleId)?.sub}"
            </p>

            {/* Quick Pitch */}
            <div className="mt-6 text-xs text-neutral-300 leading-relaxed border-l-2 border-neutral-700 pl-4 py-1">
              Anda adalah penjaga malam pengganti (shift pukul 12:00 malam - 06:00 pagi) di hunian terbengkalai. Senter lama dengan baterai yang cepat habis, dan sebuah ponsel ringkih usang berisi pesan teror, adalah satu-satunya pelindung Anda dari kegelapan. Jangan sentuh apapun yang melayang.
            </div>

            {/* Name Input */}
            <div className="mt-8 space-y-2">
              <label className="block text-xs text-neutral-400 font-bold uppercase tracking-wide">
                Nama Penjaga Malam
              </label>
              <input
                id="player-name-input"
                type="text"
                placeholder="Masukkan nama Anda..."
                maxLength={12}
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  sfx.playClick();
                }}
                className="w-full bg-neutral-950 border-2 border-neutral-800 focus:border-red-800 text-red-500 px-3 py-2 text-sm rounded outline-none font-mono tracking-widest transition-colors uppercase"
              />
            </div>

            {/* Difficulty choosing */}
            <div className="mt-4 space-y-2">
              <label className="block text-xs text-neutral-400 font-bold uppercase tracking-wide">
                Tingkat Teror
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["MUDAH", "NORMAL", "BRUTAL"].map((lvl) => (
                  <button
                    id={`diff-btn-${lvl}`}
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setDifficulty(lvl);
                      sfx.playClick();
                    }}
                    className={`text-xs py-2 border rounded font-bold uppercase transition-all duration-150 cursor-pointer ${
                      difficulty === lvl
                        ? "bg-red-900/30 border-red-600 text-red-400"
                        : "bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-500"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Guide Grid */}
            <div className="mt-6 bg-neutral-950 p-4 border border-neutral-800 rounded">
              <span className="text-[10px] text-yellow-600 font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
                <HelpCircle className="w-3.5 h-3.5" /> INSTRUKSI BERMAIN
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] text-neutral-400">
                <div className="flex items-center gap-1.5">
                  <span className="bg-neutral-800 text-neutral-200 px-1 py-0.1 border border-neutral-700 rounded text-[9px]">WASD / ➔</span>
                  <span>Jelajah Rumah</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-neutral-800 text-neutral-200 px-1.5 py-0.1 border border-neutral-700 rounded text-[9px]">F / Klik</span>
                  <span>Senter On/Off</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-neutral-800 text-neutral-200 px-1.5 py-0.1 border border-neutral-700 rounded text-[9px]">E / Klik</span>
                  <span>Kelola Lemari / Loot</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-neutral-800 text-neutral-200 px-1.5 py-0.1 border border-neutral-700 rounded text-[9px]">C / Klik</span>
                  <span>Lihat Ponsel HP</span>
                </div>
              </div>
              <p className="text-[9px] text-red-500/80 mt-3 font-semibold italic">
                *Tip: Matikan senter dan bersembunyilah di Lemari Kayu cokelat jika mendengar raungan atau tangisan hantu!
              </p>
            </div>
          </div>

          {/* Action Trigger */}
          <button
            id="start-vigil-btn"
            onClick={handleStart}
            className="mt-8 w-full bg-red-700 hover:bg-red-650 font-bold text-sm tracking-widest py-3 text-neutral-950 uppercase flex items-center justify-center gap-2 border-2 border-red-950 hover:border-red-700 rounded font-sans cursor-pointer active:scale-[98%] transition-transform shadow-[0_4px_15px_rgba(220,38,38,0.25)]"
          >
            <Play className="w-4 h-4 fill-current" /> MULAI SHIFT MALAM (START NIGHT)
          </button>
        </div>

        {/* Title Ideas Marketing Showcase */}
        <div className="w-full md:w-80 bg-neutral-900/65 border-2 border-neutral-800/80 p-6 rounded-lg flex flex-col justify-between backdrop-blur-sm">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-yellow-600 font-bold uppercase tracking-wider mb-3">
              <Shield className="w-4 h-4" /> IDE JUDUL HORROR
            </div>
            <p className="text-[10px] text-neutral-400 mb-4 leading-normal">
              Analisis judul game horror yang unik & menjual berdasarkan teknik psikologi pasar indie di Indonesia/Global:
            </p>

            <div className="space-y-3">
              {titleIdeas.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedTitleId(t.id);
                    sfx.playClick();
                  }}
                  className={`p-3 border rounded text-left transition-all duration-150 cursor-pointer ${
                    selectedTitleId === t.id
                      ? "bg-neutral-950 border-yellow-800 shadow shadow-yellow-900/10"
                      : "bg-neutral-950/40 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-950/80"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[11px] font-bold tracking-tight ${selectedTitleId === t.id ? "text-yellow-500" : "text-neutral-300"}`}>
                      {t.title}
                    </span>
                    <span className="text-[8px] px-1 bg-red-950 text-red-400 border border-red-900 rounded font-semibold whitespace-nowrap">
                      {t.tag}
                    </span>
                  </div>
                  <p className="text-[9px] text-neutral-500 font-semibold mb-1 italic">
                    "{t.sub}"
                  </p>
                  <p className="text-[9px] text-neutral-400 leading-normal">
                    {t.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center gap-2 text-[9px] text-neutral-500">
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span>Pastikan Volume Speaker Anda Aktif untuk Efek Synthesizer Horor!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
