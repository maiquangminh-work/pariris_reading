import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cloud, HardDrive, LogIn, ShieldCheck, User, X } from 'lucide-react';
import { isCloudSyncConfigured } from '../services/syncService';

export const ADMIN_EMAILS = [
  'ngocanhlean537@gmail.com',
  'maiquangminh.work@gmail.com',
] as const;

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

interface AccountModalProps {
  isOpen: boolean;
  currentEmail: string | null;
  onClose: () => void;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  currentEmail,
  onClose,
  onSignIn,
  onSignOut,
}) => {
  const [emailInput, setEmailInput] = useState(currentEmail || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    onSignIn(cleaned);
    onClose();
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
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-pink-50 text-pink-600">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">Account Access</h2>
              <p className="text-xs text-zinc-500">
                Sign in to manage or practice IELTS Reading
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
                {isAdminEmail(currentEmail) ? 'Admin' : 'Student'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="account-email-input"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="account-email-input"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white text-zinc-900 focus:outline-none focus:border-pink-600 transition"
              />
              {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
            </div>

            <div className="rounded-lg bg-zinc-50 border border-[#E4E4E7] p-3 text-[11px] text-zinc-600 leading-relaxed space-y-2">
              <p>
                Only authorized instructors (<span className="font-medium text-zinc-800">ngocanhlean537@gmail.com</span> &{' '}
                <span className="font-medium text-zinc-800">maiquangminh.work@gmail.com</span>) can toggle answer visibility. Other accounts can view answers only when unlocked.
              </p>
              <div className="flex items-center gap-1.5 pt-1 border-t border-zinc-200/70 text-[10px] font-medium text-zinc-500">
                {isCloudSyncConfigured() ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Cloud Sync Active (Supabase)</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Local Multi-Tab Sync (configure VITE_SUPABASE_URL for cross-device sync)</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              {currentEmail && (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setEmailInput('');
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-100 transition mr-auto"
                >
                  Sign Out
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-pink-600 text-white hover:bg-pink-700 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            </div>
          </form>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
