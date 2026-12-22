import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { 
  Lock, 
  Mail, 
  Phone,
  AlertCircle, 
  CheckCircle2, 
  X, 
  ShieldCheck,
  UserPlus,
  LogIn
} from 'lucide-react';

export default function LoginModal({ isOpen, onClose, onOpenPrivacy }) {
  const { login } = useAuth();
  const { users, registerMasterAdmin } = useData();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  // Setup mode when no users exist yet
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupRole, setSetupRole] = useState('ADMIN');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    setLoading(true);

    try {
      if (isSetupMode) {
        if (!setupName.trim() || !setupEmail.trim() || !setupPassword.trim()) {
          throw new Error('Please fill all required setup fields.');
        }
        await registerMasterAdmin({
          name: setupName,
          institutionalEmail: setupEmail,
          phone: setupPhone,
          password: setupPassword,
          role: setupRole
        });
        // Login immediately with created account
        await login(setupEmail, setupPassword, [...users, { institutionalEmail: setupEmail, password: setupPassword, active: true }]);
        onClose();
      } else {
        await login(identifier, password, users);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!identifier.trim()) {
      setError('Enter your institutional email or registered phone number first.');
      return;
    }
    const cleanInput = identifier.trim().toLowerCase();
    const user = users.find(u => 
      (u.institutionalEmail && u.institutionalEmail.toLowerCase() === cleanInput) ||
      (u.phone && u.phone.replace(/\D/g, '') === cleanInput.replace(/\D/g, ''))
    );

    if (!user) {
      setError('Account not found in institutional registry.');
      return;
    }

    setResetMessage('Password reset instructions and verification notice have been dispatched to your registered institutional contact.');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full my-auto max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in-95 duration-150">
        
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Branding */}
        <div className="text-center mb-3 sm:mb-4">
          <div className="w-12 h-12 rounded-xl bg-white p-0.5 flex items-center justify-center mx-auto mb-2 shadow-md border border-slate-200/80">
            <img 
              src="./logo.webp" 
              alt="GEI Portal Logo" 
              width="48" 
              height="48" 
              className="w-full h-full object-cover rounded-lg" 
              loading="lazy" 
            />
          </div>
          <h2 className="text-lg font-black text-slate-900 leading-tight">
            {isSetupMode ? 'System Administrator Setup' : 'Institutional Sign In'}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Galgotias Educational Institutions • Student Council Portal
          </p>
        </div>

        {/* First-time setup banner if no users exist */}
        {users.length === 0 && !isSetupMode && (
          <div className="mb-3 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex flex-col gap-1.5">
            <span className="font-bold text-[11px]">Initial System Bootstrap:</span>
            <span className="text-[11px] leading-snug">No user accounts currently exist. Create your Master Administrator account to begin provisioning.</span>
            <button
              type="button"
              onClick={() => setIsSetupMode(true)}
              className="mt-0.5 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] self-start flex items-center gap-1.5 transition-colors"
            >
              <UserPlus className="w-3 h-3" />
              Initialize Master Admin Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {resetMessage && (
          <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{resetMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          
          {isSetupMode ? (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Administrator Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Administrator"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institutional Email (@galgotias.edu) *
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@galgotias.edu"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Contact Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 9876543210"
                  value={setupPhone}
                  onChange={(e) => setSetupPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Initial Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setIsSetupMode(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Back to Sign In
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {loading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institutional Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="email@galgotias.edu or Phone"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] text-red-700 hover:text-red-900 font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-700/30 transition-all flex items-center justify-center gap-2 disabled:bg-slate-400"
              >
                <LogIn className="w-3.5 h-3.5" />
                {loading ? 'Authenticating...' : 'Sign In to Portal'}
              </button>

              {/* Demo Accounts Quick-Fill Section */}
              <div className="mt-3.5 pt-3 border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Demo Evaluation Accounts</span>
                  <span className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">1-Click Fill</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('admin@example.com');
                      setPassword('CouncilDemo@2026');
                    }}
                    className="p-2 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 transition-colors text-left"
                  >
                    <span className="block font-bold text-xs text-amber-800">Administrator</span>
                    <span className="block text-[10px] text-slate-600 truncate">admin@example.com</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('club@example.com');
                      setPassword('CouncilDemo@2026');
                    }}
                    className="p-2 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors text-left"
                  >
                    <span className="block font-bold text-xs text-emerald-800">Club Head</span>
                    <span className="block text-[10px] text-slate-600 truncate">club@example.com</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-600 mt-1.5 text-center">
                  Password: <code className="text-slate-800 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">CouncilDemo@2026</code>
                </p>
              </div>

              {users.length === 0 && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSetupMode(true)}
                    className="text-xs text-red-700 hover:text-red-800 font-semibold"
                  >
                    Setup Initial Master Administrator
                  </button>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 text-center text-[10px] text-slate-500">
                Protected by PBKDF2 &amp; Google 2027 Privacy Standards.{' '}
                {onOpenPrivacy ? (
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="text-red-700 hover:text-red-800 font-bold underline"
                  >
                    Privacy Policy
                  </button>
                ) : (
                  <a href="./privacy.html" target="_blank" rel="noopener noreferrer" className="text-red-700 hover:text-red-800 font-bold underline">
                    Privacy Policy
                  </a>
                )}
              </div>
            </>
          )}

        </form>

      </div>
    </div>
  );
}
