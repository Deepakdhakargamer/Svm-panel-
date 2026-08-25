import React, { useState } from 'react';
import { 
  Camera, 
  ShieldHalf, 
  IdCard, 
  UserPen, 
  User, 
  AtSign, 
  Mail, 
  Globe, 
  Lock, 
  Key, 
  ShieldCheck, 
  TriangleAlert, 
  Trash2,
  Save,
  Undo
} from 'lucide-react';

export function ProfilePage() {
  const [fullName, setFullName] = useState('Admin User');
  const [email, setEmail] = useState('admin@svm.com');
  const [timezone, setTimezone] = useState('UTC-5');
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) {
      alert('⚠️ Name and Email are required.');
      return;
    }
    alert('✅ Profile updated successfully!');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('⚠️ Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 8) {
      alert('⚠️ New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('❌ Passwords do not match.');
      return;
    }
    alert('✅ Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleAvatarEdit = () => {
    alert('📸 Avatar upload dialog would open here.\n\nYou can replace with a file picker.');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('⚠️ This action is permanent! Are you sure you want to delete your account?')) {
      alert('Account deleted.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 animate-in fade-in duration-500">
      
      {/* ─── Sidebar ─── */}
      <aside className="bg-white rounded-[20px] border border-slate-200 p-8 text-center shadow-sm h-fit flex flex-col items-center">
        <div className="relative inline-block mb-4">
          <img 
            src="https://ui-avatars.com/api/?name=Admin+User&background=3b82f6&color=fff&size=120" 
            alt="Avatar" 
            className="w-[120px] h-[120px] rounded-full object-cover border-4 border-slate-50 bg-slate-100"
          />
          <button 
            onClick={handleAvatarEdit}
            title="Change photo"
            className="absolute bottom-1 right-1 bg-blue-600 text-white w-[34px] h-[34px] rounded-full flex items-center justify-center border-2 border-white cursor-pointer hover:bg-blue-700 hover:scale-105 transition-all shadow-sm"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Admin User</h3>
          <span className="inline-flex items-center gap-1.5 mt-1.5 px-4 py-1 rounded-full bg-indigo-50 text-blue-600 text-[13px] font-semibold">
            <ShieldHalf className="w-3.5 h-3.5" />
            Administrator
          </span>
          <div className="mt-3 text-[13px] text-slate-500 font-mono bg-slate-50 px-3 py-1.5 rounded-lg inline-flex items-center gap-2 border border-slate-100">
            <IdCard className="w-4 h-4" />
            ID: SVM‑10042
          </div>
        </div>
      </aside>

      {/* ─── Main ─── */}
      <main className="flex flex-col gap-6">
        
        {/* ─── Personal Info ─── */}
        <section className="bg-white rounded-[20px] border border-slate-200 p-7 md:p-8 shadow-sm">
          <div className="text-[17px] font-semibold text-slate-900 flex items-center gap-2.5 mb-6">
            <UserPen className="w-[18px] h-[18px] text-blue-500" />
            Personal Information
          </div>
          <form onSubmit={handleProfileSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fullName" className="text-sm font-medium text-slate-800">Full Name</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <User className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="text" 
                    id="fullName" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="username" className="text-sm font-medium text-slate-800">Username</label>
                <div className="flex items-center bg-slate-50 opacity-70 border border-slate-200 rounded-xl px-3.5">
                  <AtSign className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="text" 
                    id="username" 
                    value="admin" 
                    disabled 
                    className="w-full py-3 bg-transparent text-sm text-slate-500 outline-none cursor-not-allowed"
                  />
                  <span className="text-xs text-slate-400 pr-1 shrink-0">(read-only)</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-5 mb-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-medium text-slate-800">Email Address</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <Mail className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="email" 
                    id="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 mb-6">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="timezone" className="text-sm font-medium text-slate-800">Timezone</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <Globe className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <select 
                    id="timezone" 
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none cursor-pointer appearance-none"
                  >
                    <option value="UTC-8">UTC-8 (Pacific Time)</option>
                    <option value="UTC-5">UTC-5 (Eastern Time)</option>
                    <option value="UTC+0">UTC+0 (GMT)</option>
                    <option value="UTC+1">UTC+1 (CET)</option>
                    <option value="UTC+5:30">UTC+5:30 (IST)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-1.5">
              <button type="submit" className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-full hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-blue-600/20 transition-all">
                <Save className="w-4 h-4" /> Save Changes
              </button>
              <button type="reset" onClick={() => { setFullName('Admin User'); setEmail('admin@svm.com'); setTimezone('UTC-5'); }} className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-transparent text-slate-600 font-semibold text-sm rounded-full border border-slate-300 hover:bg-slate-50 transition-all">
                <Undo className="w-4 h-4" /> Reset
              </button>
            </div>
          </form>
        </section>

        {/* ─── Security / Change Password ─── */}
        <section className="bg-white rounded-[20px] border border-slate-200 p-7 md:p-8 shadow-sm">
          <div className="text-[17px] font-semibold text-slate-900 flex items-center gap-2.5 mb-6">
            <ShieldCheck className="w-[18px] h-[18px] text-blue-500" />
            Security &amp; Password
          </div>
          <form onSubmit={handlePasswordSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="currentPassword" className="text-sm font-medium text-slate-800">Current Password</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <Lock className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="password" 
                    id="currentPassword" 
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="newPassword" className="text-sm font-medium text-slate-800">New Password</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <Key className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="password" 
                    id="newPassword" 
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-5 mb-6">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-800">Confirm New Password</label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <ShieldCheck className="w-[15px] h-[15px] text-slate-400 mr-2.5" />
                  <input 
                    type="password" 
                    id="confirmPassword" 
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full py-3 bg-transparent text-sm text-slate-900 outline-none"
                  />
                </div>
                <span className="text-xs text-slate-500 mt-0.5">Password must be at least 8 characters.</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-1.5">
              <button type="submit" className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-full hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-blue-600/20 transition-all">
                <Key className="w-4 h-4" /> Update Password
              </button>
            </div>
          </form>
        </section>

        {/* ─── Danger Zone ─── */}
        <section className="bg-rose-50/50 rounded-[20px] border border-rose-200 p-7 md:p-8 shadow-sm">
          <div className="text-[17px] font-semibold text-rose-700 flex items-center gap-2.5 mb-6">
            <TriangleAlert className="w-[18px] h-[18px] text-rose-600" />
            Danger Zone
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <div className="font-semibold text-slate-900 text-[15px]">Delete Account</div>
              <div className="text-[13px] text-slate-500 mt-1">Permanently delete your account and all associated data.</div>
            </div>
            <button 
              onClick={handleDeleteAccount}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-2.5 bg-rose-100 text-rose-600 font-semibold text-sm rounded-full hover:bg-rose-600 hover:text-white transition-all shrink-0"
            >
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}
