import type { CommandResult, Direction, GameEvent, GameState, Position } from "../types.js";
import { DIRECTION_OFFSETS } from "../types.js";
import type { Ruleset } from "../rulesets/ruleset.js";
import type { Grid } from "../map/grid.js";
import { abilityModifier } from "../dice.js";
import type { Character } from "../entities/character.js";
import type { Monster } from "../entities/monster.js";

export interface Command {
  type: string;
  execute(state: GameState, ruleset: Ruleset, grid: Grid): CommandResult;
}

export class MoveCommand implements Command {
  type = "move";
  constructor(
    private entityId: string,
    private direction: Direction
  ) {}

  execute(state: GameState, _ruleset: Ruleset, grid: Grid): CommandResult {
    const entity = state.entities.get(this.entityId);
    if (!entity) {
      return { success: false, message: "Entity not found.", events: [] };
    }

    const offset = DIRECTION_OFFSETS[this.direction];
    const to: Position = { x: entity.position.x + offset.x, y: entity.position.y + offset.y };

    if (!grid.isWalkable(to)) {
      return { success: false, message: "You can't move there — the way is blocked.", events: [] };
    }

    const from = { ...entity.position };
    grid.moveEntity(this.entityId, from, to);
    entity.position = to;
    grid.revealAround(to, 4);

    const events: GameEvent[] = [
      { type: "move", entityId: this.entityId, from, to },
    ];

    // Check if there are enemies nearby
    const adjacentPositions = grid.getAdjacentWalkable(to);
    for (const pos of adjacentPositions) {
      const entitiesAt = grid.getEntitiesAt(pos);
      for (const eid of entitiesAt) {
        if (eid !== this.entityId) {
          const other = state.entities.get(eid);
          if (other && other.hp > 0) {
            events.push({ type: "log", message: `You see ${other.name} nearby!` });
          }
        }
      }
    }

    return {
      success: true,
      message: `Moved ${this.direction}.`,
      events,
    };
  }
}

export class AttackCommand implements Command {
  type = "attack";
  constructor(
    private attackerId: string,
    private targetId: string
  ) {}

  execute(state: GameState, ruleset: Ruleset, _grid: Grid): CommandResult {
    const attacker = state.entities.get(this.attackerId);
    const target = state.entities.get(this.targetId);

    if (!attacker || !target) {
      return { success: false, message: "Attacker or target not found.", events: [] };
    }

    if (target.hp <= 0) {
      return { success: false, message: `${target.name} is already dead.`, events: [] };
    }

    const events: GameEvent[] = [];

    // Calculate attack bonus
    const strMod = abilityModifier(attacker.abilities.strength);
    const attackResult = ruleset.rollAttack(strMod, target.ac);

    events.push({
      type: "attack",
      attackerId: this.attackerId,
      targetId: this.targetId,
      result: attackResult,
    });

    let message: string;

    if (attackResult.success) {
      // Determine damage
      const weapon = (attacker as Character).getWeapon?.();
      const damageNotation = weapon?.damage ?? (attacker as Monster).damage ?? "1d4";
      const damageType = weapon?.damageType ?? (attacker as Monster).damageType ?? "bludgeoning";
      let damage = ruleset.rollDamage(damageNotation);
      if (attackResult.critical) {
        damage *= 2;
      }

      target.hp = Math.max(0, target.hp - damage);

      events.push({
        type: "damage",
        targetId: this.targetId,
        amount: damage,
        damageType,
      });

      message = `${attacker.name} hits ${target.name} for ${damage} damage!`;
      if (attackResult.critical) {
        message = `CRITICAL HIT! ${message}`;
      }

      if (target.hp <= 0) {
        events.push({ type: "death", entityId: this.targetId });
        message += ` ${target.name} has been slain!`;
      }
    } else {
      message = `${attacker.name} misses ${target.name}. (Rolled ${attackResult.total} vs AC ${target.ac})`;
    }

    return { success: true, message, events };
  }
}

export class LookCommand implements Command {
  type = "look";
  constructor(private entityId: string) {}

  execute(state: GameState, _ruleset: Ruleset, grid: Grid): CommandResult {
    const entity = state.entities.get(this.entityId);
    if (!entity) {
      return { success: false, message: "Entity not found.", events: [] };
    }

    const nearby: string[] = [];
    const adjacentPositions = grid.getAdjacentWalkable(entity.position);
    for (const pos of adjacentPositions) {
      const entitiesAt = grid.getEntitiesAt(pos);
      for (const eid of entitiesAt) {
        if (eid !== this.entityId) {
          const other = state.entities.get(eid);
          if (other && other.hp > 0) {
            nearby.push(`${other.name} (HP: ${other.hp}/${other.maxHp})`);
          }
        }
      }
    }

    const tile = grid.getTile(entity.position);
    const tileDesc = tile ? tile.type : "unknown";

    let message = `You are standing on ${tileDesc}. `;
    if (nearby.length > 0) {
      message += `Nearby: ${nearby.join(", ")}.`;
    } else {
      message += "Nothing of interest nearby.";
    }

    return { success: true, message, events: [{ type: "log", message }] };
  }
}
