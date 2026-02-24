import { Job, UserPreferences, MatchScore } from '@/types';

const STORAGE_KEY = 'jobTrackerPreferences';

export function getStoredPreferences(): UserPreferences | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as UserPreferences;
  } catch {
    return null;
  }
}

export function savePreferences(preferences: UserPreferences): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}

export function calculateMatchScore(job: Job, preferences: UserPreferences | null): MatchScore {
  const breakdown = {
    titleMatch: 0,
    descriptionMatch: 0,
    locationMatch: 0,
    modeMatch: 0,
    experienceMatch: 0,
    skillsMatch: 0,
    recencyBonus: 0,
    sourceBonus: 0,
  };

  if (!preferences) {
    return { score: 0, breakdown };
  }

  // +25 if any roleKeyword appears in job.title (case-insensitive)
  if (preferences.roleKeywords.length > 0) {
    const titleLower = job.title.toLowerCase();
    const hasTitleMatch = preferences.roleKeywords.some(
      keyword => keyword.trim() && titleLower.includes(keyword.toLowerCase().trim())
    );
    if (hasTitleMatch) breakdown.titleMatch = 25;
  }

  // +15 if any roleKeyword appears in job.description
  if (preferences.roleKeywords.length > 0) {
    const descLower = job.description.toLowerCase();
    const hasDescMatch = preferences.roleKeywords.some(
      keyword => keyword.trim() && descLower.includes(keyword.toLowerCase().trim())
    );
    if (hasDescMatch) breakdown.descriptionMatch = 15;
  }

  // +15 if job.location matches preferredLocations
  if (preferences.preferredLocations.length > 0) {
    const jobLocationLower = job.location.toLowerCase();
    const hasLocationMatch = preferences.preferredLocations.some(
      loc => loc.toLowerCase() === jobLocationLower || jobLocationLower.includes(loc.toLowerCase())
    );
    if (hasLocationMatch) breakdown.locationMatch = 15;
  }

  // +10 if job.mode matches preferredMode
  if (preferences.preferredMode.length > 0) {
    if (preferences.preferredMode.includes(job.mode)) {
      breakdown.modeMatch = 10;
    }
  }

  // +10 if job.experience matches experienceLevel
  if (preferences.experienceLevel && job.experience === preferences.experienceLevel) {
    breakdown.experienceMatch = 10;
  }

  // +15 if overlap between job.skills and user.skills (any match)
  if (preferences.skills.length > 0) {
    const jobSkillsLower = job.skills.map(s => s.toLowerCase());
    const hasSkillsMatch = preferences.skills.some(
      skill => skill.trim() && jobSkillsLower.includes(skill.toLowerCase().trim())
    );
    if (hasSkillsMatch) breakdown.skillsMatch = 15;
  }

  // +5 if postedDaysAgo <= 2
  if (job.postedDaysAgo <= 2) {
    breakdown.recencyBonus = 5;
  }

  // +5 if source is LinkedIn
  if (job.source === 'LinkedIn') {
    breakdown.sourceBonus = 5;
  }

  // Calculate total score and cap at 100
  const totalScore = Object.values(breakdown).reduce((sum, val) => sum + val, 0);
  const score = Math.min(totalScore, 100);

  return { score, breakdown };
}

export function getMatchScoreColor(score: number): {
  bg: string;
  text: string;
  label: string;
} {
  if (score >= 80) {
    return { bg: 'bg-green-100', text: 'text-green-800', label: 'Excellent Match' };
  } else if (score >= 60) {
    return { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Good Match' };
  } else if (score >= 40) {
    return { bg: 'bg-gray-200', text: 'text-gray-700', label: 'Fair Match' };
  } else {
    return { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Low Match' };
  }
}
