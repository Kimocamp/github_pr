// SearchInterface: handles single-user search and two-user comparison submission
'use client';

import { useState } from 'react';
import { Search, Users, Loader2, AlertCircle } from 'lucide-react';
import { githubService } from '../services/github';
import { GitHubUser, GitHubRepository } from '../types/github';

interface SearchInterfaceProps {
  onUserSearch: (data: { user: GitHubUser; repositories: GitHubRepository[] }) => void;
  onComparison: (data: { user1: GitHubUser; user2: GitHubUser }) => void;
}

export default function SearchInterface({ onUserSearch, onComparison }: SearchInterfaceProps) {
  // UI state for modes and inputs
  const [username, setUsername] = useState('');
  const [compareUser1, setCompareUser1] = useState('');
  const [compareUser2, setCompareUser2] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchMode, setSearchMode] = useState<'single' | 'compare'>('single');

  // Single-user profile + repos fetch
  const handleSingleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setError('');

    try {
      const data = await githubService.getUserWithRepositories(username.trim());
      onUserSearch(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  // Two-user comparison fetch (users only, repos loaded in comparison view)
  const handleCompareSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compareUser1.trim() || !compareUser2.trim()) return;

    setLoading(true);
    setError('');

    try {
      const data = await githubService.compareUsers(compareUser1.trim(), compareUser2.trim());
      onComparison(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compare users');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Intro copy */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Explore GitHub Profiles
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Search for GitHub users, view their profiles, repositories, and compare different developers
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setSearchMode('single')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              searchMode === 'single'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Single User
          </button>
          <button
            onClick={() => setSearchMode('compare')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              searchMode === 'compare'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Compare Users
          </button>
        </div>
      </div>

      {/* Forms */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
        {searchMode === 'single' ? (
          <form onSubmit={handleSingleSearch} className="space-y-4">
            {/* Username input */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                GitHub Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter GitHub username (e.g., octocat)"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  <span>Search Profile</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompareSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="user1" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  First User
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Users className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="user1"
                    value={compareUser1}
                    onChange={(e) => setCompareUser1(e.target.value)}
                    placeholder="First username"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="user2" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Second User
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Users className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="user2"
                    value={compareUser2}
                    onChange={(e) => setCompareUser2(e.target.value)}
                    placeholder="Second username"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    required
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !compareUser1.trim() || !compareUser2.trim()}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Comparing...</span>
                </>
              ) : (
                <>
                  <Users className="h-5 w-5" />
                  <span>Compare Users</span>
                </>
              )}
            </button>
          </form>
        )}

        {error && (
          <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <span className="text-red-700 dark:text-red-300">{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* Product value props */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Search className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Search Profiles</h3>
          <p className="text-gray-600 dark:text-gray-300">Find any GitHub user and explore their profile, repositories, and activity.</p>
        </div>
        <div className="text-center p-6 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Compare Users</h3>
          <p className="text-gray-600 dark:text-gray-300">Compare two developers side by side with detailed metrics and analysis.</p>
        </div>
        <div className="text-center p-6 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">AI Analysis</h3>
          <p className="text-gray-600 dark:text-gray-300">Get AI-powered insights about coding patterns, strengths, and recommendations.</p>
        </div>
      </div>
    </div>
  );
}
