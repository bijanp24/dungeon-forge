import type { Entity, RollResult } from "../types.js";

export interface Ruleset {
  rollAbilityCheck(abilityMod: number, dc: number): RollResult;
  rollAttack(attackBonus: number, targetAC: number): RollResult;
  rollDamage(notation: string): number;
  rollInitiative(dexMod: number): number;
  calculateAC(entity: Entity): number;
}
