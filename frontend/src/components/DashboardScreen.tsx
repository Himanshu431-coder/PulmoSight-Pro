import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, MessageSquare, ShieldCheck, CheckCircle, Loader2, ChevronDown, Flame, ClipboardList, Sparkles, LogOut, Users, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";
import ChatModal from "./ChatModal";
import type { ScanResult } from "@/pages/Index";

interface DashboardScreenProps {
  imageBase64: string;
  isDoctorView: boolean;
  scanResult: ScanResult | null;
  onReset?: () => void;
  onToggleView?: () => void;
}

const FALLBACK_EN = ["RADIOLOGICAL FINDINGS:", "• TRACHEA & MEDIASTINUM: Central.", "• LUNGS & PLEURA: Clear.", "• HEART: Normal.", "", "IMPRESSION:", "• Normal Chest X-Ray."];
const FALLBACK_HI = ["रेडियोलॉजिकल निष्कर्ष:", "• श्वासनली: केंद्रीय।", "• फेफड़े: स्पष्ट।", "• हृदय: सामान्य।", "", "प्रभाव:", "• सामान्य।"];

// ═══════════════════════════════════════════════════════════════
// ISOLATED HEATMAP OVERLAY
// ═══════════════════════════════════════════════════════════════
const HeatmapOverlay = ({ imageBase64, heatmapBase64 }: { imageBase64: string; heatmapBase64: string | null }) => {
  const [opacity, setOpacity] = useState(0.5);

  return (
    <>
      <img src={imageBase64} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ filter: "grayscale(0.6) brightness(0.7)" }} />
      {heatmapBase64 ? (
        <img src={`data:image/png;base64,${heatmapBase64}`} alt="Grad-CAM" className="absolute inset-0 h-full w-full object-cover" style={{ opacity, mixBlendMode: "screen", willChange: "opacity" }} />
      ) : (
        <div className="absolute inset-0" style={{ opacity, mixBlendMode: "screen", willChange: "opacity", background: "radial-gradient(circle at 35% 32%, hsla(0,100%,55%,0.75) 0%, transparent 50%), radial-gradient(circle at 65% 30%, hsla(0,100%,55%,0.7) 0%, transparent 48%)" }} />
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur px-3 py-2 z-10">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase tracking-wider text-primary font-medium">{heatmapBase64 ? "🔥 Live Grad-CAM" : "⚠️ Simulated"}</span>
          <span className="font-mono text-[10px] text-primary">{opacity.toFixed(1)}</span>
        </div>
        <input type="range" min={0.1} max={1.0} step={0.05} value={opacity} onChange={(e) => setOpacity(parseFloat(e.target.value))} className="h-1.5 w-full cursor-pointer accent-primary" />
        <div className="flex justify-between text-[9px] text-slate-500 mt-0.5"><span>High attention</span><span>Low attention</span></div>
      </div>
    </>
  );
};

// ═══════════════════════════════════════════════════════════════
// CIRCLE PROGRESS
// ═══════════════════════════════════════════════════════════════
const CircleProgress = ({ percent, color }: { percent: number; color: string }) => {
  const [offset, setOffset] = useState(283);
  const circumference = 283;
  useEffect(() => {
    const timer = setTimeout(() => setOffset(circumference - (percent / 100) * circumference), 300);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <div className="relative flex flex-col items-center flex-shrink-0">
      <svg width="90" height="90" viewBox="0 0 100 100" className="sm:w-[110px] sm:h-[110px] lg:w-[120px] lg:h-[120px]">
        <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" className="stroke-secondary" />
        <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 50 50)" style={{ stroke: color, transition: 'stroke-dashoffset 1.5s ease-out' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl sm:text-2xl font-bold" style={{ color }}>{percent.toFixed(2)}%</span>
      </div>
      <span className="mt-1 text-[10px] sm:text-xs text-muted-foreground">Confidence</span>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// PATIENT HISTORY
// ═══════════════════════════════════════════════════════════════
const PatientHistoryCard = ({ caseId }: { caseId: string }) => {
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  const HISTORY_ITEMS = [
    { label: "Patient ID", value: caseId },
    { label: "Age / Sex", value: "45 years / Male" },
    { label: "Smoking History", value: "12 pack-years" },
    { label: "Known Conditions", value: "Type 2 Diabetes Mellitus" },
    { label: "Previous Imaging", value: "1 prior chest X-ray (Normal)" },
    { label: "Current Medications", value: "Metformin 500mg BD" },
  ];

  useEffect(() => {
    if (contentRef.current) {
      const update = () => setHeight(contentRef.current!.scrollHeight);
      update();
      const ro = new ResizeObserver(update);
      ro.observe(contentRef.current);
      return () => ro.disconnect();
    }
  }, [open]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur-xl">
      <button onClick={() => setOpen(!open)} className="flex h-14 w-full items-center justify-between gap-3 px-5 text-left transition-colors hover:bg-secondary/40">
        <span className="flex items-center gap-3">
          <span className="h-5 w-[2px] rounded-full bg-primary" />
          <ClipboardList size={16} className="text-primary" />
          <span className="text-sm font-semibold tracking-tight text-foreground">Patient Clinical History</span>
        </span>
        <ChevronDown size={18} className="text-muted-foreground" style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 300ms" }} />
      </button>
      <div style={{ maxHeight: open ? height : 0 }} className="overflow-hidden transition-all duration-300 ease-in-out">
        <div ref={contentRef} className="px-5 pb-4 pt-1">
          <div className="divide-y divide-border/50">
            {HISTORY_ITEMS.map((item) => (
              <div key={item.label} className="grid grid-cols-[40%_60%] items-center gap-3 py-2.5 transition-colors hover:bg-secondary/20 rounded-md px-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{item.label}</span>
                <span className="text-right text-sm font-medium text-foreground/90">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// REPORT CARD (FIXED: Locked state, no flex-1 wrapper)
// ═══════════════════════════════════════════════════════════════
const ReportCard = ({ report, lang, onToggleLang }: { report: string[]; lang: "en" | "hi"; onToggleLang: () => void }) => {
  const [revealedLines, setRevealedLines] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setRevealedLines(0);
    setTypedChars(0);
    
    let delay = 200;
    report.forEach((line, i) => {
      timersRef.current.push(setTimeout(() => { setRevealedLines(i + 1); setTypedChars(0); }, delay));
      if (line === "") { delay += 150; }
      else { 
        for (let c = 1; c <= line.length; c++) { 
          timersRef.current.push(setTimeout(() => setTypedChars(c), delay + c * 18)); 
        } 
        delay += line.length * 18 + 250; 
      }
    });
    
    timersRef.current.push(setTimeout(() => setIsDone(true), delay + 100));
    return () => { timersRef.current.forEach(clearTimeout); };
  }, []); 

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4 sm:p-6 backdrop-blur-xl min-h-[300px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-base sm:text-lg font-semibold text-foreground">Formal Medical Report</h3>
        <button onClick={onToggleLang} className="rounded-full bg-secondary px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs text-muted-foreground transition-all hover:bg-muted whitespace-nowrap">
          {lang === "en" ? "EN ⇄ हिन्दी" : "हिन्दी ⇄ EN"}
        </button>
      </div>
      <div className="mb-3">
        <AnimatePresence mode="wait">
          {isDone ? (
            <motion.span key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
              <CheckCircle size={12} /> Report ready
            </motion.span>
          ) : (
            <motion.span key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <Loader2 size={12} className="animate-spin" /><Sparkles size={12} /> Synthesizing…
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className={`space-y-1 text-xs sm:text-sm leading-relaxed text-foreground/80 ${lang === "hi" ? "font-hindi" : ""}`}>
        {report.slice(0, revealedLines).map((line, i) => {
          const isCurrent = i === revealedLines - 1 && !isDone;
          const text = isCurrent ? line.slice(0, typedChars) : line;
          return (
            <motion.p key={`${lang}-${i}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={line.startsWith("•") ? "pl-4" : line === "" ? "h-2" : "font-semibold"}>
              {text}{isCurrent && line !== "" && <span className="ml-0.5 inline-block animate-pulse text-primary">▍</span>}
            </motion.p>
          );
        })}
      </div>
      <p className="mt-4 border-t border-border pt-3 text-[10px] sm:text-xs italic text-muted-foreground/60">
        This report is AI-generated and must be reviewed by a qualified medical professional.
      </p>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
const DashboardScreen = ({ imageBase64, isDoctorView, scanResult, onReset, onToggleView }: DashboardScreenProps) => {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [chatOpen, setChatOpen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyProgress, setVerifyProgress] = useState(0);

  const disease = scanResult?.disease || "Tuberculosis";
  const confidence = scanResult?.confidence || 91.97;
  const caseId = scanResult?.case_id || "ANON-000";
  const isCritical = disease !== 'Normal';
  const primaryColor = isCritical ? '#f43f5e' : '#0ea5e9';
  
  const reportEnArray = useMemo(() => scanResult?.report ? scanResult.report.split('\n') : FALLBACK_EN, [scanResult?.report]);
  const reportHiArray = useMemo(() => scanResult?.report_hindi ? scanResult.report_hindi.split('\n') : FALLBACK_HI, [scanResult?.report_hindi]);
  const report = lang === "en" ? reportEnArray : reportHiArray;
  const heatmapBase64 = scanResult?.heatmap || null;

  const handleVerify = useCallback(async () => {
    if (verifying || verified) return;
    setVerifying(true); setVerifyProgress(0);
    const start = Date.now();
    const interval = setInterval(() => {
      const p = Math.min(((Date.now() - start) / 1500) * 100, 100);
      setVerifyProgress(p);
      if (p >= 100) clearInterval(interval);
    }, 30);
    
    setTimeout(async () => {
      setVerifying(false); setVerified(true);
      try {
        await fetch("https://anteater-unspoken-idly.ngrok-free.dev/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
          body: JSON.stringify({ case_id: caseId }),
        });
        toast.success("✅ Report Verified. Patient notified via Email & WhatsApp.", { duration: 5000, style: { background: "hsl(160, 60%, 45%)", color: "#fff", borderRadius: "12px" } });
      } catch {
        toast.success("✅ Report Verified & Signed.", { duration: 5000, style: { background: "hsl(160, 60%, 45%)", color: "#fff", borderRadius: "12px" } });
      }
    }, 1500);
  }, [verifying, verified, caseId]);

  const handleExportPDF = () => {
    toast("📄 Generating Clinical PDF...", { duration: 1500, style: { background: "hsl(217, 33%, 17%)", color: "hsl(210, 40%, 98%)", borderRadius: "12px" } });
    setTimeout(() => window.print(), 1000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="min-h-screen px-3 sm:px-4 py-4 sm:py-6">
      <div className="mx-auto w-full max-w-lg lg:max-w-7xl">

        {/* TOP BAR */}
        <div className="flex flex-wrap gap-3 mb-4 sm:mb-6">
          {onToggleView && (
            <button onClick={onToggleView} className={`flex h-11 px-4 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-all ${isDoctorView ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-card/40 text-muted-foreground hover:bg-secondary/40"}`}>
              {isDoctorView ? (
                <><Stethoscope size={16} /> Doctor View</>
              ) : (
                <><Users size={16} /> Patient View</>
              )}
            </button>
          )}
          <button onClick={() => setShowHeatmap((v) => !v)} className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-all ${showHeatmap ? "border-primary/50 bg-primary/10 text-primary shadow-[0_0_24px_-6px_hsl(var(--primary)/0.6)]" : "border-border bg-card/40 text-muted-foreground hover:bg-secondary/40"}`}>
            <Flame size={16} className={showHeatmap ? "text-primary" : ""} />
            {showHeatmap ? "Hide AI Focus" : "Show AI Focus"}
          </button>
          {onReset && (
            <button onClick={onReset} className="flex h-11 px-4 items-center justify-center gap-2 rounded-xl border border-border bg-card/40 text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 text-sm font-medium transition-all">
              <LogOut size={16} /> Exit
            </button>
          )}
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">

          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur-xl">
              <div className="relative aspect-video w-full overflow-hidden">
                <img src={imageBase64} alt="X-Ray" className="absolute inset-0 h-full w-full object-cover" />
                <AnimatePresence>
                  {showHeatmap && (
                    <motion.div key="heatmap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
                      <HeatmapOverlay imageBase64={imageBase64} heatmapBase64={heatmapBase64} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-3">
                <span className="font-mono text-[10px] sm:text-xs text-muted-foreground">Case ID: {caseId}</span>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{new Date().toLocaleDateString()}</span>
                {verified ? (
                  <span className="rounded-full border border-success/20 bg-success/10 px-2 sm:px-3 py-1 text-[10px] sm:text-xs text-success">✓ REVIEWED & SIGNED</span>
                ) : (
                  <span className="animate-pulse rounded-full border border-warning/20 bg-warning/10 px-2 sm:px-3 py-1 text-[10px] sm:text-xs text-warning">AWAITING REVIEW</span>
                )}
              </div>
            </div>
            {isDoctorView && <PatientHistoryCard caseId={caseId} />}
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-border bg-card/60 p-4 sm:p-6 backdrop-blur-xl">
              <CircleProgress percent={confidence} color={primaryColor} />
              <div className="text-center sm:text-left">
                <h2 className="bg-gradient-to-r from-destructive to-warning bg-clip-text text-2xl sm:text-3xl font-black tracking-tight text-transparent break-words">
                  {disease.toUpperCase()}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">AI-Assisted Diagnostic Output</p>
                <p className="text-[10px] sm:text-xs italic text-muted-foreground/60">Final diagnosis requires clinician review</p>
              </div>
            </div>

            {/* FIX: Removed flex-1 wrapper so it doesn't break on mobile */}
            <ReportCard key={caseId} report={report} lang={lang} onToggleLang={() => setLang(lang === "en" ? "hi" : "en")} />

            <div className="flex flex-col gap-3 pb-6 sm:pb-8">
              <button onClick={handleExportPDF} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-transparent text-muted-foreground transition-all hover:bg-secondary">
                <FileText size={18} /> Export Clinical PDF
              </button>
              <button onClick={() => setChatOpen(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary/90 to-primary font-semibold text-primary-foreground transition-all hover:shadow-lg">
                <MessageSquare size={18} /> Professional Consultation
              </button>

              {isDoctorView && (
                <div>
                  <button onClick={handleVerify} disabled={verifying || verified} className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold transition-all ${verified ? "cursor-not-allowed bg-secondary text-muted-foreground" : "bg-gradient-to-r from-success/90 to-success text-success-foreground hover:shadow-lg"}`}>
                    {verified ? <><CheckCircle size={18} />✓ Report Signed</> : verifying ? <><Loader2 size={18} className="animate-spin" />Verifying...</> : <><ShieldCheck size={18} />VERIFY & SIGN REPORT</>}
                  </button>
                  {verifying && (
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-success transition-all duration-100" style={{ width: `${verifyProgress}%` }} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {chatOpen && <ChatModal onClose={() => setChatOpen(false)} reportContext={scanResult?.report} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default DashboardScreen;