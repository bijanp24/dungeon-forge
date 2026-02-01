import type { Direction, Entity, Position, Tile, TileType } from "../types.js";
import { DIRECTION_OFFSETS } from "../types.js";

const TILE_DEFAULTS: Record<TileType, Pick<Tile, "walkable" | "symbol">> = {
  floor: { walkable: true, symbol: "." },
  wall: { walkable: false, symbol: "#" },
  door: { walkable: true, symbol: "+" },
  corridor: { walkable: true, symbol: "." },
  stairs_down: { walkable: true, symbol: ">" },
  stairs_up: { walkable: true, symbol: "<" },
};

export class Grid {
  width: number;
  height: number;
  tiles: Tile[][];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.tiles = [];
    for (let y = 0; y < height; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < width; x++) {
        row.push(this.createTile("wall"));
      }
      this.tiles.push(row);
    }
  }

  createTile(type: TileType): Tile {
    const defaults = TILE_DEFAULTS[type];
    return {
      type,
      walkable: defaults.walkable,
      symbol: defaults.symbol,
      entityIds: [],
      explored: false,
    };
  }

  inBounds(pos: Position): boolean {
    return pos.x >= 0 && pos.x < this.width && pos.y >= 0 && pos.y < this.height;
  }

  getTile(pos: Position): Tile | null {
    if (!this.inBounds(pos)) return null;
    return this.tiles[pos.y][pos.x];
  }

  setTile(pos: Position, type: TileType): void {
    if (!this.inBounds(pos)) return;
    const tile = this.tiles[pos.y][pos.x];
    const defaults = TILE_DEFAULTS[type];
    tile.type = type;
    tile.walkable = defaults.walkable;
    tile.symbol = defaults.symbol;
  }

  isWalkable(pos: Position): boolean {
    const tile = this.getTile(pos);
    return tile !== null && tile.walkable;
  }

  placeEntity(entityId: string, pos: Position): void {
    const tile = this.getTile(pos);
    if (tile && !tile.entityIds.includes(entityId)) {
      tile.entityIds.push(entityId);
    }
  }

  removeEntity(entityId: string, pos: Position): void {
    const tile = this.getTile(pos);
    if (tile) {
      tile.entityIds = tile.entityIds.filter((id) => id !== entityId);
    }
  }

  moveEntity(entityId: string, from: Position, to: Position): boolean {
    if (!this.isWalkable(to)) return false;
    this.removeEntity(entityId, from);
    this.placeEntity(entityId, to);
    return true;
  }

  getNeighbor(pos: Position, direction: Direction): Position {
    const offset = DIRECTION_OFFSETS[direction];
    return { x: pos.x + offset.x, y: pos.y + offset.y };
  }

  getAdjacentWalkable(pos: Position): Position[] {
    const directions: Direction[] = ["north", "south", "east", "west"];
    return directions
      .map((d) => this.getNeighbor(pos, d))
      .filter((p) => this.isWalkable(p));
  }

  getEntitiesAt(pos: Position): string[] {
    const tile = this.getTile(pos);
    return tile ? [...tile.entityIds] : [];
  }

  revealAround(pos: Position, radius: number): void {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const p = { x: pos.x + dx, y: pos.y + dy };
        const tile = this.getTile(p);
        if (tile) tile.explored = true;
      }
    }
  }
}
