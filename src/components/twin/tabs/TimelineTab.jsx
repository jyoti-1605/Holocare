import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { BedDouble, FlaskConical, ScanLine, Pill, Stethoscope, Activity, FileText, Cpu } from 'lucide-react';

const EVENT_ICONS = {
  admission: BedDouble, lab: FlaskConical, scan: ScanLine, medication: Pill,
  procedure: Activity, note: FileText, diagnosis: Stethoscope, discharge: BedDouble,
};

const EVENT_COLORS = {
  admission: '#00d4ff', lab: '#a29bfe', scan: '#00ff88',
  medication: '#ffb347', procedure: '#ff6b6b', note: '#8892a4',
  diagnosis: '#ff9f43', discharge: '#00ff88',
};

export default function TimelineTab({ patient }) {
  const events = [...(patient.timeline || [])].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));

  return (
    <div className="space-y-0">
      {events.map((event, i) => {
        const Icon = EVENT_ICONS[event.event_type] || FileText;
        const color = EVENT_COLORS[event.event_type] || '#8892a4';
        return (
          <motion.div
            key={i}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.06 }}
            className="flex gap-4 relative"
          >
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10"
                style={{ background: `${color}15`, border: `1.5px solid ${color}50` }}>
                <Icon size={13} style={{ color }} />
              </div>
              {i < events.length - 1 && (
                <div className="timeline-line w-px flex-1 my-1" style={{ background: `linear-gradient(to bottom, ${color}30, transparent)` }} />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-4">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div>
                  <span className="text-white text-sm font-semibold">{event.title}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="chip text-[10px] capitalize" style={{ background: `${color}12`, color, borderColor: `${color}30` }}>
                      {event.event_type}
                    </span>
                    <span className="text-muted text-[10px]">by {event.performed_by}</span>
                    {event.source_type === 'ai_generated' && (
                      <span className="ai-badge-inline"><Cpu size={8} />AI</span>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-muted text-[10px] font-mono">
                    {format(new Date(event.event_date), 'dd MMM yyyy')}
                  </div>
                  <div className="text-muted text-[10px]">
                    {format(new Date(event.event_date), 'HH:mm')}
                  </div>
                </div>
              </div>
              <p className="text-muted text-xs leading-relaxed">{event.description}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
