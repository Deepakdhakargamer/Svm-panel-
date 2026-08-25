import React, { useState } from 'react';
import { 
  Users, 
  Server, 
  PauseCircle, 
  PlayCircle, 
  TrendingUp, 
  Minus,
  Network, 
  Plus, 
  History,
  Circle,
  Cpu,
  Clock,
  Inbox
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── NODE DATA ──────────────────────────────────────────
const nodeData = [
  { name: 'US-East-01', ip: '10.0.1.10', status: 'online', uptime: '24d 7h', load: '0.8' },
  { name: 'US-East-02', ip: '10.0.1.11', status: 'online', uptime: '18d 3h', load: '1.2' },
  { name: 'EU-West-01', ip: '10.0.2.10', status: 'online', uptime: '32d 1h', load: '0.6' },
  { name: 'EU-West-02', ip: '10.0.2.11', status: 'offline', uptime: '0d 0h', load: '—' },
  { name: 'AP-South-01', ip: '10.0.3.10', status: 'online', uptime: '12d 4h', load: '1.8' },
  { name: 'AP-South-02', ip: '10.0.3.11', status: 'online', uptime: '7d 2h', load: '0.9' },
  { name: 'US-West-01', ip: '10.0.4.10', status: 'error', uptime: '0d 0h', load: '—' },
  { name: 'US-West-02', ip: '10.0.4.11', status: 'online', uptime: '21d 5h', load: '1.1' },
];

// ─── COMBINED LOG DATA ──────────────────────────────────
const logData = [
  // Login logs
  { type: 'login', user: 'John Doe', details: 'Logged in from Chrome 120', ip: '192.168.1.105', time: 'Just now', status: 'success' },
  { type: 'login', user: 'Jane Smith', details: 'Logged in from Firefox 118', ip: '10.0.0.45', time: '5 mins ago', status: 'success' },
  { type: 'login', user: 'Mike Johnson', details: 'Failed login attempt', ip: '172.16.0.12', time: '1 hour ago', status: 'failed' },
  { type: 'login', user: 'Sarah Lee', details: 'Logged in from Edge 120', ip: '192.168.1.200', time: '3 hours ago', status: 'success' },
  { type: 'login', user: 'Tom Wilson', details: 'Failed login attempt', ip: '10.0.0.99', time: '5 hours ago', status: 'failed' },

  // VPS creation logs
  { type: 'vps', user: 'John Doe', details: 'Created VPS: web-node-07 (8GB RAM, 4 vCPU, 120GB)', ip: '192.168.1.105', time: '2 hours ago', status: 'created' },
  { type: 'vps', user: 'Jane Smith', details: 'Created VPS: db-node-03 (16GB RAM, 8 vCPU, 240GB)', ip: '10.0.0.45', time: '4 hours ago', status: 'created' },
  { type: 'vps', user: 'Emily Davis', details: 'Created VPS: cache-node-04 (4GB RAM, 2 vCPU, 60GB)', ip: '172.16.0.55', time: '6 hours ago', status: 'created' },
  { type: 'vps', user: 'Chris Brown', details: 'Created VPS: app-node-06 (8GB RAM, 4 vCPU, 80GB)', ip: '192.168.1.50', time: '7 hours ago', status: 'created' },
  { type: 'login', user: 'Emily Davis', details: 'Logged in from Firefox 119', ip: '172.16.0.55', time: '6 hours ago', status: 'success' },
  { type: 'login', user: 'Chris Brown', details: 'Logged in from Brave 1.6', ip: '192.168.1.50', time: '7 hours ago', status: 'success' },
  { type: 'login', user: 'Anna Taylor', details: 'Failed login attempt', ip: '10.0.0.77', time: '8 hours ago', status: 'failed' },
  { type: 'vps', user: 'Tom Wilson', details: 'Created VPS: worker-node-06 (12GB RAM, 6 vCPU, 160GB)', ip: '10.0.0.99', time: '9 hours ago', status: 'created' },
  { type: 'vps', user: 'Anna Taylor', details: 'Created VPS: backup-node-07 (16GB RAM, 4 vCPU, 480GB)', ip: '10.0.0.77', time: '10 hours ago', status: 'created' },
];

export function DashboardPage({ stats, onCreateVps }: { stats: any, onCreateVps?: () => void }) {
  const [logFilter, setLogFilter] = useState<'all' | 'login' | 'vps'>('all');

  const filteredLogs = logData.filter(log => logFilter === 'all' || log.type === logFilter);

  return (
    <div className="animate-in fade-in duration-500">
      
      {/* ─── STATS GRID ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-8">
        <div className="bg-white rounded-[20px] p-[22px_24px_24px] border border-slate-200 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-slate-300 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 bg-indigo-50 text-blue-500">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-[14px] font-medium text-slate-500 tracking-[0.2px]">Total Users</div>
          <div className="text-[32px] font-bold text-slate-900 tracking-[-0.5px] leading-[1.2] mt-0.5">1,284</div>
          <div className="text-[13px] font-medium mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">
            <TrendingUp className="w-3.5 h-3.5" /> 12% this month
          </div>
        </div>
        
        <div className="bg-white rounded-[20px] p-[22px_24px_24px] border border-slate-200 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-slate-300 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 bg-green-100 text-green-500">
            <Server className="w-5 h-5" />
          </div>
          <div className="text-[14px] font-medium text-slate-500 tracking-[0.2px]">Total VPS</div>
          <div className="text-[32px] font-bold text-slate-900 tracking-[-0.5px] leading-[1.2] mt-0.5">{stats?.total || 47}</div>
          <div className="text-[13px] font-medium mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">
            <TrendingUp className="w-3.5 h-3.5" /> 8% this month
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-[22px_24px_24px] border border-slate-200 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-slate-300 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 bg-yellow-100 text-yellow-500">
            <PauseCircle className="w-5 h-5" />
          </div>
          <div className="text-[14px] font-medium text-slate-500 tracking-[0.2px]">Total Suspended VPS</div>
          <div className="text-[32px] font-bold text-slate-900 tracking-[-0.5px] leading-[1.2] mt-0.5">{stats?.suspended || 6}</div>
          <div className="text-[13px] font-medium mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500">
            <Minus className="w-3.5 h-3.5" /> No change
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-[22px_24px_24px] border border-slate-200 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-slate-300 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 bg-red-100 text-red-500">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div className="text-[14px] font-medium text-slate-500 tracking-[0.2px]">Total Running VPS</div>
          <div className="text-[32px] font-bold text-slate-900 tracking-[-0.5px] leading-[1.2] mt-0.5">{stats?.running || 32}</div>
          <div className="text-[13px] font-medium mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">
            <TrendingUp className="w-3.5 h-3.5" /> 5% this week
          </div>
        </div>
      </div>

      {/* ─── NODE STATUS ─── */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        <div className="bg-white rounded-[20px] border border-slate-200 p-6 md:p-7 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between w-full md:w-auto md:gap-4">
              <h3 className="text-[16px] font-semibold text-slate-900 flex items-center gap-2">
                <Network className="w-[18px] h-[18px] text-blue-500" /> 
                Node Status
              </h3>
              <button onClick={() => onCreateVps?.()} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-full font-semibold text-[13px] hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-[0_4px_14px_rgba(37,99,235,0.2)] transition-all mt-2 md:mt-0">
                <Plus className="w-3.5 h-3.5" /> Create VPS
              </button>
            </div>
            <div className="flex gap-3.5 text-[13px] flex-wrap justify-center md:justify-end">
              <span className="flex items-center gap-1 text-green-500 font-medium">
                <Circle className="w-2.5 h-2.5 fill-current" /> 6 Online
              </span>
              <span className="flex items-center gap-1 text-red-500 font-medium">
                <Circle className="w-2.5 h-2.5 fill-current" /> 1 Offline
              </span>
              <span className="flex items-center gap-1 text-yellow-500 font-medium">
                <Circle className="w-2.5 h-2.5 fill-current" /> 1 Error
              </span>
            </div>
          </div>
          
          <div className="flex flex-col gap-2.5">
            {nodeData.map((node, i) => {
              const statusLabel = node.status.charAt(0).toUpperCase() + node.status.slice(1);
              return (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-3.5 md:p-[14px_18px] bg-slate-50/70 rounded-xl border border-slate-200 transition-all hover:bg-white hover:border-slate-300 gap-2.5">
                  <div className="flex items-center gap-3.5 flex-wrap">
                    <span className={cn(
                      "w-3 h-3 rounded-full shrink-0", 
                      node.status === 'online' ? "bg-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.2)]" : 
                      node.status === 'offline' ? "bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.2)]" : 
                      "bg-yellow-500 shadow-[0_0_0_3px_rgba(234,179,8,0.2)]"
                    )}></span>
                    <span className="font-semibold text-[15px] text-slate-900">{node.name}</span>
                    <span className="text-[13px] text-slate-500 font-mono">{node.ip}</span>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap justify-between md:justify-end">
                    <div className="flex gap-3.5 text-[13px] text-slate-700 flex-wrap">
                      <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-slate-400" /> Load: {node.load}</span>
                    </div>
                    <div className="text-[12px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {node.uptime}
                    </div>
                    <span className={cn(
                      "text-[12px] font-semibold px-3 py-1 rounded-full capitalize tracking-[0.2px]",
                      node.status === 'online' ? "bg-green-100 text-green-700" : 
                      node.status === 'offline' ? "bg-red-100 text-red-700" : 
                      "bg-yellow-100 text-yellow-800"
                    )}>
                      {statusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── LOG SECTION ─── */}
      <div className="bg-white rounded-[20px] border border-slate-200 p-6 md:p-7 shadow-[0_4px_16px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-3">
          <h3 className="text-[16px] font-semibold text-slate-900 flex items-center gap-2">
            <History className="w-[18px] h-[18px] text-blue-500" /> 
            Activity Logs
          </h3>
          <div className="flex gap-2 text-[13px] flex-wrap">
            {['all', 'login', 'vps'].map(filter => (
              <span 
                key={filter}
                onClick={() => setLogFilter(filter as any)}
                className={cn(
                  "px-3.5 py-1 rounded-full border cursor-pointer transition-all font-medium capitalize",
                  logFilter === filter 
                    ? "bg-indigo-50 border-blue-500 text-blue-600" 
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-blue-500 hover:text-blue-600"
                )}
              >
                {filter === 'vps' ? 'VPS Created' : filter}
              </span>
            ))}
          </div>
        </div>
        
        <div className="overflow-x-auto -mx-6 md:-mx-7 px-6 md:px-7">
          <table className="w-full text-[14px] min-w-[700px] border-collapse">
            <thead>
              <tr>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">Type</th>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">User</th>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">Details</th>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">IP Address</th>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">Time</th>
                <th className="text-left py-2.5 px-3 font-semibold text-slate-500 text-[12px] uppercase tracking-[0.3px] border-b border-slate-200">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">
                    <Inbox className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                    No {logFilter !== 'all' ? logFilter : ''} logs found
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, i) => {
                  const typeLabel = log.type === 'login' ? 'Login' : 'VPS Created';
                  const isLogin = log.type === 'login';
                  const isSuccess = log.status === 'success' || log.status === 'created';
                  
                  return (
                    <tr key={i} className={cn("border-b border-slate-100 last:border-b-0", "hover:bg-slate-50/50")}>
                      <td className="py-3 px-3">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold",
                          isLogin ? "bg-indigo-50 text-blue-600" : "bg-green-50 text-green-700"
                        )}>
                          <span className={cn("w-1.5 h-1.5 rounded-full", isLogin ? "bg-blue-500" : "bg-green-500")}></span>
                          {typeLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-900">{log.user}</td>
                      <td className="py-3 px-3 text-[13px] text-slate-600">{log.details}</td>
                      <td className="py-3 px-3 font-mono text-[13px] text-slate-600">{log.ip}</td>
                      <td className="py-3 px-3 text-[13px] text-slate-600 whitespace-nowrap">{log.time}</td>
                      <td className="py-3 px-3">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold capitalize",
                          isSuccess ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
                        )}>
                          <span className={cn("w-1.5 h-1.5 rounded-full", isSuccess ? "bg-green-500" : "bg-red-500")}></span>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
