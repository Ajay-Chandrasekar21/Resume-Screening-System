import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, FileSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ResumeUpload } from '@/components/ResumeUpload';
import { JobDescriptionInput } from '@/components/JobDescriptionInput';
import { CandidateCard } from '@/components/CandidateCard';
import { StatsBar } from '@/components/StatsBar';
import { Filters } from '@/components/Filters';
import { ExportButton } from '@/components/ExportButton';
import { ChatBot } from '@/components/ChatBot';
import { useResumeStore } from '@/hooks/useResumeStore';
import { extractTextFromFile } from '@/lib/extractText';
import { supabase } from '@/integrations/supabase/client';

export default function Index() {
  const {
    candidates, filteredCandidates, jobDescription, setJobDescription,
    filters, setFilters, isAnalyzing, setIsAnalyzing,
    addCandidate, removeCandidate, clearAll, uploadedFiles, setUploadedFiles, defaultFilters,
  } = useResumeStore();

  const allSkills = useMemo(() => {
    const skills = new Set<string>();
    candidates.forEach(c => c.skills.forEach(s => skills.add(s)));
    return Array.from(skills).sort();
  }, [candidates]);

  const chatContext = useMemo(() => {
    if (candidates.length === 0) return 'No candidates analyzed yet.';
    return `Job: ${jobDescription.role}\n\nCandidates:\n${candidates.map(c =>
      `${c.name} - Score: ${c.matchScore}% - ${c.recommendation} - Skills: ${c.skills.join(', ')}`
    ).join('\n')}`;
  }, [candidates, jobDescription]);

  const analyzeResumes = async () => {
    if (!jobDescription.text.trim()) {
      toast.error('Please enter a job description');
      return;
    }
    if (uploadedFiles.length === 0) {
      toast.error('Please upload at least one resume');
      return;
    }

    setIsAnalyzing(true);
    let processed = 0;

    for (const file of uploadedFiles) {
      try {
        const resumeText = await extractTextFromFile(file);

        const { data, error } = await supabase.functions.invoke('analyze-resume', {
          body: {
            resumeText,
            jobDescription: jobDescription.text,
            jobRole: jobDescription.role,
            fileName: file.name,
          },
        });

        if (error) throw error;

        addCandidate({
          ...data,
          id: crypto.randomUUID(),
          resumeText,
          fileName: file.name,
        });
        processed++;
        toast.success(`Analyzed: ${file.name}`);
      } catch (err) {
        console.error(err);
        toast.error(`Failed to analyze: ${file.name}`);
      }
    }

    setIsAnalyzing(false);
    if (processed > 0) {
      toast.success(`${processed} resume(s) analyzed successfully!`);
      setUploadedFiles([]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
              <FileSearch className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-lg leading-tight">ResumeIQ</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Resume Screening</p>
            </div>
          </div>
          <ExportButton candidates={filteredCandidates} />
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Input Section */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="font-heading font-semibold text-lg">Upload Resumes</h2>
            <ResumeUpload files={uploadedFiles} onFilesChange={setUploadedFiles} disabled={isAnalyzing} />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="font-heading font-semibold text-lg">Job Requirements</h2>
            <div className="glass-card p-5">
              <JobDescriptionInput value={jobDescription} onChange={setJobDescription} disabled={isAnalyzing} />
            </div>
          </motion.div>
        </div>

        {/* Analyze Button */}
        <div className="flex items-center gap-3">
          <Button
            onClick={analyzeResumes}
            disabled={isAnalyzing || !jobDescription.text || uploadedFiles.length === 0}
            size="lg"
            className="font-heading"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {isAnalyzing ? 'Analyzing...' : `Analyze ${uploadedFiles.length} Resume(s)`}
          </Button>
          {candidates.length > 0 && (
            <Button variant="outline" size="lg" onClick={clearAll}>
              Clear All
            </Button>
          )}
        </div>

        {/* Results */}
        {candidates.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <StatsBar candidates={candidates} />

            <div className="grid lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1">
                <Filters
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => setFilters(defaultFilters)}
                  allSkills={allSkills}
                />
              </div>

              <div className="lg:col-span-3 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-semibold text-lg">
                    Candidates ({filteredCandidates.length})
                  </h2>
                </div>

                {filteredCandidates.length === 0 ? (
                  <div className="glass-card p-12 text-center text-muted-foreground">
                    No candidates match the current filters.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredCandidates.map((c, i) => (
                      <CandidateCard key={c.id} candidate={c} index={i} onRemove={removeCandidate} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <ChatBot context={chatContext} />
    </div>
  );
}
