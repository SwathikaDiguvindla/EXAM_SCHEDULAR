import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Download, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2,
  Clock,
  MapPin,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';
import { Timetable, ScheduledExam, Config } from '../types';

const Timetables: React.FC = () => {
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchData = async () => {
    const [tRes, cRes] = await Promise.all([
      fetch('/api/timetables'),
      fetch('/api/config')
    ]);
    const [tData, cData] = await Promise.all([tRes.json(), cRes.json()]);
    setTimetables(tData);
    setConfig(cData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    const res = await fetch('/api/generate', { method: 'POST' });
    if (res.ok) {
      fetchData();
    } else {
      const data = await res.json();
      alert(data.error || 'Failed to generate timetable');
    }
    setGenerating(false);
  };

  const exportToCSV = (timetable: Timetable) => {
    const headers = ['Day', 'Slot', 'Subject Code', 'Subject Name', 'Room', 'Students'];
    const rows = timetable.data.schedule.map(s => [
      s.day,
      s.slot,
      s.subjectCode,
      s.subjectName,
      s.roomName,
      s.students
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `timetable_${timetable.id}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const latestTimetable = timetables[0];

  if (loading) return <div className="p-8 text-center text-slate-400">Loading schedules...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Timetable Generation</h2>
          <p className="text-slate-500">Generate and view optimized exam schedules.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={generating}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
        >
          <RefreshCw size={20} className={generating ? 'animate-spin' : ''} />
          {generating ? 'Generating...' : 'Generate New Schedule'}
        </button>
      </div>

      {!latestTimetable ? (
        <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center">
          <Calendar size={64} className="mx-auto text-slate-200 mb-4" />
          <h3 className="text-xl font-bold text-slate-800">No Timetables Yet</h3>
          <p className="text-slate-500 mt-2 max-w-sm mx-auto">
            Add subjects and classrooms, then click the generate button to create your first exam schedule.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="bg-emerald-50 p-3 rounded-xl">
                <CheckCircle2 className="text-emerald-600 w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Scheduled</p>
                <p className="text-2xl font-bold text-slate-900">{latestTimetable.data.schedule.length} Exams</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="bg-amber-50 p-3 rounded-xl">
                <AlertTriangle className="text-amber-600 w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Conflicts</p>
                <p className="text-2xl font-bold text-slate-900">{latestTimetable.data.conflicts.length} Subjects</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-50 p-3 rounded-xl">
                  <Download className="text-indigo-600 w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Actions</p>
                  <p className="text-sm font-bold text-slate-900">Export Data</p>
                </div>
              </div>
              <button 
                onClick={() => exportToCSV(latestTimetable)}
                className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors"
              >
                <Download size={20} />
              </button>
            </div>
          </div>

          {/* Conflict Alert */}
          {latestTimetable.data.conflicts.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
              <AlertTriangle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="font-bold text-amber-800">Scheduling Conflicts Detected</h4>
                <p className="text-sm text-amber-700 mt-1">
                  The following subjects could not be scheduled due to room capacity or slot availability:
                  <span className="font-semibold ml-1">
                    {latestTimetable.data.conflicts.map(c => c.code).join(", ")}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Schedule Grid */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={24} className="text-indigo-600" />
              Examination Schedule
            </h3>
            
            <div className="grid grid-cols-1 gap-8">
              {Array.from({ length: config?.exam_days || 0 }).map((_, i) => {
                const day = i + 1;
                const dayExams = latestTimetable.data.schedule.filter(s => s.day === day);
                
                if (dayExams.length === 0) return null;

                return (
                  <div key={day} className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="h-px bg-slate-200 flex-1" />
                      <span className="bg-slate-100 text-slate-600 px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest">
                        Day {day}
                      </span>
                      <div className="h-px bg-slate-200 flex-1" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {dayExams.map((exam, idx) => (
                        <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group">
                          <div className="flex justify-between items-start mb-4">
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-wider">
                              Slot {exam.slot}
                            </span>
                            <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-600 transition-colors">
                              <Clock size={14} />
                              <span className="text-xs font-medium">
                                {config?.start_time} (Session {exam.slot})
                              </span>
                            </div>
                          </div>
                          
                          <h4 className="text-lg font-bold text-slate-800 leading-tight mb-1">{exam.subjectName}</h4>
                          <p className="text-sm font-mono text-slate-500 mb-4">{exam.subjectCode}</p>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <div className="flex items-center gap-2 text-slate-600">
                              <MapPin size={16} className="text-slate-400" />
                              <span className="text-sm font-medium">{exam.roomName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                              <Users size={16} className="text-slate-400" />
                              <span className="text-sm font-medium">{exam.students}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Timetables;
