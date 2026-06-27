import { useState, useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, LayoutGrid, Zap, ToggleLeft, ToggleRight, CalendarClock, LayoutList, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import MicroActionEngine from './MicroActionEngine';

export default function AegisDashboard() {
  // Pull our global state and actions from Zustand
  const { 
    fetchTasks, 
    isLoading, 
    error, 
    isDecluttered, 
    toggleDeclutter, 
    getVisibleTasks, 
    getHighestUrgencyTask 
  } = useTaskStore();

  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'focus'

  // Fetch data on mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const visibleTasks = getVisibleTasks();
  const topTask = getHighestUrgencyTask();

  // Helper for agent styling
  const getAgentStyling = (agent) => {
    switch (agent) {
      case 'Aegis': return { icon: <ShieldAlert className="w-5 h-5 text-red-500" />, border: 'border-red-500', bg: 'bg-red-500/10' };
      case 'Chronos': return { icon: <CalendarClock className="w-5 h-5 text-blue-400" />, border: 'border-blue-500', bg: 'bg-blue-500/10' };
      case 'Stratum': return { icon: <LayoutList className="w-5 h-5 text-purple-400" />, border: 'border-purple-500', bg: 'bg-purple-500/10' };
      default: return { icon: <AlertTriangle className="w-5 h-5 text-gray-400" />, border: 'border-gray-500', bg: 'bg-gray-800' };
    }
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center text-xl text-slate-300 font-mono animate-pulse">Synchronizing Aegis...</div>;
  if (error) return <div className="flex h-screen items-center justify-center text-red-400 font-mono">{error}</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-8 flex flex-col">
      
      {/* TOP NAVIGATION BAR */}
      <header className="max-w-6xl w-full mx-auto flex justify-between items-center mb-8 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-red-500" />
            Aegis Command
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-mono">Autonomous Intervention Engine</p>
        </div>

        <div className="flex items-center gap-6">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
            <button 
              onClick={() => setViewMode('focus')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition ${viewMode === 'focus' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Zap className="w-4 h-4" /> Focus View
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <LayoutGrid className="w-4 h-4" /> Triage Grid
            </button>
          </div>

          {/* Global De-Clutter Switch */}
          <button 
            onClick={toggleDeclutter}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-500 transition text-sm font-bold text-slate-300"
          >
            {isDecluttered ? <ToggleRight className="w-6 h-6 text-green-400" /> : <ToggleLeft className="w-6 h-6 text-slate-500" />}
            De-Clutter (U &lt; 1.5)
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-6xl w-full mx-auto flex-1">
        
        {viewMode === 'focus' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center pt-10"
          >
            <h2 className="text-slate-400 font-mono mb-4 text-sm tracking-widest uppercase flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" /> Active Intervention Locked
            </h2>
            
            <MicroActionEngine task={topTask} />
            
          </motion.div>
        )}

        {viewMode === 'grid' && (
          <motion.div layout className="grid gap-4">
            <AnimatePresence>
              {visibleTasks.map((task) => {
                const style = getAgentStyling(task.currentAgent);
                return (
                  <motion.div 
                    layout // This prop tells Framer Motion to animate changes in position!
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    key={task._id} 
                    className="p-5 rounded-xl border border-slate-700 bg-slate-800/50 flex justify-between items-center relative overflow-hidden"
                  >
                    <div className={`absolute top-0 left-0 w-1 h-full ${style.bg} ${style.border} border-l-4`}></div>
                    <div className="pl-4">
                      <h3 className="text-xl font-bold text-white mb-1">{task.title}</h3>
                      <div className="flex gap-4 text-xs font-mono text-slate-400">
                        <span>Due: {formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}</span>
                        <span>•</span>
                        <span>U-Score: {task.metadata.lastUrgencyScore.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-md ${style.bg} border ${style.border}`}>
                      {style.icon}
                      <span className="font-bold text-sm tracking-wide">{task.currentAgent}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {visibleTasks.length === 0 && (
              <p className="text-center text-slate-500 font-mono mt-10">No critical tasks found. Aegis is standing by.</p>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}