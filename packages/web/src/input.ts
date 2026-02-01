import {
  GameEngine,
  MoveCommand,
  AttackCommand,
  LookCommand,
  type Direction,
} from "@dungeon-forge/core";
import { appendText, renderMap, renderStatus, renderHelp } from "./renderer.js";

const DIRECTIONS = new Set(["north", "south", "east", "west"]);

export function handleCommand(input: string, engine: GameEngine): void {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return;

  const [cmd, ...args] = trimmed.split(/\s+/);
  const playerId = engine.state.currentEntityId!;

  appendText(`> ${input}`, "log-entry");

  switch (cmd) {
    case "help":
    case "h":
    case "?":
      renderHelp();
      break;

    case "move":
    case "go":
    case "m": {
      const dir = args[0];
      if (!dir || !DIRECTIONS.has(dir)) {
        appendText("Move where? Use: move <north|south|east|west>", "error-msg");
        break;
      }
      const msg = engine.executeCommand(new MoveCommand(playerId, dir as Direction));
      appendText(msg);
      renderMap(engine.grid, engine.state);
      break;
    }

    case "north":
    case "n":
      appendText(engine.executeCommand(new MoveCommand(playerId, "north")));
      renderMap(engine.grid, engine.state);
      break;
    case "south":
    case "s":
      appendText(engine.executeCommand(new MoveCommand(playerId, "south")));
      renderMap(engine.grid, engine.state);
      break;
    case "east":
    case "e":
      appendText(engine.executeCommand(new MoveCommand(playerId, "east")));
      renderMap(engine.grid, engine.state);
      break;
    case "west":
    case "w":
      appendText(engine.executeCommand(new MoveCommand(playerId, "west")));
      renderMap(engine.grid, engine.state);
      break;

    case "attack":
    case "a": {
      const targetName = args.join(" ");
      if (!targetName) {
        appendText("Attack whom? Use: attack <target name>", "error-msg");
        break;
      }
      const target = engine.findEntityByName(targetName);
      if (!target) {
        appendText(`No entity named "${targetName}" found.`, "error-msg");
        break;
      }
      if (!engine.state.inCombat) {
        const player = engine.getEntity(playerId)!;
        const msgs = engine.startCombat([player, target]);
        for (const m of msgs) appendText(m, "combat-msg");
      }
      const msg = engine.executeCommand(new AttackCommand(playerId, target.id));
      appendText(msg, "combat-msg");
      if (engine.state.inCombat) {
        const turnMsgs = engine.nextTurn();
        for (const m of turnMsgs) appendText(m, "combat-msg");
      }
      break;
    }

    case "look":
    case "l":
      appendText(engine.executeCommand(new LookCommand(playerId)));
      break;

    case "map":
      renderMap(engine.grid, engine.state);
      break;

    case "status":
    case "stats":
      renderStatus(engine.state);
      break;

    case "log": {
      const recent = engine.getLog(5);
      appendText("--- Recent Log ---");
      for (const entry of recent) appendText(`  ${entry}`, "log-entry");
      appendText("------------------");
      break;
    }

    default:
      appendText(`Unknown command: "${cmd}". Type "help" for commands.`, "error-msg");
  }
}

export function setupInput(engine: GameEngine): void {
  const inputEl = document.getElementById("game-input") as HTMLInputElement;
  const sendBtn = document.getElementById("send-btn") as HTMLButtonElement;

  const submit = () => {
    const value = inputEl.value;
    if (value.trim()) {
      handleCommand(value, engine);
      inputEl.value = "";
    }
    inputEl.focus();
  };

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit();
  });

  sendBtn.addEventListener("click", submit);
}
