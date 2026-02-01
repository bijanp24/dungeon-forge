import { Character, type InventoryItem } from "../entities/character.js";
import { Monster } from "../entities/monster.js";
import { Grid } from "../map/grid.js";
import type { DamageType, Position, TileType } from "../types.js";

export interface CharacterData {
  id: string;
  name: string;
  characterClass: string;
  level: number;
  abilities: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  maxHp: number;
  ac: number;
  inventory: InventoryItem[];
}

export interface MonsterData {
  id: string;
  name: string;
  type: string;
  challengeRating: number;
  abilities: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  maxHp: number;
  ac: number;
  attackBonus: number;
  damage: string;
  damageType: DamageType;
  aiHint?: "aggressive" | "defensive" | "patrol";
}

export interface MapData {
  width: number;
  height: number;
  tiles: string[];
  legend: Record<string, TileType>;
  startPosition: Position;
  monsterPlacements?: Array<{ monsterId: string; position: Position }>;
}

export function loadCharacter(data: CharacterData, position?: Position): Character {
  return new Character({
    ...data,
    position: position ?? { x: 0, y: 0 },
  });
}

export function loadMonster(data: MonsterData, position?: Position): Monster {
  return new Monster({
    ...data,
    position: position ?? { x: 0, y: 0 },
  });
}

export function loadMap(data: MapData): Grid {
  const grid = new Grid(data.width, data.height);

  for (let y = 0; y < data.tiles.length && y < data.height; y++) {
    const row = data.tiles[y];
    for (let x = 0; x < row.length && x < data.width; x++) {
      const char = row[x];
      const tileType = data.legend[char];
      if (tileType) {
        grid.setTile({ x, y }, tileType);
      }
    }
  }

  return grid;
}
