export class EventBus {
  constructor() {
    this.listeners = new Map();
    this.queue = [];
  }

  on(type, handler) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(handler);
    return () => this.listeners.get(type)?.delete(handler);
  }

  emit(type, payload) {
    this.queue.push({ type, payload });
  }

  flush() {
    while (this.queue.length) {
      const evt = this.queue.shift();
      const handlers = this.listeners.get(evt.type);
      if (!handlers) continue;
      for (const handler of handlers) handler(evt.payload);
    }
  }
}
