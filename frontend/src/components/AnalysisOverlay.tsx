import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Circle, CheckCircle } from "lucide-react";

interface AnalysisOverlayProps {
  imageBase64: string;
  onComplete: () => void;
}

const steps = [
  { text: "Extracting Radiological Features...", completeAt: 1500 },
  { text: "Running Deep Learning Classification...", completeAt: 3000 },
  { text: "Synthesizing Medical Report...", completeAt: 4500 },
];

const AnalysisOverlay = ({ imageBase64, onComplete }: AnalysisOverlayProps) => {
  const [completed, setCompleted] = useState<boolean[]>([false, false, false]);
  const [visible, setVisible] = useState<boolean[]>([false, false, false]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Stagger visibility
    const timers = [
      setTimeout(() => setVisible((v) => { const n = [...v]; n[0] = true; return n; }), 0),
      setTimeout(() => setVisible((v) => { const n = [...v]; n[1] = true; return n; }), 500),
      setTimeout(() => setVisible((v) => { const n = [...v]; n[2] = true; return n; }), 1000),
    ];

    // Complete steps
    steps.forEach((step, i) => {
      timers.push(
        setTimeout(() => setCompleted((c) => { const n = [...c]; n[i] = true; return n; }), step.completeAt)
      );
    });

    // Progress bar
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress(Math.min((elapsed / 4500) * 100, 100));
      if (elapsed >= 4500) clearInterval(interval);
    }, 30);

    // Complete
    timers.push(setTimeout(() => onComplete(), 5000));

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 scale-110 opacity-[0.15] blur-sm"
        style={{ backgroundImage: `url(${imageBase64})`, backgroundSize: "cover", backgroundPosition: "center" }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6">
        <Brain size={48} className="animate-pulse text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Analyzing X-Ray Scan...</h2>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          {steps.map((step, i) => (
            <AnimatePresence key={i}>
              {visible[i] && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3"
                >
                  {completed[i] ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [1.2, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      <CheckCircle size={18} className="text-success" />
                    </motion.div>
                  ) : (
                    <Circle size={18} className="text-muted-foreground/40" />
                  )}
                  <span className={`text-sm transition-colors duration-300 ${completed[i] ? "text-success" : "text-muted-foreground/40"}`}>
                    {step.text}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
        </div>

        {/* Progress bar */}
        <div className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-secondary">
          <motion.div
            className="h-full rounded-full bg-primary"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default AnalysisOverlay;
