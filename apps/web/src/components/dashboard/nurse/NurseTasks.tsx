'use client';

import React, { useState } from 'react';
import { CheckSquare, Square, CheckCircle2, Clock } from 'lucide-react';

export default function NurseTasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Record vital signs protocol', patient: 'John Doe', completed: false, time: '09:30 AM', priority: 'high' },
    { id: 2, title: 'Administer insulin & medication reminder', patient: 'Sarah Williams', completed: false, time: '10:00 AM', priority: 'medium' },
    { id: 3, title: 'Prepare patient for cardiology consult', patient: 'Michael Brown', completed: false, time: '10:30 AM', priority: 'low' },
    { id: 4, title: 'Complete inpatient admission documentation', patient: 'David Smith', completed: true, time: '08:45 AM', priority: 'normal' },
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-teal-600" /> Today's Care Tasks
          </h3>
          <p className="text-xs text-slate-500">Scheduled nursing procedures and clinical rounds</p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/60">
          {completedCount}/{tasks.length} Completed
        </span>
      </div>

      <div className="space-y-2.5">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => toggleTask(task.id)}
            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs select-none ${
              task.completed
                ? 'bg-slate-50/50 border-slate-200 text-slate-400 line-through'
                : 'bg-white border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/20 text-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <button className="text-teal-600 focus:outline-hidden">
                {task.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
              </button>
              <div>
                <span className={`font-semibold ${task.completed ? 'text-slate-400' : 'text-slate-900'}`}>
                  {task.title}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Patient: <span className="font-medium text-slate-700">{task.patient}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <Clock className="w-3 h-3" />
              <span>{task.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
