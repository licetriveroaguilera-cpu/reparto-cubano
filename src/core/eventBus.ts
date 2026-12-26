export type GameEventMap = {
  'power:changed': { isBlackout: boolean; cycleElapsedSec: number; forced?: boolean };
  'battery:changed': { battery: number; maxBattery: number };
  'sale:completed': { amountCup: number; isBlackoutBonus: boolean; stock: number; totalSales: number };
  'cart:restocked': { added: number; costCup: number; stock: number };
  'cart:empty': { attempted: boolean };
  'plot:upgraded': { phase: number; name: string; effect: string; costCup: number };
  'save:updated': { status: 'saved' | 'recovered_bak' | 'reset_default' | 'migrated_v2' | 'corrupted_simulated'; message: string };
  'toast:show': { text: string; tone: 'info' | 'success' | 'warn' | 'error' };
  'lamp:toggled': { enabled: boolean };
  'ui:openBuild': undefined;
};

type Listener<T> = (payload: T) => void;

class EventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<unknown>>>();

  on<K extends keyof GameEventMap>(event: K, listener: Listener<GameEventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<unknown>);
    return () => {
      set?.delete(listener as Listener<unknown>);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => {
      try {
        (fn as Listener<GameEventMap[K]>)(payload);
      } catch (err) {
        console.error(`[EventBus] Error handling ${String(event)}:`, err);
      }
    });
  }

  clear(): void {
    this.listeners.clear();
  }
}

export const eventBus = new EventBus();
