import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Config } from '../types';

const Configuration: React.FC = () => {
  const [config, setConfig] = useState<Config>({
    exam_days: 5,
    slots_per_day: 3,
    slot_duration: 120,
    start_time: '09:00'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        setConfig(data);
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    if (res.ok) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
    setSaving(false);
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Loading configuration...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Exam Configuration</h2>
        <p className="text-slate-500">Define the parameters for your examination schedule.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Number of Exam Days</label>
              <input 
                type="number" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                value={config.exam_days}
                onChange={e => setConfig({...config, exam_days: parseInt(e.target.value)})}
              />
              <p className="text-xs text-slate-400">Total duration of the exam period.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Slots Per Day</label>
              <input 
                type="number" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                value={config.slots_per_day}
                onChange={e => setConfig({...config, slots_per_day: parseInt(e.target.value)})}
              />
              <p className="text-xs text-slate-400">Number of exam sessions per day.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Slot Duration (min)</label>
              <input 
                type="number" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                value={config.slot_duration}
                onChange={e => setConfig({...config, slot_duration: parseInt(e.target.value)})}
              />
              <p className="text-xs text-slate-400">Standard duration for each exam.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Start Time</label>
              <input 
                type="time" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                value={config.start_time}
                onChange={e => setConfig({...config, start_time: e.target.value})}
              />
              <p className="text-xs text-slate-400">When the first slot begins each day.</p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium"
              >
                <CheckCircle2 size={16} />
                Settings saved successfully
              </motion.div>
            )}
          </div>
          <button 
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm"
          >
            {saving ? 'Saving...' : (
              <>
                <Save size={20} />
                Save Configuration
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default Configuration;
