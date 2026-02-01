import type { Position } from "../types.js";
import { Grid } from "./grid.js";

interface Room {
  x: number;
  y: number;
  width: number;
  height: number;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roomCenter(room: Room): Position {
  return {
    x: Math.floor(room.x + room.width / 2),
    y: Math.floor(room.y + room.height / 2),
  };
}

function roomsOverlap(a: Room, b: Room, padding: number = 1): boolean {
  return (
    a.x - padding < b.x + b.width &&
    a.x + a.width + padding > b.x &&
    a.y - padding < b.y + b.height &&
    a.y + a.height + padding > b.y
  );
}

function carveRoom(grid: Grid, room: Room): void {
  for (let y = room.y; y < room.y + room.height; y++) {
    for (let x = room.x; x < room.x + room.width; x++) {
      grid.setTile({ x, y }, "floor");
    }
  }
}

function carveCorridor(grid: Grid, from: Position, to: Position): void {
  let { x, y } = from;

  // Horizontal first, then vertical
  while (x !== to.x) {
    grid.setTile({ x, y }, "corridor");
    x += x < to.x ? 1 : -1;
  }
  while (y !== to.y) {
    grid.setTile({ x, y }, "corridor");
    y += y < to.y ? 1 : -1;
  }
  grid.setTile(to, "corridor");
}

export function generateDungeon(
  width: number,
  height: number,
  roomCount: number
): { grid: Grid; rooms: Room[]; startPosition: Position } {
  const grid = new Grid(width, height);
  const rooms: Room[] = [];

  const minRoomSize = 3;
  const maxRoomSize = 7;
  const maxAttempts = roomCount * 20;

  let attempts = 0;
  while (rooms.length < roomCount && attempts < maxAttempts) {
    attempts++;

    const w = randomInt(minRoomSize, maxRoomSize);
    const h = randomInt(minRoomSize, maxRoomSize);
    const x = randomInt(1, width - w - 1);
    const y = randomInt(1, height - h - 1);

    const candidate: Room = { x, y, width: w, height: h };

    if (rooms.some((r) => roomsOverlap(r, candidate))) {
      continue;
    }

    carveRoom(grid, candidate);
    rooms.push(candidate);
  }

  // Connect rooms with corridors
  for (let i = 1; i < rooms.length; i++) {
    const a = roomCenter(rooms[i - 1]);
    const b = roomCenter(rooms[i]);
    carveCorridor(grid, a, b);
  }

  // Place a door between the first corridor connection and the second room
  if (rooms.length >= 2) {
    const doorPos = roomCenter(rooms[1]);
    grid.setTile(doorPos, "door");
  }

  // Place stairs down in the last room
  if (rooms.length > 0) {
    const lastCenter = roomCenter(rooms[rooms.length - 1]);
    grid.setTile(lastCenter, "stairs_down");
  }

  const startPosition = rooms.length > 0 ? roomCenter(rooms[0]) : { x: 1, y: 1 };

  return { grid, rooms, startPosition };
}
