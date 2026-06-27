import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Bot, ArrowRight, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';

export default function AccountabilityBuddy({ isOpen, onClose, task }) {
  const { fetchTaskDetails, enterMicroTaskTunnel } = useTaskStore();
  
  const [isThinking, setIsThinking] = useState(false);
  const [steps, setSteps] = useState([]);

  useEffect(() => {
    if (isOpen && task) {
      let isMounted = true;
      setIsThinking(true);
      setSteps([]);

      // Trigger the voice IMMEDIATELY upon opening
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const textToSpeak = `I see you're stuck on ${task.title}. Panic causes paralysis. Let's bypass the anxiety by breaking this into ridiculously small micro-steps.`;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }

      // Fetch REAL AI data from the updated backend
      const getRealAIParams = async () => {
        try {
          const data = await fetchTaskDetails(task._id);
          
          if (isMounted) {
            // Striping out the fallback. We only use what Gemini gives us.
            const microSteps = data.subTasks && data.subTasks.length > 0 ? data.subTasks.slice(0, 3) : [];
            setSteps(microSteps);
            setIsThinking(false);
          }
        } catch (error) {
          console.error("Failed to fetch AI steps:", error);
          if (isMounted) setIsThinking(false);
        }
      };

      setTimeout(getRealAIParams, 1200);

      return () => {
        isMounted = false;
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      };
    }
  }, [isOpen, task, fetchTaskDetails]);

  const handleStartTunnel = () => {
    if (steps.length > 0) {
      enterMicroTaskTunnel(task, steps);
      onClose(); 
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 cursor-pointer"
          />
          
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0f172a] border-l border-slate-700 shadow-2xl z-50 flex flex-col"
          >
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <div className="flex items-center gap-3 text-indigo-400 font-bold text-lg">
                <Bot className="w-6 h-6" /> Aegis Coach
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition bg-slate-800 p-2 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <div className="mb-8 flex gap-4 items-start">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 mt-1">
                  <MessageCircle className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none text-slate-300 border border-slate-700/50 leading-relaxed text-sm">
                  I see you're stuck on <span className="text-white font-semibold">"{task?.title}"</span>. Panic causes paralysis. Let's bypass the anxiety by breaking this into 3 ridiculously small micro-steps.
                </div>
              </div>

              {isThinking ? (
                <div className="flex items-center gap-3 text-slate-400 text-sm font-mono animate-pulse pl-14">
                  <Loader2 className="w-4 h-4 animate-spin" /> Deconstructing task via Stratum...
                </div>
              ) : (
                <div className="space-y-4 pl-14">
                  {steps.map((sub, index) => (
                    <motion.div
                      key={sub._id || index}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.3 }}
                      className="flex gap-3 items-start bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 shadow-sm"
                    >
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold border border-indigo-500/30 shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <span className="text-sm text-slate-300 leading-relaxed">{sub.title}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-900/80">
              <button 
                onClick={handleStartTunnel}
                disabled={isThinking || steps.length === 0}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition flex justify-center items-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {isThinking ? "Analyzing..." : "I can do step 1"} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}