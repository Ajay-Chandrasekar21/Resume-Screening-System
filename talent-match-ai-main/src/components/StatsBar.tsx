import { Users, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import type { Candidate } from '@/types/resume';

interface Props {
  candidates: Candidate[];
}

export function StatsBar({ candidates }: Props) {
  const total = candidates.length;
  const selected = candidates.filter(c => c.recommendation === 'Selected').length;
  const review = candidates.filter(c => c.recommendation === 'Review').length;
  const rejected = candidates.filter(c => c.recommendation === 'Rejected').length;
  const avgScore = total ? Math.round(candidates.reduce((s, c) => s + c.matchScore, 0) / total) : 0;

  const stats = [
    { label: 'Total', value: total, icon: Users, color: 'text-primary' },
    { label: 'Selected', value: selected, icon: CheckCircle, color: 'text-success' },
    { label: 'Review', value: review, icon: Eye, color: 'text-warning' },
    { label: 'Rejected', value: rejected, icon: AlertCircle, color: 'text-destructive' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {stats.map(s => (
        <div key={s.label} className="glass-card p-4 flex items-center gap-3">
          <s.icon className={`h-5 w-5 ${s.color}`} />
          <div>
            <p className="text-2xl font-heading font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        </div>
      ))}
      <div className="glass-card p-4 flex items-center gap-3">
        <div className="h-5 w-5 rounded-full gradient-text font-bold text-sm flex items-center justify-center">%</div>
        <div>
          <p className="text-2xl font-heading font-bold">{avgScore}%</p>
          <p className="text-xs text-muted-foreground">Avg Score</p>
        </div>
      </div>
    </div>
  );
}
