import React, { useState } from 'react';
import { 
  Server, Box, Cpu, Info, User, Network, Tag, Pen, Monitor, Settings,
  MemoryStick, Keyboard, Gauge, Database, HardDrive, Play, Undo, Terminal, Copy, Check, PlusCircle, CircleUser, RefreshCw
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const OS_OPTIONS = [
  { value: 'ubuntu:24.04', label: 'Ubuntu 24.04 LTS', lxc: 'ubuntu:24.04', kvm: 'ubuntu24.04' },
  { value: 'ubuntu:22.04', label: 'Ubuntu 22.04 LTS', lxc: 'ubuntu:22.04', kvm: 'ubuntu22.04' },
  { value: 'ubuntu:20.04', label: 'Ubuntu 20.04 LTS', lxc: 'ubuntu:20.04', kvm: 'ubuntu20.04' },
  { value: 'ubuntu:18.04', label: 'Ubuntu 18.04 LTS', lxc: 'ubuntu:18.04', kvm: 'ubuntu18.04' },
  { value: 'debian:12', label: 'Debian 12 (Bookworm)', lxc: 'debian:12', kvm: 'debian12' },
  { value: 'debian:11', label: 'Debian 11 (Bullseye)', lxc: 'debian:11', kvm: 'debian11' },
  { value: 'debian:10', label: 'Debian 10 (Buster)', lxc: 'debian:10', kvm: 'debian10' },
  { value: 'alpine:3.19', label: 'Alpine 3.19', lxc: 'alpine:3.19', kvm: 'alpine3.19' },
  { value: 'centos:9', label: 'CentOS 9', lxc: 'centos:9', kvm: 'centos9' },
  { value: 'rhel9', label: 'RHEL 9', lxc: 'rhel:9', kvm: 'rhel9' },
];

export function CreateVpsPage({ onCreated }: { onCreated?: (vps: any) => void }) {
  const [currentType, setCurrentType] = useState<'lxc' | 'kvm'>('lxc');
  const [vpsUser, setVpsUser] = useState('admin');
  const [node, setNode] = useState('US-West-02');
  const [vpsName, setVpsName] = useState('petro');
  const [osValue, setOsValue] = useState('ubuntu:24.04');
  const [ram, setRam] = useState<number | string>(8);
  const [cpu, setCpu] = useState<number | string>(2);
  const [disk, setDisk] = useState<number | string>(50);

  const [command, setCommand] = useState('');
  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!vpsName) {
      alert('⚠️ Please enter a VPS name.');
      return;
    }
    if (!/^[a-z0-9-]+$/.test(vpsName)) {
      alert('⚠️ VPS name must contain only lowercase letters, numbers, and hyphens.');
      return;
    }

    const ramNum = typeof ram === 'string' ? parseInt(ram) : ram;
    const cpuNum = typeof cpu === 'string' ? parseInt(cpu) : cpu;
    const diskNum = typeof disk === 'string' ? parseInt(disk) : disk;

    if (!ramNum || ramNum < 1 || ramNum > 256) {
      alert('⚠️ RAM must be between 1 and 256 GB.');
      return;
    }
    if (!cpuNum || cpuNum < 1 || cpuNum > 64) {
      alert('⚠️ CPU cores must be between 1 and 64.');
      return;
    }
    if (!diskNum || diskNum < 1 || diskNum > 2000) {
      alert('⚠️ Disk size must be between 1 and 2000 GB.');
      return;
    }

    const selectedOs = OS_OPTIONS.find(o => o.value === osValue)!;

    setIsCreating(true);
    try {
      const response = await fetch('/api/vps/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: vpsName,
          os: selectedOs.value,
          ram: ramNum,
          cpu: cpuNum,
          disk: diskNum,
          type: currentType,
          node,
          user: vpsUser
        })
      });
      
      const data = await response.json();
      if (data.success && onCreated) {
        onCreated({
          id: data.vpsId,
          name: vpsName,
          ip: 'Pending',
          ram: ramNum,
          cpu: cpuNum,
          disk: diskNum,
          status: 'creating',
          os: selectedOs.value
        });
      } else {
        alert('❌ Failed to create VPS: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error(err);
      alert('❌ Failed to communicate with server.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleReset = () => {
    setCommand('');
    setVpsName('petro');
    setRam(8);
    setCpu(2);
    setDisk(50);
    setVpsUser('admin');
    setNode('US-West-02');
    setCurrentType('lxc');
  };

  const handleCopy = () => {
    if (command) {
      navigator.clipboard.writeText(command).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => {
        alert('Copy manually: select and press Ctrl+C');
      });
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-[1000px] mx-auto">
      
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
          <PlusCircle className="w-6 h-6 text-blue-500" />
          Create New VPS
          <span className="text-sm text-slate-500 font-normal hidden md:inline-block">— type any value using your keyboard</span>
        </h2>
      </div>

      <div className="bg-white rounded-[20px] border border-slate-200 p-6 md:p-9 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
        
        {/* Tabs */}
        <div className="flex flex-col md:flex-row bg-transparent md:bg-slate-50 md:rounded-full md:p-1 md:border border-slate-200 mb-6 gap-1.5 md:gap-0">
          <button 
            type="button"
            onClick={() => setCurrentType('lxc')}
            className={cn(
              "flex-1 py-2.5 text-center font-semibold text-[15px] rounded-xl md:rounded-full transition-all flex items-center justify-center gap-2 border md:border-none",
              currentType === 'lxc' 
                ? "bg-white text-slate-900 shadow-sm border-blue-500 md:shadow-[0_4px_12px_rgba(0,0,0,0.02)]" 
                : "text-slate-500 bg-slate-50 md:bg-transparent border-slate-200 hover:text-slate-900"
            )}
          >
            <Box className="w-[18px] h-[18px]" /> LXC
          </button>
          <button 
            type="button"
            onClick={() => setCurrentType('kvm')}
            className={cn(
              "flex-1 py-2.5 text-center font-semibold text-[15px] rounded-xl md:rounded-full transition-all flex items-center justify-center gap-2 border md:border-none",
              currentType === 'kvm' 
                ? "bg-white text-slate-900 shadow-sm border-blue-500 md:shadow-[0_4px_12px_rgba(0,0,0,0.02)]" 
                : "text-slate-500 bg-slate-50 md:bg-transparent border-slate-200 hover:text-slate-900"
            )}
          >
            <Cpu className="w-[18px] h-[18px]" /> KVM
          </button>
        </div>

        {/* Selected type indicator */}
        <div className="mb-5 text-[14px] text-slate-600 flex items-center gap-2">
          <Info className="w-4 h-4" />
          Currently creating: 
          <span className={cn(
            "inline-block px-3.5 py-1 rounded-full text-[13px] font-semibold ml-1.5",
            currentType === 'lxc' ? "bg-green-100 text-green-700" : "bg-indigo-50 text-blue-600"
          )}>
            {currentType === 'lxc' ? 'LXC Container' : 'KVM Virtual Machine'}
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
            
            {/* User */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                <User className="w-4 h-4 text-slate-500" /> User
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <CircleUser className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <select 
                  value={vpsUser}
                  onChange={e => setVpsUser(e.target.value)}
                  className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none cursor-pointer appearance-none"
                >
                  <option value="john">John Doe</option>
                  <option value="jane">Jane Smith</option>
                  <option value="mike">Mike Johnson</option>
                  <option value="sarah">Sarah Lee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Node */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                <Network className="w-4 h-4 text-slate-500" /> Node
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <Server className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <select 
                  value={node}
                  onChange={e => setNode(e.target.value)}
                  className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none cursor-pointer appearance-none"
                >
                  <option value="US-East-01">US-East-01</option>
                  <option value="US-East-02">US-East-02</option>
                  <option value="EU-West-01">EU-West-01</option>
                  <option value="AP-South-01">AP-South-01</option>
                  <option value="US-West-02">US-West-02</option>
                </select>
              </div>
            </div>

            {/* VPS Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-slate-500" /> VPS Name
              </label>
              <div className="flex items-center bg-slate-50 border-2 border-slate-100 rounded-xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12),0_0_0_8px_rgba(59,130,246,0.04)] transition-all">
                <Pen className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <input 
                  type="text" 
                  value={vpsName}
                  onChange={e => setVpsName(e.target.value)}
                  placeholder="e.g., my-vps-01"
                  className="w-full py-2.5 bg-transparent text-[16px] font-semibold text-slate-900 outline-none focus:text-blue-700"
                />
              </div>
              <span className="text-[12px] text-slate-500 mt-0.5">Lowercase letters, numbers, and hyphens only.</span>
            </div>

            {/* OS Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-slate-500" /> Operating System
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <Settings className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <select 
                  value={osValue}
                  onChange={e => setOsValue(e.target.value)}
                  className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none cursor-pointer appearance-none"
                >
                  {OS_OPTIONS.map(os => (
                    <option key={os.value} value={os.value}>{os.label}</option>
                  ))}
                </select>
              </div>
              <span className="text-[12px] text-slate-500 mt-0.5">Select an operating system for your VPS.</span>
            </div>

            {/* RAM */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5 flex-wrap">
                <MemoryStick className="w-4 h-4 text-slate-500" /> RAM
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium ml-1.5">
                  <Keyboard className="w-3 h-3" /> type any number
                </span>
              </label>
              <div className="flex items-center bg-slate-50 border-2 border-slate-100 rounded-xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12),0_0_0_8px_rgba(59,130,246,0.04)] transition-all">
                <Gauge className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <input 
                  type="number" 
                  value={ram}
                  onChange={e => setRam(e.target.value)}
                  min="1" max="256" step="1"
                  className="w-full py-2.5 bg-transparent text-[16px] font-semibold text-slate-900 outline-none focus:text-blue-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-[14px] font-medium text-slate-500 shrink-0 pl-1">GB</span>
              </div>
              <span className="text-[12px] text-slate-500 mt-0.5">
                {currentType === 'lxc' ? 'LXC: memory limit (GiB)' : 'KVM: allocated memory (MiB × 1024)'}
              </span>
            </div>

            {/* CPU */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5 flex-wrap">
                <Cpu className="w-4 h-4 text-slate-500" /> CPU Cores
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium ml-1.5">
                  <Keyboard className="w-3 h-3" /> type any number
                </span>
              </label>
              <div className="flex items-center bg-slate-50 border-2 border-slate-100 rounded-xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12),0_0_0_8px_rgba(59,130,246,0.04)] transition-all">
                <Cpu className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <input 
                  type="number" 
                  value={cpu}
                  onChange={e => setCpu(e.target.value)}
                  min="1" max="64" step="1"
                  className="w-full py-2.5 bg-transparent text-[16px] font-semibold text-slate-900 outline-none focus:text-blue-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-[14px] font-medium text-slate-500 shrink-0 pl-1">cores</span>
              </div>
              <span className="text-[12px] text-slate-500 mt-0.5">
                {currentType === 'lxc' ? 'LXC: limits.cpu' : 'KVM: --vcpus'}
              </span>
            </div>

            {/* DISK */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-sm font-medium text-slate-800 flex items-center gap-1.5 flex-wrap">
                <Database className="w-4 h-4 text-slate-500" /> Disk Size
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium ml-1.5">
                  <Keyboard className="w-3 h-3" /> type any number
                </span>
              </label>
              <div className="flex items-center bg-slate-50 border-2 border-slate-100 rounded-xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12),0_0_0_8px_rgba(59,130,246,0.04)] transition-all">
                <HardDrive className="w-[18px] h-[18px] text-slate-400 mr-2.5 shrink-0" />
                <input 
                  type="number" 
                  value={disk}
                  onChange={e => setDisk(e.target.value)}
                  min="1" max="2000" step="1"
                  className="w-full py-2.5 bg-transparent text-[16px] font-semibold text-slate-900 outline-none focus:text-blue-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-[14px] font-medium text-slate-500 shrink-0 pl-1">GB</span>
              </div>
              <span className="text-[12px] text-slate-500 mt-0.5">
                {currentType === 'lxc' ? 'LXC: root device size (GiB)' : 'KVM: disk image size (GB)'}
              </span>
            </div>

          </div>

          <div className="flex flex-wrap gap-3 mt-8 pt-7 border-t border-slate-200">
            <button type="submit" disabled={isCreating} className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 bg-blue-600 text-white font-semibold text-[15px] rounded-full hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-[0_6px_20px_rgba(37,99,235,0.25)] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {isCreating ? <RefreshCw className="w-[18px] h-[18px] animate-spin" /> : <Play className="w-[18px] h-[18px]" />}
              {isCreating ? 'Creating VPS...' : 'Create VPS'}
            </button>
            <button type="button" onClick={handleReset} disabled={isCreating} className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 bg-transparent text-slate-600 font-semibold text-[15px] rounded-full border border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50">
              <Undo className="w-[18px] h-[18px]" /> Reset
            </button>
          </div>
        </form>

        {command && (
          <div className="mt-8 bg-slate-900 rounded-[14px] p-5 md:p-[18px_22px] overflow-x-auto animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-[12px] uppercase tracking-[0.5px] font-semibold flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> Generated Command
              </span>
              <button 
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white rounded-lg text-[12px] transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="text-slate-200 font-mono text-[13px] md:text-[14px] whitespace-pre-wrap break-all m-0 leading-relaxed">
              {command}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}
