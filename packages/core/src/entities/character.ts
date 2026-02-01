import type { AbilityScores, DamageType, Entity, Position } from "../types.js";

export interface InventoryItem {
  name: string;
  type: "weapon" | "armor" | "potion" | "misc";
  damage?: string;        // dice notation, e.g. "1d8+2"
  damageType?: DamageType;
  attackBonus?: number;
  acBonus?: number;
}

export class Character implements Entity {
  id: string;
  name: string;
  characterClass: string;
  level: number;
  abilities: AbilityScores;
  hp: number;
  maxHp: number;
  ac: number;
  position: Position;
  inventory: InventoryItem[];

  constructor(data: {
    id: string;
    name: string;
    characterClass: string;
    level: number;
    abilities: AbilityScores;
    maxHp: number;
    ac: number;
    position?: Position;
    inventory?: InventoryItem[];
  }) {
    this.id = data.id;
    this.name = data.name;
    this.characterClass = data.characterClass;
    this.level = data.level;
    this.abilities = data.abilities;
    this.maxHp = data.maxHp;
    this.hp = data.maxHp;
    this.ac = data.ac;
    this.position = data.position ?? { x: 0, y: 0 };
    this.inventory = data.inventory ?? [];
  }

  get isAlive(): boolean {
    return this.hp > 0;
  }

  getWeapon(): InventoryItem | undefined {
    return this.inventory.find((item) => item.type === "weapon");
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
  }

  heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }
}
