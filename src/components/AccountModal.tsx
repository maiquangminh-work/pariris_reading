import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, LogIn, ShieldCheck, User, UserPlus, X } from 'lucide-react';
import { isAdminEmail, registerAccount, verifyAccountLogin } from '../utils/auth';

interface AccountModalProps {
  isOpen: boolean;
  currentEmail: string | null;
  onClose: () => void;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  currentEmail,
  onClose,
  onSignIn,
  onSignOut,
}) => {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [emailInput, setEmailInput] = useState(currentEmail || '');
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetMessages = () => {
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setIsSubmitting(true);

    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (mode === 'register') {
        if (pinInput !== confirmPinInput) {
          setError('PIN confirmation does not match.');
          return;
        }
        const res = await registerAccount(cleanEmail, pinInput);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onSignIn(cleanEmail);
        setPinInput('');
        setConfirmPinInput('');
        onClose();
      } else {
        const res = await verifyAccountLogin(cleanEmail, pinInput);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onSignIn(cleanEmail);
        setPinInput('');
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleConnect = () => {
    resetMessages();
    if (SUPABASE_URL) {
      const redirectTo = encodeURIComponent(window.location.origin);
      window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
      return;
    }
    setInfo('Google Sign-In is not connected on this server yet. Please use Email & 6-digit PIN.');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-xl bg-white shadow-xl border border-[#E4E4E7] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-pink-50 text-pink-600">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">Account Access</h2>
                  <p className="text-xs text-zinc-500">
                    Sign in or create an account with a 6-digit PIN
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {currentEmail && (
                <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-zinc-50 border border-[#E4E4E7]">
                  <div className="min-w-0">
                    <div className="text-[11px] text-zinc-500">Signed in as</div>
                    <div className="text-xs font-semibold text-zinc-900 truncate">
                      {currentEmail}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${
                      isAdminEmail(currentEmail)
                        ? 'bg-pink-50 text-pink-700 border border-pink-200'
                        : 'bg-zinc-200/70 text-zinc-700'
                    }`}
                  >
                    {isAdminEmail(currentEmail) && <ShieldCheck className="w-3 h-3" />}
                    {isAdminEmail(currentEmail) ? 'Instructor' : 'Member'}
                  </span>
                </div>
              )}

              {/* Mode Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-100 border border-[#E4E4E7]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    resetMessages();
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition ${
                    mode === 'signin'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    resetMessages();
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition ${
                    mode === 'register'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="account-email-input"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="account-email-input"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white text-zinc-900 focus:outline-none focus:border-pink-600 transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-pin-input"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    6-Digit PIN
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="account-pin-input"
                      type="password"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="••••••"
                      className="w-full pl-8 pr-3 py-2 text-sm tracking-[0.35em] rounded-lg border border-[#E4E4E7] bg-white text-zinc-900 focus:outline-none focus:border-pink-600 transition"
                    />
                  </div>
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="account-confirm-pin-input"
                      className="block text-xs font-medium text-zinc-700 mb-1"
                    >
                      Confirm 6-Digit PIN
                    </label>
                    <div className="relative">
                      <KeyRound className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="account-confirm-pin-input"
                        type="password"
                        inputMode="numeric"
                        pattern="\d{6}"
                        maxLength={6}
                        required
                        value={confirmPinInput}
                        onChange={(e) =>
                          setConfirmPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        placeholder="••••••"
                        className="w-full pl-8 pr-3 py-2 text-sm tracking-[0.35em] rounded-lg border border-[#E4E4E7] bg-white text-zinc-900 focus:outline-none focus:border-pink-600 transition"
                      />
                    </div>
                  </div>
                )}

                {error && <p className="text-xs text-red-600">{error}</p>}
                {info && <p className="text-xs text-zinc-600 bg-zinc-50 border border-[#E4E4E7] rounded-lg p-2.5">{info}</p>}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-50 transition"
                >
                  {mode === 'register' ? (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Create Account</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </>
                  )}
                </button>
              </form>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-[#E4E4E7]" />
                <span className="mx-3 text-[10px] uppercase tracking-wider text-zinc-400">
                  or
                </span>
                <div className="flex-grow border-t border-[#E4E4E7]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleConnect}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#E4E4E7] text-zinc-700 hover:bg-zinc-50 transition"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-400">
                <span>Document import and answer visibility are restricted to instructors.</span>
                {currentEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      setEmailInput('');
                      setPinInput('');
                      onClose();
                    }}
                    className="font-medium text-zinc-600 hover:text-zinc-900 transition shrink-0 ml-2"
                  >
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
