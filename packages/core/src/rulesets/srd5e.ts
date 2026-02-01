import { d20, roll, abilityModifier } from "../dice.js";
import type { Entity, RollResult } from "../types.js";
import type { Ruleset } from "./ruleset.js";

export class SRD5eRuleset implements Ruleset {
  rollAbilityCheck(abilityMod: number, dc: number): RollResult {
    const die = d20();
    const total = die + abilityMod;
    const critical = die === 20;
    return {
      total,
      rolls: [die],
      modifier: abilityMod,
      success: critical || total >= dc,
      critical,
    };
  }

  rollAttack(attackBonus: number, targetAC: number): RollResult {
    const die = d20();
    const total = die + attackBonus;
    const criticalHit = die === 20;
    const criticalMiss = die === 1;
    return {
      total,
      rolls: [die],
      modifier: attackBonus,
      success: criticalHit || (!criticalMiss && total >= targetAC),
      critical: criticalHit,
    };
  }

  rollDamage(notation: string): number {
    const result = roll(notation);
    return Math.max(result.total, 0);
  }

  rollInitiative(dexMod: number): number {
    return d20() + dexMod;
  }

  calculateAC(entity: Entity): number {
    // Base AC 10 + dex modifier (unarmored)
    const dexMod = abilityModifier(entity.abilities.dexterity);
    return 10 + dexMod;
  }
}
