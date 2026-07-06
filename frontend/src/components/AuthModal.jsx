import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onLoginSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);

  // Shared fields
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);

  // Login-only
  const [rememberMe, setRememberMe] = useState(false);

  // Register-only
  const [name, setName]               = useState('');
  const [confirmPwd, setConfirmPwd]   = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // Feedback
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // ── localStorage helpers ────────────────────────────────────────────────────
  const DEFAULT_USER = {
    id: 'user-alex',
    name: 'Alex Thompson',
    email: 'alex.thompson@design.io',
    password: 'password123',
    role: 'Senior Product Designer',
    skills: ['React', 'Tailwind CSS', 'Figma', 'TypeScript'],
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPnTN2rW5-kyEi_wF0ucdXWklQ1ItP3HWFxWTe8Ahu7zBbv7S7eRSJojUlC4cg1uey2bz14Opxmxp4_TPNZ9E_Uccd9d08vlyCp3HU0Z02ZuW0SbZ9IAfLFyCpmywrSzxpCgHSD_ZgRhfwQa93ONHeoVsMdV5xhBExcisB6-7RO-4_uoJNk3NlGmYxoi_ZCp1yRb5VQmoEAgtIk-zZDWCxdx_oYW8I7OzA9qLFmRnCmNaxB4oxky0',
  };

  const getAccounts = () => {
    try {
      const stored = localStorage.getItem('jobmatch_accounts');
      if (stored) return JSON.parse(stored);
    } catch {}
    localStorage.setItem('jobmatch_accounts', JSON.stringify([DEFAULT_USER]));
    return [DEFAULT_USER];
  };

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
    setName('');
    setConfirmPwd('');
  };

  // ── Login ───────────────────────────────────────────────────────────────────
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    const accounts = getAccounts();
    const user = accounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
    );
    if (!user) {
      setError('Incorrect email or password.');
      return;
    }
    setLoading(true);
    setSuccess(`Welcome back, ${user.name}!`);
    setTimeout(() => { onLoginSuccess(user); onClose(); setLoading(false); }, 900);
  };

  // ── Register ────────────────────────────────────────────────────────────────
  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Full name is required.'); return; }
    if (!email.trim() || !email.includes('@')) { setError('Enter a valid email address.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirmPwd) { setError('Passwords do not match.'); return; }

    const accounts = getAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) {
      setError('An account with this email already exists.');
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      password,
      role: '',
      skills: [],
      avatarUrl: DEFAULT_USER.avatarUrl,
    };
    localStorage.setItem('jobmatch_accounts', JSON.stringify([...accounts, newUser]));
    setLoading(true);
    setSuccess('Account created! Taking you to your dashboard…');
    setTimeout(() => { onLoginSuccess(newUser); onClose(); setLoading(false); }, 900);
  };

  // ── Shared input class ──────────────────────────────────────────────────────
  const inputCls = 'w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-8">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">J</div>
            <span className="font-bold text-gray-900">JobMatch AI</span>
          </div>

          {/* Mode switcher */}
          <div className="flex border border-gray-200 rounded-lg p-1 mb-6 bg-gray-50">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
                  mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Feedback */}
          {error && (
            <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 px-3 py-2.5 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {success}
            </div>
          )}

          {/* ── LOGIN FORM ── */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`${inputCls} pl-9`}
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  <button type="button" className="text-xs text-blue-600 hover:underline">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputCls} pl-9 pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                />
                <label htmlFor="remember" className="text-sm text-gray-600">Remember me</label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                {loading ? 'Signing in…' : <>Sign In <ArrowRight className="w-4 h-4" /></>}
              </button>

              <p className="text-center text-xs text-gray-400">
                Demo: <span className="text-gray-600 font-medium">alex.thompson@design.io</span> / <span className="text-gray-600 font-medium">password123</span>
              </p>
            </form>
          )}

          {/* ── REGISTER FORM ── */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Smith"
                    className={`${inputCls} pl-9`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`${inputCls} pl-9`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className={`${inputCls} pl-9 pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Repeat password"
                    className={`${inputCls} pl-9 pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                {loading ? 'Creating account…' : <>Create Account <ArrowRight className="w-4 h-4" /></>}
              </button>

              <p className="text-center text-xs text-gray-500">
                By creating an account you agree to our{' '}
                <button type="button" className="text-blue-600 hover:underline">Terms of Service</button>.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
