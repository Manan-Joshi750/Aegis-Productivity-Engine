import { useState } from 'react';
import { Plus, Clock, Calendar, AlignLeft, Zap, Loader2, Mic } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';

export default function AegisCommandBar() {
  const { createNewTask } = useTaskStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Local Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estTime, setEstTime] = useState(30);
  const [deadline, setDeadline] = useState('');

  // Voice Command Logic using Web Speech API
  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setTitle(transcript); // Instantly populate the input
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !deadline) return;

    setIsSubmitting(true);
    try {
      await createNewTask({
        title,
        description: description || "No description provided.",
        estimatedTimeMinutes: Number(estTime),
        deadline: new Date(deadline).toISOString(),
        weightFactor: 5.0 
      });

      setTitle('');
      setDescription('');
      setEstTime(30);
      setDeadline('');
    } catch (error) {
      console.error("Failed to route task to Aegis backend", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 mb-8 shadow-xl backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 mb-4 text-indigo-400 font-bold text-sm tracking-widest uppercase">
        <Zap className="w-4 h-4" /> Initialize New Objective
      </div>
      
      <div className="flex flex-wrap md:flex-nowrap gap-4 items-end">
        {/* Title Input with Voice Toggle */}
        <div className="flex-1 min-w-[250px] relative">
          <label className="block text-xs text-slate-400 mb-1.5 ml-1">Directive</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Plus className="w-5 h-5 text-slate-500" />
            </div>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isListening ? "Listening..." : "E.g., File Q3 Tax Returns"} 
              className={`w-full pl-10 pr-12 py-3 bg-slate-900 border ${isListening ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-700'} rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition`}
            />
            {/* Voice Button */}
            <button 
              type="button"
              onClick={toggleVoiceInput}
              className={`absolute inset-y-0 right-0 pr-3 flex items-center ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-500 hover:text-indigo-400'} transition`}
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Description Input */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-400 mb-1.5 ml-1">Context (Optional)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <AlignLeft className="w-5 h-5 text-slate-500" />
            </div>
            <input 
              type="text" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..." 
              className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>
        </div>

        {/* Est Time Input */}
        <div className="w-40">
          <label className="block text-xs text-slate-400 mb-1.5 ml-1">Est. Mins</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Clock className="w-4 h-4 text-slate-500" />
            </div>
            <input 
              type="number" 
              min="1"
              required
              value={estTime}
              onChange={(e) => setEstTime(e.target.value)}
              className="w-full pl-9 pr-3 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>

        {/* Deadline Input */}
        <div className="w-48">
          <label className="block text-xs text-slate-400 mb-1.5 ml-1">Absolute Deadline</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="w-4 h-4 text-slate-500" />
            </div>
            <input 
              type="datetime-local" 
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full pl-9 pr-2 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="h-[50px] px-8 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-bold rounded-xl transition flex items-center justify-center min-w-[140px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Routing...
            </>
          ) : (
            "Engage"
          )}
        </button>
      </div>
    </form>
  );
}