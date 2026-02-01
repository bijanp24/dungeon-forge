import type { AbilityScores, DamageType, Entity, Position } from "../types.js";

export class Monster implements Entity {
  id: string;
  name: string;
  type: string;
  challengeRating: number;
  abilities: AbilityScores;
  hp: number;
  maxHp: number;
  ac: number;
  position: Position;
  attackBonus: number;
  damage: string;          // dice notation
  damageType: DamageType;
  aiHint: "aggressive" | "defensive" | "patrol";

  constructor(data: {
    id: string;
    name: string;
    type: string;
    challengeRating: number;
    abilities: AbilityScores;
    maxHp: number;
    ac: number;
    attackBonus: number;
    damage: string;
    damageType: DamageType;
    position?: Position;
    aiHint?: "aggressive" | "defensive" | "patrol";
  }) {
    this.id = data.id;
    this.name = data.name;
    this.type = data.type;
    this.challengeRating = data.challengeRating;
    this.abilities = data.abilities;
    this.maxHp = data.maxHp;
    this.hp = data.maxHp;
    this.ac = data.ac;
    this.attackBonus = data.attackBonus;
    this.damage = data.damage;
    this.damageType = data.damageType;
    this.position = data.position ?? { x: 0, y: 0 };
    this.aiHint = data.aiHint ?? "aggressive";
  }

  get isAlive(): boolean {
    return this.hp > 0;
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
  }
}
