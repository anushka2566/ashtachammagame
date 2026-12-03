import { useState } from 'react';
import { type User } from 'firebase/auth';
import { CheckCircle2, LogOut, MailWarning, Trash2, Trophy, User as UserIcon, X } from 'lucide-react';
import {
  deleteAccountAndData,
  resendVerification,
  signOutAccount,
  type UserPublicProfile,
} from '../firebase';

interface AccountSheetProps {
  open: boolean;
  user: User | null;
  profile: UserPublicProfile | null;
  onClose: () => void;
  onStatusToast: (msg: string) => void;
}

export function AccountSheet({
  open,
  user,
  profile,
  onClose,
  onStatusToast,
}: AccountSheetProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open || !user) return null;

  const displayName = profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Player';
  const email = user.email || '';

  const handleResendVerification = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await resendVerification(user);
      setNotice('Verification email sent! Please check your inbox and then reload.');
    } catch {
      setNotice('Could not send verification email right now. Please try again shortly.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutAccount();
      onStatusToast('Signed out');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await deleteAccountAndData(user);
      onStatusToast('Account deleted');
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/requires-recent-login')) {
        setNotice('For security, please sign out and sign in again before deleting your account.');
      } else {
        setNotice('Could not delete account right now. Please try again.');
      }
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs admob-banner-safe"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#22150E] border-t sm:border border-white/10 rounded-t-[28px] sm:rounded-3xl p-5 pb-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#F7EFE6]">Player Account</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-200/75 hover:bg-white/10"
            aria-label="Close account sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Header */}
        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#1A100A] border border-white/10 mb-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-amber-400/50 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <UserIcon className="w-6 h-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-white truncate">{displayName}</div>
            {email && <div className="text-xs text-amber-200/70 truncate">{email}</div>}
            <div className="mt-1 flex items-center gap-1 text-[11px]">
              {user.emailVerified ? (
                <span className="text-emerald-300 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Cloud Sync Active</span>
                </span>
              ) : (
                <span className="text-amber-300 flex items-center gap-1 font-semibold">
                  <MailWarning className="w-3.5 h-3.5" />
                  <span>Email Not Verified</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {!user.emailVerified && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 mb-4 space-y-2">
            <p className="text-xs text-amber-100">
              Verify your email address to synchronize your cloud profile and match statistics.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="px-3 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-bold hover:bg-amber-300"
            >
              Resend Verification Email
            </button>
          </div>
        )}

        {notice && (
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-amber-200 mb-4">
            {notice}
          </div>
        )}

        {/* Cloud Stats */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10 text-center">
            <div className="text-[11px] text-amber-200/65">Matches</div>
            <div className="text-base font-extrabold text-white tabular-nums">
              {profile?.gamesPlayed ?? 0}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10 text-center">
            <div className="text-[11px] text-amber-200/65 flex items-center justify-center gap-1">
              <Trophy className="w-3 h-3 text-amber-300" />
              <span>Wins</span>
            </div>
            <div className="text-base font-extrabold text-amber-300 tabular-nums">
              {profile?.gamesWon ?? 0}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10 text-center">
            <div className="text-[11px] text-amber-200/65">Cuts</div>
            <div className="text-base font-extrabold text-white tabular-nums">
              {profile?.totalCuts ?? 0}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="m3-pressable w-full min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="m3-pressable w-full min-h-[44px] px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-400/25 text-red-300 font-semibold text-xs flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-red-950/50 border border-red-400/40 space-y-2">
              <p className="text-xs text-red-200 font-semibold">
                Permanently delete your account and cloud game data?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[40px] rounded-xl bg-white/10 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDeleteAccount}
                  className="min-h-[40px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
