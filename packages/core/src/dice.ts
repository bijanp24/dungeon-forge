import type { RollResult } from "./types.js";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function d4(): number {
  return randomInt(1, 4);
}
export function d6(): number {
  return randomInt(1, 6);
}
export function d8(): number {
  return randomInt(1, 8);
}
export function d10(): number {
  return randomInt(1, 10);
}
export function d12(): number {
  return randomInt(1, 12);
}
export function d20(): number {
  return randomInt(1, 20);
}

/**
 * Parse and roll dice notation such as "2d6+3", "1d20-1", "d8".
 */
export function roll(notation: string): RollResult {
  const match = notation.trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!match) {
    throw new Error(`Invalid dice notation: "${notation}"`);
  }

  const count = match[1] ? parseInt(match[1], 10) : 1;
  const sides = parseInt(match[2], 10);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(randomInt(1, sides));
  }

  const sum = rolls.reduce((a, b) => a + b, 0);
  const total = sum + modifier;

  return {
    total,
    rolls,
    modifier,
    success: true,
  };
}

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}
