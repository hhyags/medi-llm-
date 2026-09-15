// MedFlow AI CRM — Chronological Healthcare Simulation Engine
// Drives live hospital events (patient arrivals, vitals, doctor reviews, lab results, meds, care plans)
// from the pre-indexed Synthea dataset.

import fs from 'fs';
import path from 'path';
import { SimulationEvent, SimulationStatusInfo } from '../../types/medflow';
import { globalSimulationClock } from './simulationClock';

const EVENTS_FILE = path.resolve(process.cwd(), 'src/lib/dataset/data/simulation_events.json');

type EventListener = (event: SimulationEvent) => void;

export class SimulationEngine {
  private events: SimulationEvent[] = [];
  private eventPointer: number = 0;
  private processedEventsCount: number = 0;
  private activePatients: Set<string> = new Set();
  private activeEncounters: Set<string> = new Set();
  private lastProcessedEvent?: SimulationEvent;
  private recentEventsHistory: SimulationEvent[] = [];
  private listeners: Set<EventListener> = new Set();

  constructor() {
    this.loadEvents();
  }

  private loadEvents() {
    if (fs.existsSync(EVENTS_FILE)) {
      try {
        this.events = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf-8'));
      } catch {
        this.events = [];
      }
    } else {
      this.events = [];
    }
  }

  public subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private broadcast(event: SimulationEvent) {
    this.listeners.forEach((fn) => {
      try {
        fn(event);
      } catch (err) {
        // ignore listener errors
      }
    });
  }

  public getRecentEvents(limit: number = 10): SimulationEvent[] {
    if (this.recentEventsHistory.length > 0) {
      return this.recentEventsHistory.slice(0, limit);
    }
    // Fallback if simulation just reset/started: return first events from list
    return this.events.slice(0, limit);
  }

  /**
   * Advances simulation and returns any new events triggered up to the current simulated time.
   */
  public step(): SimulationEvent[] {
    if (this.events.length === 0) {
      this.loadEvents();
    }
    if (globalSimulationClock.getStatus() !== 'running') {
      return [];
    }

    const currentSimTime = globalSimulationClock.getCurrentSimulatedTime();
    const triggered: SimulationEvent[] = [];

    // Process up to next events that match or precede simulated time
    while (this.eventPointer < this.events.length) {
      const nextEvt = this.events[this.eventPointer];
      if (nextEvt.simulationTime <= currentSimTime) {
        nextEvt.processed = true;
        this.lastProcessedEvent = nextEvt;
        this.recentEventsHistory.unshift(nextEvt);
        if (this.recentEventsHistory.length > 50) {
          this.recentEventsHistory.pop();
        }
        this.processedEventsCount++;
        this.eventPointer++;

        // Track active patient/encounter state
        if (nextEvt.eventType === 'PATIENT_ARRIVAL' || nextEvt.eventType === 'CHECK_IN') {
          this.activePatients.add(nextEvt.patientId);
          this.activeEncounters.add(`ENC-${nextEvt.patientId}`);
        } else if (nextEvt.eventType === 'PATIENT_DISCHARGE') {
          this.activePatients.delete(nextEvt.patientId);
          this.activeEncounters.delete(`ENC-${nextEvt.patientId}`);
        }

        triggered.push(nextEvt);
        this.broadcast(nextEvt);
      } else {
        break;
      }
    }

    // Auto-loop if reached end of dataset events
    if (this.eventPointer >= this.events.length && this.events.length > 0) {
      this.eventPointer = 0;
    }

    return triggered;
  }

  public getStatusInfo(): SimulationStatusInfo {
    const upcoming = this.events[this.eventPointer];
    return {
      status: globalSimulationClock.getStatus(),
      simulationTime: globalSimulationClock.getCurrentSimulatedTime(),
      realTime: new Date().toISOString(),
      speed: globalSimulationClock.getSpeed(),
      eventsProcessed: this.processedEventsCount,
      activePatientsCount: Math.max(12, this.activePatients.size),
      activeEncountersCount: Math.max(6, this.activeEncounters.size),
      lastEvent: this.lastProcessedEvent,
      upcomingEvent: upcoming,
      recentEvents: this.getRecentEvents(10)
    };
  }

  public start() {
    globalSimulationClock.resume();
  }

  public pause() {
    globalSimulationClock.pause();
  }

  public resume() {
    globalSimulationClock.resume();
  }

  public reset() {
    globalSimulationClock.reset();
    this.eventPointer = 0;
    this.processedEventsCount = 0;
    this.activePatients.clear();
    this.activeEncounters.clear();
    this.lastProcessedEvent = undefined;
  }

  public setSpeed(speed: number) {
    globalSimulationClock.setSpeed(speed);
  }
}

export const globalSimulationEngine = new SimulationEngine();
