import { motion } from 'framer-motion';
import { User, Briefcase, GraduationCap, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScoreRing } from '@/components/ScoreRing';
import type { Candidate } from '@/types/resume';

interface Props {
  candidate: Candidate;
  index: number;
  onRemove: (id: string) => void;
}

const recBadgeClass: Record<string, string> = {
  Selected: 'bg-success/15 text-success border-success/30',
  Review: 'bg-warning/15 text-warning border-warning/30',
  Rejected: 'bg-destructive/15 text-destructive border-destructive/30',
};

export function CandidateCard({ candidate, index, onRemove }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-5 space-y-4"
    >
      <div className="flex items-start gap-4">
        <ScoreRing score={candidate.matchScore} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-heading font-semibold text-lg">{candidate.name}</h3>
            <Badge variant="outline" className={recBadgeClass[candidate.recommendation]}>
              {candidate.recommendation}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground truncate">{candidate.email}</p>
          <p className="text-xs text-muted-foreground mt-1">{candidate.fileName}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onRemove(candidate.id)} className="shrink-0 text-muted-foreground hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{candidate.experience}</span>
        <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" />{candidate.education}</span>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-heading font-medium text-muted-foreground uppercase tracking-wider">Matched Skills</p>
        <div className="flex flex-wrap gap-1.5">
          {candidate.matchedSkills.map(s => (
            <Badge key={s} className="bg-success/10 text-success border-success/20 text-xs">{s}</Badge>
          ))}
        </div>
      </div>

      {candidate.missingSkills.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-heading font-medium text-muted-foreground uppercase tracking-wider">Missing Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {candidate.missingSkills.map(s => (
              <Badge key={s} variant="outline" className="text-destructive/70 border-destructive/20 text-xs">{s}</Badge>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-primary hover:underline"
      >
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        {expanded ? 'Hide' : 'Show'} suggestions
      </button>

      {expanded && candidate.suggestions.length > 0 && (
        <motion.ul
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="text-sm text-muted-foreground space-y-1 pl-4 list-disc"
        >
          {candidate.suggestions.map((s, i) => <li key={i}>{s}</li>)}
        </motion.ul>
      )}
    </motion.div>
  );
}
