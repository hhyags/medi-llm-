// MedFlow AI CRM — Simulation Clock
// Manages simulated time progression with configurable speeds, pause, resume, and reset.

export class SimulationClock {
  private startTime: number = Date.now();
  private simulatedTime: number = new Date('2026-09-08T08:00:00Z').getTime();
  private speedMultiplier: number = 10; // 1 real sec = 10 simulated sec
  private isRunning: boolean = true;
  private lastTickRealTime: number = Date.now();

  constructor(initialSpeed = 10) {
    this.speedMultiplier = initialSpeed;
    this.lastTickRealTime = Date.now();
  }

  public tick(): Date {
    const now = Date.now();
    if (this.isRunning) {
      const realElapsed = now - this.lastTickRealTime;
      const simElapsed = realElapsed * this.speedMultiplier;
      this.simulatedTime += simElapsed;
    }
    this.lastTickRealTime = now;
    return new Date(this.simulatedTime);
  }

  public getCurrentSimulatedTime(): string {
    return this.tick().toISOString();
  }

  public getSpeed(): number {
    return this.speedMultiplier;
  }

  public setSpeed(speed: number) {
    this.tick(); // advance up to now
    this.speedMultiplier = Math.max(1, Math.min(120, speed));
  }

  public pause() {
    this.tick();
    this.isRunning = false;
  }

  public resume() {
    this.lastTickRealTime = Date.now();
    this.isRunning = true;
  }

  public reset(baseDateStr = '2026-09-08T08:00:00Z') {
    this.startTime = Date.now();
    this.lastTickRealTime = Date.now();
    this.simulatedTime = new Date(baseDateStr).getTime();
    this.isRunning = true;
  }

  public getStatus(): 'running' | 'paused' | 'stopped' {
    return this.isRunning ? 'running' : 'paused';
  }
}

export const globalSimulationClock = new SimulationClock(10);
