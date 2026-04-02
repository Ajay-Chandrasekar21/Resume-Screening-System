import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { JobDescription } from '@/types/resume';

const JOB_ROLES = [
  'Java Developer', 'Python Developer', 'Frontend Developer', 'Full Stack Developer',
  'Data Analyst', 'Data Scientist', 'DevOps Engineer', 'Cloud Architect',
  'Product Manager', 'UI/UX Designer', 'Machine Learning Engineer', 'QA Engineer',
  'Mobile Developer', 'Cybersecurity Analyst', 'Other',
];

interface Props {
  value: JobDescription;
  onChange: (jd: JobDescription) => void;
  disabled?: boolean;
}

export function JobDescriptionInput({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="font-heading font-medium">Job Role</Label>
        <Select value={value.role} onValueChange={role => onChange({ ...value, role })} disabled={disabled}>
          <SelectTrigger>
            <SelectValue placeholder="Select a job role" />
          </SelectTrigger>
          <SelectContent>
            {JOB_ROLES.map(role => (
              <SelectItem key={role} value={role}>{role}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label className="font-heading font-medium">Job Description</Label>
        <Textarea
          placeholder="Paste the full job description here..."
          value={value.text}
          onChange={e => onChange({ ...value, text: e.target.value })}
          rows={6}
          disabled={disabled}
          className="resize-none"
        />
      </div>
    </div>
  );
}
