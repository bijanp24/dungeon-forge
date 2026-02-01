import {
  GameEngine,
  SRD5eRuleset,
  generateDungeon,
  Character,
  Monster,
} from "@dungeon-forge/core";
import { appendText, renderMap } from "./renderer.js";
import { setupInput } from "./input.js";

// Build game with generated dungeon (no filesystem access in browser)
const { grid, startPosition } = generateDungeon(30, 15, 5);
const ruleset = new SRD5eRuleset();
const engine = new GameEngine(grid, ruleset);

// Create player character inline (browser can't read JSON from disk)
const player = new Character({
  id: "fighter-1",
  name: "Thorin",
  characterClass: "Fighter",
  level: 3,
  abilities: {
    strength: 16,
    dexterity: 12,
    constitution: 14,
    intelligence: 10,
    wisdom: 11,
    charisma: 8,
  },
  maxHp: 28,
  ac: 16,
  position: startPosition,
  inventory: [
    {
      name: "Longsword",
      type: "weapon",
      damage: "1d8+3",
      damageType: "slashing",
      attackBonus: 5,
    },
  ],
});

engine.addEntity(player);
engine.setPlayer(player.id);

// Place a goblin somewhere in the dungeon
const walkablePositions: { x: number; y: number }[] = [];
for (let y = 0; y < grid.height; y++) {
  for (let x = 0; x < grid.width; x++) {
    if (
      grid.isWalkable({ x, y }) &&
      !(x === startPosition.x && y === startPosition.y)
    ) {
      walkablePositions.push({ x, y });
    }
  }
}

if (walkablePositions.length > 0) {
  const goblinPos =
    walkablePositions[Math.floor(Math.random() * walkablePositions.length)];
  const goblin = new Monster({
    id: "goblin-1",
    name: "Goblin",
    type: "humanoid",
    challengeRating: 0.25,
    abilities: {
      strength: 8,
      dexterity: 14,
      constitution: 10,
      intelligence: 10,
      wisdom: 8,
      charisma: 8,
    },
    maxHp: 7,
    ac: 13,
    attackBonus: 4,
    damage: "1d6+2",
    damageType: "slashing",
    position: goblinPos,
    aiHint: "aggressive",
  });
  engine.addEntity(goblin);

  // Place a skeleton too
  const remaining = walkablePositions.filter(
    (p) => !(p.x === goblinPos.x && p.y === goblinPos.y)
  );
  if (remaining.length > 0) {
    const skelPos = remaining[Math.floor(Math.random() * remaining.length)];
    const skeleton = new Monster({
      id: "skeleton-1",
      name: "Skeleton",
      type: "undead",
      challengeRating: 0.25,
      abilities: {
        strength: 10,
        dexterity: 14,
        constitution: 15,
        intelligence: 6,
        wisdom: 8,
        charisma: 5,
      },
      maxHp: 13,
      ac: 13,
      attackBonus: 4,
      damage: "1d6+2",
      damageType: "piercing",
      position: skelPos,
      aiHint: "patrol",
    });
    engine.addEntity(skeleton);
  }
}

// Render initial state
appendText("=== DUNGEON FORGE ===");
appendText('Type "help" for a list of commands.\n');
renderMap(engine.grid, engine.state);

// Wire input
setupInput(engine);
