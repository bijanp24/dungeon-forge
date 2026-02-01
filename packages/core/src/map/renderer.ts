import type { Entity, Position } from "../types.js";
import type { Grid } from "./grid.js";

export interface RenderOptions {
  viewerPosition?: Position;
  fogOfWar?: boolean;
  viewRadius?: number;
  entities?: Map<string, Entity>;
}

export function renderToString(grid: Grid, options: RenderOptions = {}): string {
  const {
    viewerPosition,
    fogOfWar = false,
    viewRadius = 5,
    entities,
  } = options;

  const lines: string[] = [];

  for (let y = 0; y < grid.height; y++) {
    let line = "";
    for (let x = 0; x < grid.width; x++) {
      const tile = grid.tiles[y][x];

      if (fogOfWar && !tile.explored) {
        line += " ";
        continue;
      }

      if (fogOfWar && viewerPosition) {
        const dist = Math.abs(x - viewerPosition.x) + Math.abs(y - viewerPosition.y);
        if (dist > viewRadius) {
          line += tile.explored ? "~" : " ";
          continue;
        }
      }

      // Check for entities at this position
      if (tile.entityIds.length > 0 && entities) {
        const entity = entities.get(tile.entityIds[0]);
        if (entity) {
          if (viewerPosition && entity.position.x === viewerPosition.x && entity.position.y === viewerPosition.y) {
            line += "@";
          } else {
            // First letter of name for monsters, @ for player
            line += entity.name.charAt(0).toUpperCase();
          }
          continue;
        }
      }

      line += tile.symbol;
    }
    lines.push(line);
  }

  return lines.join("\n");
}
