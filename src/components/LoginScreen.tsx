import React, { useState } from 'react';
import { AppUser } from '../types/cadbury';

interface LoginScreenProps {
  users: AppUser[];
  onLogin: (user: AppUser) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLogin }) => {
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoggingIn(true);

    const cleanUsername = usernameInput.trim().toLowerCase();
    const cleanPassword = passwordInput.trim();

    if (!cleanUsername || !cleanPassword) {
      setErrorMsg('कृपया User ID और Password दोनों दर्ज करें।');
      setIsLoggingIn(false);
      return;
    }

    // 1. Try server auth endpoint
    try {
      const res = await fetch('/api/cadbury/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUsername, password: cleanPassword })
      });
      const data = await res.json();
      if (data.success && data.user) {
        onLogin(data.user);
        setIsLoggingIn(false);
        return;
      } else if (data.message) {
        setErrorMsg(data.message);
        setIsLoggingIn(false);
        return;
      }
    } catch (err) {
      // Fallback local check
    }

    // 2. Local fallback check
    const foundUser = users.find(u => u.username.toLowerCase() === cleanUsername);
    if (!foundUser) {
      setErrorMsg(`User ID "${usernameInput}" नहीं मिला। कृपया सही User ID डालें।`);
      setIsLoggingIn(false);
      return;
    }

    if (foundUser.status === 'Inactive') {
      setErrorMsg('⚠️ आपका अकाउंट निष्क्रिय (Inactive / Disabled) है। कृपया डिस्ट्रीब्यूटर एडमिन से संपर्क करें।');
      setIsLoggingIn(false);
      return;
    }

    const expectedPass = foundUser.password || (foundUser.username === 'admin' ? '88283671' : 'cadbury123');
    if (expectedPass !== cleanPassword) {
      setErrorMsg('⚠️ गलत पासवर्ड! कृपया सही पासवर्ड दर्ज करें।');
      setIsLoggingIn(false);
      return;
    }

    onLogin(foundUser);
    setIsLoggingIn(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cadbury-900 rounded-full blur-3xl opacity-60"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-600 rounded-full blur-3xl opacity-30"></div>

      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-amber-600 text-cadbury-950 flex items-center justify-center text-3xl font-black mx-auto shadow-lg">
            <i className="fa-solid fa-candy-cane"></i>
          </div>
          <h1 className="text-2xl font-black text-cadbury-950 tracking-tight">
            CADBURY DISTRIBUTOR & LOGISTICS
          </h1>
          <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
            Distributor Management System: Goods Tracking, Vehicle GPS, Loader Operations & Secure Staff Portals
          </p>
        </div>

        {/* Security Shield Indicator */}
        <div className="p-3 bg-purple-50/80 rounded-2xl border border-purple-200 flex items-center justify-between text-xs text-purple-950">
          <div className="flex items-center gap-2 font-bold">
            <i className="fa-solid fa-shield-halved text-purple-700 text-sm"></i>
            <span>सुरक्षित लॉगिन (Secure Login)</span>
          </div>
          <span className="text-[10px] text-purple-700 font-semibold bg-purple-100 px-2 py-0.5 rounded-full">
            Admin & Staff Portal
          </span>
        </div>

        {/* Login Form (100% Blank, No Autofill, No Exposed Staff List) */}
        <form onSubmit={handleManualLogin} autoComplete="off" className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl font-bold flex items-center gap-2 animate-shake">
              <i className="fa-solid fa-circle-exclamation text-sm flex-shrink-0"></i>
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              यूजर आईडी (User ID)
            </label>
            <div className="relative">
              <i className="fa-solid fa-user absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type="text"
                name="cadbury_user_id"
                autoComplete="off"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="अपना User ID लिखें"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-cadbury-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700 block">पासवर्ड (Password)</label>
              <span className="text-[10px] text-slate-400">अपना पासवर्ड डालें</span>
            </div>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                name="cadbury_user_pass"
                autoComplete="new-password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="पासवर्ड डालें"
                className="w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-cadbury-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                title={showPassword ? 'पासवर्ड छिपाएं' : 'पासवर्ड देखें'}
              >
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3 bg-cadbury-950 hover:bg-cadbury-900 text-white font-black text-sm rounded-xl shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isLoggingIn ? (
              <i className="fa-solid fa-spinner fa-spin"></i>
            ) : (
              <i className="fa-solid fa-right-to-bracket text-gold-400"></i>
            )}
            <span>{isLoggingIn ? 'प्रमाणीकरण हो रहा है...' : 'सुरक्षित लॉगिन (Login)'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
