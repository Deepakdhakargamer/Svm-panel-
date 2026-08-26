/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { Server, CircuitBoard, Cpu, Database, Tag, LayoutDashboard, SlidersHorizontal, Eye, Trash2, ChevronDown, LogOut, User as UserIcon, RefreshCw, Camera, Terminal, X } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AuthPage } from './AuthPage';
import { DashboardPage } from './admin/DashboardPage';
import { UserDashboardPage } from './UserDashboardPage';
import { ProfilePage } from './ProfilePage';
import { CreateVpsPage } from './CreateVpsPage';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type VPSStatus = 'running' | 'stop' | 'suspended';

export interface VPS {
  id: string | number;
  name: string;
  ip: string;
  ram: number; // GB
  cpu: number; // vCPU
  disk: number; // GB
  status: VPSStatus;
  os: string;
}

const INITIAL_VPS_DATA: VPS[] = [
  { id: 1, name: 'web-node-01', ip: '192.168.1.101', ram: 8, cpu: 4, disk: 120, status: 'running', os: 'Ubuntu 22.04' },
  { id: 2, name: 'db-node-02', ip: '192.168.1.102', ram: 16, cpu: 8, disk: 240, status: 'running', os: 'Debian 12' },
  { id: 3, name: 'cache-node-03', ip: '192.168.1.103', ram: 4, cpu: 2, disk: 60, status: 'stop', os: 'Ubuntu 22.04' },
  { id: 4, name: 'app-node-04', ip: '192.168.1.104', ram: 8, cpu: 4, disk: 80, status: 'suspended', os: 'CentOS 9' },
  { id: 5, name: 'worker-node-05', ip: '192.168.1.105', ram: 12, cpu: 6, disk: 160, status: 'running', os: 'Ubuntu 22.04' },
  { id: 6, name: 'backup-node-06', ip: '192.168.1.106', ram: 16, cpu: 4, disk: 480, status: 'running', os: 'Debian 12' }
];

const COLORS = {
  running: '#10b981', // emerald-500
  stop: '#ef4444', // red-500
  suspended: '#f59e0b' // amber-500
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [vpsData, setVpsData] = useState<VPS[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'admin-dashboard' | 'user-dashboard' | 'my-vps' | 'profile' | 'create-vps'>('create-vps');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeConsoleVps, setActiveConsoleVps] = useState<VPS | null>(null);

  const fetchVpsData = async () => {
    try {
      const res = await fetch('/api/vps');
      if (res.ok) {
        const data = await res.json();
        setVpsData(data);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error('Failed to fetch VPS data', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchVpsData();
      const interval = setInterval(fetchVpsData, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const stats = useMemo(() => {
    return vpsData.reduce(
      (acc, vps) => {
        acc.totalRam += vps.ram;
        acc.totalCpu += vps.cpu;
        acc.totalDisk += vps.disk;
        acc[vps.status]++;
        return acc;
      },
      { totalRam: 0, totalCpu: 0, totalDisk: 0, running: 0, stop: 0, suspended: 0 }
    );
  }, [vpsData]);

  const chartData = [
    { name: 'Running', value: stats.running, color: COLORS.running },
    { name: 'Stop', value: stats.stop, color: COLORS.stop },
    { name: 'Suspended', value: stats.suspended, color: COLORS.suspended },
  ].filter((d) => d.value > 0);

  if (!isAuthenticated) {
    return <AuthPage onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col items-center p-4 md:p-8">
      <div className="max-w-6xl w-full flex flex-col">
        {/* HEADER */}
        <header className="flex flex-wrap items-end justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">System Operational</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
              Cloud Fleet <span className="text-blue-600">Control</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold">Admin Console</div>
              <div className="text-xs text-slate-400">Region: us-east-1</div>
            </div>
            <button 
              onClick={() => setIsAuthenticated(false)}
              className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-200 transition-all shrink-0"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* PAGE MENU DROPDOWN */}
        <div className="relative mb-8 self-start z-40">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] rounded-2xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-colors"
          >
            {activeTab === 'user-dashboard' && <LayoutDashboard className="w-4 h-4 text-blue-600" />}
            {activeTab === 'admin-dashboard' && <LayoutDashboard className="w-4 h-4 text-rose-600" />}
            {activeTab === 'my-vps' && <Server className="w-4 h-4 text-blue-600" />}
            {activeTab === 'create-vps' && <LayoutDashboard className="w-4 h-4 text-blue-600" />}
            {activeTab === 'profile' && <UserIcon className="w-4 h-4 text-blue-600" />}
            {activeTab === 'user-dashboard' && 'User Dashboard'}
            {activeTab === 'admin-dashboard' && 'Admin Dashboard'}
            {activeTab === 'my-vps' && 'My VPS Instances'}
            {activeTab === 'create-vps' && 'Create VPS'}
            {activeTab === 'profile' && 'Profile'}
            <ChevronDown className={cn("w-4 h-4 ml-2 transition-transform", isMenuOpen ? "rotate-180" : "")} />
          </button>

          {isMenuOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsMenuOpen(false)}
              ></div>
              <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-slate-200 shadow-xl rounded-2xl p-2 z-50 flex flex-col gap-1">
                <button 
                  onClick={() => { setActiveTab('user-dashboard'); setIsMenuOpen(false); }}
                  className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors text-left", activeTab === 'user-dashboard' ? "bg-slate-50 text-blue-600" : "text-slate-600 hover:bg-slate-50")}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  User Dashboard
                </button>
                <button 
                  onClick={() => { setActiveTab('admin-dashboard'); setIsMenuOpen(false); }}
                  className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors text-left", activeTab === 'admin-dashboard' ? "bg-rose-50 text-rose-600" : "text-slate-600 hover:bg-slate-50")}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  Admin Dashboard
                </button>
                <button 
                  onClick={() => { setActiveTab('my-vps'); setIsMenuOpen(false); }}
                  className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors text-left", activeTab === 'my-vps' ? "bg-slate-50 text-blue-600" : "text-slate-600 hover:bg-slate-50")}
                >
                  <Server className="w-4 h-4 shrink-0" />
                  My VPS Instances
                </button>
                <button 
                  onClick={() => { setActiveTab('create-vps'); setIsMenuOpen(false); }}
                  className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors text-left", activeTab === 'create-vps' ? "bg-slate-50 text-blue-600" : "text-slate-600 hover:bg-slate-50")}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  Create VPS
                </button>
                <button 
                  onClick={() => { setActiveTab('profile'); setIsMenuOpen(false); }}
                  className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors text-left", activeTab === 'profile' ? "bg-slate-50 text-blue-600" : "text-slate-600 hover:bg-slate-50")}
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  Profile
                </button>
              </div>
            </>
          )}
        </div>

        {/* MAIN CONTENT AREA */}
        {activeTab === 'user-dashboard' && (
          <UserDashboardPage vpsData={vpsData} stats={stats} chartData={chartData} lastUpdated={lastUpdated} />
        )}
        {activeTab === 'admin-dashboard' && (
          <DashboardPage stats={stats} onCreateVps={() => setActiveTab('create-vps')} />
        )}
        {activeTab === 'my-vps' && (
          <MyVpsView vpsData={vpsData} onRefresh={fetchVpsData} onOpenConsole={setActiveConsoleVps} />
        )}
        {activeTab === 'create-vps' && (
          <CreateVpsPage onCreated={(vps) => {
             // Switch to my-vps view
             setActiveTab('my-vps');
             // Open the console immediately for the new VPS
             setActiveConsoleVps(vps);
             // Refresh list
             fetchVpsData();
          }} />
        )}
        {activeTab === 'profile' && (
          <ProfilePage />
        )}

      </div>
      
      {activeConsoleVps && (
        <VpsConsoleModal 
          vps={activeConsoleVps} 
          onClose={() => setActiveConsoleVps(null)} 
        />
      )}
    </div>
  );
}



function VpsConsoleModal({ vps, onClose }: { vps: VPS, onClose: () => void }) {
  const [logs, setLogs] = useState<any[]>([]);
  
  useEffect(() => {
    // Connect to real SSE stream
    const eventSource = new EventSource(`/api/vps/${vps.id}/console/stream`);
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setLogs(prev => [...prev, data].sort((a, b) => {
           // Sort by timestamp if available, else just append
           const timeA = a.timestamp?.seconds || 0;
           const timeB = b.timestamp?.seconds || 0;
           return timeA - timeB;
        }));
      } catch (err) {
        console.error('Failed to parse SSE data', err);
      }
    };
    
    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
      // Optional: don't close eventSource automatically so it attempts to reconnect
    };

    return () => {
      eventSource.close();
    };
  }, [vps]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1e1e1e] w-full max-w-4xl h-[600px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-4 py-3 bg-[#2d2d2d] border-b border-[#404040]">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-slate-300" />
            <span className="text-sm font-semibold text-slate-200 font-mono">{vps.name} ~ Provisioning Logs</span>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Live
            </span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white transition-colors rounded hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 p-4 overflow-y-auto font-mono text-[13px] leading-relaxed text-slate-300 flex flex-col">
          <div className="flex flex-col gap-1">
            {logs.length === 0 && <div className="text-slate-500">Waiting for logs...</div>}
            {logs.map((log, i) => {
              const isError = log.level === 'error';
              const isWarning = log.level === 'warning';
              
              // Format time if timestamp exists
              let timeString = '';
              if (log.timestamp && log.timestamp.seconds) {
                 const d = new Date(log.timestamp.seconds * 1000);
                 timeString = `[${d.toTimeString().split(' ')[0]}] `;
              }

              return (
                <div key={log.id || i} className={cn("break-all whitespace-pre-wrap", isError ? "text-rose-400" : isWarning ? "text-amber-400" : "text-slate-300")}>
                  <span className="text-slate-500">{timeString}</span>
                  {log.message}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MyVpsView({ vpsData, onRefresh, onOpenConsole }: { vpsData: VPS[], onRefresh: () => void, onOpenConsole: (vps: VPS) => void }) {
  const handleManage = (id: string | number, name: string) => {
    window.alert(`🔧 Managing VPS: ${name} (ID: ${id})\n\nThis would open the management panel for this VPS.`);
  };

  const handleView = (id: string | number) => {
    window.alert(`👁️ Viewing details for VPS ID: ${id}`);
  };

  const handleDelete = async (id: string | number, name: string) => {
    if (window.confirm(`⚠️ Are you sure you want to delete VPS "${name}"?`)) {
      try {
        const res = await fetch(`/api/vps/${id}`, { method: 'DELETE' });
        if (res.ok) {
          window.alert(`🗑️ VPS "${name}" (ID: ${id}) has been deleted.`);
          onRefresh();
        } else {
          window.alert('❌ Failed to delete VPS.');
        }
      } catch (err) {
        console.error('Error deleting VPS:', err);
      }
    }
  };

  return (
    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] rounded-3xl overflow-hidden flex flex-col w-full">
      <div className="px-6 lg:px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <Server className="w-4 h-4 text-slate-400" />
          My VPS Instances
        </h2>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          {vpsData.length} total
        </span>
      </div>

      {vpsData.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 text-center">
          <Server className="w-16 h-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-bold text-slate-900 mb-1">No VPS instances</h3>
          <p className="text-slate-500 text-sm">Create your first VPS to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 bg-white">
              <tr>
                <th className="px-6 lg:px-8 py-4">VPS</th>
                <th className="px-6 py-4">IP Address</th>
                <th className="px-6 py-4">Specs</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 lg:px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              {vpsData.map((vps) => {
                const isRunning = vps.status === 'running';
                const isStop = vps.status === 'stop';
                
                const statusBgColor = isRunning ? 'bg-emerald-500' : isStop ? 'bg-red-500' : 'bg-amber-500';
                const statusLabelClass = isRunning ? 'bg-emerald-50 text-emerald-600' : isStop ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600';
                const displayStatus = vps.status.toUpperCase();

                return (
                  <tr key={vps.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 lg:px-8 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{vps.name}</span>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {vps.os}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-slate-500 text-xs">{vps.ip}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-3 text-[13px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <CircuitBoard className="w-3.5 h-3.5 text-slate-400" /> {vps.ram} GB
                        </span>
                        <span className="flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-slate-400" /> {vps.cpu} vCPU
                        </span>
                        <span className="flex items-center gap-1">
                          <Database className="w-3.5 h-3.5 text-slate-400" /> {vps.disk} GB
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold w-fit", statusLabelClass)}>
                        <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", statusBgColor)}></div>
                        {displayStatus}
                      </span>
                    </td>
                    <td className="px-6 lg:px-8 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {isRunning && (
                          <>
                            <button 
                              onClick={() => onOpenConsole(vps)}
                              className="text-slate-500 hover:text-slate-900 p-2 rounded-full hover:bg-slate-100 transition-all"
                              title="VPS Console"
                            >
                              <Terminal className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => window.alert(`🔌 Power cycling VPS: ${vps.name}`)}
                              className="text-amber-500 hover:text-amber-600 p-2 rounded-full hover:bg-amber-50 transition-all"
                              title="Power Cycle"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => window.alert(`📸 Taking snapshot of VPS: ${vps.name}`)}
                              className="text-indigo-500 hover:text-indigo-600 p-2 rounded-full hover:bg-indigo-50 transition-all"
                              title="Snapshot"
                            >
                              <Camera className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => handleManage(vps.id, vps.name)}
                          className="flex items-center gap-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow-md"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" /> Manage
                        </button>
                        <button 
                          onClick={() => handleView(vps.id)}
                          className="text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-all"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(vps.id, vps.name)}
                          className="text-rose-400 hover:text-rose-600 p-2 rounded-full hover:bg-rose-50 transition-all"
                          title="Delete VPS"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export const StatCard: React.FC<{ label: string, value: string | number, unit?: string, subtext: string }> = ({ label, value, unit, subtext }) => {
  return (
    <div className="bg-white border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] rounded-3xl p-5 lg:p-6 transition-colors hover:border-slate-300 flex flex-col">
      <div className="text-slate-400 text-xs font-bold uppercase mb-2">
        {label}
      </div>
      <div className="text-3xl font-black text-slate-900 flex items-baseline">
        {value}
        {unit && <span className="text-lg font-normal text-slate-400 ml-1">{unit}</span>}
      </div>
      <div className="text-xs text-slate-400 mt-1 font-medium">
        {subtext}
      </div>
    </div>
  );
}

export const VpsRow: React.FC<{ vps: VPS }> = ({ vps }) => {
  const isRunning = vps.status === 'running';
  const isStop = vps.status === 'stop';
  
  const statusBgColor = isRunning ? 'bg-emerald-500' : isStop ? 'bg-red-500' : 'bg-amber-500';
  const statusLabelClass = isRunning ? 'bg-emerald-50 text-emerald-600' : isStop ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600';
  
  const displayStatus = vps.status.toUpperCase();
  const detailStatus = isRunning ? 'Active' : isStop ? 'Offline' : 'Limited';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center px-6 lg:px-8 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors gap-3 sm:gap-0">
      <div className="w-full sm:w-1/3 flex flex-col">
        <div className="font-bold text-slate-900">{vps.name}</div>
        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
          <Tag className="w-3 h-3 text-slate-300" /> {detailStatus}
        </div>
      </div>
      
      <div className="w-full sm:w-1/4 flex items-center">
        <span className={cn("flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold w-fit", statusLabelClass)}>
          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", statusBgColor)}></div>
          {displayStatus}
        </span>
      </div>

      <div className="w-full sm:w-5/12 flex flex-wrap items-center gap-4 text-sm text-slate-500 font-medium">
        <span className="flex items-center gap-1.5">
          <CircuitBoard className="w-4 h-4 text-slate-400" /> {vps.ram} GB
        </span>
        <span className="flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-slate-400" /> {vps.cpu} vCPU
        </span>
        <span className="flex items-center gap-1.5">
          <Database className="w-4 h-4 text-slate-400" /> {vps.disk} GB
        </span>
      </div>
    </div>
  );
}