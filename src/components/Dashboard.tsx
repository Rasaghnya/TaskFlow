import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { 
  Plus, 
  Settings, 
  LogOut, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Calendar, 
  Tag, 
  Users, 
  Trophy, 
  TrendingUp,
  Play,
  Pause,
  RotateCcw,
  MoreVertical,
  Download,
  Flame,
  Star,
  Sparkles
} from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Task, Quote, Priority } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import confetti from 'canvas-confetti';

import { TaskModal } from './TaskModal';

export function Dashboard() {
  const { profile, logout } = useAuth();
  const { tasks, loading, addTask, updateTask, deleteTask } = useTasks();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pomodoro State
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/quote')
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json();
        return data?.quote && data?.author ? data : null;
      })
      .then((data) => {
        if (data) setQuote(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      toast.success("Pomodoro session completed! Take a break.");
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#ffffff']
      });
      if (activeTaskId) {
        const task = tasks.find(t => t.id === activeTaskId);
        if (task) {
          updateTask(activeTaskId, {
            pomodoro: {
              ...task.pomodoro,
              completedPomodoros: task.pomodoro.completedPomodoros + 1,
              totalTimeSpent: task.pomodoro.totalTimeSpent + 25 * 60
            }
          });
        }
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft, activeTaskId, tasks, updateTask]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await addTask({ title: newTaskTitle });
      setNewTaskTitle('');
      setIsAddingTask(false);
      toast.success("Task created with golden aura.");
    } catch (err) {
      toast.error("Failed to create task.");
    }
  };

  const toggleTask = async (task: Task) => {
    const newCompletedStatus = !task.isCompleted;
    await updateTask(task.id, { isCompleted: newCompletedStatus });
    
    if (newCompletedStatus && profile) {
      confetti({
        particleCount: 50,
        scalar: 0.7,
        colors: ['#f59e0b']
      });

      // Update User XP
      const xpGain = task.priority === 'urgent' ? 25 : 10;
      const newXp = (profile.xp || 0) + xpGain;
      const newLevel = Math.floor(newXp / 100) + 1;
      
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        xp: newXp,
        level: newLevel
      });

      if (newLevel > profile.level) {
        toast.success(`LEVEL UP! You are now Level ${newLevel}`, {
          description: "Your aura shines brighter than ever.",
          icon: <Trophy className="w-5 h-5 text-gold" />
        });
      } else {
        toast.success(`+${xpGain} XP gained!`);
      }
    }
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "AuraTask_Export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const completedCount = tasks.filter(t => t.isCompleted).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  // Chart Data
  const chartData = [
    { name: 'Completed', value: completedCount },
    { name: 'Pending', value: tasks.length - completedCount }
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#080808] font-sans selection:bg-amber-500/30">
      {/* Top Navigation */}
      <header className="flex items-center justify-between px-8 h-16 border-b border-amber-900/30 bg-black/40 backdrop-blur-md shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-amber-600 to-yellow-300 rounded-lg shadow-[0_0_15px_rgba(251,191,36,0.5)] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-black" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-yellow-200 uppercase">Aura Task</h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse shadow-[0_0_5px_#fbbf24]"></div>
            <span className="text-[10px] font-medium text-amber-200 uppercase tracking-widest">All Devices Synced</span>
          </div>
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full border-2 border-black bg-gray-800 flex items-center justify-center text-[10px] uppercase font-bold text-white">{profile?.displayName?.slice(0, 2)}</div>
          </div>
          <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl bg-amber-900/20 border border-amber-500/30 text-amber-400">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-64 border-r border-amber-900/20 bg-black/20 p-6 flex-col gap-8">
          <section>
            <h3 className="text-[10px] font-bold text-amber-500/60 uppercase tracking-[0.2em] mb-4">Productivity Score</h3>
            <div className="relative flex items-center justify-center h-32">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="#1c1917" strokeWidth="8" fill="transparent" />
                <circle 
                  cx="48" cy="48" r="40" 
                  stroke="#f59e0b" strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="251.2" 
                  strokeDashoffset={251.2 - (251.2 * progress / 100)} 
                  strokeLinecap="round" 
                  className="transition-all duration-1000 ease-out drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-amber-400">{Math.round(progress)}%</span>
                <span className="text-[9px] text-gray-500 uppercase tracking-widest">Daily Goal</span>
              </div>
            </div>
          </section>

          <nav className="flex flex-col gap-2">
            <SidebarItem active={activeTab === 'all'} onClick={() => setActiveTab('all')} icon={<CheckCircle2 className="w-5 h-5" />} label="Dashboard" />
            <SidebarItem active={activeTab === 'today'} onClick={() => setActiveTab('today')} icon={<Calendar className="w-5 h-5" />} label="Focus Today" />
            <SidebarItem active={activeTab === 'shared'} onClick={() => setActiveTab('shared')} icon={<Users className="w-5 h-5" />} label="Collaboration" />
          </nav>

          {quote && (
            <div className="mt-auto p-4 bg-gradient-to-b from-amber-500/5 to-transparent border border-amber-900/30 rounded-2xl sidebar-gradient">
              <p className="text-[11px] italic text-gray-400 leading-relaxed">
                "{quote.quote}"
              </p>
              <p className="text-[9px] text-amber-500 mt-2 text-right font-bold uppercase tracking-wider">— {quote.author}</p>
            </div>
          )}
          
          <Button variant="ghost" className="justify-start text-gray-500 hover:text-amber-200" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </aside>

        {/* Center Task List */}
        <section className="flex-1 p-8 bg-black/10 overflow-y-auto flex flex-col min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-end mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Focus Flow</h2>
              <p className="text-gray-500 text-sm mt-1">You have {tasks.filter(t => !t.isCompleted).length} pending tasks in your aura.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="h-9 px-4 bg-amber-500/10 border-amber-500/20 text-amber-400 text-xs font-bold" onClick={exportData}>
                <Download className="w-3.5 h-3.5 mr-2" /> Export
              </Button>
              <Button onClick={() => setIsAddingTask(true)} className="h-9 px-4 bg-amber-600 hover:bg-amber-700 text-black rounded-lg text-xs font-bold shadow-[0_0_15px_rgba(217,119,6,0.4)]">
                + New Task
              </Button>
            </div>
          </div>

          <div className="space-y-6 flex-1 max-w-4xl">
            {/* Search */}
            <div className="relative group">
              <Input 
                placeholder="Search your destiny..." 
                className="h-12 bg-black/40 border-white/5 focus:border-amber-500/40 pl-12 rounded-2xl transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Sparkles className="w-5 h-5 text-amber-500/30 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-amber-400 transition-colors" />
            </div>

            <AnimatePresence mode="popLayout">
              {isAddingTask && (
                <motion.form 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  onSubmit={handleAddTask}
                  className="p-6 rounded-2xl bg-black/40 border-l-4 border-l-amber-500 border border-white/5 gold-glow"
                >
                  <Input 
                    autoFocus
                    placeholder="Capture your next goal..." 
                    className="h-12 text-lg mb-4 bg-transparent border-white/10"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                  />
                  <div className="flex gap-3 justify-end">
                    <Button type="button" variant="ghost" className="text-gray-500" onClick={() => setIsAddingTask(false)}>Cancel</Button>
                    <Button type="submit" className="bg-amber-500 text-black font-bold">Initiate Task</Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="py-20 text-center border-2 border-dashed border-amber-900/20 rounded-3xl">
                  <Sparkles className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                  <p className="text-zinc-500 text-sm">Your task aura is clear. Set some goals.</p>
                </div>
              ) : (
                tasks
                  .filter(t => {
                    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
                    if (activeTab === 'shared') return matchesSearch && t.sharedWith.length > 0;
                    if (activeTab === 'today') {
                        const today = new Date().toISOString().split('T')[0];
                        return matchesSearch && t.deadline?.startsWith(today);
                    }
                    return matchesSearch;
                  })
                  .map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onToggle={() => toggleTask(task)}
                      onDelete={() => {
                          deleteTask(task.id);
                          toast.info("Task aura dissolved.");
                      }}
                      onEdit={() => setEditingTask(task)}
                      onPomodoro={() => {
                        setActiveTaskId(task.id);
                        setTimeLeft(25 * 60);
                        setTimerActive(true);
                        toast.info(`Focusing on: ${task.title}`);
                      }}
                    />
                  ))
              )}
            </div>

            {/* Level Up Progress Integration */}
            <div className="mt-12 p-6 bg-gradient-to-r from-black to-amber-900/10 border border-amber-500/20 rounded-2xl flex items-center gap-6">
              <div className="w-14 h-14 bg-black border-2 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)] rounded-2xl flex items-center justify-center relative shrink-0">
                <span className="text-2xl font-black text-amber-400">{profile?.level || 1}</span>
                <div className="absolute -bottom-2 bg-amber-500 text-black text-[8px] font-bold px-2 py-0.5 rounded italic">LVL UP</div>
              </div>
              <div className="flex-1">
                 <div className="flex justify-between items-end mb-2">
                   <span className="text-xs font-bold text-gray-300">Warrior Status</span>
                   <span className="text-[10px] text-amber-500 font-mono tracking-widest">{profile?.xp || 0} / {((profile?.level || 1) * 100)} XP</span>
                 </div>
                 <div className="h-2 bg-gray-800 rounded-full overflow-hidden border border-white/5">
                   <div 
                    className="h-full bg-amber-500 shadow-[0_0_10px_#f59e0b] transition-all duration-1000" 
                    style={{ width: `${(profile?.xp || 0) % 100}%` }}
                   />
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Active Focus & Timer */}
        <aside className="hidden xl:flex w-80 border-l border-amber-900/20 bg-black/20 p-6 flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Active Session</h3>
          </div>

          <div className="bg-black/60 rounded-3xl p-8 border border-amber-500/10 flex flex-col items-center mb-8 shadow-inner">
            <h2 className="text-5xl font-mono font-light text-amber-400 tracking-tighter mb-2 gold-text-glow">
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </h2>
            <span className="text-[9px] uppercase font-bold text-gray-500 tracking-[0.3em]">Pomodoro Flow</span>
            <div className="flex gap-4 mt-8">
              <Button 
                size="icon" 
                className={`w-12 h-12 rounded-full border border-amber-500/30 flex items-center justify-center hover:bg-amber-500/10 transition-colors ${timerActive ? 'text-amber-500' : 'text-amber-400'}`}
                onClick={() => setTimerActive(!timerActive)}
              >
                {timerActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
              </Button>
              <Button 
                size="icon" 
                variant="outline" 
                className="w-12 h-12 rounded-full border-gray-700 flex items-center justify-center hover:bg-white/5 transition-colors text-gray-400"
                onClick={() => { setTimerActive(false); setTimeLeft(25 * 60); }}
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="space-y-8">
            <Card className="bg-black/20 border-white/5 rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Tag className="w-3 h-3 text-amber-400" /> Aura Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#f59e0b' : '#1c1917'} />
                        ))}
                      </Bar>
                      <XAxis dataKey="name" hide />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#000', border: '1px solid #f59e0b', borderRadius: '8px', fontSize: '10px' }} 
                        itemStyle={{ color: '#f59e0b' }} 
                        cursor={{ fill: 'transparent' }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/20">
              <div className="flex items-center gap-2 mb-2">
                 <Sparkles className="w-4 h-4 text-amber-500" />
                 <h4 className="text-[10px] font-bold text-amber-200 uppercase tracking-widest">Aura System</h4>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed">Notifications synced. Reminders enabled for all high priority auric tasks.</p>
            </div>
            
            <Button onClick={exportData} className="w-full py-6 bg-white/5 border border-white/10 rounded-xl text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest">
              Export Aura Data
            </Button>
          </div>
        </aside>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-10 bg-black border-t border-amber-900/30 flex items-center justify-between px-6 shrink-0">
        <div className="flex gap-6">
          <span className="text-[9px] font-bold text-amber-500/60 uppercase tracking-[0.2em]">User: {profile?.displayName}</span>
          <span className="hidden sm:inline text-[9px] font-bold text-gray-600 uppercase tracking-[0.2em]">Session Synced</span>
        </div>
        <div className="flex items-center gap-3">
           <span className="text-[9px] text-gray-500 uppercase font-mono">Build v1.0.0-gold</span>
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
        </div>
      </footer>

      <TaskModal 
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
        onSave={(updates) => {
            if (editingTask) {
                updateTask(editingTask.id, updates);
                toast.success("Golden aura updated.");
            }
        }}
      />
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
        active 
          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
          : 'text-gray-400 hover:text-amber-200 hover:bg-white/5'
      }`}
    >
      <div className={active ? 'text-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.5)]' : ''}>
        {icon}
      </div>
      <span className="text-sm font-semibold">{label}</span>
      {active && <motion.div layoutId="sidebar-active" className="ml-auto w-1 h-3 rounded-full bg-amber-500" />}
    </button>
  );
}

function TaskCard({ task, onToggle, onDelete, onPomodoro, onEdit }: { task: Task, onToggle: () => void, onDelete: () => void, onPomodoro: () => void, onEdit: () => void }) {
  const completedSubtasks = task.subtasks.filter(s => s.isCompleted).length;
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group bg-black/40 border-white/5 p-4 rounded-xl flex items-center justify-between hover:border-amber-500/40 transition-all border ${
        task.priority === 'urgent' && !task.isCompleted ? 'border-l-4 border-l-red-500' : 
        task.priority === 'high' && !task.isCompleted ? 'border-l-4 border-l-amber-500' : 'border-l border-l-white/5'
      } ${task.isCompleted ? 'opacity-40 grayscale pointer-events-none' : ''}`}
    >
      <div className="flex items-center gap-4 flex-1">
        <div 
          onClick={onToggle}
          className={`w-5 h-5 border-2 rounded-full flex items-center justify-center cursor-pointer transition-all ${
            task.isCompleted ? 'bg-amber-500 border-amber-500' : 'border-amber-500/60 group-hover:bg-amber-500/10'
          }`}
        >
          {task.isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-black" strokeWidth={3} />}
        </div>
        
        <div className="flex-1 min-w-0" onClick={onEdit}>
          <h4 className={`font-semibold text-white truncate ${task.isCompleted ? 'line-through text-gray-500' : ''}`}>{task.title}</h4>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
             {task.priority !== 'medium' && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
                  task.priority === 'urgent' ? 'bg-red-500/20 text-red-400' : 
                  task.priority === 'high' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'
                }`}>
                  {task.priority}
                </span>
             )}
             {task.deadline && (
                <span className="text-[9px] text-gray-500 font-medium flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5" /> {new Date(task.deadline).toLocaleDateString()}
                </span>
             )}
             {task.subtasks.length > 0 && (
                <span className="text-[9px] text-gray-500 font-medium">Subtasks: {completedSubtasks}/{task.subtasks.length}</span>
             )}
             <div className="flex gap-1">
                {task.tags.map(t => (
                  <span key={t} className="text-[9px] text-amber-500/60 transition-colors uppercase font-bold group-hover:text-amber-400">#{t}</span>
                ))}
             </div>
          </div>
        </div>
      </div>

      <div className="text-right flex items-center gap-4 ml-4">
        {task.sharedWith.length > 0 && (
          <div className="hidden sm:flex -space-x-1">
            <div className="w-5 h-5 rounded-full border border-black bg-amber-700"></div>
            <div className="w-5 h-5 rounded-full border border-black bg-gray-600"></div>
          </div>
        )}
        
    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-500 hover:text-amber-400 hover:bg-amber-500/10" onClick={onPomodoro}>
            <Clock className="w-4 h-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-amber-400 hover:bg-amber-500/10 transition-colors">
              <MoreVertical className="w-4 h-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-black border-amber-900/30 text-white min-w-[140px]">
              <DropdownMenuItem className="text-xs hover:bg-amber-500/10 hover:text-amber-400 cursor-pointer" onClick={onEdit}>Details</DropdownMenuItem>
              <DropdownMenuItem className="text-xs hover:bg-amber-500/10 hover:text-amber-400 cursor-pointer" onClick={onEdit}>Collaborate</DropdownMenuItem>
              <DropdownMenuItem className="text-xs text-red-400 hover:bg-red-500/10 cursor-pointer" onClick={onDelete}>Dissolve</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  );
}

// Minimal Components used above
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { Sparkles as SparklesIcon } from 'lucide-react';
