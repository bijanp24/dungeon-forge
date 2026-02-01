import * as fs from "node:fs";
import * as path from "node:path";
import {
  GameEngine,
  SRD5eRuleset,
  loadCharacter,
  loadMonster,
  loadMap,
  generateDungeon,
  type CharacterData,
  type MonsterData,
  type MapData,
} from "@dungeon-forge/core";
import { startRepl } from "./repl.js";

function resolveContentDir(): string {
  // Check for --content-dir arg
  const args = process.argv.slice(2);
  const idx = args.indexOf("--content-dir");
  if (idx !== -1 && args[idx + 1]) {
    return path.resolve(args[idx + 1]);
  }
  // Default: look for content directory relative to core package
  const coreContent = path.resolve(
    import.meta.dirname ?? ".",
    "../../core/content"
  );
  if (fs.existsSync(coreContent)) return coreContent;
  // Fallback: try node_modules
  return path.resolve("node_modules/@dungeon-forge/core/content");
}

function loadJSON<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

function main(): void {
  const contentDir = resolveContentDir();
  const ruleset = new SRD5eRuleset();

  // Load or generate map
  const mapPath = path.join(contentDir, "maps", "crypt.json");
  let grid;
  let startPosition;
  let monsterPlacements: Array<{ monsterId: string; position: { x: number; y: number } }> = [];

  if (fs.existsSync(mapPath)) {
    const mapData = loadJSON<MapData>(mapPath);
    grid = loadMap(mapData);
    startPosition = mapData.startPosition;
    monsterPlacements = mapData.monsterPlacements ?? [];
  } else {
    console.log("No map file found, generating random dungeon...");
    const result = generateDungeon(40, 20, 6);
    grid = result.grid;
    startPosition = result.startPosition;
  }

  const engine = new GameEngine(grid, ruleset);

  // Load player character
  const fighterPath = path.join(contentDir, "characters", "fighter.json");
  if (fs.existsSync(fighterPath)) {
    const charData = loadJSON<CharacterData>(fighterPath);
    const player = loadCharacter(charData, startPosition);
    engine.addEntity(player);
    engine.setPlayer(player.id);
  } else {
    console.error("No character file found at:", fighterPath);
    process.exit(1);
  }

  // Load monsters
  for (const placement of monsterPlacements) {
    const monsterFile = path.join(contentDir, "monsters", `${placement.monsterId.replace(/-\d+$/, "")}.json`);
    if (fs.existsSync(monsterFile)) {
      const monsterData = loadJSON<MonsterData>(monsterFile);
      // Use a unique ID based on placement
      const monster = loadMonster(
        { ...monsterData, id: `${monsterData.id}-${placement.position.x}-${placement.position.y}` },
        placement.position
      );
      engine.addEntity(monster);
    }
  }

  startRepl(engine);
}

main();
