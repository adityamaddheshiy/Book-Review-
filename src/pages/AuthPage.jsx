import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  linkWithPhoneNumber,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { FiArrowRight, FiBookOpen, FiCheck, FiLock, FiMail, FiPhone, FiShield } from 'react-icons/fi';
import { auth, isFirebaseConfigured } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const phoneAuthErrorMessage = (error) => {
  if (error.code === 'auth/unauthorized-domain') {
    return 'Authorize this app domain in Firebase Authentication settings. For this URL, add 127.0.0.1 or use localhost.';
  }
  if (error.code === 'auth/operation-not-allowed') {
    return 'Phone sign-in is disabled. Enable the Phone provider in Firebase Authentication.';
  }
  if (error.code === 'auth/captcha-check-failed') {
    return 'The reCAPTCHA check failed. Confirm this domain is authorized in Firebase and try again.';
  }
  return error.message;
};

const normalizePhoneNumber = (phone) => phone.replace(/[\s().-]/g, '');

const AuthPage = ({ mode }) => {
  const isSignup = mode === 'signup';
  const { user, loading, revision, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const verifierRef = useRef(null);
  const sendingPhoneCodeRef = useRef(false);

  const redirectTo = location.state?.from?.pathname || '/';
  const needsVerification = Boolean(user && (!user.emailVerified || !user.phoneNumber));

  useEffect(() => {
    if (user && !needsVerification) {
      navigate(redirectTo, { replace: true });
    }
  }, [navigate, needsVerification, redirectTo, revision, user]);

  useEffect(
    () => () => {
      verifierRef.current?.clear();
    },
    [],
  );

  if (loading) {
    return <div className="section-shell py-20 text-center text-sm text-slate-500">Checking your account...</div>;
  }

  if (!isFirebaseConfigured) {
    return (
      <main className="section-shell py-12">
        <section className="glass-panel mx-auto max-w-xl p-8 text-center">
          <FiShield className="mx-auto text-3xl text-brand-500" />
          <h1 className="mt-4 font-display text-2xl font-extrabold">Connect Firebase to continue</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Add your Firebase web app settings to the environment before enabling secure accounts and verification.
          </p>
          <p className="mt-4 rounded-2xl bg-slate-100 p-4 text-left text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Copy <code>.env.example</code> to <code>.env.local</code>, fill in the Firebase values, and enable Email/Password,
            Phone, and Firestore in your Firebase project.
          </p>
        </section>
      </main>
    );
  }

  const sendPhoneCode = async (targetUser, targetPhone) => {
    if (!auth || sendingPhoneCodeRef.current) {
      if (!auth) setError('Firebase Authentication is not available.');
      return;
    }
    const normalizedPhone = normalizePhoneNumber(targetPhone);
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError('Enter your phone number with country code, for example +919876543210.');
      return;
    }

    sendingPhoneCodeRef.current = true;
    setError('');
    setBusy(true);

    try {
      if (!verifierRef.current) {
        const container = document.getElementById('recaptcha-container');
        if (!container) {
          throw new Error('The reCAPTCHA container is missing. Reload the page and try again.');
        }
        verifierRef.current = new RecaptchaVerifier(auth, container, { size: 'invisible' });
      }
      const result = await linkWithPhoneNumber(targetUser, normalizedPhone, verifierRef.current);
      setConfirmation(result);
      setNotice(`A verification code was sent to ${normalizedPhone}.`);
    } catch (sendError) {
      verifierRef.current?.clear();
      verifierRef.current = null;
      setError(phoneAuthErrorMessage(sendError));
    } finally {
      sendingPhoneCodeRef.current = false;
      setBusy(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: name.trim() });
      await sendEmailVerification(credential.user);
      setNotice('Check your email for a verification link, then verify your phone below.');
      await sendPhoneCode(credential.user, phone);
    } catch (signupError) {
      setError(signupError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!credential.user.emailVerified || !credential.user.phoneNumber) {
        showToast({
          title: 'Finish verifying your account',
          description: 'Verify your email and phone number before opening your library.',
          type: 'warning',
        });
        navigate('/signup', { replace: true });
        return;
      }
      showToast({
        title: 'Login successful',
        description: 'Welcome back. Your saved reading records are ready.',
        type: 'success',
      });
      navigate(redirectTo, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  };

  const handlePhoneConfirmation = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      await confirmation.confirm(code.trim());
      setConfirmation(null);
      setCode('');
      setNotice('Phone verified. Now confirm the verification link in your email.');
      await refreshUser();
    } catch (confirmationError) {
      setError(confirmationError.message);
    } finally {
      setBusy(false);
    }
  };

  const resendEmail = async () => {
    if (!auth?.currentUser) return;
    setError('');
    setBusy(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setNotice('A new verification link has been sent to your email.');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setBusy(false);
    }
  };

  const checkEmailVerification = async () => {
    setError('');
    try {
      await refreshUser();
    } catch (verificationError) {
      setError(verificationError.message);
    }
  };

  const requestPasswordReset = async () => {
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('If an account exists for that email, a password reset link is on its way.');
    } catch (resetError) {
      setError(resetError.message);
    } finally {
      setBusy(false);
    }
  };

  if (needsVerification) {
    return (
      <main className="section-shell py-10 sm:py-16">
        <section className="auth-card glass-panel mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
          <div className="auth-aside p-8 text-white sm:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <FiShield size={22} />
            </div>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.22em] text-blue-100">One last step</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold">Secure your library</h1>
            <p className="mt-4 text-sm leading-7 text-blue-50/90">
              Verify both contact methods to keep your reading records connected to your account.
            </p>
            <div className="mt-8 space-y-4 text-sm">
              <p className="flex items-center gap-3"><FiMail /> {user.email}</p>
              <p className="flex items-center gap-3"><FiPhone /> {user.phoneNumber || 'Phone not verified yet'}</p>
            </div>
          </div>

          <div className="p-7 sm:p-10">
            <h2 className="font-display text-2xl font-extrabold">Verify your contact details</h2>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {user.emailVerified ? <FiCheck className="text-emerald-500" /> : <FiMail className="text-brand-500" />}
                  Email {user.emailVerified ? 'verified' : 'verification link'}
                </p>
                {!user.emailVerified && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button className="btn-secondary" type="button" onClick={resendEmail} disabled={busy}>Resend link</button>
                    <button className="btn-secondary" type="button" onClick={checkEmailVerification} disabled={busy}>I verified my email</button>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {user.phoneNumber ? <FiCheck className="text-emerald-500" /> : <FiPhone className="text-brand-500" />}
                  Phone {user.phoneNumber ? 'verified' : 'SMS code'}
                </p>
                {!user.phoneNumber && (
                  confirmation ? (
                    <form className="mt-3 flex gap-2" onSubmit={handlePhoneConfirmation}>
                      <input
                        className="input-field"
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        maxLength={6}
                        onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                        placeholder="6-digit code"
                        required
                        value={code}
                      />
                      <button className="btn-primary shrink-0" type="submit" disabled={busy || code.length !== 6}>Verify</button>
                    </form>
                  ) : (
                    <form className="mt-3 space-y-2" onSubmit={(event) => {
                      event.preventDefault();
                      sendPhoneCode(user, phone);
                    }}>
                      <div className="flex gap-2">
                        <input
                          className="input-field"
                          autoComplete="tel"
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="+919876543210"
                          required
                          type="tel"
                          value={phone}
                        />
                        <button className="btn-primary shrink-0" type="submit" disabled={busy || !phone.trim()}>Send code</button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Include the country code. Spaces and dashes are okay.
                      </p>
                    </form>
                  )
                )}
              </div>
            </div>
            {notice && <p className="mt-4 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}
            {error && <p role="alert" className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
            <p className="mt-6 text-xs leading-5 text-slate-500 dark:text-slate-400">
              You can open the email link on this device. Your library opens automatically after both checks are complete.
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (user) return <Navigate to={redirectTo} replace />;

  return (
    <main className="section-shell py-10 sm:py-16">
      <section className="auth-card glass-panel mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
        <div className="auth-aside flex flex-col justify-between p-8 text-white sm:p-10">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <FiBookOpen size={23} />
            </div>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.22em] text-blue-100">Your reading, remembered</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              {isSignup ? 'Build a library that stays with you.' : 'Welcome back to your library.'}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-blue-50/90">
              Save favorites, track your reading, and keep your personal records synced securely to your account.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3">
            {['Private by account', 'Sync across devices'].map((feature) => (
              <p key={feature} className="flex items-center gap-2 rounded-2xl bg-white/10 p-3 text-xs font-medium">
                <FiCheck className="shrink-0" /> {feature}
              </p>
            ))}
          </div>
        </div>

        <div className="p-7 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{isSignup ? 'Create account' : 'Sign in'}</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold">{isSignup ? 'Start your reading journey' : 'Continue reading'}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isSignup ? 'Create an account to save your records securely.' : 'Sign in to pick up where you left off.'}
          </p>

          <form className="mt-7 space-y-4" onSubmit={isSignup ? handleSignup : handleLogin}>
            {isSignup && (
              <label className="block text-sm font-medium">
                Name
                <input className="input-field mt-2" autoComplete="name" onChange={(event) => setName(event.target.value)} placeholder="Your name" required value={name} />
              </label>
            )}
            <label className="block text-sm font-medium">
              Email
              <input className="input-field mt-2" autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
            </label>
            {isSignup && (
              <label className="block text-sm font-medium">
                Phone number
                <input className="input-field mt-2" autoComplete="tel" onChange={(event) => setPhone(event.target.value)} placeholder="+919876543210" required type="tel" value={phone} />
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">Include the country code. Spaces and dashes are okay.</span>
              </label>
            )}
            <label className="block text-sm font-medium">
              Password
              <span className="relative mt-2 block">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input-field pl-11" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required type="password" value={password} />
              </span>
            </label>
            {!isSignup && (
              <button className="text-sm font-semibold text-brand-500 hover:text-brand-600" type="button" onClick={requestPasswordReset} disabled={busy}>
                Forgot password?
              </button>
            )}
            {notice && <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}
            {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
            <button className="btn-primary w-full" type="submit" disabled={busy}>
              {busy ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
              {!busy && <FiArrowRight />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {isSignup ? 'Already have an account?' : 'New to Book Finder?'}{' '}
            <Link className="font-semibold text-brand-500 hover:text-brand-600" to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export const SignupPage = () => <AuthPage mode="signup" />;
export const LoginPage = () => <AuthPage mode="login" />;
