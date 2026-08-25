import React, { useState } from 'react';
import { Server, Mail, Lock, User, ShieldCheck, UserPlus, Info, LogIn } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AuthPageProps {
  onLogin: () => void;
}

export function AuthPage({ onLogin }: AuthPageProps) {
  const [view, setView] = useState<'login' | 'register'>('login');
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('admin@svm.com');
  const [loginPassword, setLoginPassword] = useState('password');
  
  // Register State
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      alert('⚠️ Please fill in both email and password.');
      return;
    }

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        onLogin();
      } else {
        alert(`❌ ${data.message || 'Invalid credentials'}`);
      }
    } catch (err) {
      alert('❌ Network error during login');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!regUsername || !regEmail || !regPassword || !regConfirm) {
      alert('⚠️ Please fill in all fields.');
      return;
    }

    if (regPassword.length < 6) {
      alert('⚠️ Password must be at least 6 characters.');
      return;
    }

    if (regPassword !== regConfirm) {
      alert('❌ Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        alert(`✅ Account created for ${regUsername}!\n\nRedirecting to login...`);
        setView('login');
        setLoginEmail(regEmail);
        setLoginPassword('');
      } else {
        alert(`❌ ${data.message || 'Registration failed'}`);
      }
    } catch (err) {
      alert('❌ Network error during registration');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] flex items-center justify-center p-6 font-sans text-slate-900">
      <div className="w-full max-w-[440px]">
        <div className="bg-white rounded-[32px] p-9 md:p-11 shadow-[0_20px_60px_rgba(0,20,50,0.08)] border border-slate-100 transition-all duration-200">
          
          {/* Brand */}
          <div className="flex items-center justify-center gap-2.5 text-[26px] font-bold text-[#0b1a33] mb-2">
            <Server className="w-7 h-7 text-blue-500" />
            SVM Panel
          </div>
          <p className="text-center text-[#7b8ea8] text-[15px] font-medium mb-8">
            Manage your servers from anywhere
          </p>

          {/* Tabs */}
          <div className="flex bg-[#f9faff] rounded-full p-1 border border-[#eef2f8] mb-7">
            <button
              onClick={() => setView('login')}
              className={cn(
                "flex-1 py-2.5 text-center font-semibold text-[15px] rounded-full transition-all duration-200",
                view === 'login'
                  ? "bg-white text-[#0b1a33] shadow-[0_4px_12px_rgba(0,0,0,0.02)] border border-[#eef2f8]"
                  : "text-[#5b6f8e] hover:text-[#0b1a33] border border-transparent bg-transparent"
              )}
            >
              Login
            </button>
            <button
              onClick={() => setView('register')}
              className={cn(
                "flex-1 py-2.5 text-center font-semibold text-[15px] rounded-full transition-all duration-200",
                view === 'register'
                  ? "bg-white text-[#0b1a33] shadow-[0_4px_12px_rgba(0,0,0,0.02)] border border-[#eef2f8]"
                  : "text-[#5b6f8e] hover:text-[#0b1a33] border border-transparent bg-transparent"
              )}
            >
              Register
            </button>
          </div>

          {/* Forms */}
          <div className="relative">
            {/* LOGIN FORM */}
            {view === 'login' && (
              <form onSubmit={handleLogin} className="flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Email or Username</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <Mail className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="text"
                      placeholder="admin@svm.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Password</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <Lock className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[14px] mt-1 mb-0.5">
                  <label className="flex items-center gap-2 text-[#5b6f8e] cursor-pointer font-medium hover:text-[#0b1a33] transition-colors">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer" />
                    Remember me
                  </label>
                  <a href="#" className="text-blue-600 font-semibold hover:underline">Forgot password?</a>
                </div>

                <button type="submit" className="w-full py-3.5 bg-blue-600 text-white font-semibold text-[16px] rounded-full flex items-center justify-center gap-2.5 hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-[0_8px_24px_rgba(37,99,235,0.25)] active:translate-y-0 transition-all duration-200 mt-1">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </button>

                <div className="text-center text-[14px] text-[#5b6f8e] mt-1.5 font-medium">
                  Don't have an account? <button type="button" onClick={() => setView('register')} className="text-blue-600 font-semibold hover:underline">Create one</button>
                </div>

                <div className="bg-[#f9faff] border border-dashed border-[#dce3ed] rounded-xl p-3 text-[13px] text-[#5b6f8e] text-center leading-relaxed mt-2">
                  <Info className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5 text-blue-500" />
                  Demo: use <code className="bg-[#eef2ff] text-blue-600 font-bold px-1.5 py-0.5 rounded-md text-[12px]">admin@svm.com</code> / <code className="bg-[#eef2ff] text-blue-600 font-bold px-1.5 py-0.5 rounded-md text-[12px]">password</code>
                </div>
              </form>
            )}

            {/* REGISTER FORM */}
            {view === 'register' && (
              <form onSubmit={handleRegister} className="flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Username</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <User className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="text"
                      placeholder="johndoe"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Email address</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <Mail className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="email"
                      placeholder="john@svm.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Password</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <Lock className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="password"
                      placeholder="Create a strong password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-medium text-slate-800">Confirm Password</label>
                  <div className="flex items-center bg-[#f9faff] border border-[#eef2f8] rounded-2xl px-4 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
                    <ShieldCheck className="w-4 h-4 text-[#9aaec9] mr-3 shrink-0" />
                    <input
                      type="password"
                      placeholder="Confirm your password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      className="w-full py-3.5 bg-transparent text-[15px] text-[#0b1a33] placeholder:text-[#b0c3db] placeholder:font-medium outline-none"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full py-3.5 bg-blue-600 text-white font-semibold text-[16px] rounded-full flex items-center justify-center gap-2.5 hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-[0_8px_24px_rgba(37,99,235,0.25)] active:translate-y-0 transition-all duration-200 mt-3">
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </button>

                <div className="text-center text-[14px] text-[#5b6f8e] mt-1.5 font-medium">
                  Already have an account? <button type="button" onClick={() => setView('login')} className="text-blue-600 font-semibold hover:underline">Sign in</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
