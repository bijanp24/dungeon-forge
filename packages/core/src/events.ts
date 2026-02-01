import type { GameEvent } from "./types.js";

export type GameEventListener = (event: GameEvent) => void;

export class EventEmitter {
  private listeners = new Map<string, GameEventListener[]>();

  on(eventType: GameEvent["type"] | "*", listener: GameEventListener): void {
    const list = this.listeners.get(eventType) ?? [];
    list.push(listener);
    this.listeners.set(eventType, list);
  }

  off(eventType: GameEvent["type"] | "*", listener: GameEventListener): void {
    const list = this.listeners.get(eventType);
    if (!list) return;
    const idx = list.indexOf(listener);
    if (idx !== -1) list.splice(idx, 1);
  }

  emit(event: GameEvent): void {
    const typed = this.listeners.get(event.type);
    if (typed) {
      for (const fn of typed) fn(event);
    }

    const wildcard = this.listeners.get("*");
    if (wildcard) {
      for (const fn of wildcard) fn(event);
    }
  }
}
