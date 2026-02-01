export interface AbilityScores {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export type AbilityName = keyof AbilityScores;

export type DamageType =
  | "slashing"
  | "piercing"
  | "bludgeoning"
  | "fire"
  | "cold"
  | "lightning"
  | "acid"
  | "poison"
  | "necrotic"
  | "radiant";

export interface Position {
  x: number;
  y: number;
}

export type Direction = "north" | "south" | "east" | "west";

export const DIRECTION_OFFSETS: Record<Direction, Position> = {
  north: { x: 0, y: -1 },
  south: { x: 0, y: 1 },
  east: { x: 1, y: 0 },
  west: { x: -1, y: 0 },
};

export type TileType = "floor" | "wall" | "door" | "corridor" | "stairs_down" | "stairs_up";

export interface Tile {
  type: TileType;
  walkable: boolean;
  symbol: string;
  entityIds: string[];
  explored: boolean;
}

export interface RollResult {
  total: number;
  rolls: number[];
  modifier: number;
  success: boolean;
  critical?: boolean;
}

export interface Entity {
  id: string;
  name: string;
  position: Position;
  hp: number;
  maxHp: number;
  ac: number;
  abilities: AbilityScores;
}

export interface CommandResult {
  success: boolean;
  message: string;
  events: GameEvent[];
}

export type GameEvent =
  | { type: "move"; entityId: string; from: Position; to: Position }
  | { type: "attack"; attackerId: string; targetId: string; result: RollResult }
  | { type: "damage"; targetId: string; amount: number; damageType: DamageType }
  | { type: "death"; entityId: string }
  | { type: "turn_start"; entityId: string }
  | { type: "log"; message: string };

export interface GameState {
  entities: Map<string, Entity>;
  currentEntityId: string | null;
  turnOrder: string[];
  turnIndex: number;
  inCombat: boolean;
  log: string[];
}
