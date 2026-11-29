import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Eye, EyeOff, Loader2, Activity } from "lucide-react";

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (userId === "patient123" && password === "pulmo2026") {
      setError(false);
      setLoading(true);
      setTimeout(() => onLogin(), 1000);
    } else {
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
      
      {/* ═══ MOVING BACKGROUND IMAGE ═══ */}
      <div className="absolute inset-0 z-0">
        {/* High-quality dark medical/science image */}
        <img 
          src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop" 
          alt="Medical Background"
          className="h-full w-full object-cover animate-kenburns opacity-30"
        />
        {/* Dark overlay to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/90" />
        
        {/* Subtle animated medical grid overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, #0ea5e9 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* ═══ LOGIN CARD ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="relative">
            <ShieldCheck size={48} className="text-sky-400" />
            <div className="absolute inset-0 animate-pulse rounded-full bg-sky-500/20 blur-xl" />
          </div>
         <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight text-center">PulmoSight Secure<br className="sm:hidden" /> Access</h1>
          <p className="text-sm text-slate-400">Authorized Personnel Only</p>
          <span className="flex items-center gap-1.5 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-sky-400">
            <Activity size={10} className="animate-pulse" /> 🔒 End-to-End Encrypted
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className={shaking ? "animate-[shake_0.5s_ease-in-out]" : ""}>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-slate-500">User ID</label>
            <input
              type="text"
              placeholder="Enter User ID"
              autoFocus
              value={userId}
              onChange={(e) => { setUserId(e.target.value); setError(false); }}
              className={`h-12 w-full rounded-xl border bg-slate-800/50 px-4 text-white placeholder:text-slate-600 outline-none transition-all duration-200 ${
                error ? "border-red-500 ring-2 ring-red-500/20" : "border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              }`}
            />
          </div>

          <div className={shaking ? "animate-[shake_0.5s_ease-in-out]" : ""}>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-slate-500">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(false); }}
                className={`h-12 w-full rounded-xl border bg-slate-800/50 px-4 pr-12 text-white placeholder:text-slate-600 outline-none transition-all duration-200 ${
                  error ? "border-red-500 ring-2 ring-red-500/20" : "border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-400">Invalid credentials. Access denied.</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-sky-500 font-semibold text-white transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-sky-500/25 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Authenticating...
              </>
            ) : (
              "ACCESS WORKSTATION"
            )}
          </button>
        </form>
        
        <p className="mt-6 text-center text-[10px] text-slate-600">
          Protected by PulmoSight AI Security Protocol v2.0
        </p>
      </motion.div>
    </div>
  );
};

export default LoginScreen;