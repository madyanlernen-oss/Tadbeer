import React, { useState } from "react";
import { UserSession, UserSettings, translations } from "../types";
import { ShieldAlert, Loader2, ArrowLeft, Sparkles, CheckCircle2, User, Lock, Mail } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "./Logo";
import { registerWithEmail, loginWithEmail, loginAsGuest, loginWithGoogle, resetPassword } from "../firebase";
import { saveFirebaseTask } from "../db";
import { sendEmailVerification } from "firebase/auth";

interface AuthViewProps {
  settings: UserSettings;
  onLoginSuccess: (session: UserSession) => void;
}

type AuthStep = 'intro' | 'welcome' | 'auth';
type AuthMode = 'login' | 'register' | 'guest';

export const AuthView: React.FC<AuthViewProps> = ({ settings, onLoginSuccess }) => {
  const lang = settings.language;
  const t = translations[lang];

  const [step, setStep] = useState<AuthStep>('intro');
  const [mode, setMode] = useState<AuthMode>('login');
  
  const [emailInput, setEmailInput] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestAge, setGuestAge] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAuthResult = async (user: any, originalUsername: string) => {
    onLoginSuccess({
      token: await user.getIdToken(),
      username: originalUsername,
      uid: user.uid,
    });
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await loginWithGoogle();
      await handleAuthResult(user, user.displayName || user.email?.split('@')[0] || 'User');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/admin-restricted-operation' || err.message.includes('admin-restricted-operation') || err.code === 'auth/operation-not-allowed') {
        setError(lang === "ar" ? "تسجيل الدخول بواسطة جوجل غير مفعل. يرجى تفعيله من لوحة تحكم Firebase." : "Google Sign-In is not enabled in Firebase Console.");
      } else {
        setError(err.message || (lang === "ar" ? "حدث خطأ أثناء الدخول عبر جوجل" : "Google Sign-In Error"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setStep('auth');
    setMode('guest');
    setError(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    if (mode === 'guest') {
      if (!guestName.trim() || !guestAge.trim()) {
        setError(lang === "ar" ? "يرجى ملء جميع الحقول" : "Please fill all fields");
        return;
      }
      setLoading(true);
      try {
        const uid = `local-guest-${crypto.randomUUID()}`;
        
        onLoginSuccess({
          token: `guest-token-${Date.now()}`,
          username: guestName.trim(),
          uid: uid,
        });
      } catch (err: any) {
        console.error(err);
        setError(lang === "ar" ? "حدث خطأ أثناء الدخول" : "An error occurred during login");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!emailInput.trim() || !password.trim()) {
      setError(lang === "ar" ? "يرجى ملء جميع الحقول" : "Please fill all fields");
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError(lang === "ar" ? "كلمات المرور غير متطابقة" : "Passwords do not match");
      return;
    }

    setLoading(true);
    const emailToUse = emailInput.trim();

    try {
      if (mode === 'register') {
        const user = await registerWithEmail(emailToUse, password.trim());
        try {
          await sendEmailVerification(user);
          setSuccessMsg(lang === "ar" ? "تم إنشاء الحساب بنجاح! تم إرسال رابط التحقق إلى بريدك الإلكتروني. الرجاء التحقق من صندوق الوارد." : "Account created! A verification link has been sent to your email. Please check your inbox.");
          // Still log them in after a delay to give them time to read the message, or require them to verify later
          setTimeout(() => {
            handleAuthResult(user, emailToUse.split('@')[0]);
          }, 3500);
        } catch (verifyErr) {
          console.error(verifyErr);
          setSuccessMsg(lang === "ar" ? "تم إنشاء الحساب بنجاح!" : "Account created successfully!");
          setTimeout(() => {
            handleAuthResult(user, emailToUse.split('@')[0]);
          }, 1500);
        }
      } else {
        const user = await loginWithEmail(emailToUse, password.trim());
        await handleAuthResult(user, emailToUse.split('@')[0]);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError(lang === "ar" ? "البريد الإلكتروني مستخدم بالفعل" : "Email already in use");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError(lang === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Invalid email or password");
      } else if (err.code === "auth/weak-password") {
        setError(lang === "ar" ? "كلمة المرور ضعيفة جداً" : "Password is too weak");
      } else if (err.code === 'auth/admin-restricted-operation' || err.message.includes('admin-restricted-operation') || err.code === 'auth/operation-not-allowed') {
        setError(lang === "ar" ? "تسجيل الدخول بالبريد/كلمة المرور غير مفعل في إعدادات Firebase." : "Email/Password auth is not enabled in Firebase Console.");
      } else {
        setError(err.message || (lang === "ar" ? "حدث خطأ غير متوقع" : "An unexpected error occurred"));
      }
    } finally {
      if (mode !== 'register' || error) {
        setLoading(false);
      }
    }
  };

  const handleResetPassword = async () => {
    if (!emailInput.trim()) {
      setError(lang === "ar" ? "يرجى إدخال البريد الإلكتروني لإعادة تعيين كلمة المرور" : "Please enter your email to reset password");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await resetPassword(emailInput.trim());
      setSuccessMsg(lang === "ar" ? "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني. الرجاء التحقق من صندوق الوارد." : "Password reset link sent to your email. Please check your inbox.");
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-email") {
        setError(lang === "ar" ? "لم يتم العثور على حساب بهذا البريد الإلكتروني" : "No account found with this email");
      } else {
        setError(err.message || (lang === "ar" ? "حدث خطأ غير متوقع" : "An unexpected error occurred"));
      }
    } finally {
      setLoading(false);
    }
  };

  const renderIntro = () => (
    <motion.div
      key="intro"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center w-full text-center"
    >
      <div className="w-16 h-16 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
        <Sparkles className="w-8 h-8" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mb-4">
        {lang === 'ar' ? 'مرحباً بك' : 'Welcome'}
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-sm">
        {lang === 'ar' 
          ? 'اكتشف الطريقة الأكثر فعالية لتنظيم مهامك، وتحديد أولوياتك، ومضاعفة إنتاجيتك باستخدام مصفوفة أيزنهاور.' 
          : 'Discover the most effective way to organize your tasks, set priorities, and boost your productivity using the Eisenhower Matrix.'}
      </p>
      
      <button
        onClick={() => setStep('welcome')}
        className="w-full py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        {lang === 'ar' ? 'استخدام' : 'Start Using'}
      </button>
    </motion.div>
  );

  const renderWelcome = () => (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center w-full"
    >
      <div className="mb-8 relative w-full max-w-[200px] aspect-square mx-auto group">
        <div className="absolute inset-0 bg-violet-500/20 blur-3xl rounded-full transition-all duration-700 group-hover:bg-violet-500/30" />
        
        {/* Interactive Animated Matrix */}
        <div className="grid grid-cols-2 grid-rows-2 gap-2.5 w-full h-full p-3 relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20, y: -20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
            className="bg-rose-50 dark:bg-rose-950/40 rounded-2xl border-2 border-rose-200 dark:border-rose-800 flex items-center justify-center cursor-default hover:scale-105 hover:bg-rose-100 dark:hover:bg-rose-900/60 hover:rotate-2 transition-all duration-300 shadow-sm"
          >
            <span className="text-rose-600 dark:text-rose-400 font-bold text-xs text-center leading-tight flex-col">
              {lang === 'ar' ? <>عاجل<br/>ومهم</> : <>Do<br/>First</>}
            </span>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20, y: -20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
            className="bg-sky-50 dark:bg-sky-950/40 rounded-2xl border-2 border-sky-200 dark:border-sky-800 flex items-center justify-center cursor-default hover:scale-105 hover:bg-sky-100 dark:hover:bg-sky-900/60 hover:-rotate-2 transition-all duration-300 shadow-sm"
          >
            <span className="text-sky-600 dark:text-sky-400 font-bold text-xs text-center leading-tight flex-col">
              {lang === 'ar' ? <>مهم وغير<br/>عاجل</> : <>Schedule</>}
            </span>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: -20, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
            className="bg-amber-50 dark:bg-amber-950/40 rounded-2xl border-2 border-amber-200 dark:border-amber-800 flex items-center justify-center cursor-default hover:scale-105 hover:bg-amber-100 dark:hover:bg-amber-900/60 hover:-rotate-2 transition-all duration-300 shadow-sm"
          >
            <span className="text-amber-600 dark:text-amber-400 font-bold text-xs text-center leading-tight flex-col">
              {lang === 'ar' ? <>عاجل وغير<br/>مهم</> : <>Delegate</>}
            </span>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
            className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-default hover:scale-105 hover:bg-slate-100 dark:hover:bg-slate-800 hover:rotate-2 transition-all duration-300 shadow-sm"
          >
            <span className="text-slate-500 dark:text-slate-400 font-bold text-xs text-center leading-tight flex-col">
              {lang === 'ar' ? <>غير مهم<br/>وغير عاجل</> : <>Don't<br/>Do</>}
            </span>
          </motion.div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white dark:bg-slate-900 rounded-full border-4 border-slate-50 dark:border-slate-950 flex items-center justify-center shadow-sm z-20">
            <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
          </div>
        </div>
      </div>
      
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mb-3 text-center">
        {lang === 'ar' ? 'مصفوفة الوقت' : 'Time Matrix'}
      </h1>
      
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-sm mb-8 leading-relaxed">
        {lang === 'ar' 
          ? 'نظم وقتك، رتب أولوياتك، وضاعف إنتاجيتك باستخدام مصفوفة أيزنهاور الذكية.'
          : 'Organize your time, prioritize tasks, and boost productivity with the smart Eisenhower Matrix.'}
      </p>

      {error && (
        <div className="w-full mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 flex items-start gap-2.5 text-rose-700 dark:text-rose-400 text-xs sm:text-sm">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span className="font-medium leading-relaxed">{error}</span>
        </div>
      )}

      <div className="w-full space-y-3">
        <button
          onClick={() => { setStep('auth'); setMode('login'); }}
          className="w-full py-3.5 px-4 bg-[#1e293b] hover:bg-slate-900 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {t.login}
        </button>
        
        <button
          onClick={() => { setStep('auth'); setMode('register'); }}
          className="w-full py-3.5 px-4 bg-white dark:bg-slate-900 border-[1.5px] border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1e293b] dark:text-slate-200 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {t.register}
        </button>

        <div className="flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-slate-200 dark:before:border-slate-800 after:mt-0.5 after:flex-1 after:border-t after:border-slate-200 dark:after:border-slate-800 my-4">
          <p className="mx-4 text-xs font-medium text-slate-400">
            {lang === 'ar' ? 'أو' : 'OR'}
          </p>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3.5 px-4 bg-white dark:bg-slate-900 border-[1.5px] border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1e293b] dark:text-slate-200 font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {lang === 'ar' ? 'المتابعة بواسطة جوجل' : 'Continue with Google'}
              <svg className="w-5 h-5 ml-1" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </>
          )}
        </button>

        <button
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full py-3.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer mt-3"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {lang === 'ar' ? 'حساب تجريبي (Guest)' : 'Continue as Guest'}
            </>
          )}
        </button>
      </div>
    </motion.div>
  );

  const renderForm = () => (
    <motion.div
      key="form"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <button 
        onClick={() => { setStep('welcome'); setError(null); setSuccessMsg(null); }}
        className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
        {lang === 'ar' ? 'العودة' : 'Back'}
      </button>

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl mb-6">
        <button
          onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${mode === 'login' ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          {t.login}
        </button>
        <button
          onClick={() => { setMode('register'); setError(null); setSuccessMsg(null); }}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${mode === 'register' ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          {t.register}
        </button>
        <button
          onClick={() => { setMode('guest'); setError(null); setSuccessMsg(null); }}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${mode === 'guest' ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          {lang === 'ar' ? 'ضيف' : 'Guest'}
        </button>
      </div>

      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 mb-2">
          {mode === 'register' ? t.register : mode === 'guest' ? (lang === 'ar' ? 'حساب تجريبي' : 'Guest Account') : t.login}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {mode === 'register' 
            ? (lang === 'ar' ? 'أدخل بريدك الإلكتروني وكلمة مرور لإنشاء حسابك.' : 'Enter your email and password to create an account.')
            : mode === 'guest'
            ? (lang === 'ar' ? 'أدخل اسمك وعمرك للمتابعة بدون حفظ البيانات.' : 'Enter your name and age to continue without saving data.')
            : (lang === 'ar' ? 'مرحباً بعودتك! أدخل بياناتك للمتابعة.' : 'Welcome back! Enter your details to continue.')}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 flex items-start gap-2.5 text-rose-700 dark:text-rose-400 text-xs sm:text-sm">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span className="font-medium leading-relaxed">{error}</span>
        </div>
      )}
      
      {successMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-start gap-2.5 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="font-medium leading-relaxed">{successMsg}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'guest' ? (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                {lang === 'ar' ? 'الاسم' : 'Name'}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 text-slate-400 dark:text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={lang === 'ar' ? 'الاسم الخاص بك' : 'Your name'}
                  disabled={loading}
                  className="w-full ps-10 pe-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                {lang === 'ar' ? 'العمر' : 'Age'}
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={guestAge}
                  onChange={(e) => setGuestAge(e.target.value)}
                  placeholder={lang === 'ar' ? 'العمر' : 'Age'}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  required
                  min="1"
                  max="120"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 text-slate-400 dark:text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={lang === 'ar' ? 'name@example.com' : 'name@example.com'}
                  disabled={loading}
                  className="w-full ps-10 pe-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                {mode === 'register' ? (lang === 'ar' ? 'إنشاء كلمة مرور' : 'Create Password') : t.password}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 text-slate-400 dark:text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? (lang === "ar" ? "ابتكر كلمة مرور قوية" : "Create a strong password") : (lang === "ar" ? "أدخل كلمة المرور" : "Enter password")}
                  disabled={loading}
                  className="w-full ps-10 pe-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  required
                  minLength={6}
                />
              </div>
              {mode === 'login' && (
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={loading}
                    className="text-xs text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 font-medium transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                  </button>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 mt-2">
                  {lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 text-slate-400 dark:text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={lang === "ar" ? "أعد إدخال كلمة المرور" : "Re-enter your password"}
                    disabled={loading}
                    className="w-full ps-10 pe-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                    required
                    minLength={6}
                  />
                </div>
              </motion.div>
            )}
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : mode === 'register' ? (
            t.register
          ) : mode === 'guest' ? (
            lang === 'ar' ? 'ابدأ الاستخدام' : 'Start Using'
          ) : (
            t.login
          )}
        </button>
      </form>
    </motion.div>
  );

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4 sm:p-8">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[2rem] shadow-2xl shadow-violet-500/5 dark:shadow-none p-6 sm:p-10 transition-colors duration-300 relative overflow-hidden">
        
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-violet-500/5 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />

        <AnimatePresence mode="wait">
          {step === 'intro' ? renderIntro() : step === 'welcome' ? renderWelcome() : renderForm()}
        </AnimatePresence>
        
      </div>
    </div>
  );
};
