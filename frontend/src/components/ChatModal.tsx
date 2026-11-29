import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, X, Stethoscope, Send, Loader2 } from "lucide-react";

interface ChatModalProps {
  onClose: () => void;
  reportContext?: string;
}

interface Message {
  role: "ai" | "user";
  text: string;
}

const ChatModal = ({ onClose, reportContext }: ChatModalProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "Hello, I am PulmoSight Clinical AI. I have analyzed the diagnostic report. Ask me any questions about the findings, recommended next steps, or treatment protocols." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = async () => {
    if (!input.trim() || typing) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setTyping(true);

    try {
      // Connect to REAL backend /chat endpoint on HuggingFace
      const response = await fetch("https://anteater-unspoken-idly.ngrok-free.dev/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
        body: JSON.stringify({
          question: userMsg,
          report_context: reportContext || "No report available."
        }),
      });

      if (!response.ok) throw new Error("API Error");
      const data = await response.json();
      
      setMessages((m) => [...m, { role: "ai", text: data.answer }]);
    } catch (error) {
      // Fallback if backend is offline or sleeping
      setMessages((m) => [...m, { 
        role: "ai", 
        text: "I'm currently unable to connect to the clinical database. The AI server might be waking up from sleep mode. Please try again in 30 seconds or consult your physician." 
      }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed bottom-0 left-0 right-0 z-50 flex h-[70vh] flex-col rounded-t-3xl border-t border-border bg-card"
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <Bot size={20} className="text-primary" />
            <span className="text-base font-semibold text-foreground">Clinical AI Assistant</span>
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] text-success border border-success/20">LIVE</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "ai" && (
                <div className="mr-2 flex flex-col items-center">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                    <Stethoscope size={12} className="text-primary" />
                  </div>
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === "user"
                    ? "rounded-tr-sm bg-muted text-foreground"
                    : "rounded-tl-sm border border-primary/20 bg-primary/10 text-foreground/90"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-start">
              <div className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                <Stethoscope size={12} className="text-primary" />
              </div>
              <div className="inline-flex items-center gap-1 rounded-2xl bg-secondary px-4 py-3">
                <Loader2 size={14} className="animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Analyzing report...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex h-16 items-center gap-3 border-t border-border bg-card px-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about the diagnosis..."
            className="h-11 flex-1 rounded-full border border-border bg-secondary px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || typing}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </div>
      </motion.div>
    </>
  );
};

export default ChatModal;