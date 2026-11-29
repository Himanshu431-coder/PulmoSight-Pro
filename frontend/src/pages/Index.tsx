import toast from "react-hot-toast";
import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import LoginScreen from "@/components/LoginScreen";
import UploadScreen from "@/components/UploadScreen";
import AnalysisOverlay from "@/components/AnalysisOverlay";
import DashboardScreen from "@/components/DashboardScreen";

type Screen = "auth" | "upload" | "analyzing" | "dashboard";

export interface ScanResult {
  case_id?: string;
  disease: string;
  confidence: number;
  report: string;
  report_hindi: string;
  heatmap: string | null;
}

const Index = () => {
  const [screen, setScreen] = useState<Screen>("auth");
  const [isDoctorView, setIsDoctorView] = useState(false);
  const [imageBase64, setImageBase64] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  
  const apiDoneRef = useRef(false);
  const errorRef = useRef(false);

  // ── WAKE-UP PING ──
  // Pings the backend the moment the site opens (harmless if laptop is off).
  useEffect(() => {
    fetch("https://anteater-unspoken-idly.ngrok-free.dev/health", { headers: { "ngrok-skip-browser-warning": "true" } }).catch(() => {});
  }, []);

  const handleLogin = useCallback(() => setScreen("upload"), []);

  const handleFileSelected = useCallback(async (base64: string) => {
    setImageBase64(base64);
    setScreen("analyzing");
    apiDoneRef.current = false;
    errorRef.current = false;

    try {
      const byteString = atob(base64.split(',')[1]);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: 'image/png' });
      const file = new File([blob], 'xray_scan.png', { type: 'image/png' });

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('https://anteater-unspoken-idly.ngrok-free.dev/analyze', {
        method: 'POST',
        headers: { "ngrok-skip-browser-warning": "true" },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.error || "Invalid Scan. Please try again.");
        errorRef.current = true;
        setScreen("upload");
        return;
      }
      
      const data = await response.json();
      setScanResult(data);
    } catch (error) {
      console.error("Analysis failed:", error);
      toast.error("Network Error: Could not connect to the AI server.");
      errorRef.current = true;
      setScreen("upload");
      return;
    } finally {
      apiDoneRef.current = true;
    }
  }, []);

  const handleAnalysisComplete = useCallback(() => {
    const checkApi = () => {
      if (errorRef.current) {
        return;
      }
      if (apiDoneRef.current) {
        setScreen("dashboard");
      } else {
        setTimeout(checkApi, 500);
      }
    };
    checkApi();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />
      <AnimatePresence mode="wait">
        {screen === "auth" && <LoginScreen key="auth" onLogin={handleLogin} />}
        
        {screen === "upload" && (
          <UploadScreen
            key="upload"
            onFileSelected={handleFileSelected}
            isDoctorView={isDoctorView}
            setIsDoctorView={setIsDoctorView}
          />
        )}
        
        {screen === "analyzing" && (
          <AnalysisOverlay
            key="analyzing"
            imageBase64={imageBase64}
            onComplete={handleAnalysisComplete}
          />
        )}
        
        {screen === "dashboard" && (
          <DashboardScreen
            key="dashboard"
            imageBase64={imageBase64}
            isDoctorView={isDoctorView}
            scanResult={scanResult}
            onReset={() => { 
              setScreen("upload"); 
              setScanResult(null); 
            }}
            onToggleView={() => setIsDoctorView(!isDoctorView)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;