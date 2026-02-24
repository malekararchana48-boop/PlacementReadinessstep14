'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Briefcase, MapPin, Building2, GraduationCap, Wrench, Target } from 'lucide-react';
import { UserPreferences } from '@/types';
import { getStoredPreferences, savePreferences } from '@/lib/matchScore';
import { availableLocations, experienceLevels, workModes } from '@/lib/mockData';

export default function SettingsPage() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<UserPreferences>({
    roleKeywords: [],
    preferredLocations: [],
    preferredMode: [],
    experienceLevel: '',
    skills: [],
    minMatchScore: 40,
  });
  const [roleKeywordsInput, setRoleKeywordsInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = getStoredPreferences();
    if (stored) {
      setPreferences(stored);
      setRoleKeywordsInput(stored.roleKeywords.join(', '));
      setSkillsInput(stored.skills.join(', '));
    }
  }, []);

  const handleSave = () => {
    savePreferences(preferences);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleRoleKeywordsChange = (value: string) => {
    setRoleKeywordsInput(value);
    const keywords = value.split(',').map(k => k.trim()).filter(k => k);
    setPreferences(prev => ({ ...prev, roleKeywords: keywords }));
  };

  const handleSkillsChange = (value: string) => {
    setSkillsInput(value);
    const skills = value.split(',').map(s => s.trim()).filter(s => s);
    setPreferences(prev => ({ ...prev, skills }));
  };

  const toggleLocation = (location: string) => {
    setPreferences(prev => ({
      ...prev,
      preferredLocations: prev.preferredLocations.includes(location)
        ? prev.preferredLocations.filter(l => l !== location)
        : [...prev.preferredLocations, location],
    }));
  };

  const toggleMode = (mode: 'Remote' | 'Hybrid' | 'Onsite') => {
    setPreferences(prev => ({
      ...prev,
      preferredMode: prev.preferredMode.includes(mode)
        ? prev.preferredMode.filter(m => m !== mode)
        : [...prev.preferredMode, mode],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Preferences</h1>
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Preferences
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {saved && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm font-medium">Preferences saved successfully!</p>
          </div>
        )}

        <div className="space-y-6">
          {/* Role Keywords */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Role Keywords</h2>
                <p className="text-sm text-gray-500">Enter keywords that should appear in job titles and descriptions</p>
              </div>
            </div>
            <input
              type="text"
              value={roleKeywordsInput}
              onChange={(e) => handleRoleKeywordsChange(e.target.value)}
              placeholder="e.g., React, Frontend, Full Stack"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            <p className="mt-2 text-xs text-gray-500">Separate keywords with commas</p>
          </section>

          {/* Preferred Locations */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-50 rounded-lg">
                <MapPin className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Preferred Locations</h2>
                <p className="text-sm text-gray-500">Select locations you&apos;re interested in</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableLocations.map((location) => (
                <button
                  key={location}
                  onClick={() => toggleLocation(location)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    preferences.preferredLocations.includes(location)
                      ? 'bg-green-100 text-green-800 border-2 border-green-300'
                      : 'bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-gray-200'
                  }`}
                >
                  {location}
                </button>
              ))}
            </div>
          </section>

          {/* Work Mode */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Building2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Work Mode</h2>
                <p className="text-sm text-gray-500">Select your preferred work arrangements</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {workModes.map((mode) => (
                <label
                  key={mode.value}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 cursor-pointer transition-all ${
                    preferences.preferredMode.includes(mode.value as 'Remote' | 'Hybrid' | 'Onsite')
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={preferences.preferredMode.includes(mode.value as 'Remote' | 'Hybrid' | 'Onsite')}
                    onChange={() => toggleMode(mode.value as 'Remote' | 'Hybrid' | 'Onsite')}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <span className="text-sm font-medium text-gray-700">{mode.label}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Experience Level */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Experience Level</h2>
                <p className="text-sm text-gray-500">Select your target experience level</p>
              </div>
            </div>
            <select
              value={preferences.experienceLevel}
              onChange={(e) => setPreferences(prev => ({ ...prev, experienceLevel: e.target.value as UserPreferences['experienceLevel'] }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
            >
              <option value="">Select experience level</option>
              {experienceLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </section>

          {/* Skills */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-rose-50 rounded-lg">
                <Wrench className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Skills</h2>
                <p className="text-sm text-gray-500">Enter skills you want to match against job requirements</p>
              </div>
            </div>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => handleSkillsChange(e.target.value)}
              placeholder="e.g., React, TypeScript, Node.js"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all"
            />
            <p className="mt-2 text-xs text-gray-500">Separate skills with commas</p>
          </section>

          {/* Minimum Match Score */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-cyan-50 rounded-lg">
                <Target className="w-5 h-5 text-cyan-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Minimum Match Score</h2>
                <p className="text-sm text-gray-500">Set the threshold for job matching (0-100)</p>
              </div>
            </div>
            <div className="space-y-4">
              <input
                type="range"
                min="0"
                max="100"
                value={preferences.minMatchScore}
                onChange={(e) => setPreferences(prev => ({ ...prev, minMatchScore: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">0</span>
                <span className="text-2xl font-bold text-cyan-600">{preferences.minMatchScore}</span>
                <span className="text-sm text-gray-500">100</span>
              </div>
              <p className="text-xs text-gray-500">
                Jobs with a match score below this threshold will be hidden when &quot;Show only matches&quot; is enabled
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
