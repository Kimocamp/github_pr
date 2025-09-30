// Home: orchestrates top-level views (search, profile, comparison)
'use client';

import { useState } from 'react';
import { Search, Github, Users, BarChart3 } from 'lucide-react';
import SearchInterface from '../components/SearchInterface';
import UserProfile from '../components/UserProfile';
import UserComparison from '../components/UserComparison';
import { GitHubUser, GitHubRepository } from '../types/github';

export default function Home() {
  // Current top-level screen and associated payloads
  const [currentView, setCurrentView] = useState<'search' | 'profile' | 'comparison'>('search');
  const [userData, setUserData] = useState<{ user: GitHubUser; repositories: GitHubRepository[] } | null>(null);
  const [comparisonData, setComparisonData] = useState<{ user1: GitHubUser; user2: GitHubUser } | null>(null);

  // Called after a successful single-user search
  const handleUserSearch = (data: { user: GitHubUser; repositories: GitHubRepository[] }) => {
    setUserData(data);
    setCurrentView('profile');
  };

  // Called after a successful two-user comparison search
  const handleComparison = (data: { user1: GitHubUser; user2: GitHubUser }) => {
    setComparisonData(data);
    setCurrentView('comparison');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* App header and navigation between primary views */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Github className="h-8 w-8 text-gray-800 dark:text-white" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                GitHub Profile Explorer
              </h1>
            </div>
            <nav className="flex space-x-4">
              <button
                onClick={() => setCurrentView('search')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'search'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
                }`}
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
              <button
                onClick={() => setCurrentView('profile')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'profile'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
                }`}
                disabled={!userData}
              >
                <Users className="h-4 w-4" />
                <span>Profile</span>
              </button>
              <button
                onClick={() => setCurrentView('comparison')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'comparison'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
                }`}
                disabled={!comparisonData}
              >
                <BarChart3 className="h-4 w-4" />
                <span>Compare</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* View container renders one of: search, profile, comparison */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'search' && (
          <SearchInterface onUserSearch={handleUserSearch} onComparison={handleComparison} />
        )}
        {currentView === 'profile' && userData && (
          <UserProfile user={userData.user} repositories={userData.repositories} />
        )}
        {currentView === 'comparison' && comparisonData && (
          <UserComparison user1={comparisonData.user1} user2={comparisonData.user2} />
        )}
      </main>
    </div>
  );
}
