// Types
export type {
  AbilityScores,
  AbilityName,
  DamageType,
  Position,
  Direction,
  TileType,
  Tile,
  RollResult,
  Entity,
  CommandResult,
  GameEvent,
  GameState,
} from "./types.js";
export { DIRECTION_OFFSETS } from "./types.js";

// Dice
export { d4, d6, d8, d10, d12, d20, roll, abilityModifier } from "./dice.js";

// Events
export { EventEmitter } from "./events.js";
export type { GameEventListener } from "./events.js";

// Rulesets
export type { Ruleset } from "./rulesets/ruleset.js";
export { SRD5eRuleset } from "./rulesets/srd5e.js";

// Entities
export { Character } from "./entities/character.js";
export type { InventoryItem } from "./entities/character.js";
export { Monster } from "./entities/monster.js";

// Map
export { Grid } from "./map/grid.js";
export { renderToString } from "./map/renderer.js";
export type { RenderOptions } from "./map/renderer.js";
export { generateDungeon } from "./map/generator.js";

// Engine
export { GameEngine } from "./engine/game-engine.js";
export { MoveCommand, AttackCommand, LookCommand } from "./engine/command.js";
export type { Command } from "./engine/command.js";
export { CombatManager } from "./engine/combat.js";

// Content
export { loadCharacter, loadMonster, loadMap } from "./content/loader.js";
export type { CharacterData, MonsterData, MapData } from "./content/loader.js";
