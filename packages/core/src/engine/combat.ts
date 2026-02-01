import { abilityModifier } from "../dice.js";
import type { Entity, GameEvent, GameState } from "../types.js";
import type { Ruleset } from "../rulesets/ruleset.js";

interface InitiativeEntry {
  entityId: string;
  initiative: number;
}

export class CombatManager {
  private order: InitiativeEntry[] = [];
  private currentIndex: number = 0;

  get turnOrder(): string[] {
    return this.order.map((e) => e.entityId);
  }

  get currentEntityId(): string | null {
    if (this.order.length === 0) return null;
    return this.order[this.currentIndex].entityId;
  }

  rollInitiative(entities: Entity[], ruleset: Ruleset): GameEvent[] {
    const events: GameEvent[] = [];
    this.order = [];

    for (const entity of entities) {
      if (entity.hp <= 0) continue;
      const dexMod = abilityModifier(entity.abilities.dexterity);
      const initiative = ruleset.rollInitiative(dexMod);
      this.order.push({ entityId: entity.id, initiative });
      events.push({
        type: "log",
        message: `${entity.name} rolls initiative: ${initiative}`,
      });
    }

    // Sort descending by initiative
    this.order.sort((a, b) => b.initiative - a.initiative);
    this.currentIndex = 0;

    if (this.order.length > 0) {
      events.push({
        type: "turn_start",
        entityId: this.order[0].entityId,
      });
    }

    return events;
  }

  nextTurn(state: GameState): GameEvent[] {
    const events: GameEvent[] = [];

    // Remove dead entities from order
    this.order = this.order.filter((e) => {
      const entity = state.entities.get(e.entityId);
      return entity && entity.hp > 0;
    });

    if (this.order.length <= 1) {
      // Combat is over
      return [{ type: "log", message: "Combat has ended!" }];
    }

    this.currentIndex = (this.currentIndex + 1) % this.order.length;
    const nextId = this.order[this.currentIndex].entityId;
    const entity = state.entities.get(nextId);

    events.push({
      type: "turn_start",
      entityId: nextId,
    });
    events.push({
      type: "log",
      message: `It's ${entity?.name ?? nextId}'s turn!`,
    });

    return events;
  }

  removeEntity(entityId: string): void {
    const idx = this.order.findIndex((e) => e.entityId === entityId);
    if (idx !== -1) {
      this.order.splice(idx, 1);
      if (this.currentIndex >= this.order.length) {
        this.currentIndex = 0;
      }
    }
  }

  isCombatOver(state: GameState): boolean {
    const alive = this.order.filter((e) => {
      const entity = state.entities.get(e.entityId);
      return entity && entity.hp > 0;
    });
    // Combat ends when only one side remains (simplified: only 1 entity left)
    return alive.length <= 1;
  }
}
