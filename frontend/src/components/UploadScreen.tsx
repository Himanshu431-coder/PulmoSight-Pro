import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Stethoscope, UploadCloud } from "lucide-react";

interface UploadScreenProps {
  onFileSelected: (base64: string) => void;
  isDoctorView: boolean;
  setIsDoctorView: (v: boolean) => void;
}

const UploadScreen = ({ onFileSelected, isDoctorView, setIsDoctorView }: UploadScreenProps) => {
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setThumbnail(base64);
      setTimeout(() => onFileSelected(base64), 1000);
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen flex-col"
    >
      {/* Top Nav */}
      <div className="fixed top-0 left-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Stethoscope size={20} className="text-primary" />
          <span className="text-lg font-semibold text-foreground">PulmoSight Clinical AI</span>
        </div>

        {/* Doctor Toggle */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Patient</span>
          <button
            onClick={() => setIsDoctorView(!isDoctorView)}
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 ${
              isDoctorView ? "bg-primary" : "bg-muted"
            }`}
          >
            <div
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-all duration-300 ${
                isDoctorView ? "left-[26px]" : "left-0.5"
              }`}
            />
          </button>
          <span>Doctor</span>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="flex flex-1 items-center justify-center px-4 pt-16">
        <div className="w-full max-w-lg">
          <div
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-border p-12 transition-all duration-200 hover:scale-[1.01] hover:border-primary hover:bg-secondary/50"
          >
            <UploadCloud size={64} className="text-muted-foreground/50" />
            <p className="text-xl font-semibold text-muted-foreground">Select Radiological Asset</p>
            <p className="text-sm text-muted-foreground/60">Supports DICOM • PNG • JPEG</p>
          </div>

          {thumbnail && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 flex justify-center"
            >
              <img
                src={thumbnail}
                alt="Preview"
                className="h-20 w-20 rounded-lg border border-border object-cover"
              />
            </motion.div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default UploadScreen;
