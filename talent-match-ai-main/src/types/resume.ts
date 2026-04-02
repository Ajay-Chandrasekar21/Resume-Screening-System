export interface Candidate {
  id: string;
  name: string;
  email: string;
  matchScore: number;
  skills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  experience: string;
  experienceYears: number;
  education: string;
  recommendation: 'Selected' | 'Review' | 'Rejected';
  resumeText: string;
  suggestions: string[];
  fileName: string;
}

export interface JobDescription {
  text: string;
  role: string;
}

export type FilterState = {
  minScore: number;
  maxScore: number;
  skills: string[];
  experienceLevel: string;
  recommendation: string;
};
