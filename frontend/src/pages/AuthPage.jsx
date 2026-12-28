import { useState } from 'react';
import { Activity, ArrowRight, KeyRound, Mail, Lock, User, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { loginUser } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot' | 'reset'
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [suEmail, setSuEmail] = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suFullName, setSuFullName] = useState('');
  const [suAge, setSuAge] = useState(25);
  const [suBio, setSuBio] = useState('');

  // Forgot / Reset state
  const [fpEmail, setFpEmail] = useState('');
  const [devToken, setDevToken] = useState('');
  const [rpEmail, setRpEmail] = useState('');
  const [rpToken, setRpToken] = useState('');
  const [rpPassword, setRpPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.login(loginEmail, loginPassword);
      toast.success('Signed in successfully');
      loginUser(loginEmail);
    } catch (err) {
      toast.error(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.signup({
        email: suEmail,
        password: suPassword,
        full_name: suFullName,
        age: Number(suAge) || 0,
        bio: suBio,
      });
      toast.success('Account created. You can now sign in.');
      setLoginEmail(suEmail);
      setMode('login');
    } catch (err) {
      toast.error(err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.forgotPassword(fpEmail);
      toast.success(res.message || 'Reset token generated');
      setRpEmail(fpEmail);
      if (res.token) {
        setDevToken(res.token);
        setRpToken(res.token);
      }
      setMode('reset');
    } catch (err) {
      toast.error(err.message || 'Failed to generate reset token');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.resetPassword(rpEmail, rpToken, rpPassword);
      toast.success('Password updated. Please sign in.');
      setLoginEmail(rpEmail);
      setDevToken('');
      setMode('login');
    } catch (err) {
      toast.error(err.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid lg:grid-cols-5 glass-panel overflow-hidden">
        {/* Left Brand Panel */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-600/25 via-slate-900/90 to-slate-950 p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">ReviewSense</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl font-bold text-white leading-snug">
                Aspect-level intelligence from customer feedback.
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Analyze individual reviews or batch CSV/Excel datasets, inspect aspect-level sentiment scores, and refine predictions with active learning.
              </p>
            </div>
          </div>

          <div className="hidden lg:block pt-8 space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Single & Batch Aspect Sentiment</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              <span>Interactive Analytics & CSV Exports</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Human-in-the-Loop Active Learning</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-3 p-6 sm:p-8">
          {/* Mode Switcher */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950/60 border border-white/[0.08] rounded-xl mb-6">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'signup', label: 'Sign Up' },
              { id: 'forgot', label: 'Forgot Password' },
              { id: 'reset', label: 'Reset Password' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  mode === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white">Welcome back</h2>
                <p className="text-sm text-slate-400 mt-0.5">Sign in to your ReviewSense workspace</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  Forgot password?
                </button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Signing in...' : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white">Create account</h2>
                <p className="text-sm text-slate-400 mt-0.5">Start analyzing customer reviews in seconds</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Email address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={suEmail}
                      onChange={(e) => setSuEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={suPassword}
                      onChange={(e) => setSuPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Full name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={suFullName}
                      onChange={(e) => setSuFullName(e.target.value)}
                      placeholder="Jane Doe"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Age</label>
                  <input
                    type="number"
                    min="0"
                    value={suAge}
                    onChange={(e) => setSuAge(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Bio</label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <textarea
                    rows={3}
                    value={suBio}
                    onChange={(e) => setSuBio(e.target.value)}
                    placeholder="Tell us a bit about your role or team..."
                    className="input-field pl-10 resize-none"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white">Forgot password</h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  Enter your registered email to generate a reset token
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Registered email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={fpEmail}
                    onChange={(e) => setFpEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Generating token...' : 'Send Reset Token'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white">Set new password</h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  Enter your email, reset token, and new password
                </p>
              </div>

              {devToken && (
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-200">
                  <span className="font-semibold">Dev Reset Token:</span>{' '}
                  <code className="font-mono break-all">{devToken}</code>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email address</label>
                <input
                  type="email"
                  required
                  value={rpEmail}
                  onChange={(e) => setRpEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Reset token</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={rpToken}
                    onChange={(e) => setRpToken(e.target.value)}
                    placeholder="Paste reset token"
                    className="input-field pl-10 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">New password</label>
                <input
                  type="password"
                  required
                  value={rpPassword}
                  onChange={(e) => setRpPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Updating password...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
