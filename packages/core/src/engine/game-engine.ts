import type { Entity, GameEvent, GameState } from "../types.js";
import type { Ruleset } from "../rulesets/ruleset.js";
import type { Grid } from "../map/grid.js";
import type { Command } from "./command.js";
import { CombatManager } from "./combat.js";
import { EventEmitter } from "../events.js";

export class GameEngine {
  readonly state: GameState;
  readonly events: EventEmitter;
  readonly grid: Grid;
  readonly ruleset: Ruleset;
  readonly combat: CombatManager;

  constructor(grid: Grid, ruleset: Ruleset) {
    this.grid = grid;
    this.ruleset = ruleset;
    this.events = new EventEmitter();
    this.combat = new CombatManager();
    this.state = {
      entities: new Map(),
      currentEntityId: null,
      turnOrder: [],
      turnIndex: 0,
      inCombat: false,
      log: [],
    };
  }

  addEntity(entity: Entity): void {
    this.state.entities.set(entity.id, entity);
    this.grid.placeEntity(entity.id, entity.position);
    this.grid.revealAround(entity.position, 4);
  }

  removeEntity(entityId: string): void {
    const entity = this.state.entities.get(entityId);
    if (entity) {
      this.grid.removeEntity(entityId, entity.position);
      this.state.entities.delete(entityId);
      this.combat.removeEntity(entityId);
    }
  }

  getEntity(entityId: string): Entity | undefined {
    return this.state.entities.get(entityId);
  }

  setPlayer(entityId: string): void {
    this.state.currentEntityId = entityId;
  }

  executeCommand(command: Command): string {
    const result = command.execute(this.state, this.ruleset, this.grid);

    for (const event of result.events) {
      this.state.log.push(this.formatEvent(event));
      this.events.emit(event);

      if (event.type === "death") {
        this.combat.removeEntity(event.entityId);
        if (this.state.inCombat && this.combat.isCombatOver(this.state)) {
          this.endCombat();
        }
      }
    }

    return result.message;
  }

  startCombat(participants: Entity[]): string[] {
    this.state.inCombat = true;
    const initEvents = this.combat.rollInitiative(participants, this.ruleset);
    const messages: string[] = [];

    for (const event of initEvents) {
      this.state.log.push(this.formatEvent(event));
      this.events.emit(event);
      if (event.type === "log") messages.push(event.message);
    }

    this.state.turnOrder = this.combat.turnOrder;
    messages.push("--- Combat begins! ---");
    return messages;
  }

  endCombat(): void {
    this.state.inCombat = false;
    this.state.turnOrder = [];
    this.state.turnIndex = 0;
    const event: GameEvent = { type: "log", message: "Combat has ended." };
    this.state.log.push("Combat has ended.");
    this.events.emit(event);
  }

  nextTurn(): string[] {
    if (!this.state.inCombat) return ["Not in combat."];
    const events = this.combat.nextTurn(this.state);
    const messages: string[] = [];
    for (const event of events) {
      this.state.log.push(this.formatEvent(event));
      this.events.emit(event);
      if (event.type === "log") messages.push(event.message);
    }
    return messages;
  }

  findEntityByName(name: string): Entity | undefined {
    const lower = name.toLowerCase();
    for (const entity of this.state.entities.values()) {
      if (entity.name.toLowerCase() === lower || entity.id.toLowerCase() === lower) {
        return entity;
      }
    }
    return undefined;
  }

  getLog(count?: number): string[] {
    if (count) {
      return this.state.log.slice(-count);
    }
    return [...this.state.log];
  }

  private formatEvent(event: GameEvent): string {
    switch (event.type) {
      case "move":
        return `${event.entityId} moved to (${event.to.x}, ${event.to.y}).`;
      case "attack":
        return `Attack: rolled ${event.result.total} ${event.result.success ? "(hit)" : "(miss)"}`;
      case "damage":
        return `${event.targetId} takes ${event.amount} ${event.damageType} damage.`;
      case "death":
        return `${event.entityId} has been slain!`;
      case "turn_start":
        return `Turn: ${event.entityId}`;
      case "log":
        return event.message;
    }
  }
}
