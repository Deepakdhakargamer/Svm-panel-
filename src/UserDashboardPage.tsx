import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { StatCard, VpsRow, VPS } from './App';

export function UserDashboardPage({ vpsData, stats, chartData, lastUpdated }: { vpsData: VPS[], stats: any, chartData: any[], lastUpdated: Date }) {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <StatCard label="Total Nodes" value={vpsData.length} subtext={`${stats.running} running · ${stats.stop} stopped`} />
        <StatCard label="RAM Allocation" value={stats.totalRam} unit="GB" subtext="46.2 GB utilized" />
        <StatCard label="CPU Threads" value={stats.totalCpu} unit="vCPU" subtext="~38% avg load" />
        <StatCard 
          label="Storage Capacity" 
          value={stats.totalDisk >= 1000 ? (stats.totalDisk / 1000).toFixed(1) : stats.totalDisk} 
          unit={stats.totalDisk >= 1000 ? "TB" : "GB"} 
          subtext={`${stats.totalDisk} GB allocated`} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 min-h-0">
        <div className="lg:col-span-4 bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] rounded-3xl p-6 lg:p-8 flex flex-col items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 self-start mb-6 lg:mb-4">Node Health</h2>
          
          <div className="relative w-48 h-48 shrink-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={4}
                >
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, name: string) => [`${value} VPS`, name]}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-4xl font-black text-slate-900">{vpsData.length}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-tighter mt-1">Active Nodes</span>
            </div>
          </div>

          <div className="w-full space-y-3 mt-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-sm font-semibold text-slate-900">Running Nodes</span>
              </div>
              <span className="text-sm font-bold text-slate-600">{stats.running}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-sm font-semibold text-slate-900">Suspended Nodes</span>
              </div>
              <span className="text-sm font-bold text-slate-600">{stats.suspended}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm font-semibold text-slate-900">Offline Nodes</span>
              </div>
              <span className="text-sm font-bold text-slate-600">{stats.stop}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] rounded-3xl overflow-hidden flex flex-col">
          <div className="px-6 lg:px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Live Instances</h2>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></span>
              Refreshed: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
          
          <div className="hidden sm:flex items-center px-6 lg:px-8 py-3 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-50 bg-white">
            <div className="w-1/3">Instance Name</div>
            <div className="w-1/4">Status</div>
            <div className="w-5/12">Specs</div>
          </div>

          <div className="flex flex-col overflow-y-auto min-h-0">
            {vpsData.map((vps: VPS) => (
              <VpsRow key={vps.id} vps={vps} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
