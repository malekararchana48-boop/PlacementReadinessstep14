'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings,
  Search,
  MapPin,
  Building2,
  GraduationCap,
  ExternalLink,
  Filter,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Briefcase,
  DollarSign,
  Clock,
} from 'lucide-react';
import { Job, UserPreferences } from '@/types';
import { mockJobs, availableLocations, experienceLevels, workModes, sources } from '@/lib/mockData';
import { getStoredPreferences, calculateMatchScore, getMatchScoreColor } from '@/lib/matchScore';

interface Filters {
  keyword: string;
  location: string;
  mode: string;
  experience: string;
  source: string;
}

type SortOption = 'latest' | 'matchScore' | 'salary';

export default function DashboardPage() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [showOnlyMatches, setShowOnlyMatches] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    keyword: '',
    location: '',
    mode: '',
    experience: '',
    source: '',
  });
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = getStoredPreferences();
    setPreferences(stored);
  }, []);

  // Calculate match scores for all jobs
  const jobsWithScores = useMemo(() => {
    return mockJobs.map(job => ({
      ...job,
      matchScore: calculateMatchScore(job, preferences),
    }));
  }, [preferences]);

  // Apply filters with AND logic
  const filteredJobs = useMemo(() => {
    return jobsWithScores.filter(job => {
      // Keyword filter
      if (filters.keyword) {
        const keywordLower = filters.keyword.toLowerCase();
        const matchesKeyword =
          job.title.toLowerCase().includes(keywordLower) ||
          job.description.toLowerCase().includes(keywordLower) ||
          job.company.toLowerCase().includes(keywordLower);
        if (!matchesKeyword) return false;
      }

      // Location filter
      if (filters.location && job.location !== filters.location) {
        return false;
      }

      // Mode filter
      if (filters.mode && job.mode !== filters.mode) {
        return false;
      }

      // Experience filter
      if (filters.experience && job.experience !== filters.experience) {
        return false;
      }

      // Source filter
      if (filters.source && job.source !== filters.source) {
        return false;
      }

      // Show only matches toggle
      if (showOnlyMatches && preferences) {
        if (job.matchScore.score < preferences.minMatchScore) {
          return false;
        }
      }

      return true;
    });
  }, [jobsWithScores, filters, showOnlyMatches, preferences]);

  // Sort jobs
  const sortedJobs = useMemo(() => {
    const jobs = [...filteredJobs];
    switch (sortBy) {
      case 'latest':
        return jobs.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
      case 'matchScore':
        return jobs.sort((a, b) => b.matchScore.score - a.matchScore.score);
      case 'salary':
        return jobs.sort((a, b) => {
          const getMinSalary = (salary?: string) => {
            if (!salary) return 0;
            const match = salary.match(/\$(\d+)k/);
            return match ? parseInt(match[1]) : 0;
          };
          return getMinSalary(b.salary) - getMinSalary(a.salary);
        });
      default:
        return jobs;
    }
  }, [filteredJobs, sortBy]);

  const hasPreferences = preferences !== null;
  const noMatches = sortedJobs.length === 0;

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Job Notification Tracker</h1>
            </div>
            <button
              onClick={() => router.push('/settings')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Preferences Banner */}
        {!hasPreferences && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-amber-800 text-sm">
              Set your preferences to activate intelligent matching.
              <button
                onClick={() => router.push('/settings')}
                className="ml-2 font-semibold underline hover:text-amber-900"
              >
                Go to Settings
              </button>
            </p>
          </div>
        )}

        {/* Filter Bar */}
        <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <h2 className="font-semibold text-gray-900">Filters</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {/* Keyword Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs..."
                value={filters.keyword}
                onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Location Filter */}
            <select
              value={filters.location}
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">All Locations</option>
              {availableLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>

            {/* Mode Filter */}
            <select
              value={filters.mode}
              onChange={(e) => setFilters(prev => ({ ...prev, mode: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">All Modes</option>
              {workModes.map(mode => (
                <option key={mode.value} value={mode.value}>{mode.label}</option>
              ))}
            </select>

            {/* Experience Filter */}
            <select
              value={filters.experience}
              onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">All Levels</option>
              {experienceLevels.map(level => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>

            {/* Source Filter */}
            <select
              value={filters.source}
              onChange={(e) => setFilters(prev => ({ ...prev, source: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">All Sources</option>
              {sources.map(source => (
                <option key={source.value} value={source.value}>{source.label}</option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="latest">Sort: Latest</option>
              <option value="matchScore">Sort: Match Score</option>
              <option value="salary">Sort: Salary</option>
            </select>
          </div>

          {/* Show Only Matches Toggle */}
          {hasPreferences && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={() => setShowOnlyMatches(!showOnlyMatches)}
                className="flex items-center gap-3"
              >
                {showOnlyMatches ? (
                  <ToggleRight className="w-10 h-6 text-blue-600" />
                ) : (
                  <ToggleLeft className="w-10 h-6 text-gray-400" />
                )}
                <span className="text-sm font-medium text-gray-700">
                  Show only jobs above my threshold ({preferences?.minMatchScore}%)
                </span>
              </button>
              <span className="text-sm text-gray-500">
                Showing {sortedJobs.length} of {mockJobs.length} jobs
              </span>
            </div>
          )}
        </div>

        {/* Job Listings */}
        {noMatches ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No roles match your criteria
            </h3>
            <p className="text-gray-500 mb-4">
              Adjust filters or lower threshold to see more jobs.
            </p>
            <button
              onClick={() => {
                setFilters({ keyword: '', location: '', mode: '', experience: '', source: '' });
                setShowOnlyMatches(false);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sortedJobs.map((job) => {
              const scoreColors = getMatchScoreColor(job.matchScore.score);
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-600">{job.company}</p>
                    </div>
                    {/* Match Score Badge */}
                    <div
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${scoreColors.bg} ${scoreColors.text}`}
                      title={scoreColors.label}
                    >
                      {job.matchScore.score}% Match
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                      <Building2 className="w-3 h-3" />
                      {job.mode}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                      <GraduationCap className="w-3 h-3" />
                      {job.experience}
                    </span>
                    {job.salary && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded-md">
                        <DollarSign className="w-3 h-3" />
                        {job.salary}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md">
                      <Clock className="w-3 h-3" />
                      {job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo}d ago`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded border border-gray-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      Source: {job.source}
                    </span>
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Apply
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
