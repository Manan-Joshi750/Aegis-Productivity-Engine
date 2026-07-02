import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';

const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { loginUser, registerUser, isLoading, authError } = useTaskStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      await loginUser(email, password);
    } else {
      await registerUser(email, password);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden relative"
      >
        {/* Decorative Top Border */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500"></div>

        <div className="p-8">
          <div className="flex flex-col items-center justify-center mb-8">
            <ShieldAlert className="w-16 h-16 text-red-500 mb-4 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
            <h1 className="text-3xl font-bold text-white tracking-tight">AEGIS</h1>
            <p className="text-slate-400 font-mono text-xs uppercase tracking-[0.2em] mt-2 text-center">
              Autonomous Productivity Engine
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-400 text-sm font-semibold mb-2">OPERATIVE ID (EMAIL)</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition font-mono"
                placeholder="agent@aegis.com"
              />
            </div>
            
            <div>
              <label className="block text-slate-400 text-sm font-semibold mb-2">PASSCODE</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition font-mono tracking-widest"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
                {authError}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:bg-red-600/50 text-white font-bold rounded-lg transition flex justify-center items-center gap-2 mt-4"
            >
              {isLoading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Authenticating...</>
              ) : isLogin ? (
                <><LogIn className="w-5 h-5" /> Initialize Access</>
              ) : (
                <><UserPlus className="w-5 h-5" /> Register Operative</>
              )}
            </button>
          </form>
        </div>

        <div className="border-t border-slate-800 p-4 bg-slate-800/50 flex justify-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-slate-400 hover:text-white text-sm font-medium transition"
          >
            {isLogin ? "No account? Request Registration →" : "← Back to Authorization"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthScreen;