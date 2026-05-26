import React from "react";
import { Battery, Eye, EyeOff, Key, Compass, RotateCcw, AlertTriangle, Moon, CheckSquare } from "lucide-react";
import { Player, GameState } from "../types";
import { sfx } from "../audio";

interface GameHUDProps {
  player: Player;
  gameState: GameState;
  onToggleFlashlight: () => void;
  onInteract: () => void;
  onMoveForward: () => void;
  onMoveBackward: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onTriggerRecharge: () => void;
}

export default function GameHUD({
  player,
  gameState,
  onToggleFlashlight,
  onInteract,
  onMoveForward,
  onMoveBackward,
  onRotateLeft,
  onRotateRight,
  onTriggerRecharge
}: GameHUDProps) {
  
  // Format current hour string
  const getHourString = (hour: number) => {
    if (hour === 0) return "12:00 AM";
    return `0${hour}:00 AM`;
  };

  const hasUnread = gameState.unreadMessagesCount > 0;

  return (
    <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 font-mono select-none">
      
      {/* Glitch & Terror Vignette Overlays based on panic & ghost proximity */}
      {gameState.ghostProximity > 0.05 && (
        <div
          className="absolute inset-0 pointer-events-none border-[16px] transition-all duration-150"
          style={{
            borderColor: `rgba(185, 28, 28, ${gameState.ghostProximity * 0.75})`,
            boxShadow: `inset 0 0 ${gameState.ghostProximity * 120}px rgba(0,0,0,0.9)`,
            opacity: 0.4 + gameState.ghostProximity * 0.6
          }}
        ></div>
      )}

      {/* Screen static flickering when ghost is in close proximity */}
      {gameState.ghostProximity > 0.2 && (
        <div
          className="absolute inset-0 pointer-events-none bg-red-950/20 mix-blend-color-dodge z-35 animate-flicker"
          style={{
            opacity: gameState.ghostProximity * 0.55
          }}
        ></div>
      )}

      {/* Top HUD Line */}
      <div className="w-full flex justify-between items-start pointer-events-auto">
        {/* Left Stats Section */}
        <div className="space-y-1.5 bg-neutral-950/85 p-3 rounded border border-neutral-900 shadow-md">
          <div className="flex items-center gap-1.5 text-xs text-neutral-300">
            <Moon className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span className="font-bold tracking-tight">WAKTU: <span className="text-red-500 font-black">{getHourString(gameState.currentHour)}</span></span>
          </div>

          {/* Hour progress bar */}
          <div className="w-32 h-1 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
            <div
              className="h-full bg-red-600 transition-all duration-200"
              style={{ width: `${gameState.hourProgress}%` }}
            ></div>
          </div>
          <div className="text-[8px] text-neutral-500 text-right">
            Fajar menyingsing di 06:00 AM
          </div>
        </div>

        {/* Center Alert (Hiding indicator) */}
        {gameState.hidingSpotId && (
          <div className="bg-green-950/90 border-2 border-green-700 text-green-300 font-bold px-4 py-2 text-xs rounded-md shadow-lg animate-pulse uppercase flex items-center gap-2">
            <EyeOff className="w-4 h-4" /> SEDANG BERSEMBUNYI DI LEMARI (HIDING)
          </div>
        )}

        {/* Right Equipment Section */}
        <div className="space-y-1 bg-neutral-950/85 p-3 rounded border border-neutral-900 shadow-md min-w-[120px]">
          {/* Flashlight status */}
          <div className="flex justify-between items-center text-[10px] text-neutral-400">
            <span className="font-bold flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${player.flashlightOn ? "bg-yellow-500 animate-ping" : "bg-neutral-600"}`}></span>
              SENTER
            </span>
            <span className={player.flashlightOn ? "text-yellow-500 font-bold" : "text-neutral-500 font-bold"}>
              {player.flashlightOn ? "AKTIF" : "MATI"}
            </span>
          </div>

          {/* Battery meter */}
          <div className="flex items-center gap-2 py-0.5">
            <Battery className={`w-4 h-4 shrink-0 ${player.battery < 25 ? "text-red-600 animate-pulse" : "text-neutral-300"}`} />
            <div className="flex-1 h-3 bg-neutral-900 rounded p-0.5 border border-neutral-800 flex items-center">
              <div
                className={`h-full rounded-sm transition-all duration-200 ${
                  player.battery < 20 ? "bg-red-600" : player.battery < 50 ? "bg-yellow-600" : "bg-green-600"
                }`}
                style={{ width: `${player.battery}%` }}
              ></div>
            </div>
            <span className={`text-[10px] font-bold ${player.battery < 20 ? "text-red-500" : "text-neutral-300"}`}>
              {Math.floor(player.battery)}%
            </span>
          </div>

          {/* Key indicator */}
          <div className="flex items-center justify-between text-[9px] pt-1.5 border-t border-neutral-900 text-neutral-400">
            <span className="flex items-center gap-1">
              <Key className={`w-3 h-3 ${player.hasKey ? "text-yellow-500" : "text-neutral-600"}`} />
              KUNCI KARAT
            </span>
            <span className={player.hasKey ? "text-yellow-500 font-black" : "text-neutral-600"}>
              {player.hasKey ? "ADA" : "TIDAK"}
            </span>
          </div>

          {/* Battery backup count */}
          <div className="flex items-center justify-between text-[9px] text-neutral-400">
            <span>BATERAI SISA</span>
            <span className="text-yellow-500 font-bold">{player.batteryCount} pcs</span>
          </div>
        </div>
      </div>

      {/* Center Reticle (only shown when not hiding) */}
      {!gameState.hidingSpotId && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/15 border border-white/10"></div>
      )}

      {/* Danger Overlay Banner */}
      {gameState.isGhostChasing && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-red-950/90 border border-red-600 text-red-500 px-4 py-2 rounded-md font-black text-xs uppercase tracking-widest flex items-center gap-2 animate-[pulse_1s_infinite] shadow-2xl">
          <AlertTriangle className="w-4 h-4 text-red-500 animate-bounce" /> MATIKAN SENTER & LARI! DIA MENGEJAR!
        </div>
      )}

      {/* Bottom Interface HUD Overlay (Active Controls) */}
      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-4 pointer-events-auto">
        
        {/* Game Objectives Panel */}
        <div className="bg-neutral-950/90 border border-neutral-900 rounded p-3 max-w-xs space-y-2 shadow-lg">
          <div className="flex items-center gap-1 text-[10px] text-yellow-600 font-bold uppercase tracking-wider">
            <CheckSquare className="w-3.5 h-3.5" /> CHECKLIST JAGA MALAM
          </div>
          <p className="text-[10px] text-neutral-300 font-semibold uppercase leading-tight">
            {gameState.objective}
          </p>
          <div className="text-[8px] text-neutral-500">
            *Dekati Laci atau Lemari, lalu tekan "E" atau tombol Interaksi untuk menelusuri baterai dan kunci.
          </div>
        </div>

        {/* On-Screen Touch / Mouse Controller Layout - Vital for sandbox and simple user actions */}
        <div className="flex items-end gap-3">
          
          {/* Action Pad (Flashlight, Interact, Recharge) */}
          <div className="bg-neutral-950/85 border border-neutral-900 p-2 rounded flex flex-col gap-1.5 shadow-md">
            <button
              id="hud-flashlight-toggle"
              onClick={() => {
                sfx.playFlashlightToggle();
                onToggleFlashlight();
              }}
              className={`text-[10px] uppercase font-bold px-3 py-1.5 rounded text-center cursor-pointer active:scale-95 transition-all w-28 ${
                player.flashlightOn
                  ? "bg-yellow-600 hover:bg-yellow-500 text-neutral-950 shadow-md shadow-yellow-800/20"
                  : "bg-neutral-800 hover:bg-neutral-750 text-neutral-400"
              }`}
            >
              🔦 SENTER (F)
            </button>
            <button
              id="hud-interact-action"
              onClick={onInteract}
              className="bg-neutral-800 hover:bg-neutral-750 active:scale-95 transition-all text-[10px] uppercase font-bold text-neutral-200 px-3 py-1.5 rounded text-center cursor-pointer w-28"
            >
              📂 INTERAKSI (E)
            </button>
            <button
              id="hud-recharge-action"
              onClick={onTriggerRecharge}
              disabled={player.batteryCount === 0 || player.battery >= 98}
              className="bg-red-950 hover:bg-red-900/80 active:scale-95 transition-all text-[10px] uppercase font-bold text-red-400 border border-red-900/60 px-3 py-1 text-center rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer w-28"
            >
              ⚡ ISI BAT (R)
            </button>
          </div>

          {/* Navigation D-Pad for easy iframe movement */}
          <div className="bg-neutral-950/85 border border-neutral-900 p-2 rounded shadow-md grid grid-cols-3 gap-1 grid-rows-2">
            <div></div>
            <button
              id="hud-nav-up"
              onClick={onMoveForward}
              className="w-10 h-8 bg-neutral-850 hover:bg-neutral-750 active:bg-neutral-600 text-neutral-300 font-bold border border-neutral-800 rounded flex items-center justify-center cursor-pointer"
              title="Maju (W)"
            >
              ▲
            </button>
            <div></div>
            
            <button
              id="hud-nav-rot-l"
              onClick={onRotateLeft}
              className="w-10 h-8 bg-neutral-850 hover:bg-neutral-750 active:bg-neutral-600 text-neutral-400 font-bold border border-neutral-800 rounded flex items-center justify-center cursor-pointer"
              title="Rotasi Kiri (Q)"
            >
              ◀
            </button>
            <button
              id="hud-nav-down"
              onClick={onMoveBackward}
              className="w-10 h-8 bg-neutral-850 hover:bg-neutral-750 active:bg-neutral-600 text-neutral-300 font-bold border border-neutral-800 rounded flex items-center justify-center cursor-pointer"
              title="Mundur (S)"
            >
              ▼
            </button>
            <button
              id="hud-nav-rot-r"
              onClick={onRotateRight}
              className="w-10 h-8 bg-neutral-850 hover:bg-neutral-750 active:bg-neutral-600 text-neutral-400 font-bold border border-neutral-800 rounded flex items-center justify-center cursor-pointer"
              title="Rotasi Kanan (E)"
            >
              ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
