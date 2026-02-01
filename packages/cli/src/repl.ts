import * as readline from "node:readline";
import {
  GameEngine,
  MoveCommand,
  AttackCommand,
  LookCommand,
  type Direction,
} from "@dungeon-forge/core";
import { printMap, printStatus, printLog, printHelp } from "./display.js";

const DIRECTIONS = new Set(["north", "south", "east", "west"]);

export function startRepl(engine: GameEngine): void {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const playerId = engine.state.currentEntityId!;

  console.log("");
  console.log("=== DUNGEON FORGE ===");
  console.log('Type "help" for a list of commands.');
  printMap(engine.grid, engine.state);

  const prompt = () => {
    rl.question("> ", (input) => {
      const trimmed = input.trim().toLowerCase();
      if (!trimmed) {
        prompt();
        return;
      }

      const [cmd, ...args] = trimmed.split(/\s+/);

      switch (cmd) {
        case "quit":
        case "exit":
        case "q":
          console.log("Farewell, adventurer!");
          rl.close();
          process.exit(0);
          break;

        case "help":
        case "h":
        case "?":
          printHelp();
          break;

        case "move":
        case "go":
        case "m": {
          const dir = args[0];
          if (!dir || !DIRECTIONS.has(dir)) {
            console.log("Move where? Use: move <north|south|east|west>");
            break;
          }
          const msg = engine.executeCommand(
            new MoveCommand(playerId, dir as Direction)
          );
          console.log(msg);
          break;
        }

        case "north":
        case "n":
          console.log(engine.executeCommand(new MoveCommand(playerId, "north")));
          break;
        case "south":
        case "s":
          console.log(engine.executeCommand(new MoveCommand(playerId, "south")));
          break;
        case "east":
        case "e":
          console.log(engine.executeCommand(new MoveCommand(playerId, "east")));
          break;
        case "west":
        case "w":
          console.log(engine.executeCommand(new MoveCommand(playerId, "west")));
          break;

        case "attack":
        case "a": {
          const targetName = args.join(" ");
          if (!targetName) {
            console.log("Attack whom? Use: attack <target name>");
            break;
          }
          const target = engine.findEntityByName(targetName);
          if (!target) {
            console.log(`No entity named "${targetName}" found.`);
            break;
          }
          // Start combat if not in combat
          if (!engine.state.inCombat) {
            const player = engine.getEntity(playerId)!;
            const msgs = engine.startCombat([player, target]);
            for (const m of msgs) console.log(m);
          }
          const msg = engine.executeCommand(
            new AttackCommand(playerId, target.id)
          );
          console.log(msg);
          // Advance turn
          if (engine.state.inCombat) {
            const turnMsgs = engine.nextTurn();
            for (const m of turnMsgs) console.log(m);
          }
          break;
        }

        case "look":
        case "l":
          console.log(
            engine.executeCommand(new LookCommand(playerId))
          );
          break;

        case "map":
          printMap(engine.grid, engine.state);
          break;

        case "status":
        case "stats": {
          const player = engine.getEntity(playerId);
          if (player) printStatus(player);
          break;
        }

        case "log":
          printLog(engine.state.log);
          break;

        default:
          console.log(`Unknown command: "${cmd}". Type "help" for commands.`);
      }

      prompt();
    });
  };

  prompt();
}
