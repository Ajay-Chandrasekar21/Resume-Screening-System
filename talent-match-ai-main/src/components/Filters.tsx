import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import type { FilterState } from '@/types/resume';

interface Props {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  onReset: () => void;
  allSkills: string[];
}

export function Filters({ filters, onChange, onReset, allSkills }: Props) {
  return (
    <div className="glass-card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
          <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
        </Button>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Score Range: {filters.minScore}–{filters.maxScore}%</Label>
        <Slider
          min={0}
          max={100}
          step={5}
          value={[filters.minScore, filters.maxScore]}
          onValueChange={([min, max]) => onChange({ ...filters, minScore: min, maxScore: max })}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Experience Level</Label>
        <Select value={filters.experienceLevel} onValueChange={v => onChange({ ...filters, experienceLevel: v === 'all' ? '' : v })}>
          <SelectTrigger className="h-9">
            <SelectValue placeholder="All levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            <SelectItem value="junior">Junior (0-2 yrs)</SelectItem>
            <SelectItem value="mid">Mid (2-5 yrs)</SelectItem>
            <SelectItem value="senior">Senior (5+ yrs)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Recommendation</Label>
        <Select value={filters.recommendation} onValueChange={v => onChange({ ...filters, recommendation: v === 'all' ? '' : v })}>
          <SelectTrigger className="h-9">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Selected">Selected</SelectItem>
            <SelectItem value="Review">Review</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {allSkills.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs">Skills</Label>
          <Select value={filters.skills[0] || ''} onValueChange={v => onChange({ ...filters, skills: v === 'all' ? [] : [v] })}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="All skills" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All skills</SelectItem>
              {allSkills.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
