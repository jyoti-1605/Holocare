import { Cpu, AlertCircle, Info } from 'lucide-react';

/**
 * AIBadge — Reusable trust indicator for AI-generated data.
 * Shows cyan glow + disclaimer for ALL AI-sourced insights.
 *
 * @param {string} variant - 'inline' | 'panel' (default: 'panel')
 * @param {string} note    - optional override note
 */
export default function AIBadge({ variant = 'panel', note }) {
  if (variant === 'inline') {
    return (
      <span className="ai-badge-inline">
        <Cpu size={10} />
        AI Generated
      </span>
    );
  }

  return (
    <div className="glass-card-ai rounded-xl p-3 mb-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-cyan/10 flex items-center justify-center flex-shrink-0 border border-cyan/20">
          <Cpu size={14} className="text-cyan" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-cyan text-xs font-bold tracking-wide">AI GENERATED INSIGHT</span>
            <span className="ai-badge text-[9px] py-0.5 px-2">AUTO-ANALYZED</span>
          </div>
          <div className="text-muted text-[11px] leading-relaxed">
            {note || 'Based on uploaded patient reports · For clinical reference only'}
          </div>
        </div>
        <div className="ml-auto flex-shrink-0">
          <Info size={13} className="text-cyan/40" />
        </div>
      </div>
    </div>
  );
}
