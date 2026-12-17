import {User} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  createUserWithEmailAndPassword,
  FIREBASE_PROJECT_ID,
  googleProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from '../firebase';
import {StoreSettings} from '../types/store';
import {BangladeshFlagLogo} from './BangladeshFlagLogo';

type AuthMode = 'signin' | 'signup' | 'reset';

interface AdminLoginPanelProps {
  settings: StoreSettings;
  authReady: boolean;
  currentUser: User | null;
  checkingAdmin: boolean;
  isAuthorizedAdmin: boolean;
  onAuthRefresh: () => Promise<void>;
  onCloseAdmin: () => void;
}

function getFirebaseErrorMessage(err: unknown): {
  message: string;
  needsProviderEnable: boolean;
} {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as {code?: unknown}).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        message: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে যাচাই করে আবার চেষ্টা করুন।',
        needsProviderEnable: false,
      };
    case 'auth/invalid-email':
      return {
        message: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।',
        needsProviderEnable: false,
      };
    case 'auth/email-already-in-use':
      return {
        message:
          'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। "ইমেইল লগইন" ট্যাবে গিয়ে লগইন করুন।',
        needsProviderEnable: false,
      };
    case 'auth/weak-password':
      return {
        message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
        needsProviderEnable: false,
      };
    case 'auth/operation-not-allowed':
      return {
        message:
          'Firebase কনসোলে Email/Password লগইন পদ্ধতি এখনো চালু করা হয়নি। নিচের নির্দেশনা দেখে চালু করুন অথবা Google দিয়ে লগইন করুন।',
        needsProviderEnable: true,
      };
    case 'auth/too-many-requests':
      return {
        message:
          'অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে অনুরোধ বন্ধ রাখা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        needsProviderEnable: false,
      };
    case 'auth/popup-closed-by-user':
      return {
        message: 'Google লগইন পপআপ বন্ধ করা হয়েছে।',
        needsProviderEnable: false,
      };
    default:
      return {
        message:
          err instanceof Error && err.message
            ? `লগইন সম্পন্ন করা যায়নি: ${err.message}`
            : 'লগইন প্রক্রিয়ায় সমস্যা হয়েছে। আবার চেষ্টা করুন।',
        needsProviderEnable: false,
      };
  }
}

export function AdminLoginPanel({
  settings,
  authReady,
  currentUser,
  checkingAdmin,
  isAuthorizedAdmin,
  onAuthRefresh,
  onCloseAdmin,
}: AdminLoginPanelProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [needsProviderEnable, setNeedsProviderEnable] = useState(false);

  const consoleProvidersUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`;

  const resetMessages = () => {
    setErrorMsg('');
    setInfoMsg('');
    setNeedsProviderEnable(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('সঠিক ইমেইল ঠিকানা লিখুন।');
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setInfoMsg(
          `${trimmedEmail} ঠিকানায় পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। অনুগ্রহ করে ইনবক্স ও স্প্যাম ফোল্ডার চেক করুন।`,
        );
      } catch (err) {
        const mapped = getFirebaseErrorMessage(err);
        setErrorMsg(mapped.message);
        setNeedsProviderEnable(mapped.needsProviderEnable);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    if (mode === 'signup') {
      if (displayName.trim().length < 2) {
        setErrorMsg('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('দুইবার দেওয়া পাসওয়ার্ড একই নয়।');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await onAuthRefresh();
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password,
        );
        await updateProfile(cred.user, {displayName: displayName.trim()});
        await sendEmailVerification(cred.user);
        setInfoMsg(
          `অ্যাকাউন্ট তৈরি হয়েছে! ${trimmedEmail} ঠিকানায় একটি ভেরিফিকেশন ইমেইল পাঠানো হয়েছে। ইমেইল ভেরিফাই করে "রিফ্রেশ করুন" বাটনে ক্লিক করুন।`,
        );
        await onAuthRefresh();
      }
    } catch (err) {
      const mapped = getFirebaseErrorMessage(err);
      setErrorMsg(mapped.message);
      setNeedsProviderEnable(mapped.needsProviderEnable);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      await onAuthRefresh();
    } catch (err) {
      const mapped = getFirebaseErrorMessage(err);
      setErrorMsg(mapped.message);
      setNeedsProviderEnable(mapped.needsProviderEnable);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    resetMessages();
    setSubmitting(true);
    try {
      await sendEmailVerification(currentUser);
      setInfoMsg(
        `${currentUser.email ?? 'আপনার ইমেইলে'} নতুন ভেরিফিকেশন লিংক পাঠানো হয়েছে।`,
      );
    } catch (err) {
      const mapped = getFirebaseErrorMessage(err);
      setErrorMsg(mapped.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    resetMessages();
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BangladeshFlagLogo className="h-6 w-10" />
            <span className="font-display text-base sm:text-lg font-bold text-slate-900 whitespace-nowrap">
              {settings.storeNameBn}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-semibold text-emerald-700 whitespace-nowrap">
              অ্যাডমিন লগইন
            </span>
          </div>

          <button
            type="button"
            onClick={onCloseAdmin}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>দোকানে ফিরে যান</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-10 sm:py-14">
        {!authReady || checkingAdmin ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-emerald-600" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              অ্যাডমিন সেশন যাচাই করা হচ্ছে...
            </p>
          </div>
        ) : currentUser && !currentUser.emailVerified ? (
          /* Email Verification Required Gate */
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Mail className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
              ইমেইল ভেরিফিকেশন সম্পন্ন করুন
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              আপনার অ্যাকাউন্ট{' '}
              <span className="font-mono font-semibold text-slate-900">
                {currentUser.email}
              </span>{' '}
              নিরাপত্তার স্বার্থে ভেরিফাই করা প্রয়োজন। অনুগ্রহ করে ইমেইলের
              ইনবক্সে পাঠানো লিংকে ক্লিক করে ভেরিফাই করুন।
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {infoMsg && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  resetMessages();
                  try {
                    await currentUser.reload();
                    await onAuthRefresh();
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" />
                <span>ভেরিফাই সম্পন্ন হয়েছে — রিফ্রেশ করুন</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleResendVerification}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
              >
                <Mail className="h-4 w-4" />
                <span>ভেরিফিকেশন ইমেইল আবার পাঠান</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>অন্য ইমেইলে লগইন করুন</span>
              </button>
            </div>
          </div>
        ) : currentUser && !isAuthorizedAdmin ? (
          /* Signed-in Verified Non-Admin Gate */
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
              অ্যাডমিন অনুমোদন অপেক্ষমাণ
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              আপনি{' '}
              <span className="font-mono font-semibold text-slate-900">
                {currentUser.email}
              </span>{' '}
              হিসেবে লগইন করেছেন, তবে এই ইমেইলটি এখনো অ্যাডমিন তালিকায় অনুমোদিত
              নয়।
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1">
              <p>
                মূল অ্যাডমিন (
                <span className="font-mono font-semibold text-slate-900">
                  {BOOTSTRAPPED_ADMIN_EMAIL}
                </span>
                ) অ্যাডমিন প্যানেলের <strong>অ্যাডমিন অ্যাক্সেস</strong> ট্যাব
                থেকে আপনার অ্যাকাউন্টটি অনুমোদন করতে পারবেন।
              </p>
              <p className="font-mono text-[11px] text-slate-500 break-all">
                ইউজার আইডি: {currentUser.uid}
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={onAuthRefresh}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
                <span>অ্যাক্সেস স্ট্যাটাস চেক করুন</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                <span>লগআউট করুন</span>
              </button>
            </div>
          </div>
        ) : (
          /* Email & Password Login + Account Creation + Google Sign-In */
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-slate-900">
                  অ্যাডমিন প্যানেল লগইন
                </h1>
                <p className="text-xs text-slate-500">
                  পণ্য, অর্ডার ও স্টোর সেটিংস পরিচালনার জন্য লগইন করুন
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  resetMessages();
                }}
                className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                ইমেইল দিয়ে লগইন
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  resetMessages();
                }}
                className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                নতুন অ্যাকাউন্ট তৈরি
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 space-y-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                {needsProviderEnable && (
                  <div className="rounded-md border border-red-200 bg-white p-2.5 text-[11px] text-slate-700 space-y-1.5">
                    <p className="font-semibold text-slate-900">
                      ইমেইল লগইন চালু করার নিয়ম:
                    </p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      <li>Firebase Console &gt; Authentication &gt; Sign-in method খুলুন</li>
                      <li>&ldquo;Email/Password&rdquo; প্রোভাইডারটি Enable করে Save করুন</li>
                    </ol>
                    <a
                      href={consoleProvidersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                    >
                      <span>Firebase Authentication সেটিংস খুলুন</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {infoMsg && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="admin-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    আপনার নাম
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    placeholder="যেমন: মোঃ আব্দুর রহমান"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  ইমেইল ঠিকানা
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      পাসওয়ার্ড
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          resetMessages();
                        }}
                        className="text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        পাসওয়ার্ড ভুলে গেছেন?
                      </button>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'signup' ? 'new-password' : 'current-password'
                      }
                      placeholder="কমপক্ষে ৬ অক্ষর"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    পাসওয়ার্ড নিশ্চিত করুন
                  </label>
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
              >
                {mode === 'signin' ? (
                  <>
                    <Mail className="h-4 w-4" />
                    <span>
                      {submitting ? 'লগইন হচ্ছে...' : 'ইমেইল দিয়ে লগইন করুন'}
                    </span>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>
                      {submitting
                        ? 'অ্যাকাউন্ট তৈরি হচ্ছে...'
                        : 'ইমেইল অ্যাকাউন্ট তৈরি করুন'}
                    </span>
                  </>
                ) : (
                  <span>
                    {submitting
                      ? 'পাঠানো হচ্ছে...'
                      : 'পাসওয়ার্ড রিসেট লিংক পাঠান'}
                  </span>
                )}
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    resetMessages();
                  }}
                  className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  লগইন পেজে ফিরে যান
                </button>
              )}
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium text-slate-400">
                অথবা
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60"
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
              <span>Google অ্যাকাউন্ট দিয়ে দ্রুত লগইন</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
