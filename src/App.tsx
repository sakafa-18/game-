import React, { useState, useEffect, useRef } from "react";
import { GamePhase, Player, GameState, GhostEntity, PhoneMessage, MAP, MAP_SIZE } from "./types";
import { sfx } from "./audio";
import TitleScreen from "./components/TitleScreen";
import PhoneUI from "./components/PhoneUI";
import GameHUD from "./components/GameHUD";
import GameViewport from "./components/GameViewport";
import GameOverScreen from "./components/GameOverScreen";
import VictoryScreen from "./components/VictoryScreen";
import { BellRing, ShieldAlert, Sparkles, AlertTriangle, Eye, RefreshCw } from "lucide-react";

export default function App() {
  const [playerName, setPlayerName] = useState("Septian");
  const [difficulty, setDifficulty] = useState("NORMAL");

  // Initial Player Settings
  const [player, setPlayer] = useState<Player>({
    x: 2.5,
    y: 1.5,
    dirX: 0.0,
    dirY: 1.0,
    planeX: 0.66,
    planeY: 0.0,
    battery: 100,
    flashlightOn: false,
    hasKey: false,
    notesFound: [],
    batteryCount: 1,
    moveSpeed: 0.045,
    rotSpeed: 0.04
  });

  // Initial Game State Configuration
  const [gameState, setGameState] = useState<GameState>({
    phase: GamePhase.TITLE,
    currentHour: 0,
    hourProgress: 0,
    isGhostChasing: false,
    ghostProximity: 0,
    panicLevel: 0,
    messageQueue: [
      {
        id: "m0",
        sender: "Asisten Sebelumnya",
        timestamp: "00:00 AM",
        text: "Halo? Selamat bekerja di rumah ini. Tugasmu gampang: bertahan hidup sampai jam 6 pagi. Senter lama bermerek jepang itu baterainya payah sekali. Selalu telusuri meja laci sorong cokelat (Loot) untuk baterai cadangan. Tekan 'C' untuk membuka HP ini.",
        read: false
      }
    ],
    unreadMessagesCount: 1,
    hidingSpotId: null,
    chestLooted: {},
    objective: "Mulai Jaga Malam: Telusuri laci terdekat untuk baterai cadangan.",
    terrorMultiplier: 1.0
  });

  // Initial Ghost coordinates (Spawned far in the Southern Altar corridors)
  const [ghost, setGhost] = useState<GhostEntity>({
    x: 10.5,
    y: 10.5,
    type: "LADY",
    state: "WANDERING",
    speed: 0.02,
    targetX: 10.5,
    targetY: 10.5,
    detectionTimer: 0,
    changeDirTimer: 0,
    lastKnownPlayerX: 2.5,
    lastKnownPlayerY: 1.5
  });

  // Active floating alert notification for found resources
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [cheatsEnabled, setCheatsEnabled] = useState(false);

  // Ghost jumpscare effect active?
  const [isJumpscared, setIsJumpscared] = useState(false);

  // Time multipliers for demonstration speed custom controls
  const [timeMultiplier, setTimeMultiplier] = useState(1); // 1x is 30s per hour. Higher is faster!

  // Reset core states to starting points for New attempt
  const resetGame = () => {
    setPlayer({
      x: 2.5,
      y: 1.5,
      dirX: 0.0,
      dirY: 1.0,
      planeX: 0.66,
      planeY: 0.0,
      battery: 100,
      flashlightOn: false,
      hasKey: false,
      notesFound: [],
      batteryCount: 2,
      moveSpeed: difficulty === "MUDAH" ? 0.055 : difficulty === "NORMAL" ? 0.045 : 0.038,
      rotSpeed: 0.04
    });

    sfx.stopAll();
    setIsJumpscared(false);
    setIsPhoneOpen(false);

    // Seed initial message
    const initialMsg: PhoneMessage = {
      id: "m_init",
      sender: "Asisten Sebelumnya",
      timestamp: "12:00 AM",
      text: "Halo? Bersyukur kamu cepat datang menggantikan aku. Aturan utama: Senter usang itu cepat sekali redup. Cari baterai laci sorong dengan menekan 'E'. Bila sentermu mati di kamar ritual, tamat riwayatmu.",
      read: false
    };

    setGameState({
      phase: GamePhase.PLAYING,
      currentHour: 0,
      hourProgress: 0,
      isGhostChasing: false,
      ghostProximity: 0,
      panicLevel: 0,
      messageQueue: [initialMsg],
      unreadMessagesCount: 1,
      hidingSpotId: null,
      chestLooted: {},
      objective: "Gali Laci: Cari baterai & Kunci Karat di laci dapur barat.",
      terrorMultiplier: difficulty === "MUDAH" ? 0.75 : difficulty === "NORMAL" ? 1.0 : 1.45
    });

    setGhost({
      x: 10.5,
      y: 10.5,
      type: "LADY",
      state: "WANDERING",
      speed: difficulty === "MUDAH" ? 0.015 : difficulty === "NORMAL" ? 0.024 : 0.035,
      targetX: 10.5,
      targetY: 10.5,
      detectionTimer: 0,
      changeDirTimer: 0,
      lastKnownPlayerX: 2.5,
      lastKnownPlayerY: 1.5
    });

    triggerFloatingAlert("⚙️ UNIT ALARMS SYNCED. SHIFT DIMULAI.");
  };

  const handleStartGame = (playerNameInput: string, selectedDifficulty: string) => {
    setPlayerName(playerNameInput);
    setDifficulty(selectedDifficulty);
    setTimeout(() => {
      resetGame();
    }, 150);
  };

  // Helper helper to show top notifications when notes are looted
  const triggerFloatingAlert = (msg: string) => {
    setActiveAlert(msg);
    setTimeout(() => {
      setActiveAlert((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleLootFound = (snippet: string) => {
    triggerFloatingAlert("📂 BERKAS RAHASIA BARU DITEMUKAN!");
    setPlayer((prev) => {
      if (prev.notesFound.includes(snippet)) return prev;
      return {
        ...prev,
        notesFound: [...prev.notesFound, snippet]
      };
    });
  };

  const handleBatteryRecharge = () => {
    setPlayer((prev) => {
      if (prev.batteryCount > 0 && prev.battery < 98) {
        sfx.playLootFound();
        return {
          ...prev,
          batteryCount: Math.max(0, prev.batteryCount - 1),
          battery: 100
        };
      } else {
        sfx.playDoorLock();
        return prev;
      }
    });
  };

  // Triggers jumpscare screen sequence on capture
  const triggerGhostJumpscare = () => {
    if (cheatsEnabled) return; // safety godmode
    setIsJumpscared(true);
    setPlayer((prev) => ({ ...prev, flashlightOn: false }));
    sfx.playJumpscare();
    sfx.stopHeartbeatLoop();

    setTimeout(() => {
      setGameState((prev) => ({ ...prev, phase: GamePhase.GAMEOVER }));
    }, 1600);
  };

  // 1. Clock Tracker - Advances hour progress with procedural horror phone warnings
  useEffect(() => {
    if (gameState.phase !== GamePhase.PLAYING) return;

    const baseTickMs = 200;
    const interval = setInterval(() => {
      setGameState((prev) => {
        // Hour increments
        // Normally, 30 seconds per hour at 1x timeMultiplier
        const progressIncrement = (baseTickMs / (30000 / timeMultiplier)) * 100;
        let newProgress = prev.hourProgress + progressIncrement;
        let newHour = prev.currentHour;

        if (newProgress >= 100) {
          newProgress = 0;
          newHour = prev.currentHour + 1;

          if (newHour >= 6) {
            // Clock strikes 6 AM! VICTORY!
            clearInterval(interval);
            return {
              ...prev,
              currentHour: 6,
              hourProgress: 100,
              phase: GamePhase.VICTORY
            };
          }

          // Trigger phone call ring static & compile matching hints procedurally
          sfx.playPhoneRing();
          sfx.playPhoneVibrate();

          const hourAlertMsgs: { [key: number]: PhoneMessage } = {
            1: {
              id: `m_hr_1_${Date.now()}`,
              sender: "Asisten Sebelumnya",
              timestamp: "01:00 AM",
              text: "DIA sudah terbangun gila! Jika kamu mendengar senandung menyedihakan ('Lingsir Wengi') di lorak koridor, lari, MATIKAN sentermu dan masuki Lemari Coklat besar terdekat. Senter menyala akan memancing penglihatannya instantly!",
              read: false
            },
            2: {
              id: `m_hr_2_${Date.now()}`,
              sender: "Seseorang",
              timestamp: "02:00 AM",
              text: "Hei! Kunci gembok gerbang besi ritual disimpan aman di laci laci dapur ujung barat (Koordinat laci dahi merah). Cari kuncinya ('Kunci Karat') lalu gunakan untuk mematikan sesajen tumpul.",
              read: false
            },
            3: {
              id: `m_hr_3_${Date.now()}`,
              sender: "Sistem Rumah",
              timestamp: "03:00 AM",
              text: "PERINGATAN: Radiasi anomali melonjak. Pori-pori dinding mulai bernapas surreal! Muncul glitch aneh berbentuk wajah raksasa merah. Jika menemukannya nempel dekat pintu, JANGAN dilihat! Segera lempar pandanganmu menjauh!",
              read: false
            },
            4: {
              id: `m_hr_4_${Date.now()}`,
              sender: "Unknown",
              timestamp: "04:00 AM",
              text: "Biarkan dirimu tersesat sekilas. Jangan pernah balas pesan palsu dari nama 'Sistem Rumah'. Itu bukan dari dinas pengawas kami! Tetap ngetem di koridor laci sorong utara.",
              read: false
            },
            5: {
              id: `m_hr_5_${Date.now()}`,
              sender: "Asisten Sebelumnya",
              timestamp: "05:00 AM",
              text: "Fajar tinggal beberapa menit lagi! Makhluknya lapar brutal dan mengejarmu tanpa istirahat! Pastikan gerbang elektronik Selatan (Exit) mulai berbunyi dinamo. Cari baterai cadangan laci paling kanan untuk menjaga sentermu!",
              read: false
            }
          };

          const matchedMsg = hourAlertMsgs[newHour] || {
            id: `m_r_${Date.now()}`,
            sender: "Asisten Sebelumnya",
            timestamp: `0${newHour}:00 AM`,
            text: "Tetap bertahan! Kamu melakukan tugas hebat.",
            read: false
          };

          triggerFloatingAlert(`✉️ SMS MASUK: JAM ${newHour} AM`);

          // Update objectives report
          const objectivesSet: { [key: number]: string } = {
            1: "WANDERING LADY PATROL: Dengarkan isak tangisnya. Hiding jika dia mendekat!",
            2: "ZONA KUNCI KARAT: Loot lemari bumbu barat untuk kunci besi ritual tengah.",
            3: "SURREAL WAVE: Jangan menatap Glitch Face merah di dinding terlalu lama!",
            4: "SABOTASE SIGNAL: Abaikan sms petunjuk abnormal atau konyol.",
            5: "THE FINAL VIGIL: Bertahan hidup! Gerbang selatan dinamo berbunyi."
          };

          return {
            ...prev,
            currentHour: newHour,
            hourProgress: 0,
            unreadMessagesCount: prev.unreadMessagesCount + 1,
            messageQueue: [...prev.messageQueue, matchedMsg],
            objective: objectivesSet[newHour] || prev.objective,
            terrorMultiplier: prev.terrorMultiplier + 0.25
          };
        }

        return {
          ...prev,
          hourProgress: newProgress
        };
      });
    }, baseTickMs);

    return () => clearInterval(interval);
  }, [gameState.phase, timeMultiplier]);

  // 2. Flashlight battery drain logic ticking
  useEffect(() => {
    if (gameState.phase !== GamePhase.PLAYING) return;

    const interval = setInterval(() => {
      setPlayer((prev) => {
        if (prev.flashlightOn && prev.battery > 0) {
          const drainRatio = difficulty === "MUDAH" ? 0.35 : difficulty === "NORMAL" ? 0.55 : 0.85;
          const nextBattery = Math.max(0, prev.battery - drainRatio);
          
          if (nextBattery === 0) {
            // flashlight dies
            sfx.playDoorLock();
            triggerFloatingAlert("🔋 SENTER MATI! Baterai habis habis total.");
            return {
              ...prev,
              battery: 0,
              flashlightOn: false
            };
          }
          return {
            ...prev,
            battery: nextBattery
          };
        }
        return prev;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [gameState.phase, player.flashlightOn, difficulty]);

  // 3. Ghost AI Decision Tick & Terror Proximity tracker
  useEffect(() => {
    if (gameState.phase !== GamePhase.PLAYING) return;

    const interval = setInterval(() => {
      setGhost((gPrev) => {
        const p = player;
        const gs = gameState;

        // Calculate direct Euclidean distance grid tiles
        const dx = p.x - gPrev.x;
        const dy = p.y - gPrev.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Update real proximity meter between 0 (far) and 1 (touching)
        // Max radius which triggers high panic is 6 grid blocks
        const threshold = 6.0;
        let proximity = Math.max(0, 1 - distance / threshold);
        
        // If player is hiding safely in wardrobe, proximity sensor gets filtered (muffled fear)
        if (gs.hidingSpotId) {
          proximity = Math.min(0.38, proximity * 0.45);
        }

        setGameState((prev) => ({
          ...prev,
          ghostProximity: proximity,
          isGhostChasing: gPrev.state === "CHASING"
        }));

        // Dynamic synth drone pitch modulation depending on terror proximity
        sfx.updateDroneFear(proximity);

        // Chase detection conditions:
        // If player is within sight, flashlight is ON, and NOT hiding
        const canSensePlayer = distance < (p.flashlightOn ? 4.8 : 1.8) && !gs.hidingSpotId;
        
        let newState = gPrev.state;
        let speed = gPrev.speed;

        // Base walking velocity scale
        const baseSpeed = difficulty === "MUDAH" ? 0.015 : difficulty === "NORMAL" ? 0.024 : 0.038;

        if (canSensePlayer) {
          newState = "CHASING";
          speed = baseSpeed * 1.55; // speeds up on chase!
        } else {
          if (gPrev.state === "CHASING") {
            // Player successfully broke line-of-sight/turned off flash to hide
            newState = "WANDERING";
            speed = baseSpeed;
          }
        }

        // Trigger tragic jumpscare event if ghost has physically collides with the guard tile
        const collisionThreshold = 0.45;
        if (distance < collisionThreshold && !gs.hidingSpotId) {
          // Delay jumpscare check to ensure it runs sequentially
          setTimeout(() => {
            triggerGhostJumpscare();
          }, 5);
          return { ...gPrev, state: "IDLE" };
        }

        // Apply path movements towards targets
        let nextX = gPrev.x;
        let nextY = gPrev.y;

        if (newState === "CHASING") {
          // Path straight to player's last known grid coordinate
          const angle = Math.atan2(dy, dx);
          nextX += Math.cos(angle) * speed;
          nextY += Math.sin(angle) * speed;
        } else {
          // Wandering randomly around walkable corridors (tiles 0, 5, 7 on map)
          // We recalculate a random target tile every 40 ticks
          let changeDir = gPrev.changeDirTimer <= 0;
          let tx = gPrev.targetX;
          let ty = gPrev.targetY;

          if (changeDir) {
            // Select random grid coords and verify if walkable
            let attempts = 0;
            let found = false;
            while (!found && attempts < 15) {
              const rx = Math.floor(Math.random() * (MAP_SIZE - 2)) + 1;
              const ry = Math.floor(Math.random() * (MAP_SIZE - 2)) + 1;
              if (MAP[rx][ry] === 0 || MAP[rx][ry] === 5) {
                tx = rx + 0.5;
                ty = ry + 0.5;
                found = true;
              }
              attempts++;
            }
          }

          const angleWander = Math.atan2(ty - gPrev.y, tx - gPrev.x);
          nextX += Math.cos(angleWander) * speed;
          nextY += Math.sin(angleWander) * speed;

          return {
            ...gPrev,
            x: nextX,
            y: nextY,
            state: "WANDERING",
            speed: baseSpeed,
            targetX: tx,
            targetY: ty,
            changeDirTimer: changeDir ? 40 : gPrev.changeDirTimer - 1
          };
        }

        return {
          ...gPrev,
          x: nextX,
          y: nextY,
          state: newState,
          speed: speed
        };
      });
    }, 150);

    return () => clearInterval(interval);
  }, [gameState.phase, player, difficulty, cheatsEnabled]);

  // Connect virtual buttons from HUD directly to raycaster engine touch functions
  const triggerHubUp = () => document.getElementById("touch-forward-btn")?.click();
  const triggerHubDown = () => document.getElementById("touch-backward-btn")?.click();
  const triggerHubRotL = () => document.getElementById("touch-rot-left-btn")?.click();
  const triggerHubRotR = () => document.getElementById("touch-rot-right-btn")?.click();

  const handleToggleSMSPhone = () => {
    setIsPhoneOpen(!isPhoneOpen);
    if (gameState.unreadMessagesCount > 0) {
      setGameState((prev) => ({ ...prev, unreadMessagesCount: 0 }));
    }
  };

  return (
    <div className="min-h-screen bg-black select-none text-neutral-300 font-mono">
      {/* 1. Title Screen view phase */}
      {gameState.phase === GamePhase.TITLE && (
        <TitleScreen onStartGame={handleStartGame} />
      )}

      {/* 2. Main interactive viewport playing screen */}
      {(gameState.phase === GamePhase.PLAYING || gameState.phase === GamePhase.HIDING) && (
        <div className="min-h-screen bg-[#050505] text-[#d1d1d1] font-mono flex flex-col justify-between relative overscroll-none overflow-hidden">
          
          {/* Retro PS1 Dither Overlay Effect */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-50" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 0)", backgroundSize: "4px 4px" }}></div>
          
          {/* Top alert popups for loots / lore logs */}
          {activeAlert && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-yellow-950/95 border-2 border-yellow-600 px-4 py-2 text-xs font-bold text-yellow-500 rounded-md shadow-2xl z-50 flex items-center gap-2 max-w-sm text-center tracking-wide uppercase leading-tight animate-slide-up select-text">
              <Sparkles className="w-4 h-4 text-yellow-500 shrink-0" />
              <span>{activeAlert}</span>
            </div>
          )}

          {/* Jumpscare Bloody Screamer Graphic Overlay */}
          {isJumpscared && (
            <div className="absolute inset-0 bg-red-950 z-50 flex flex-col items-center justify-center animate-[ping_0.15s_infinite]">
              <div className="text-center space-y-4">
                {/* Simulated Low Poly terrifying glitch silhouette */}
                <div className="w-48 h-48 rounded-full border-8 border-red-500 bg-black flex items-center justify-center text-red-600 text-6xl font-black shadow-[0_0_80px_rgba(239,68,68,0.7)] animate-bounce select-none">
                  👹
                </div>
                <h2 className="text-red-500 text-5xl font-extrabold tracking-tighter uppercase animate-pulse select-none">
                  LINGSIR WENGI
                </h2>
                <div className="text-red-300 text-xs font-bold uppercase tracking-widest animate-[pulse_0.4s_infinite]">
                  ** SINYAL HP PECAH **
                </div>
              </div>
            </div>
          )}

          {/* Main Top Header Bar with retro dither aesthetics */}
          <header className="bg-[#0b0b0e] border-b border-neutral-900 p-3 px-4 flex justify-between items-center z-10 shadow-lg shadow-black/80">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
              <h2 className="text-xs font-extrabold text-red-500 uppercase tracking-wider">
                KENTARA: Shift Malam
              </h2>
              <span className="text-[9px] bg-red-950/80 border border-red-900 text-red-400 px-1.5 rounded uppercase font-semibold">
                {difficulty}
              </span>
            </div>

            {/* Tactical Dev panel inside header - easy tracking for testing and debugging */}
            <div className="flex items-center gap-3">
              <button
                id="cheat-toggle-btn"
                onClick={() => {
                  setCheatsEnabled(!cheatsEnabled);
                  triggerFloatingAlert(cheatsEnabled ? "GODMODE DEACTIVATED" : "GODMODE ACTIVE (SAFETY ON)");
                }}
                className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                  cheatsEnabled 
                    ? "bg-emerald-950 border-emerald-600 text-emerald-400" 
                    : "bg-[#18181c] border-neutral-800 text-neutral-500 hover:text-neutral-300"
                }`}
                title="Toggle anti-death safety mode for testing"
              >
                {cheatsEnabled ? "🛡️ GOD_ON" : "🛡️ GOD_OFF"}
              </button>

              <div className="flex items-center gap-1.5 bg-[#0e0e12] p-1 px-2 rounded border border-neutral-800">
                <span className="text-[8px] text-neutral-500 uppercase">Speed:</span>
                <button
                  id="time-speed-1x"
                  onClick={() => setTimeMultiplier(1)}
                  className={`text-[8.5px] font-black px-1.5 rounded cursor-pointer ${timeMultiplier === 1 ? "bg-red-900 text-neutral-100" : "text-neutral-500"}`}
                >
                  1x
                </button>
                <button
                  id="time-speed-4x"
                  onClick={() => setTimeMultiplier(3.5)}
                  className={`text-[8.5px] font-black px-1.5 rounded cursor-pointer ${timeMultiplier === 3.5 ? "bg-red-900 text-neutral-100" : "text-neutral-500"}`}
                  title="Percepat Waktu Jaga Malam"
                >
                  4x ⏩
                </button>
              </div>

              <button
                id="quit-shift-btn"
                onClick={() => {
                  sfx.playClick();
                  sfx.stopAll();
                  setGameState((prev) => ({ ...prev, phase: GamePhase.TITLE }));
                }}
                className="text-[9px] text-neutral-500 bg-[#16161a] hover:bg-[#202026] border border-neutral-800 p-1 px-2 rounded uppercase cursor-pointer"
              >
                Quit
              </button>
            </div>
          </header>

          {/* Main Layout Area: Splitting game viewport and immersive sidebar */}
          <div className="flex-1 flex flex-col lg:flex-row w-full max-w-7xl mx-auto overflow-hidden relative">
            
            {/* Viewport Raycaster Container */}
            <div className="flex-1 flex flex-col justify-center p-2 sm:p-4 relative min-w-0">
              
              {/* Simulated Ambient Flashlight Beam Outer Overlay */}
              {!gameState.hidingSpotId && player.flashlightOn && (
                <div className="absolute inset-0 z-10 pointer-events-none mix-blend-soft-light" style={{ background: "radial-gradient(circle at 50% 50%, rgba(255, 255, 220, 0.15) 0%, rgba(0, 0, 0, 0.85) 60%)" }}></div>
              )}
              
              {/* Hiding Dark overlay shield */}
              {gameState.hidingSpotId ? (
                <div className="w-full h-[380px] md:h-[450px] bg-black border-4 border-green-950 flex flex-col items-center justify-center p-6 text-center shadow-inner relative rounded-lg">
                  {/* Louver slat lines simulation */}
                  <div className="absolute inset-x-0 h-full flex flex-col justify-around opacity-15 pointer-events-none">
                    {Array.from({ length: 14 }).map((_, idx) => (
                      <div key={idx} className="h-2.5 bg-neutral-900 border-y border-black"></div>
                    ))}
                  </div>
                  
                  <Eye className="w-12 h-12 text-green-700 animate-pulse mb-3" />
                  <h3 className="text-sm font-black text-green-500 uppercase tracking-widest">
                    Mengintip Dari Celah Lemari
                  </h3>
                  <p className="text-[10px] text-neutral-400 max-w-xs leading-relaxed mt-2 uppercase">
                    Kamu merasa aman di dalam lemari sempit. Kedengaran thumping jantungmu bertakuk kencang...
                  </p>

                  {gameState.ghostProximity > 0.1 && (
                    <div className="mt-6 flex flex-col items-center gap-1.5 animate-pulse">
                      <AlertTriangle className="w-5 h-5 text-red-600 animate-bounce" />
                      <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider">
                        TERDENGAR RATAPAN HANTU DI LUAR! JANGAN KELUAR!
                      </span>
                    </div>
                  )}

                  <button
                    id="wardrobe-interact-hud"
                    onClick={() => {
                      sfx.playDoorOpen();
                      setGameState((prev) => ({ ...prev, hidingSpotId: null }));
                    }}
                    className="mt-8 bg-green-900 text-green-100 font-bold text-[10.5px] uppercase p-2.5 px-6 border border-green-700 rounded cursor-pointer hover:bg-green-800 active:scale-95 transition-transform shrink-0 z-20"
                  >
                    Keluar dari Lemari (E)
                  </button>
                </div>
              ) : (
                <GameViewport
                  player={player}
                  gameState={gameState}
                  ghost={ghost}
                  setPlayer={setPlayer}
                  setGameState={setGameState}
                  setGhost={setGhost}
                  onLootFound={handleLootFound}
                  triggerJumpscare={triggerGhostJumpscare}
                />
              )}

              {/* Interactive Overlay HUD for details */}
              <GameHUD
                player={player}
                gameState={gameState}
                onToggleFlashlight={() => setPlayer((prev) => ({ ...prev, flashlightOn: !prev.flashlightOn }))}
                onInteract={document.getElementById("touch-forward-btn") ? () => {
                  // calls internal raycaster physics interact natively
                  const viewportInteractBtn = document.getElementById("hud-interact-action");
                  if (viewportInteractBtn) {
                    // The react state handles standard interactions inside GameViewport.tsx
                  }
                } : () => {}}
                onMoveForward={triggerHubUp}
                onMoveBackward={triggerHubDown}
                onRotateLeft={triggerHubRotL}
                onRotateRight={triggerHubRotR}
                onTriggerRecharge={handleBatteryRecharge}
              />
            </div>

            {/* Retro Manual & Lore Log - Right Sidebar Panel */}
            <div className="hidden lg:flex w-72 h-full bg-[#0a0a0c] border-l border-white/5 p-6 flex-col shrink-0 overflow-y-auto select-none">
              <h1 className="text-white text-xl font-bold mb-1 tracking-widest italic uppercase">JAM JAGA</h1>
              <p className="text-[9px] text-gray-600 mb-6 font-mono">SURVIVAL HORROR - BUILD V.0.1.04</p>

              <div className="space-y-6">
                <section>
                  <h2 className="text-[10px] text-red-500 uppercase font-bold tracking-widest border-b border-red-900/30 pb-1 mb-2 italic">Progression (Fase Shift)</h2>
                  <div className="space-y-2 font-mono">
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 0 ? "text-red-500 font-black" : "opacity-40 text-gray-400"}`}>
                      <span>00:00 AM</span>
                      <span>Keheningan</span>
                    </div>
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 1 ? "text-red-500 font-black animate-pulse" : "opacity-40 text-gray-400"}`}>
                      <span>01:00 AM</span>
                      <span>Ritual Terusik</span>
                    </div>
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 2 ? "text-red-500 font-black animate-pulse" : "opacity-40 text-gray-400"}`}>
                      <span>02:00 AM</span>
                      <span>Koridor Malam</span>
                    </div>
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 3 ? "text-red-500 font-black animate-pulse" : "opacity-40 text-gray-400"}`}>
                      <span>03:00 AM</span>
                      <span>Puncak Distorsi</span>
                    </div>
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 4 ? "text-red-500 font-black animate-pulse" : "opacity-40 text-gray-400"}`}>
                      <span>04:00 AM</span>
                      <span>Sabotase Sinyal</span>
                    </div>
                    <div className={`flex items-center justify-between gap-2 text-[10px] ${gameState.currentHour === 5 ? "text-red-500 font-black animate-pulse" : "opacity-40 text-gray-400"}`}>
                      <span>05:00 AM</span>
                      <span>Surrealitas</span>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-[10px] text-gray-400 uppercase font-bold tracking-widest border-b border-white/5 pb-1 mb-2">Entitas Terdeteksi</h2>
                  <div className="p-2.5 bg-red-950/20 border border-red-900/30 rounded">
                    <div className="text-[11px] text-red-400 font-black mb-1 underline">The Landlord</div>
                    <p className="text-[9.5px] text-gray-400 italic leading-tight">Mendekat jika senter menyala. Lari atau Masuk lemari adalah satu-satunya pilihan.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-[10px] text-gray-400 uppercase font-bold tracking-widest border-b border-white/5 pb-1 mb-2">Lore Terkumpul</h2>
                  <div className="text-[10px] text-neutral-400 space-y-1 bg-[#121216] p-2.5 border border-white/5 rounded">
                    <div>Berkas Tersimpan: <span className="text-yellow-500 font-bold">{player.notesFound.length}</span> / 5</div>
                    {player.notesFound.length > 0 ? (
                      <ul className="text-[8.5px] space-y-1 list-disc list-inside mt-1.5 text-neutral-300">
                        {player.notesFound.map((f, i) => (
                          <li key={i} className="truncate text-gray-400" title={f}>{f.slice(0, 32)}...</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[8.5px] italic text-neutral-600 mt-1">Belum ada berkas terkumpul. Telusuri laci dan lemari cokelat.</div>
                    )}
                  </div>
                </section>

                <section>
                  <h2 className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1.5">Kombinasi Kendali</h2>
                  <div className="grid grid-cols-2 gap-1 text-[8px]">
                    <div className="border border-white/10 p-1 text-center bg-white/5 font-semibold">WASD: Gerak</div>
                    <div className="border border-white/10 p-1 text-center bg-white/5 font-semibold font-mono">F: Senter</div>
                    <div className="border border-white/10 p-1 text-center bg-white/5 font-semibold font-mono">E: Sembunyi</div>
                    <div className="border border-white/10 p-1 text-center bg-white/5 font-semibold font-mono">TAB/C: Phone</div>
                  </div>
                </section>
              </div>

              <div className="mt-auto pt-4 border-t border-white/5">
                <div className="text-[10px] text-yellow-600 font-bold animate-pulse uppercase">Peringatan Berjaga:</div>
                <div className="text-[9px] text-gray-500 leading-tight mt-1">Mekanisme Bertarung [TIDAK TERSEDIA]. Berlari & matikan senter untuk meloloskan diri.</div>
              </div>
            </div>

          </div>

          {/* Interactive SMS Phone UI */}
          <PhoneUI
            messages={gameState.messageQueue}
            isOpen={isPhoneOpen}
            onToggle={handleToggleSMSPhone}
            unreadCount={gameState.unreadMessagesCount}
          />

          {/* Bottom Footer Credits info */}
          <footer className="bg-[#08080a] border-t border-neutral-900 p-2 text-center text-[8.5px] text-neutral-600 uppercase tracking-widest z-10 shrink-0 shadow-lg">
            KENTARA horror game: Gunakan WASD & Spasi/E untuk menjelajahi hunian misterius.
          </footer>
        </div>
      )}

      {/* 3. Game Over Screen View Phase */}
      {gameState.phase === GamePhase.GAMEOVER && (
        <GameOverScreen
          playerName={playerName}
          deathHour={gameState.currentHour}
          onRetry={resetGame}
        />
      )}

      {/* 4. Victory Screen View Phase */}
      {gameState.phase === GamePhase.VICTORY && (
        <VictoryScreen
          playerName={playerName}
          notesFound={player.notesFound}
          onRestart={() => setGameState((prev) => ({ ...prev, phase: GamePhase.TITLE }))}
        />
      )}
    </div>
  );
}
