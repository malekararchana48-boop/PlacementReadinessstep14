export interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  mode: 'Remote' | 'Hybrid' | 'Onsite';
  experience: 'Entry' | 'Mid' | 'Senior' | 'Lead';
  skills: string[];
  salary?: string;
  postedDaysAgo: number;
  source: 'LinkedIn' | 'Indeed' | 'Glassdoor' | 'Other';
  url: string;
}

export interface UserPreferences {
  roleKeywords: string[];
  preferredLocations: string[];
  preferredMode: ('Remote' | 'Hybrid' | 'Onsite')[];
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead' | '';
  skills: string[];
  minMatchScore: number;
}

export interface MatchScore {
  score: number;
  breakdown: {
    titleMatch: number;
    descriptionMatch: number;
    locationMatch: number;
    modeMatch: number;
    experienceMatch: number;
    skillsMatch: number;
    recencyBonus: number;
    sourceBonus: number;
  };
}
