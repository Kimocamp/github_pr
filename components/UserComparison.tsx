'use client';

import { useState, useEffect } from 'react';
import { 
  Github, 
  Users, 
  Star, 
  GitFork, 
  TrendingUp,
  TrendingDown,
  Minus,
  ExternalLink
} from 'lucide-react';
import { GitHubUser, GitHubRepository } from '../types/github';
import { githubService } from '../services/github';

interface UserComparisonProps {
  user1: GitHubUser;
  user2: GitHubUser;
}

export default function UserComparison({ user1, user2 }: UserComparisonProps) {
  const [user1Repos, setUser1Repos] = useState<GitHubRepository[]>([]);
  const [user2Repos, setUser2Repos] = useState<GitHubRepository[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const [repos1, repos2] = await Promise.all([
          githubService.getUserRepositories(user1.login),
          githubService.getUserRepositories(user2.login)
        ]);
        setUser1Repos(repos1);
        setUser2Repos(repos2);
      } catch (error) {
        console.error('Error fetching repositories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, [user1.login, user2.login]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateAccountAge = (createdAt: string) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    return { years, months, days: diffDays };
  };

  const getComparisonIcon = (value1: number, value2: number) => {
    if (value1 > value2) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (value1 < value2) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getComparisonColor = (value1: number, value2: number) => {
    if (value1 > value2) return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
    if (value1 < value2) return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
    return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-300';
  };

  const user1Age = calculateAccountAge(user1.created_at);
  const user2Age = calculateAccountAge(user2.created_at);

  const totalStars1 = user1Repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalStars2 = user2Repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  const totalForks1 = user1Repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const totalForks2 = user2Repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  const originalRepos1 = user1Repos.filter(repo => !repo.fork).length;
  const originalRepos2 = user2Repos.filter(repo => !repo.fork).length;

  const comparisonMetrics = [
    {
      label: 'Repositories',
      user1: user1.public_repos,
      user2: user2.public_repos,
      icon: Github
    },
    {
      label: 'Followers',
      user1: user1.followers,
      user2: user2.followers,
      icon: Users
    },
    {
      label: 'Following',
      user1: user1.following,
      user2: user2.following,
      icon: Users
    },
    {
      label: 'Gists',
      user1: user1.public_gists,
      user2: user2.public_gists,
      icon: Github
    },
    {
      label: 'Total Stars',
      user1: totalStars1,
      user2: totalStars2,
      icon: Star
    },
    {
      label: 'Total Forks',
      user1: totalForks1,
      user2: totalForks2,
      icon: GitFork
    },
    {
      label: 'Original Repos',
      user1: originalRepos1,
      user2: originalRepos2,
      icon: Github
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          User Comparison
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Compare two GitHub developers side by side
        </p>
      </div>

      {/* User Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User 1 */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
          <div className="flex items-center space-x-4 mb-6">
            <img
              src={user1.avatar_url}
              alt={`${user1.login} avatar`}
              className="w-16 h-16 rounded-full border-2 border-gray-200 dark:border-gray-700"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {user1.name || user1.login}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">@{user1.login}</p>
              <a
                href={user1.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm flex items-center space-x-1"
              >
                <ExternalLink className="h-3 w-3" />
                <span>View Profile</span>
              </a>
            </div>
          </div>
          {user1.bio && (
            <p className="text-gray-700 dark:text-gray-300 mb-4">{user1.bio}</p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{user1.public_repos}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Repositories</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{user1.followers}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Followers</div>
            </div>
          </div>
        </div>

        {/* User 2 */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
          <div className="flex items-center space-x-4 mb-6">
            <img
              src={user2.avatar_url}
              alt={`${user2.login} avatar`}
              className="w-16 h-16 rounded-full border-2 border-gray-200 dark:border-gray-700"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {user2.name || user2.login}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">@{user2.login}</p>
              <a
                href={user2.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm flex items-center space-x-1"
              >
                <ExternalLink className="h-3 w-3" />
                <span>View Profile</span>
              </a>
            </div>
          </div>
          {user2.bio && (
            <p className="text-gray-700 dark:text-gray-300 mb-4">{user2.bio}</p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{user2.public_repos}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Repositories</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{user2.followers}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Followers</div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Metrics */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Detailed Comparison</h3>
        <div className="space-y-4">
          {comparisonMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Icon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">{metric.label}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{metric.user1}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{user1.login}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getComparisonIcon(metric.user1, metric.user2)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComparisonColor(metric.user1, metric.user2)}`}>
                      {metric.user1 > metric.user2 ? 'Wins' : metric.user1 < metric.user2 ? 'Loses' : 'Tie'}
                    </span>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{metric.user2}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{user2.login}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Account Age Comparison */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Account Age</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user1Age.years}y {user1Age.months}m
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">{user1.login}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Joined {formatDate(user1.created_at)}
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {user2Age.years}y {user2Age.months}m
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">{user2.login}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Joined {formatDate(user2.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
