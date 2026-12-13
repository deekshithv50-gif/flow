import { FormEvent, useState } from "react";
import { User, reload, sendEmailVerification } from "firebase/auth";
import { LogOut, Mail, RefreshCw, X } from "lucide-react";
import {
  registerWithEmailAccount,
  signInWithEmailAccount,
  signInWithGoogleAccount,
  signOutAccount,
} from "../lib/firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export function AuthModal({ isOpen, onClose, user }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("auth/operation-not-allowed")) {
      return "Email/Password sign-in is not enabled yet in Firebase Console. Open Firebase Console -> Authentication -> Sign-in method -> Email/Password -> Enable, or sign in with Google right now.";
    }
    if (msg.includes("auth/invalid-credential")) {
      return "Incorrect email or password. Please try again.";
    }
    if (msg.includes("auth/email-already-in-use")) {
      return "An account with this email already exists. Switch to Sign In.";
    }
    if (msg.includes("auth/weak-password")) {
      return "Please choose a password with at least 6 characters.";
    }
    if (msg.includes("auth/popup-closed-by-user")) {
      return "Google sign-in popup was closed before completing.";
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await signInWithGoogleAccount();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        await signInWithEmailAccount(email, password);
        onClose();
      } else {
        await registerWithEmailAccount(name, email, password);
        setInfo(
          "Account created. A verification email has been sent—please verify your email to sync VS Code workspaces and orders."
        );
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setError(null);
    setBusy(true);
    try {
      await sendEmailVerification(user);
      setInfo("Verification link sent to your inbox.");
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setError(null);
    setBusy(true);
    try {
      await reload(user);
      if (user.emailVerified) {
        setInfo("Email verified. Cloud workspace sync is now active.");
      } else {
        setInfo("Still waiting for email verification click.");
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutAccount();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14331F]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DCE6D9] bg-[#FBFDF9] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4ECE1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
              FreshMart Account
            </p>
            <h2
              id="auth-modal-title"
              className="mt-0.5 font-display text-2xl font-semibold text-[#14331F]"
            >
              {user ? "Your Account" : "Sign in to FreshMart"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6D9] bg-white text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {user ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#DCE6D9] bg-white p-4">
              <p className="text-sm font-semibold text-[#14331F]">
                {user.displayName || "FreshMart Member"}
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#4E6B57]">
                {user.email}
              </p>
              <p className="mt-2 text-xs text-[#344E3D]">
                Verification:{" "}
                <span
                  className={
                    user.emailVerified
                      ? "font-semibold text-[#1B6B3A]"
                      : "font-semibold text-amber-700"
                  }
                >
                  {user.emailVerified ? "Verified" : "Pending Email Verification"}
                </span>
              </p>
            </div>

            {!user.emailVerified && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-3">
                <p>
                  Verify your email address to enable cloud saving for your VS
                  Code workspace and order history.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleResendVerification}
                    className="rounded-md bg-[#14331F] px-3 py-1.5 font-medium text-white hover:bg-[#1B6B3A] cursor-pointer"
                  >
                    Resend Email
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRefreshVerification}
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-white px-3 py-1.5 font-medium text-[#14331F] cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Check Status</span>
                  </button>
                </div>
              </div>
            )}

            {info && (
              <p className="rounded-lg bg-[#EEF4EC] px-3 py-2 text-xs text-[#14331F]">
                {info}
              </p>
            )}
            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2.5 text-sm font-medium text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2.5 text-sm font-medium text-[#14331F] transition-colors hover:bg-[#EEF4EC] cursor-pointer"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#E4ECE1]" />
              <span className="mx-3 text-xs text-[#687C6B]">
                or use email account
              </span>
              <div className="flex-grow border-t border-[#E4ECE1]" />
            </div>

            <div className="flex rounded-lg bg-[#EEF4EC] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setInfo(null);
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === "signin"
                    ? "bg-white text-[#14331F] shadow-xs"
                    : "text-[#4E6B57]"
                }`}
              >
                Email Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setInfo(null);
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === "signup"
                    ? "bg-white text-[#14331F] shadow-xs"
                    : "text-[#4E6B57]"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-[#344E3D]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Deekshith V"
                    className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#344E3D]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#344E3D]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                />
              </div>

              {info && (
                <p className="rounded-lg bg-[#EEF4EC] px-3 py-2 text-xs text-[#14331F]">
                  {info}
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B6B3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-50 cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                <span>
                  {busy
                    ? "Please wait..."
                    : mode === "signin"
                      ? "Sign In with Email"
                      : "Create FreshMart Account"}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
