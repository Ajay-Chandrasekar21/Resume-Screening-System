import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import * as XLSX from 'xlsx';
import type { Candidate } from '@/types/resume';

interface Props {
  candidates: Candidate[];
}

export function ExportButton({ candidates }: Props) {
  const exportData = candidates.map(c => ({
    Name: c.name,
    Email: c.email,
    'Match Score': c.matchScore,
    Skills: c.skills.join(', '),
    'Matched Skills': c.matchedSkills.join(', '),
    'Missing Skills': c.missingSkills.join(', '),
    Experience: c.experience,
    Education: c.education,
    Recommendation: c.recommendation,
  }));

  const downloadCSV = () => {
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Candidates');
    XLSX.writeFile(wb, 'candidates.csv', { bookType: 'csv' });
  };

  const downloadXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Candidates');
    XLSX.writeFile(wb, 'candidates.xlsx');
  };

  if (candidates.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-1.5" /> Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={downloadCSV}>Export as CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={downloadXLSX}>Export as Excel</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
