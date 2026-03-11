import React, { useState, useEffect } from 'react';
import { 
  Users, 
  School, 
  Calendar, 
  Plus, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { motion } from 'motion/react';
import { Stats } from '../types';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<Stats>({ subjects: 0, classrooms: 0, timetables: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  const cards = [
    { 
      label: 'Total Subjects', 
      value: stats.subjects, 
      icon: Users, 
      color: 'bg-blue-500', 
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      tab: 'subjects'
    },
    { 
      label: 'Classrooms', 
      value: stats.classrooms, 
      icon: School, 
      color: 'bg-emerald-500', 
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      tab: 'classrooms'
    },
    { 
      label: 'Generated Timetables', 
      value: stats.timetables, 
      icon: Calendar, 
      color: 'bg-indigo-500', 
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      tab: 'timetables'
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back!</h2>
        <p className="text-slate-500 mt-1">Here's what's happening with your exam schedules today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => onNavigate(card.tab)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`${card.bg} p-3 rounded-xl`}>
                <card.icon className={`${card.text} w-6 h-6`} />
              </div>
              <TrendingUp className="text-slate-300 w-5 h-5" />
            </div>
            <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">{card.label}</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold text-slate-900">{loading ? '...' : card.value}</span>
              <span className="text-slate-400 text-sm font-normal">total</span>
            </div>
            <div className="mt-4 flex items-center text-indigo-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Manage {card.label.split(' ')[1]} <ArrowRight size={14} className="ml-1" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => onNavigate('subjects')}
              className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
            >
              <div className="bg-slate-100 p-3 rounded-full mb-3 group-hover:bg-white">
                <Plus className="text-slate-600 group-hover:text-indigo-600" />
              </div>
              <span className="text-sm font-medium text-slate-700">Add Subject</span>
            </button>
            <button 
              onClick={() => onNavigate('classrooms')}
              className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all group"
            >
              <div className="bg-slate-100 p-3 rounded-full mb-3 group-hover:bg-white">
                <Plus className="text-slate-600 group-hover:text-emerald-600" />
              </div>
              <span className="text-sm font-medium text-slate-700">Add Room</span>
            </button>
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-2xl shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-2">Ready to schedule?</h3>
            <p className="text-indigo-100 mb-6 max-w-xs">Generate a conflict-free timetable based on your current subjects and classrooms.</p>
            <button 
              onClick={() => onNavigate('timetables')}
              className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-sm"
            >
              Generate Now
            </button>
          </div>
          <Calendar className="absolute -right-8 -bottom-8 w-48 h-48 text-indigo-500 opacity-20 transform -rotate-12" />
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
