import React, { useEffect, useRef, useState } from "react";
import { Player, GameState, GhostEntity, MAP, MAP_SIZE, RaycastResult } from "../types";
import { sfx } from "../audio";

interface GameViewportProps {
  player: Player;
  gameState: GameState;
  ghost: GhostEntity;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  setGhost: React.Dispatch<React.SetStateAction<GhostEntity>>;
  onLootFound: (note: string) => void;
  triggerJumpscare: () => void;
}

const TEXTURE_SIZE = 64;

export default function GameViewport({
  player,
  gameState,
  ghost,
  setPlayer,
  setGameState,
  setGhost,
  onLootFound,
  triggerJumpscare
}: GameViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Audio state safety
  const [audioStarted, setAudioStarted] = useState(false);

  // Keep references for animation frame loop to avoid React stale closures
  const playerRef = useRef(player);
  const gameStateRef = useRef(gameState);
  const ghostRef = useRef(ghost);

  // Procedural Textures Cache
  const texturesCanvasRef = useRef<{ [key: number]: HTMLCanvasElement }>({});

  useEffect(() => { playerRef.current = player; }, [player]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { ghostRef.current = ghost; }, [ghost]);

  // Generate procedural retro sprites/textures on mount
  useEffect(() => {
    const generateTexture = (type: number, paintFn: (ctx: CanvasRenderingContext2D) => void) => {
      const canv = document.createElement("canvas");
      canv.width = TEXTURE_SIZE;
      canv.height = TEXTURE_SIZE;
      const ctx = canv.getContext("2d");
      if (ctx) {
        // Clear black
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
        paintFn(ctx);
      }
      texturesCanvasRef.current[type] = canv;
    };

    // 1. Wood crumbling retro wallpaper (Reddish brown decaying planks)
    generateTexture(1, (ctx) => {
      ctx.fillStyle = "#331a1a";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#261313";
      for (let i = 0; i < TEXTURE_SIZE; i += 8) {
        ctx.fillRect(i, 0, 1, TEXTURE_SIZE);
      }
      // Grunge spots
      ctx.fillStyle = "#1c0d0d";
      for (let i = 0; i < 40; i++) {
        const rx = Math.floor(Math.random() * TEXTURE_SIZE);
        const ry = Math.floor(Math.random() * TEXTURE_SIZE);
        ctx.fillRect(rx, ry, Math.random() * 3 + 1, Math.random() * 3 + 1);
      }
    });

    // 2. Mossy Slimy Wall (Concrete with rotting green leaks)
    generateTexture(2, (ctx) => {
      ctx.fillStyle = "#2d2e2b";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      // Moss green runs
      ctx.fillStyle = "#1e3012";
      for (let i = 0; i < 6; i++) {
        const xStrand = Math.floor(Math.random() * TEXTURE_SIZE);
        const wStrand = Math.floor(Math.random() * 8) + 4;
        const hStrand = Math.floor(Math.random() * 30) + 15;
        ctx.fillRect(xStrand, 0, wStrand, hStrand);
      }
      // Dirt specs
      ctx.fillStyle = "#131412";
      for (let i = 0; i < 50; i++) {
        ctx.fillRect(Math.random() * TEXTURE_SIZE, Math.random() * TEXTURE_SIZE, 1, 1);
      }
    });

    // 3. Closet/Wardrobe Wood grain front (Brown panels with louver slats)
    generateTexture(3, (ctx) => {
      ctx.fillStyle = "#4a2c11";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#2e1805";
      ctx.strokeRect(2, 2, TEXTURE_SIZE - 4, TEXTURE_SIZE - 4);
      // Louver lines
      for (let y = 8; y < TEXTURE_SIZE - 8; y += 4) {
        ctx.fillRect(4, y, TEXTURE_SIZE - 8, 2);
      }
    });

    // 4. Locked Metal Door (Grey metallic sheet with rust streams and huge skull handle mark)
    generateTexture(4, (ctx) => {
      ctx.fillStyle = "#474e54";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#33393d";
      ctx.strokeRect(3, 3, TEXTURE_SIZE - 6, TEXTURE_SIZE - 6);
      // Rust spots
      ctx.fillStyle = "#5c3c21";
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(Math.random() * TEXTURE_SIZE, Math.random() * 15, Math.random() * 4 + 2, Math.random() * 12 + 4);
      }
      // Lock frame center
      ctx.fillStyle = "#deb128";
      ctx.fillRect(28, 28, 8, 12);
      ctx.fillStyle = "#000";
      ctx.fillRect(31, 33, 2, 4);
    });

    // 5. Standard Wooden Door
    generateTexture(5, (ctx) => {
      ctx.fillStyle = "#633c1f";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#422712";
      ctx.strokeRect(4, 4, TEXTURE_SIZE - 8, TEXTURE_SIZE - 8);
      ctx.fillRect(28, 0, 4, TEXTURE_SIZE); // vertical divider
      ctx.fillStyle = "#facc15"; // gold brass knob
      ctx.fillRect(48, 30, 4, 4);
    });

    // 6. Drawer Chest front
    generateTexture(6, (ctx) => {
      ctx.fillStyle = "#574438";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#36271e";
      // Draw 3 drawers slots
      ctx.fillRect(2, 4, TEXTURE_SIZE - 4, 15);
      ctx.fillRect(2, 23, TEXTURE_SIZE - 4, 15);
      ctx.fillRect(2, 42, TEXTURE_SIZE - 4, 15);
      // Handles (gold dashes)
      ctx.fillStyle = "#ca8a04";
      ctx.fillRect(TEXTURE_SIZE / 2 - 6, 11, 12, 2);
      ctx.fillRect(TEXTURE_SIZE / 2 - 6, 30, 12, 2);
      ctx.fillRect(TEXTURE_SIZE / 2 - 6, 49, 12, 2);
    });

    // 7. Ritual Occult Circle (Glow red wallpaper)
    generateTexture(7, (ctx) => {
      ctx.fillStyle = "#120505";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.fillStyle = "#6e0808";
      // Red pentagram or occult star lines
      ctx.beginPath();
      ctx.arc(32, 32, 24, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#800505";
      ctx.stroke();
      // Glowing specs
      ctx.fillStyle = "#dc2626";
      for (let i = 0; i < 15; i++) {
        ctx.fillRect(Math.random() * TEXTURE_SIZE, Math.random() * TEXTURE_SIZE, 1.5, 1.5);
      }
    });

    // 8. Exit gate heavy steel door
    generateTexture(8, (ctx) => {
      ctx.fillStyle = "#1e1e24";
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, TEXTURE_SIZE - 8, TEXTURE_SIZE - 8);
      // Danger caution lock plate
      ctx.fillStyle = "#ca8a04";
      ctx.fillRect(20, 20, 24, 24);
      ctx.fillStyle = "#000000";
      ctx.fillText("6 AM", 22, 34);
    });

  }, []);

  // Set up input listeners
  useEffect(() => {
    const keysPressed: { [key: string]: boolean } = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      // Allow writing in inputs safely
      if (activeElement && (activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA")) {
        return;
      }

      // Safe activation of Web Audio API on first movement/action input
      if (!audioStarted) {
        sfx.init();
        sfx.resume();
        sfx.startHeartbeatLoop(() => {
          return gameStateRef.current.ghostProximity;
        });
        setAudioStarted(true);
      }

      const key = e.key.toLowerCase();
      keysPressed[key] = true;

      if (key === "f") {
        e.preventDefault();
        sfx.playFlashlightToggle();
        setPlayer((prev) => ({ ...prev, flashlightOn: !prev.flashlightOn }));
      }
      if (key === "e") {
        e.preventDefault();
        handleInteract();
      }
      if (key === "r") {
        e.preventDefault();
        handleBatteryRecharge();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    // Frame runner for movements & math ticks
    let lastTime = 0;
    const updateLoop = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (gameStateRef.current.phase === "PLAYING" && !gameStateRef.current.hidingSpotId) {
        let p = playerRef.current;
        let dx = 0;
        let dy = 0;
        let turn = 0;

        const movSpeed = p.moveSpeed * Math.min(delta * 60, 1.5);
        const rSpeed = p.rotSpeed * Math.min(delta * 60, 1.5);

        if (keysPressed["w"] || keysPressed["arrowup"]) {
          dx += p.dirX * movSpeed;
          dy += p.dirY * movSpeed;
        }
        if (keysPressed["s"] || keysPressed["arrowdown"]) {
          dx -= p.dirX * movSpeed;
          dy -= p.dirY * movSpeed;
        }
        if (keysPressed["a"]) {
          // Strafe left
          dx -= p.planeX * movSpeed * 0.7;
          dy -= p.planeY * movSpeed * 0.7;
        }
        if (keysPressed["d"]) {
          // Strafe right
          dx += p.planeX * movSpeed * 0.7;
          dy += p.planeY * movSpeed * 0.7;
        }
        if (keysPressed["q"] || keysPressed["arrowleft"]) {
          turn = -rSpeed;
        }
        if (keysPressed["e"] || keysPressed["arrowright"]) {
          turn = rSpeed;
        }

        // Apply slide movement with wall collision
        if (dx !== 0 || dy !== 0) {
          const nextX = p.x + dx;
          const nextY = p.y + dy;
          
          let targetXBlock = Math.floor(nextX);
          let targetYBlock = Math.floor(nextY);

          // Buffer check bounds
          if (targetXBlock >= 0 && targetXBlock < MAP_SIZE && targetYBlock >= 0 && targetYBlock < MAP_SIZE) {
            // Collision checks
            const wallAtX = MAP[targetXBlock][Math.floor(p.y)];
            const wallAtY = MAP[Math.floor(p.x)][targetYBlock];

            // Walkable if block contains empty (0) or open door (5) or ritual trigger (7) or exit check
            const isWalkable = (val: number) => {
              return val === 0 || val === 5 || val === 7;
            };

            let finalX = p.x;
            let finalY = p.y;

            if (isWalkable(wallAtX)) {
              finalX = nextX;
            }
            if (isWalkable(wallAtY)) {
              finalY = nextY;
            }

            setPlayer((prev) => ({ ...prev, x: finalX, y: finalY }));
          }
        }

        // Apply rotational movement
        if (turn !== 0) {
          const cosTurn = Math.cos(turn);
          const sinTurn = Math.sin(turn);
          setPlayer((prev) => {
            const oldDirX = prev.dirX;
            const newDirX = prev.dirX * cosTurn - prev.dirY * sinTurn;
            const newDirY = oldDirX * sinTurn + prev.dirY * cosTurn;

            const oldPlaneX = prev.planeX;
            const newPlaneX = prev.planeX * cosTurn - prev.planeY * sinTurn;
            const newPlaneY = oldPlaneX * sinTurn + prev.planeY * cosTurn;

            return {
              ...prev,
              dirX: newDirX,
              dirY: newDirY,
              planeX: newPlaneX,
              planeY: newPlaneY
            };
          });
        }
      }

      requestAnimationFrame(updateLoop);
    };

    const animFrameId = requestAnimationFrame(updateLoop);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      cancelAnimationFrame(animFrameId);
    };
  }, [audioStarted]);

  // Handle interacting with locks, drawers, cupboards, or wardrobes
  const handleInteract = () => {
    const p = playerRef.current;
    
    // Look up what block is directly in front of us
    const checkDist = 1.25;
    const targetX = p.x + p.dirX * checkDist;
    const targetY = p.y + p.dirY * checkDist;
    
    const blockX = Math.floor(targetX);
    const blockY = Math.floor(targetY);

    if (blockX < 0 || blockX >= MAP_SIZE || blockY < 0 || blockY >= MAP_SIZE) return;

    const blockType = MAP[blockX][blockY];
    const triggerId = `${blockX},${blockY}`;

    // 1. Interactive Drawer (6) - loot finding!
    if (blockType === 6) {
      if (gameStateRef.current.chestLooted[triggerId]) {
        sfx.playDoorLock(); // already looted empty click
        return;
      }

      sfx.playLootFound();
      
      // Determine procedural loot based on coordinates or random seed
      const isRitualKeyCo = (blockX === 10 && blockY === 12) || (blockX === 2 && blockY === 2);
      let messageResult = "";

      if (isRitualKeyCo) {
        setPlayer((prev) => ({ ...prev, hasKey: true }));
        messageResult = "Menemukan Kunci Karat Kuno!";
        onLootFound("Kunci Karat ini berbau amis darah lama. Sangat muat di lubang gerbang tengah.");
      } else {
        const randBatteryCount = Math.floor(Math.random() * 2) + 1;
        setPlayer((prev) => ({
          ...prev,
          batteryCount: prev.batteryCount + randBatteryCount
        }));
        
        // Pick random spooky lore snippet
        const loreSnippets = [
          "Ditemukan 2 Baterai! - Lembaran Memo: 'Mbah Jumarni meninggal gantung diri di ruang tengah laci pojok setelah diusir, arwahnya menyanyikan lingsir wengi.'",
          "Ditemukan 1 Baterai! - Memo: 'Jangan menyinari wajahnya terlalu lama jika arwah kulit terdistorsi (glitch) itu mendekat. Segera palingkan mukamu.'",
          "Ditemukan 2 Baterai! - Memo: 'Senter usang ini rapuh dan redup di jam 3 pagi saat teror berada di puncaknya.'",
        ];
        const pickedLore = loreSnippets[Math.floor(Math.random() * loreSnippets.length)];
        messageResult = pickedLore;
        onLootFound(pickedLore);
      }

      setGameState((prev) => {
        const updatedLoot = { ...prev.chestLooted, [triggerId]: true };
        return {
          ...prev,
          chestLooted: updatedLoot,
          objective: prev.currentHour < 2 
            ? "Loot laci selesai! Terus kumpulkan perlengkapan atau buka laci dapur timur." 
            : prev.objective
        };
      });

      return;
    }

    // 2. Interactive Locker/Wardrobe (3) - HIDE!
    if (blockType === 3) {
      if (gameStateRef.current.hidingSpotId) {
        // Leave hiding spot
        sfx.playDoorOpen();
        setGameState((prev) => ({ ...prev, hidingSpotId: null, phase: "PLAYING" }));
      } else {
        // Go inside hiding spot
        sfx.playDoorLock();
        setPlayer((prev) => ({ ...prev, flashlightOn: false })); // turn off flashlight immediately
        setGameState((prev) => ({
          ...prev,
          hidingSpotId: triggerId,
          isGhostChasing: false,
          ghostProximity: prev.ghostProximity > 0.4 ? 0.38 : prev.ghostProximity
        }));
      }
      return;
    }

    // 3. Locked steel gates (4)
    if (blockType === 4) {
      if (p.hasKey) {
        sfx.playDoorOpen();
        // Unlock door on map
        MAP[blockX][blockY] = 5; // changes to standard unlocked walkable door!
        setPlayer((prev) => ({ ...prev, hasKey: false }));
        setGameState((prev) => ({
          ...prev,
          objective: "Gerbang Ritual Berhasil Terbuka! Jelajahi altar berisik yang aneh."
        }));
      } else {
        sfx.playDoorLock();
        onLootFound("Gembok Besi kokoh. Diperlukan Kunci Karat (Rusty Key) yang tersimpan di laci dapur ujung.");
      }
      return;
    }

    // 4. Heavy Exit Gate (8)
    if (blockType === 8) {
      if (gameStateRef.current.currentHour === 6) {
        sfx.playDoorOpen();
        setGameState((prev) => ({ ...prev, phase: "VICTORY" }));
      } else {
        sfx.playDoorLock();
        onLootFound(`Gerbang dinamo elektronik masih tertutup kuat! Terkunci sampai pukul 06:00 AM (Sekarang masih jam ${gameStateRef.current.currentHour}:00 AM)`);
      }
      return;
    }

    sfx.playDoorLock(); // fallback click
  };

  // Manual trigger for recharging flashlight battery
  const handleBatteryRecharge = () => {
    const p = playerRef.current;
    if (p.batteryCount > 0 && p.battery < 98) {
      sfx.playLootFound();
      setPlayer((prev) => ({
        ...prev,
        batteryCount: Math.max(0, prev.batteryCount - 1),
        battery: 100
      }));
    } else {
      sfx.playDoorLock();
    }
  };

  // Raycaster engine loop rendering on Canvas
  useEffect(() => {
    let loopId: any = null;

    const render = () => {
      const canv = canvasRef.current;
      if (!canv) return;
      const ctx = canv.getContext("2d");
      if (!ctx) return;

      const p = playerRef.current;
      const gs = gameStateRef.current;
      const gh = ghostRef.current;

      const width = canv.width = 300;
      const height = canv.height = 190;

      // 1. Draw solid color ceiling & floor (with distance attenuation for eerie ambient black gap)
      ctx.fillStyle = "#010103"; // completely pitch black gap
      ctx.fillRect(0, 0, width, height);

      // We maintain a 1D ZBuffer for sprite clipping column-by-column
      const zBuffer: number[] = new Array(width);

      // 2. Perform Raycasting calculation for horizontal columns
      for (let x = 0; x < width; x++) {
        const cameraX = (2 * x) / width - 1; // x-coordinate in camera space
        const rayDirX = p.dirX + p.planeX * cameraX;
        const rayDirY = p.dirY + p.planeY * cameraX;

        // Current tile coordinates in grid
        let mapX = Math.floor(p.x);
        let mapY = Math.floor(p.y);

        // Length of ray from current position to next x or y side
        let sideDistX = 0;
        let sideDistY = 0;

        // Length of ray from one x or y-side to next x or y-side
        const deltaDistX = Math.abs(1 / rayDirX);
        const deltaDistY = Math.abs(1 / rayDirY);
        let perpWallDist = 0;

        // Direction to step in x or y-direction (either +1 or -1)
        let stepX = 0;
        let stepY = 0;

        let hit = 0; // was there a wall hit? Or what type of wall index?
        let side = 0; // was a NS or a EW wall hit?

        // Check rays step direction
        if (rayDirX < 0) {
          stepX = -1;
          sideDistX = (p.x - mapX) * deltaDistX;
        } else {
          stepX = 1;
          sideDistX = (mapX + 1.0 - p.x) * deltaDistX;
        }

        if (rayDirY < 0) {
          stepY = -1;
          sideDistY = (p.y - mapY) * deltaDistY;
        } else {
          stepY = 1;
          sideDistY = (mapY + 1.0 - p.y) * deltaDistY;
        }

        // DDA algorithm sequence loop
        const MAX_STEPS = 24;
        let stepCount = 0;
        while (hit === 0 && stepCount < MAX_STEPS) {
          stepCount++;
          // Jump to next map square, either in x-dir or in y-dir
          if (sideDistX < sideDistY) {
            sideDistX += deltaDistX;
            mapX += stepX;
            side = 0;
          } else {
            sideDistY += deltaDistY;
            mapY += stepY;
            side = 1;
          }

          // Boundary safe-checks
          if (mapX < 0 || mapX >= MAP_SIZE || mapY < 0 || mapY >= MAP_SIZE) {
            break;
          }

          // Check if ray has hit a solid wall block (types >= 1)
          const block = MAP[mapX][mapY];
          if (block >= 1 && block !== 5 && block !== 7) {
            // Unlocked walkable door 5, and ritual room tiles 7 are ignored by raycast (walkable / visual ground layer)
            hit = block;
          }
        }

        // Calculate distance projected on camera direction
        if (side === 0) {
          perpWallDist = (mapX - p.x + (1 - stepX) / 2) / rayDirX;
        } else {
          perpWallDist = (mapY - p.y + (1 - stepY) / 2) / rayDirY;
        }

        // Guard extreme values
        if (perpWallDist <= 0) perpWallDist = 0.05;
        zBuffer[x] = perpWallDist;

        // Calculate height of wall strip to draw on screen
        const lineHeight = Math.floor(height / perpWallDist);

        // Calculate lowest and highest pixel to fill in current stripe
        let drawStart = -lineHeight / 2 + height / 2;
        if (drawStart < 0) drawStart = 0;
        let drawEnd = lineHeight / 2 + height / 2;
        if (drawEnd >= height) drawEnd = height - 1;

        // 3. Wall rendering with procedural textures!
        const txtCanvas = texturesCanvasRef.current[hit] || texturesCanvasRef.current[1];
        if (txtCanvas) {
          // Calculate wallX (exact hit positioning relative to wall square face)
          let wallX = 0;
          if (side === 0) {
            wallX = p.y + perpWallDist * rayDirY;
          } else {
            wallX = p.x + perpWallDist * rayDirX;
          }
          wallX -= Math.floor(wallX);

          // Get exact coordinate index on texture column
          let texX = Math.floor(wallX * TEXTURE_SIZE);
          if (side === 0 && rayDirX > 0) texX = TEXTURE_SIZE - texX - 1;
          if (side === 1 && rayDirY < 0) texX = TEXTURE_SIZE - texX - 1;

          // Draw vertical slice of texture
          ctx.drawImage(
            txtCanvas,
            texX,
            0,
            1,
            TEXTURE_SIZE, // source slice
            x,
            drawStart,
            1,
            drawEnd - drawStart // destination strip
          );
        } else {
          // Fallback flat color column
          ctx.fillStyle = side === 1 ? "#301a1a" : "#221010";
          ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
        }

        // 4. FLASHPLIGHT EFFECT - Shadows, fading, or center spotlight cone shading
        // We create dynamic black masking lines based on the player's flashlight orientation
        let darknessMultiplier = 1.0;
        const maxFlashlightRange = 7.0;

        // Distance fog attenuation: farther columns fade to pitch black instantly
        let shadowValue = perpWallDist / maxFlashlightRange;
        if (shadowValue > 1.0) shadowValue = 1.0;

        // Calculate relative camera projection column center offset to implement flashlight lens beam
        const screenColCenterOffset = Math.abs(x - width / 2) / (width / 2); // 0 at center, 1 at edges
        
        if (p.flashlightOn && p.battery > 0.5) {
          // Flashlight is active: focus lighting in middle cone, apply slight battery flicker
          const flickerRand = Math.random() < 0.012 && p.battery < 25 ? 0.35 : 1.0;
          const beamWidth = 0.35 + (p.battery / 100) * 0.15; // beam narrows slightly as battery dies
          
          if (screenColCenterOffset > beamWidth) {
            // Outside of flashlight beam: extreme shadow fade
            darknessMultiplier = 0.96 * flickerRand;
          } else {
            // Inside beam shadow: smooth radial gradient light decay of wall strip
            const beamIntens = screenColCenterOffset / beamWidth; // 0 to 1
            darknessMultiplier = (shadowValue * 0.4 + beamIntens * 0.6) * flickerRand;
          }
        } else {
          // Flashlight is turned off: complete dark shadows! Everything is pitch black except extremely close feet ranges (0.4 tile proximity for safety)
          if (perpWallDist > 0.45) {
            darknessMultiplier = 0.98;
          } else {
            darknessMultiplier = (perpWallDist / 0.45) * 0.8;
          }
        }

        // Apply dark overlay strip column
        if (darknessMultiplier > 0.01) {
          ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.99, darknessMultiplier)})`;
          ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
        }
      }

      // 5. Render 3D Sprite for GhostEntity (Lady Kuntilanak / Pocong shadow) if within boundaries
      // Calculate ghost direction relative to player
      const spriteX = gh.x - p.x;
      const spriteY = gh.y - p.y;

      // Transform sprite location using camera inverse matrix
      const invDet = 1.0 / (p.planeX * p.dirY - p.dirX * p.planeY);
      const transformX = invDet * (p.dirY * spriteX - p.dirX * spriteY);
      const transformY = invDet * (-p.planeY * spriteX + p.planeX * spriteY); // depth in screen coordinates

      // If sprite coordinate is in front of the camera plane
      if (transformY > 0.1) {
        // Find center horizontal column of sprite on screen
        const spriteScreenX = Math.floor((width / 2) * (1 + transformX / transformY));
        
        // Sprite dimensions on screen
        const spriteHeight = Math.abs(Math.floor(height / transformY));
        const spriteWidth = Math.abs(Math.floor(height / transformY));

        let drawStartGhostY = -spriteHeight / 2 + height / 2;
        if (drawStartGhostY < 0) drawStartGhostY = 0;
        let drawEndGhostY = spriteHeight / 2 + height / 2;
        if (drawEndGhostY >= height) drawEndGhostY = height - 1;

        let drawStartGhostX = -spriteWidth / 2 + spriteScreenX;
        let drawEndGhostX = spriteWidth / 2 + spriteScreenX;

        // Calculate visual fear spike
        const distToGhost = Math.sqrt(spriteX * spriteX + spriteY * spriteY);

        // Handle drawing slices of the ghost
        for (let stripe = drawStartGhostX; stripe < drawEndGhostX; stripe++) {
          if (stripe >= 0 && stripe < width && transformY < zBuffer[stripe]) {
            // Slices are drawn if in bounds and not hidden behind closer wall blocks (zBuffer filter)
            const texX = Math.floor((2 * (stripe - (-spriteWidth / 2 + spriteScreenX)) * TEXTURE_SIZE) / spriteWidth) / 2;
            
            // Calculate pixel columns of ghostly shape
            // Let's procedurally paint our scary ghost on the canvas columns:
            // High-contrast monochromatic white glitch figure with glowing hollow yellow eyes
            ctx.fillStyle = gh.type === "GLITCH" 
              ? `rgba(220, 38, 38, ${0.45 + Math.random() * 0.5})` // creepy glitch blood silhouette
              : `rgba(240, 240, 245, ${0.75 + Math.sin(Date.now() / 150) * 0.15})`; // white flowing lace sheet shroud
            
            // Render vertical spectral lines for a flickering low-poly phantom look
            // To create retro transparency, we skip alternate rows (classic retro grid dithering!)
            ctx.fillRect(stripe, drawStartGhostY, 1.5, drawEndGhostY - drawStartGhostY);

            // Occult skull sockets / red eye dots!
            ctx.fillStyle = "#ff0000";
            const eyeY = drawStartGhostY + (drawEndGhostY - drawStartGhostY) * 0.25;
            ctx.fillRect(stripe, eyeY, 1.5, 2);
          }
        }
      }

      // 6. Draw local CRT pixel grids (retro TV glass lines)
      ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
      for (let y = 0; y < height; y += 3) {
        ctx.fillRect(0, y, width, 1.2);
      }

      loopId = requestAnimationFrame(render);
    };

    loopId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(loopId);
    };
  }, [texturesCanvasRef.current]);

  // Handle D-Pad on-screen movements manually
  const touchMoveForward = () => {
    movePlayer(1);
  };
  const touchMoveBackward = () => {
    movePlayer(-1);
  };
  const touchRotateLeft = () => {
    rotatePlayer(-1);
  };
  const touchRotateRight = () => {
    rotatePlayer(1);
  };

  const movePlayer = (direction: number) => {
    sfx.resume();
    let p = playerRef.current;
    if (gameStateRef.current.hidingSpotId) return;

    const step = p.moveSpeed * 3.5 * direction;
    const nextX = p.x + p.dirX * step;
    const nextY = p.y + p.dirY * step;

    let targetXBlock = Math.floor(nextX);
    let targetYBlock = Math.floor(nextY);

    if (targetXBlock >= 0 && targetXBlock < MAP_SIZE && targetYBlock >= 0 && targetYBlock < MAP_SIZE) {
      const isPathAndRitual = (val: number) => {
        return val === 0 || val === 5 || val === 7;
      };

      let finalX = p.x;
      let finalY = p.y;

      if (isPathAndRitual(MAP[targetXBlock][Math.floor(p.y)])) {
        finalX = nextX;
      }
      if (isPathAndRitual(MAP[Math.floor(p.x)][targetYBlock])) {
        finalY = nextY;
      }
      setPlayer((prev) => ({ ...prev, x: finalX, y: finalY }));
    }
  };

  const rotatePlayer = (direction: number) => {
    sfx.resume();
    let p = playerRef.current;
    if (gameStateRef.current.hidingSpotId) return;

    const angle = p.rotSpeed * 10.0 * direction;
    const cosTurn = Math.cos(angle);
    const sinTurn = Math.sin(angle);

    setPlayer((prev) => {
      const oldDirX = prev.dirX;
      const newDirX = prev.dirX * cosTurn - prev.dirY * sinTurn;
      const newDirY = oldDirX * sinTurn + prev.dirY * cosTurn;

      const oldPlaneX = prev.planeX;
      const newPlaneX = prev.planeX * cosTurn - prev.planeY * sinTurn;
      const newPlaneY = oldPlaneX * sinTurn + prev.planeY * cosTurn;

      return {
        ...prev,
        dirX: newDirX,
        dirY: newDirY,
        planeX: newPlaneX,
        planeY: newPlaneY
      };
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[380px] md:h-[450px] bg-neutral-950 border-4 border-neutral-900 rounded-lg overflow-hidden flex items-center justify-center select-none"
    >
      {/* Absolute canvas wrapper stretched using responsive high-performance hardware scale styling */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover rounded-sm block"
        style={{
          imageRendering: "pixelated"
        }}
      />

      {/* Little floating tactical minimap to prevent getting frustratedly lost in retro corridors */}
      <div className="absolute top-3 left-3 bg-neutral-950/90 border border-neutral-800 p-2 rounded shadow-lg pointer-events-none z-40">
        <span className="text-[7.5px] uppercase font-bold text-neutral-400 block mb-1">Peta Radar:</span>
        <div className="grid grid-cols-16 gap-px w-[64px] h-[64px] bg-neutral-900">
          {MAP.map((row, rIdx) =>
            row.map((val, cIdx) => {
              const pX = Math.floor(player.x);
              const pY = Math.floor(player.y);
              const isPlayer = pX === rIdx && pY === cIdx;
              const isGhost = Math.floor(ghost.x) === rIdx && Math.floor(ghost.y) === cIdx && !gameState.hidingSpotId;

              let cellColor = "bg-transparent";
              if (val >= 1) {
                cellColor = "bg-neutral-800"; // walls
                if (val === 4) cellColor = "bg-yellow-800"; // metal lock gate
                if (val === 3) cellColor = "bg-amber-600"; // wardrobe
                if (val === 6) cellColor = "bg-orange-700 animate-pulse"; // drawer spot
              }
              if (isPlayer) cellColor = "bg-green-500 rounded-full animate-ping";
              if (isGhost) cellColor = "bg-red-600 rounded-full animate-[pulse_0.4s_infinite]";

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`w-1 h-1 ${cellColor}`}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Absolute on-screen touch control triggers tied to the container */}
      <div className="hidden">
        <button id="touch-forward-btn" onClick={touchMoveForward}></button>
        <button id="touch-backward-btn" onClick={touchMoveBackward}></button>
        <button id="touch-rot-left-btn" onClick={touchRotateLeft}></button>
        <button id="touch-rot-right-btn" onClick={touchRotateRight}></button>
      </div>

      {/* Screen static/whiteout flash when low battery or highly panicked */}
      {player.battery <= 2 && (
        <div className="absolute inset-0 pointer-events-none bg-black/90 flex flex-col items-center justify-center font-mono">
          <span className="text-[10px] text-red-600 font-bold uppercase animate-pulse">SENTER MATI (BATTERY DRAINED)</span>
          <span className="text-[8px] text-neutral-500 uppercase mt-1">Cari baterai laci lain segera!</span>
        </div>
      )}
    </div>
  );
}
