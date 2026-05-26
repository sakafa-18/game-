import React from "react";
import { MessageSquare, Bell, ChevronUp, ChevronDown, Check, X } from "lucide-react";
import { PhoneMessage } from "../types";
import { sfx } from "../audio";

interface PhoneUIProps {
  messages: PhoneMessage[];
  isOpen: boolean;
  onToggle: () => void;
  unreadCount: number;
}

export default function PhoneUI({ messages, isOpen, onToggle, unreadCount }: PhoneUIProps) {
  const [selectedMsgIndex, setSelectedMsgIndex] = React.useState<number>(0);

  const handleToggle = () => {
    sfx.playClick();
    onToggle();
  };

  const handleNextMessage = () => {
    if (messages.length === 0) return;
    sfx.playClick();
    setSelectedMsgIndex((prev) => (prev + 1) % messages.length);
  };

  const handlePrevMessage = () => {
    if (messages.length === 0) return;
    sfx.playClick();
    setSelectedMsgIndex((prev) => (prev - 1 + messages.length) % messages.length);
  };

  const activeMsg = messages[messages.length - 1 - selectedMsgIndex]; // show newest first

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      {/* Phone Notification Flasher when collapsed */}
      {!isOpen && (
        <button
          id="phone-collapsed-trigger"
          onClick={handleToggle}
          className={`relative p-3.5 rounded-full bg-neutral-900 border-2 active:scale-95 transition-all text-yellow-500 cursor-pointer ${
            unreadCount > 0
              ? "border-red-600 animate-[pulse_1.5s_infinite] shadow-[0_0_12px_rgba(220,38,38,0.4)]"
              : "border-neutral-800 shadow-lg"
          }`}
          title="Buka Ponsel Jadul (C)"
        >
          <MessageSquare className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 border-2 border-neutral-950 text-[10px] font-bold text-neutral-100 rounded-full flex items-center justify-center animate-bounce">
              {unreadCount}
            </span>
          )}
          {unreadCount > 0 && (
            <span className="absolute -bottom-8 right-0 bg-neutral-900 border border-red-950 text-[8px] font-extrabold text-red-500 px-1.5 py-0.5 whitespace-nowrap rounded font-mono uppercase tracking-wider">
              PESAN BARU (NEW SMS)
            </span>
          )}
        </button>
      )}

      {/* Retro Mobile Phone Unit */}
      {isOpen && (
        <div className="w-[240px] bg-neutral-800 border-4 border-neutral-600 rounded-[30px] p-3 shadow-2xl flex flex-col items-center animate-slide-up select-none scale-95 sm:scale-100 origin-bottom-right">
          
          {/* Ear Speaker */}
          <div className="w-12 h-1.5 bg-neutral-950 rounded-full mb-3 shadow-inner"></div>

          {/* Phone Display Screen (Nokia Green Backlight Aesthetic) */}
          <div className="w-full h-44 bg-[linear-gradient(rgba(142,166,128,0.9),rgba(128,150,115,0.9))] border-4 border-neutral-700 rounded-md p-2 flex flex-col justify-between font-mono text-neutral-900 shadow-md relative outline outline-1 outline-neutral-900 select-text">
            
            {/* LCD Screen Grid lines scanlines */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(0,0,0,0.06)_50%,rgba(0,0,0,0)_50%)] bg-[size:100%_2px]"></div>

            {/* Screen Header */}
            <div className="border-b border-neutral-900/40 pb-1 flex justify-between text-[8px] font-extrabold tracking-tight items-center uppercase">
              <span className="flex items-center gap-0.5">
                <Bell className="w-2.5 h-2.5" /> AM-98
              </span>
              <span>INBOX ({messages.length})</span>
              <span>🔋 100%</span>
            </div>

            {/* Message Body Content */}
            <div className="flex-1 py-1.5 overflow-y-auto pr-0.5 text-[9px] leading-tight font-semibold flex flex-col justify-start select-text h-24 scrollbar-thin">
              {messages.length === 0 ? (
                <div className="text-center text-neutral-950/40 italic my-auto uppercase text-[8px]">
                  [ Tidak ada pesan masuk ]
                </div>
              ) : activeMsg ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-[7px] border-b border-dashed border-neutral-900/30 pb-0.5">
                    <span className="uppercase tracking-tight text-neutral-950 font-black">
                      DA: {activeMsg.sender}
                    </span>
                    <span>{activeMsg.timestamp}</span>
                  </div>
                  <p className="text-neutral-950 break-words whitespace-pre-wrap leading-tight text-[8px] tracking-tight">
                    {activeMsg.text}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Screen Footer */}
            <div className="border-t border-neutral-900/40 pt-1 flex justify-between text-[8px] font-extrabold">
              <button
                id="phone-btn-dismiss"
                onClick={handleToggle}
                className="hover:underline hover:text-red-950 uppercase cursor-pointer"
              >
                [BACK]
              </button>
              {messages.length > 1 && (
                <span className="animate-pulse">
                  {selectedMsgIndex + 1}/{messages.length} ➔
                </span>
              )}
              <span className="uppercase">INDOREC</span>
            </div>
          </div>

          {/* Physical Buttons Interface */}
          <div className="w-full mt-4 grid grid-cols-3 gap-1 px-1">
            
            {/* Soft Keys */}
            <button
              id="phone-key-prev"
              onClick={handlePrevMessage}
              disabled={messages.length <= 1}
              className="h-7 bg-neutral-700 active:bg-neutral-600 text-neutral-300 font-bold border border-neutral-600 rounded-md flex items-center justify-center cursor-pointer disabled:opacity-40"
              title="SMS Sebelumnya"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            
            <button
              id="phone-key-close"
              onClick={handleToggle}
              className="h-7 bg-red-950 border border-red-900 active:bg-red-900 text-red-400 font-bold rounded-md flex items-center justify-center text-[9px] uppercase tracking-tighter cursor-pointer"
              title="Tutup Ponsel"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <button
              id="phone-key-next"
              onClick={handleNextMessage}
              disabled={messages.length <= 1}
              className="h-7 bg-neutral-700 active:bg-neutral-600 text-neutral-300 font-bold border border-neutral-600 rounded-md flex items-center justify-center cursor-pointer disabled:opacity-40"
              title="SMS Selanjutnya"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Numeric Pad Layout */}
          <div className="w-full mt-2 grid grid-cols-3 gap-x-1.5 gap-y-1.5 text-neutral-400 px-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((num) => (
              <div
                key={num}
                onClick={() => {
                  sfx.playClick();
                  sfx.playPhoneVibrate();
                }}
                className="bg-neutral-900 border border-neutral-750 text-center text-[10px] py-1.5 rounded-full font-bold active:bg-neutral-800 cursor-pointer shadow-sm text-neutral-300 hover:text-white flex flex-col items-center justify-center leading-none"
              >
                <span>{num}</span>
                <span className="text-[5px] text-neutral-500 font-normal">
                  {num === 2 ? "ABC" : num === 3 ? "DEF" : num === 4 ? "GHI" : num === 5 ? "JKL" : num === 6 ? "MNO" : num === 7 ? "PQRS" : num === 8 ? "TUV" : num === 9 ? "WXYZ" : ""}
                </span>
              </div>
            ))}
          </div>

          {/* Model Name Label */}
          <div className="text-[7px] text-neutral-500 mt-3 font-semibold tracking-widest uppercase">
            X-PRESSION horror 1998
          </div>
        </div>
      )}
    </div>
  );
}
