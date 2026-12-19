import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Task, Priority, Subtask } from '../types';
import { X, Plus, Calendar as CalendarIcon, Tag, Users, Repeat } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { format } from 'date-fns';
import { ScrollArea } from './ui/scroll-area';

interface TaskModalProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updates: Partial<Task>) => void;
}

export function TaskModal({ task, open, onOpenChange, onSave }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<Priority>(task?.priority || 'medium');
  const [deadline, setDeadline] = useState<Date | undefined>(task?.deadline ? new Date(task.deadline) : undefined);
  const [subtasks, setSubtasks] = useState<Subtask[]>(task?.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const [tags, setTags] = useState<string[]>(task?.tags || []);
  const [newTag, setNewTag] = useState('');
  const [sharedEmail, setSharedEmail] = useState('');

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks([...subtasks, { id: Math.random().toString(36).substr(2, 9), title: newSubtask, isCompleted: false }]);
    setNewSubtask('');
  };

  const handleAddTag = () => {
    if (!newTag.trim() || tags.includes(newTag)) return;
    setTags([...tags, newTag]);
    setNewTag('');
  };

  const handleSubmit = () => {
    onSave({
      title,
      description,
      priority,
      deadline: deadline?.toISOString(),
      subtasks,
      tags,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#080808] border-amber-900/30 text-white gold-glow">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-3 bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-yellow-200 uppercase tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-yellow-300 shadow-[0_0_10px_rgba(251,191,36,0.3)] flex items-center justify-center">
              <Plus className="w-5 h-5 text-black" strokeWidth={2.5} />
            </div>
            Task Configuration
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="grid gap-6 py-4">
            {/* Title & Priority */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-3 space-y-2">
                <Label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Aura Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} className="bg-black/40 border-white/5 focus:border-amber-500/40" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                  <SelectTrigger className="bg-black/40 border-white/5 uppercase text-[10px] font-bold tracking-wider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black border-amber-900/30 text-white">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Description</Label>
              <textarea 
                className="w-full min-h-[100px] p-3 rounded-xl bg-black/40 border border-white/5 focus:border-amber-500/40 outline-none resize-none text-sm text-gray-300"
                placeholder="Inscribe the details of your destiny..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Subtasks */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                Subtasks 
                <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-none text-[9px] uppercase tracking-widest">{subtasks.length}</Badge>
              </Label>
              <div className="space-y-2">
                {subtasks.map((st, i) => (
                   <div key={st.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 group">
                    <span className={`text-sm ${st.isCompleted ? 'line-through text-gray-600' : 'text-gray-300'}`}>{st.title}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                      onClick={() => setSubtasks(subtasks.filter((_, idx) => idx !== i))}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input 
                    value={newSubtask} 
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Capture a sub-goal..." 
                    className="h-10 text-xs bg-black/40 border-white/10 focus:border-amber-500/40" 
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                  />
                  <Button variant="secondary" size="icon" className="h-10 w-10 shrink-0 bg-white/5 border border-white/10" onClick={handleAddSubtask}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Deadline & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Deadline</Label>
                <Popover>
                  <PopoverTrigger className="w-full flex items-center justify-start text-left font-normal bg-black/40 border border-white/10 rounded-lg px-3 h-10 text-sm text-gray-300 hover:bg-white/5 transition-colors">
                    <CalendarIcon className="mr-2 h-4 w-4 text-amber-500 shrink-0" />
                    {deadline ? format(deadline, "PPP") : <span className="text-gray-600">Sync with time...</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-black border-amber-900/30">
                    <Calendar
                      mode="single"
                      selected={deadline}
                      onSelect={setDeadline}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Auric Tags</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(t => (
                    <Badge key={t} className="bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase text-[9px] font-bold tracking-widest">
                      {t} 
                      <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setTags(tags.filter(tag => tag !== t))} />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input 
                    value={newTag} 
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="New tag..." 
                    className="h-10 text-xs bg-black/40 border-white/10 focus:border-amber-500/40" 
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  />
                  <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-amber-500" onClick={handleAddTag}>
                    <Tag className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Separator className="bg-white/5" />

            {/* Collaboration & Recurring */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                  <Users className="w-3 h-3 text-amber-500" /> Collaboration
                </Label>
                <div className="flex gap-2">
                    <Input placeholder="Enter user UID..." className="h-10 text-xs bg-black/40 border-white/10 focus:border-amber-500/40" />
                    <Button variant="outline" size="sm" className="h-10 bg-white/5 border-white/10 text-[10px] font-bold uppercase tracking-wider">Invite</Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                  <Repeat className="w-3 h-3 text-amber-500" /> Recurring
                </Label>
                <Select defaultValue="none">
                  <SelectTrigger className="bg-black/40 border-white/10 h-10 uppercase text-[10px] font-bold tracking-wider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black border-amber-900/30 text-white">
                    <SelectItem value="none">Not recurring</SelectItem>
                    <SelectItem value="daily">Every day</SelectItem>
                    <SelectItem value="weekly">Every week</SelectItem>
                    <SelectItem value="monthly">Every month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="mt-8 flex-col sm:flex-row gap-2">
          <Button variant="ghost" className="text-gray-500 uppercase text-[10px] font-bold tracking-wider" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} className="bg-amber-600 hover:bg-amber-700 text-black font-bold uppercase text-[11px] tracking-[0.2em] shadow-[0_0_15px_rgba(217,119,6,0.4)] transition-all">Update Aura</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
