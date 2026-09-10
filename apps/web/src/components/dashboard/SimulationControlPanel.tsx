'use client';

// MedFlow AI CRM — Admin Simulation Control Panel Component
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, FastForward, Activity, Sparkles, Clock, Users } from 'lucide-react';
import { SimulationEvent, SimulationStatusInfo } from '../../types/medflow';

export default function SimulationControlPanel() {
  const [status, setStatus] = useState<SimulationStatusInfo>({
    status: 'running',
    simulationTime: '2026-09-08T08:00:00Z',
    realTime: new Date().toISOString(),
    speed: 10,
    eventsProcessed: 0,
    activePatientsCount: 18,
    activeEncountersCount: 8
  });
  const [recentEvents, setRecentEvents] = useState<SimulationEvent[]>([]);
  const [loading, setLoading] = useState(false);

  // Poll simulation status and listen to SSE stream if available
  useEffect(() => {
    let isMounted = true;

    async function fetchStatus() {
      try {
        const res = await fetch('/api/simulation/status');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setStatus(data);
            if (data.lastEvent) {
              setRecentEvents((prev) => {
                const exists = prev.some((e) => e.id === data.lastEvent.id);
                if (!exists) {
                  return [data.lastEvent, ...prev.slice(0, 7)];
                }
                return prev;
              });
            }
          }
        }
      } catch {
        // offline fallback
      }
    }

    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleAction = async (action: 'start' | 'pause' | 'resume' | 'reset' | 'speed', speedValue?: number) => {
    setLoading(true);
    try {
      const res = await fetch('/api/simulation/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, speed: speedValue })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status) {
          setStatus(data.status);
        }
      }
    } catch (err) {
      console.error('Simulation control error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatSimTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' (' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ')';
    } catch {
      return isoString;
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-purple-200/80 bg-gradient-to-br from-white via-purple-50/30 to-indigo-50/20 shadow-sm space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-600/20">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">Real-Time Healthcare Simulation Engine</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${status.status === 'running' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                ● {status.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Chronological hospital workflow playback driven by the 16 Synthea clinical datasets.
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {status.status === 'running' ? (
            <button
              onClick={() => handleAction('pause')}
              disabled={loading}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
            >
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
          ) : (
            <button
              onClick={() => handleAction('resume')}
              disabled={loading}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> Resume
            </button>
          )}

          <button
            onClick={() => handleAction('reset')}
            disabled={loading}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1 cursor-pointer transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/80 backdrop-blur-md rounded-xl p-3.5 border border-slate-200/80">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Simulated Time</span>
          <span className="text-xs sm:text-sm font-black text-slate-900 font-mono flex items-center gap-1 mt-0.5">
            <Clock className="w-3.5 h-3.5 text-purple-600" />
            {formatSimTime(status.simulationTime)}
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Events Processed</span>
          <span className="text-xs sm:text-sm font-black text-purple-900 mt-0.5 block">
            {status.eventsProcessed} Events
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Cohort</span>
          <span className="text-xs sm:text-sm font-black text-emerald-700 mt-0.5 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> {status.activePatientsCount} Patients
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clock Speed Multiplier</span>
          <div className="flex items-center gap-1 mt-1">
            {[1, 5, 10, 60].map((spd) => (
              <button
                key={spd}
                onClick={() => handleAction('speed', spd)}
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer transition-all ${status.speed === spd ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Event Ticker */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            Live Hospital Event Feed
          </span>
          <span className="text-[11px] text-slate-400 font-normal">Streaming chronologically</span>
        </div>

        <div className="max-h-48 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
          {recentEvents.length > 0 ? (
            recentEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs flex items-center justify-between gap-3 shadow-2xs animate-in fade-in"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-purple-100 text-purple-800 font-mono">
                    {evt.eventType}
                  </span>
                  <span className="font-bold text-slate-800">{evt.summary}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">
                  {formatSimTime(evt.simulationTime).split(' ')[0]}
                </span>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
              Engine running. Events will tick chronologically according to the Synthea timeline.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
