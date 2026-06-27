import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Copy, CheckCircle, ShieldAlert, Mail, LifeBuoy, Target, LogOut } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useTaskStore } from '../store/useTaskStore';

export default function MicroActionEngine({ task, onStuck }) {
  const { 
    microTaskMode, 
    activeMicroSteps, 
    currentMicroStepIndex, 
    advanceMicroStep, 
    exitMicroTaskTunnel,
    incrementResolvedCount,
    markTaskComplete
  } = useTaskStore();

  if (!task) return null;

  // Now Async to handle DB call
  const handleCompleteStep = async () => {
    const isFinished = advanceMicroStep();
    
    if (isFinished) {
      incrementResolvedCount();
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#ec4899'] 
      });
      // THE COMPLETION LOOP: Permanently clear task and load next
      await markTaskComplete(task._id);
    }
  };

  const determineTaskType = () => {
    const context = (task.title + " " + task.description).toLowerCase();
    if (context.includes('bank') || context.includes('loan') || context.includes('pay') || context.includes('fine')) return 'Critical-Financial';
    if (context.includes('email') || context.includes('write') || context.includes('draft') || context.includes('message')) return 'Communication';
    return 'General';
  };

  const taskType = determineTaskType();

  const renderActionUI = () => {
    if (taskType === 'Critical-Financial') {
      return (
        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-sm font-mono text-red-400 mb-2 tracking-widest uppercase">
            <ShieldAlert className="inline w-4 h-4 mr-2 mb-1" />
            Financial Lockdown Required
          </p>
          <motion.a 
            href="https://netbanking.hdfcbank.com/netbanking/" 
            target="_blank" 
            rel="noopener noreferrer" 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{ boxShadow: ['0px 0px 0px rgba(239,68,68,0)', '0px 0px 20px rgba(239,68,68,0.6)', '0px 0px 0px rgba(239,68,68,0)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-500 text-white text-lg font-bold rounded-xl transition"
          >
            Launch Secure Portal <ExternalLink className="w-5 h-5" />
          </motion.a>
        </div>
      );
    }

    if (taskType === 'Communication') {
      return (
        <div className="mt-8 w-full max-w-2xl mx-auto text-left">
          <div className="flex items-center gap-2 text-indigo-400 mb-2 font-mono text-sm uppercase tracking-widest pl-2">
            <Mail className="w-4 h-4" /> Aegis Draft Generated
          </div>
          <div className="p-4 bg-slate-900 border border-slate-700 rounded-t-xl text-slate-300 text-sm font-serif italic relative">
            "Dear team, I am writing to provide a critical update regarding our current sprint timeline. Please review the attached documentation..."
          </div>
          <button className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-b-xl transition">
            <Copy className="w-5 h-5" /> Copy & Open Client
          </button>
        </div>
      );
    }

    return (
      <div className="mt-8">
        <button 
          onClick={() => markTaskComplete(task._id)} // Allows generic completion
          className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-700 hover:bg-emerald-600 text-white font-bold rounded-xl transition mx-auto w-full max-w-sm"
        >
          <CheckCircle className="w-5 h-5" /> Mark as Resolved
        </button>
      </div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {microTaskMode && activeMicroSteps.length > 0 ? (
        <motion.div 
          key="tunnel-view"
          initial={{ scale: 0.9, opacity: 0, y: 20 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.9, opacity: 0, y: -20 }}
          className="p-10 rounded-3xl border-2 border-indigo-500/50 bg-slate-900 shadow-[0_0_50px_-12px_rgba(99,102,241,0.3)] w-full max-w-2xl text-center relative overflow-hidden"
        >
          <div className="text-indigo-400 font-mono text-sm tracking-widest uppercase mb-6 flex items-center justify-center gap-2">
            <Target className="w-5 h-5" /> Focus Tunnel: Step {currentMicroStepIndex + 1} of {activeMicroSteps.length}
          </div>
          
          <h1 className="text-3xl font-extrabold text-white mb-10 leading-relaxed px-4">
            {activeMicroSteps[currentMicroStepIndex].title}
          </h1>
          
          <button
            onClick={handleCompleteStep}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-lg font-bold rounded-xl transition mx-auto w-full shadow-lg shadow-indigo-600/20"
          >
            <CheckCircle className="w-6 h-6" />
            {currentMicroStepIndex === activeMicroSteps.length - 1 ? "Complete Sequence" : "Mark Done & Continue"}
          </button>

          <div className="mt-8 pt-6 border-t border-slate-800 flex justify-center">
            <button
              onClick={exitMicroTaskTunnel}
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-slate-600/50 bg-transparent hover:bg-slate-700/50 hover:border-slate-500/50 text-slate-400 hover:text-slate-200 transition-all duration-300 cursor-pointer overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-slate-500/0 via-slate-500/10 to-slate-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
              <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span className="text-sm font-semibold tracking-wide">Exit Focus Tunnel</span>
            </button>
          </div>
        </motion.div>

      ) : (
        <motion.div 
          key="standard-view"
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="p-10 rounded-3xl border border-slate-700 bg-slate-800/80 shadow-2xl w-full max-w-3xl text-center relative overflow-hidden"
        >
          {task.currentAgent === 'Aegis' && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-32 bg-red-500/20 blur-[100px] pointer-events-none"></div>
          )}

          <h1 className="text-4xl font-extrabold text-white mb-4 relative z-10">{task.title}</h1>
          <p className="text-xl text-slate-400 mb-6 relative z-10">{task.description}</p>
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-sm font-mono text-slate-300 mb-4">
            Time Req: {task.estimatedTimeMinutes}m
          </div>

          <div className="border-t border-slate-700/50 mt-4 pt-4 relative z-10">
            {renderActionUI()}
            
            <div className="mt-6 pt-6 border-t border-slate-700/30 flex justify-center">
              <button 
                onClick={onStuck}
                className="group relative inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-slate-600/50 bg-transparent hover:bg-indigo-500/10 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-300 transition-all duration-300 cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                <LifeBuoy className="w-4 h-4 transition-transform group-hover:scale-110" />
                <span className="text-sm font-semibold tracking-wide">I feel overwhelmed. Break this down.</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}