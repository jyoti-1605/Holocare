import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { User, Send, FileText } from 'lucide-react';

const MOCK_NOTES = [
  { author: 'Dr. Sarah Chen', role: 'Chief of Medicine', time: new Date(Date.now() - 3600000).toISOString(), content: 'Patient reviewed on ward round. Clinical condition consistent with current management plan. Continue monitoring closely.' },
  { author: 'Nurse Kavitha', role: 'Ward Nurse', time: new Date(Date.now() - 7200000).toISOString(), content: 'Vitals recorded every 4 hours. Patient cooperative and comfortable. IV line patent. Medications administered as scheduled.' },
];

export default function NotesTab({ patient }) {
  const [notes, setNotes] = useState(MOCK_NOTES);
  const [newNote, setNewNote] = useState('');
  const [author] = useState('Dr. Sarah Chen');

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes(n => [{
      author,
      role: 'Chief of Medicine',
      time: new Date().toISOString(),
      content: newNote.trim(),
    }, ...n]);
    setNewNote('');
  };

  return (
    <div className="space-y-3">
      {/* Add note input */}
      <div className="glass-card p-3">
        <div className="text-xs text-muted uppercase tracking-wider mb-2">Add Clinical Note</div>
        <div className="flex gap-2">
          <textarea
            className="holoinput resize-none text-sm flex-1"
            rows={3}
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            placeholder="Type clinical observation or note..."
            onKeyDown={(e) => e.key === 'Enter' && e.ctrlKey && addNote()}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-muted text-xs">Ctrl+Enter to submit</span>
          <button className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5" onClick={addNote}>
            <Send size={11} /> Post Note
          </button>
        </div>
      </div>

      {/* Notes feed */}
      <div className="space-y-2">
        {notes.map((note, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-3"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-full bg-cyan/15 border border-cyan/25 flex items-center justify-center">
                <User size={12} className="text-cyan" />
              </div>
              <div>
                <div className="text-white text-xs font-semibold">{note.author}</div>
                <div className="text-muted text-[10px]">{note.role}</div>
              </div>
              <div className="ml-auto text-muted text-[10px] font-mono">
                {format(new Date(note.time), 'dd MMM · HH:mm')}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText size={11} className="text-muted mt-0.5 flex-shrink-0" />
              <p className="text-white/80 text-xs leading-relaxed">{note.content}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
