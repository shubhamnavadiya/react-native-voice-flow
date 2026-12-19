import type { CoreEvent, CoreEventListener } from './event.types.js';

/**
 * Instance-scoped, deterministic synchronous event bus.
 * No global singleton state. Listener exceptions are isolated so one faulty
 * subscriber cannot break engine state or starve subsequent listeners.
 */
export class CoreEventBus {
  private readonly listeners = new Set<CoreEventListener>();

  public subscribe(listener: CoreEventListener): () => void {
    this.listeners.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this.listeners.delete(listener);
    };
  }

  public emit(event: CoreEvent): void {
    const frozenEvent = Object.freeze({ ...event });
    for (const listener of [...this.listeners]) {
      try {
        listener(frozenEvent);
      } catch {
        // Isolate subscriber exceptions; do not swallow programmer errors inside core itself.
      }
    }
  }

  public getListenerCount(): number {
    return this.listeners.size;
  }

  public clear(): void {
    this.listeners.clear();
  }
}
