export enum GamePhase {
  TITLE = "TITLE",
  INTRO = "INTRO",
  PLAYING = "PLAYING",
  HIDING = "HIDING",
  GAMEOVER = "GAMEOVER",
  VICTORY = "VICTORY"
}

export interface Player {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  planeX: number;
  planeY: number;
  battery: number; // 0 to 100
  flashlightOn: boolean;
  hasKey: boolean;
  notesFound: string[];
  batteryCount: number;
  moveSpeed: number;
  rotSpeed: number;
}

export interface PhoneMessage {
  id: string;
  sender: "Asisten Sebelumnya" | "Seseorang" | "Sistem Rumah" | "Unknown";
  timestamp: string;
  text: string;
  read: boolean;
}

export interface GameState {
  phase: GamePhase;
  currentHour: number; // 0 to 6 (12 AM, 1 AM, 2 AM, 3 AM, 4 AM, 5 AM, 6 AM)
  hourProgress: number; // 0 to 100% which grows over time
  isGhostChasing: boolean;
  ghostProximity: number; // 0 to 1 (nearness of ghost used for volume and visual glitches)
  panicLevel: number; // 0 to 100, increases when ghost is near, flashlight is off, etc.
  messageQueue: PhoneMessage[];
  unreadMessagesCount: number;
  hidingSpotId: string | null; // ID or position of wardrobe player is hiding in
  chestLooted: { [key: string]: boolean }; // Track locker/chest looting states
  objective: string;
  terrorMultiplier: number; // Increases as hours pass
}

export interface GhostEntity {
  x: number;
  y: number;
  type: "LADY" | "GLITCH"; // "Lady" (humming ghost) or "Glitch" (jumpscare on walls)
  state: "WANDERING" | "STALKING" | "CHASING" | "IDLE";
  speed: number;
  targetX: number;
  targetY: number;
  detectionTimer: number;
  changeDirTimer: number;
  lastKnownPlayerX: number;
  lastKnownPlayerY: number;
}

export const MAP_SIZE = 16;
export const MAP = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
  [1,0,6,0,1,0,3,0,3,0,1,0,6,0,0,1],
  [1,0,0,0,5,0,0,0,0,0,5,0,0,0,0,1],
  [1,1,5,1,1,1,1,4,1,1,1,1,5,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
  [1,0,3,0,1,0,7,0,7,0,1,0,3,0,0,1],
  [1,0,0,0,5,0,0,0,0,0,5,0,0,0,0,1],
  [1,1,5,1,1,1,1,1,1,1,1,1,5,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
  [1,0,6,0,1,0,0,0,0,0,1,0,6,0,0,1],
  [1,0,0,0,5,0,0,0,0,0,5,0,0,0,0,1],
  [1,1,4,1,1,1,1,5,1,1,1,1,4,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,3,0,0,0,0,8,0,0,0,0,3,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

export interface RaycastResult {
  distance: number;
  side: number;
  mapX: number;
  mapY: number;
  wallX: number;
  wallType: number;
}
