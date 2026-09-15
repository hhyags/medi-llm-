import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Sparkles,
  Clock,
  Users,
  AlertTriangle,
  Heart,
  ClipboardList,
  Stethoscope,
  Pill,
  CheckCircle2,
  Filter
} from 'lucide-react';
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
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'ALLERGIES' | 'DEVICES' | 'CARE_PLANS' | 'CONSULTATIONS'>('ALL');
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
            if (data.recentEvents && Array.isArray(data.recentEvents) && data.recentEvents.length > 0) {
              setRecentEvents((prev) => {
                if (prev.length === 0) return data.recentEvents;
                const combined = [...prev];
                for (const evt of data.recentEvents) {
                  if (!combined.some((e) => e.id === evt.id)) {
                    combined.push(evt);
                  }
                }
                combined.sort((a, b) => b.simulationTime.localeCompare(a.simulationTime));
                return combined.slice(0, 30);
              });
            } else if (data.lastEvent) {
              setRecentEvents((prev) => {
                const exists = prev.some((e) => e.id === data.lastEvent.id);
                if (!exists) {
                  return [data.lastEvent, ...prev.slice(0, 24)];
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

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'ALLERGY_ALERT':
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200/80',
          icon: <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />,
          label: 'Allergy Alert'
        };
      case 'DEVICE_IMPLANT':
        return {
          bg: 'bg-cyan-50 text-cyan-800 border-cyan-200/80',
          icon: <Heart className="w-3 h-3 text-cyan-600 shrink-0" />,
          label: 'Device Telemetry'
        };
      case 'CARE_PLAN_UPDATE':
        return {
          bg: 'bg-purple-50 text-purple-800 border-purple-200/80',
          icon: <ClipboardList className="w-3 h-3 text-purple-600 shrink-0" />,
          label: 'Care Plan'
        };
      case 'PROCEDURE_COMPLETED':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200/80',
          icon: <Stethoscope className="w-3 h-3 text-amber-600 shrink-0" />,
          label: 'Procedure'
        };
      case 'DOCTOR_CONSULTATION':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
          icon: <Activity className="w-3 h-3 text-emerald-600 shrink-0" />,
          label: 'Consultation'
        };
      case 'NURSE_VITALS':
        return {
          bg: 'bg-teal-50 text-teal-800 border-teal-200/80',
          icon: <Activity className="w-3 h-3 text-teal-600 shrink-0" />,
          label: 'Vitals Triage'
        };
      case 'MEDICATION_UPDATE':
        return {
          bg: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
          icon: <Pill className="w-3 h-3 text-indigo-600 shrink-0" />,
          label: 'Pharmacy'
        };
      case 'PATIENT_DISCHARGE':
        return {
          bg: 'bg-slate-100 text-slate-800 border-slate-200',
          icon: <CheckCircle2 className="w-3 h-3 text-slate-600 shrink-0" />,
          label: 'Discharge'
        };
      default:
        return {
          bg: 'bg-sky-50 text-sky-800 border-sky-200/80',
          icon: <Clock className="w-3 h-3 text-sky-600 shrink-0" />,
          label: type
        };
    }
  };

  const filteredEvents = recentEvents.filter((e) => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'ALLERGIES') return e.eventType === 'ALLERGY_ALERT';
    if (selectedCategory === 'DEVICES') return e.eventType === 'DEVICE_IMPLANT';
    if (selectedCategory === 'CARE_PLANS') return e.eventType === 'CARE_PLAN_UPDATE';
    if (selectedCategory === 'CONSULTATIONS') return e.eventType === 'DOCTOR_CONSULTATION' || e.eventType === 'NURSE_VITALS';
    return true;
  });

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
              <h3 className="text-base font-extrabold text-slate-900">Hospital Simulation Engine</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${status.status === 'running' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                ● {status.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Live hospital clinical workflow playback powered by Synthea clinical datasets (Allergies, Care Plans, Devices, Encounters).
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

      {/* Live Event Ticker & Category Filter */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold text-slate-700">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            Live Hospital Event Feed ({filteredEvents.length} Active)
          </span>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-3 h-3 text-slate-400 mr-0.5 shrink-0" />
            {(['ALL', 'ALLERGIES', 'DEVICES', 'CARE_PLANS', 'CONSULTATIONS'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((evt) => {
              const badge = getEventBadge(evt.eventType);
              return (
                <div
                  key={evt.id}
                  className="p-3 rounded-xl bg-white border border-slate-200/90 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs hover:border-purple-200 transition-all"
                >
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase font-mono border flex items-center gap-1 shrink-0 ${badge.bg}`}>
                      {badge.icon}
                      {badge.label}
                    </span>
                    <span className="font-bold text-slate-800 text-xs truncate">
                      {evt.summary}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 text-[10px] text-slate-400 font-mono">
                    <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-semibold">{evt.department || 'General'}</span>
                    <span>{formatSimTime(evt.simulationTime).split(' ')[0]}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
              No simulation events matching the selected filter. Change filter or advance time.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
