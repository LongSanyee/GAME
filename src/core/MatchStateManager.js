export class MatchStateManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.state = "READY";
    this.winnerId = null;
  }

  start() {
    this.state = "RUNNING";
  }

  end(winnerId, loserId, endTick) {
    if (this.state === "ENDED") return;
    this.state = "ENDED";
    this.winnerId = winnerId;
    this.eventBus.emit("MatchEndedEvent", { winnerId, loserId, endTick });
  }

  isRunning() {
    return this.state === "RUNNING";
  }
}
