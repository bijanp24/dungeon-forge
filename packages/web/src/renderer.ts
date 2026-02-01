import { renderToString, type GameState, type Grid } from "@dungeon-forge/core";

const output = document.getElementById("game-output") as HTMLPreElement;

export function appendText(text: string, className?: string): void {
  if (className) {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text + "\n";
    output.appendChild(span);
  } else {
    output.textContent += text + "\n";
  }
  output.scrollTop = output.scrollHeight;
}

export function renderMap(grid: Grid, state: GameState): void {
  const playerId = state.currentEntityId;
  const player = playerId ? state.entities.get(playerId) : undefined;

  const mapStr = renderToString(grid, {
    viewerPosition: player?.position,
    fogOfWar: true,
    viewRadius: 6,
    entities: state.entities,
  });

  appendText(mapStr, "map-display");
}

export function renderStatus(state: GameState): void {
  const playerId = state.currentEntityId;
  if (!playerId) return;
  const player = state.entities.get(playerId);
  if (!player) return;

  const lines = [
    "--- Status ---",
    `  ${player.name}  HP: ${player.hp}/${player.maxHp}  AC: ${player.ac}`,
    `  Pos: (${player.position.x}, ${player.position.y})`,
    "--------------",
  ];
  appendText(lines.join("\n"), "log-entry");
}

export function renderHelp(): void {
  const help = [
    "=== Dungeon Forge Commands ===",
    "  move <north|south|east|west>  - Move in a direction",
    "  n / s / e / w                 - Shorthand movement",
    "  attack <target>               - Attack a nearby enemy",
    "  look                          - Look around",
    "  map                           - Show the dungeon map",
    "  status                        - Show character status",
    "  log                           - Show recent combat log",
    "  help                          - Show this help",
    "==============================",
  ];
  appendText(help.join("\n"), "help-text");
}

export function clearOutput(): void {
  output.textContent = "";
}
