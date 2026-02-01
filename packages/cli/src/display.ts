import type { Entity, GameState } from "@dungeon-forge/core";
import { renderToString } from "@dungeon-forge/core";
import type { Grid } from "@dungeon-forge/core";
import type { Character } from "@dungeon-forge/core";

export function printMap(grid: Grid, state: GameState): void {
  const playerId = state.currentEntityId;
  const player = playerId ? state.entities.get(playerId) : undefined;

  const mapStr = renderToString(grid, {
    viewerPosition: player?.position,
    fogOfWar: true,
    viewRadius: 6,
    entities: state.entities,
  });

  console.log("");
  console.log(mapStr);
  console.log("");
}

export function printStatus(entity: Entity): void {
  const char = entity as Character;
  console.log("--- Character Status ---");
  console.log(`  Name:  ${entity.name}`);
  if (char.characterClass) {
    console.log(`  Class: ${char.characterClass} Lv.${char.level}`);
  }
  console.log(`  HP:    ${entity.hp}/${entity.maxHp}`);
  console.log(`  AC:    ${entity.ac}`);
  console.log(`  Pos:   (${entity.position.x}, ${entity.position.y})`);
  console.log(`  STR: ${entity.abilities.strength}  DEX: ${entity.abilities.dexterity}  CON: ${entity.abilities.constitution}`);
  console.log(`  INT: ${entity.abilities.intelligence}  WIS: ${entity.abilities.wisdom}  CHA: ${entity.abilities.charisma}`);
  if (char.inventory?.length > 0) {
    console.log(`  Inventory: ${char.inventory.map((i) => i.name).join(", ")}`);
  }
  console.log("------------------------");
}

export function printLog(log: string[], count: number = 5): void {
  const recent = log.slice(-count);
  console.log("--- Combat Log ---");
  for (const entry of recent) {
    console.log(`  ${entry}`);
  }
  console.log("------------------");
}

export function printHelp(): void {
  console.log("");
  console.log("=== Dungeon Forge Commands ===");
  console.log("  move <north|south|east|west>  - Move in a direction");
  console.log("  attack <target>               - Attack a nearby enemy");
  console.log("  look                          - Look around");
  console.log("  map                           - Show the dungeon map");
  console.log("  status                        - Show character status");
  console.log("  log                           - Show recent combat log");
  console.log("  help                          - Show this help");
  console.log("  quit                          - Exit the game");
  console.log("==============================");
  console.log("");
}
