import { useState, useCallback } from 'react';
import type { Candidate, JobDescription, FilterState } from '@/types/resume';

const defaultFilters: FilterState = {
  minScore: 0,
  maxScore: 100,
  skills: [],
  experienceLevel: '',
  recommendation: '',
};

export function useResumeStore() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobDescription, setJobDescription] = useState<JobDescription>({ text: '', role: '' });
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const addCandidate = useCallback((candidate: Candidate) => {
    setCandidates(prev => {
      const exists = prev.find(c => c.id === candidate.id);
      if (exists) return prev.map(c => c.id === candidate.id ? candidate : c);
      return [...prev, candidate].sort((a, b) => b.matchScore - a.matchScore);
    });
  }, []);

  const removeCandidate = useCallback((id: string) => {
    setCandidates(prev => prev.filter(c => c.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setCandidates([]);
    setUploadedFiles([]);
  }, []);

  const filteredCandidates = candidates.filter(c => {
    if (c.matchScore < filters.minScore || c.matchScore > filters.maxScore) return false;
    if (filters.experienceLevel) {
      const years = c.experienceYears;
      if (filters.experienceLevel === 'junior' && years > 2) return false;
      if (filters.experienceLevel === 'mid' && (years < 2 || years > 5)) return false;
      if (filters.experienceLevel === 'senior' && years < 5) return false;
    }
    if (filters.recommendation && c.recommendation !== filters.recommendation) return false;
    if (filters.skills.length > 0 && !filters.skills.some(s => c.skills.map(sk => sk.toLowerCase()).includes(s.toLowerCase()))) return false;
    return true;
  });

  return {
    candidates,
    filteredCandidates,
    jobDescription,
    setJobDescription,
    filters,
    setFilters,
    isAnalyzing,
    setIsAnalyzing,
    addCandidate,
    removeCandidate,
    clearAll,
    uploadedFiles,
    setUploadedFiles,
    defaultFilters,
  };
}
