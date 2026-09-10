'use client';

import React from 'react';

export function AdminAnalyticsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-lg w-1/3"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-72 bg-slate-200 rounded-2xl"></div>
        <div className="h-72 bg-slate-200 rounded-2xl"></div>
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl"></div>
    </div>
  );
}

export function DoctorScheduleSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-emerald-100 rounded-lg w-1/4"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-12 bg-slate-200 rounded-xl"></div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="space-y-4">
          <div className="h-48 bg-slate-200 rounded-2xl"></div>
          <div className="h-64 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>
    </div>
  );
}

export function NurseQueueSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-teal-100 rounded-lg w-1/4"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-80 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl"></div>
    </div>
  );
}

export function PatientHealthSkeleton() {
  return (
    <div className="space-y-6 animate-pulse max-w-4xl mx-auto">
      <div className="h-8 bg-amber-100 rounded-lg w-1/3"></div>
      <div className="h-44 bg-gradient-to-r from-sky-100 to-indigo-100 rounded-3xl"></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl"></div>
    </div>
  );
}
