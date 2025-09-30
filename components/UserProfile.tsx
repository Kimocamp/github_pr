'use client';

import { useState, useEffect } from 'react';
import { 
  Github, 
  MapPin, 
  Calendar, 
  Star, 
  GitFork, 
  Eye, 
  ExternalLink,
  Brain
} from 'lucide-react';
import { GitHubUser, GitHubRepository, UserNote, RepoNote, AIAnalysis as AIAnalysisType } from '../types/github';
import { notesService } from '../services/notes';
import { aiAnalysisService } from '../services/ai-analysis';
import AIAnalysis from './AIAnalysis';
import NotesSection from './NotesSection';

interface UserProfileProps {
  user: GitHubUser;
  repositories: GitHubRepository[];
}

export default function UserProfile({ user, repositories }: UserProfileProps) {
  const [userNotes, setUserNotes] = useState<UserNote[]>([]);
  const [repoNotes, setRepoNotes] = useState<RepoNote[]>([]);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisType | null>(null);

  useEffect(() => {
    // Load existing notes
    const existingUserNotes = notesService.getUserNotesForUser(user.login);
    const existingRepoNotes = notesService.getRepoNotesForUser(user.login);
    setUserNotes(existingUserNotes);
    setRepoNotes(existingRepoNotes);
  }, [user.login]);

  const handleAddUserNote = (note: string) => {
    const newNote = notesService.saveUserNote(user.login, note);
    setUserNotes(prev => [...prev, newNote]);
  };

  const handleUpdateUserNote = (id: string, note: string) => {
    const updatedNote = notesService.updateUserNote(id, note);
    if (updatedNote) {
      setUserNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
    }
  };

  const handleDeleteUserNote = (id: string) => {
    if (notesService.deleteUserNote(id)) {
      setUserNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const handleAddRepoNote = (repoName: string, note: string) => {
    const newNote = notesService.saveRepoNote(user.login, repoName, note);
    setRepoNotes(prev => [...prev, newNote]);
  };

  const handleUpdateRepoNote = (id: string, note: string) => {
    const updatedNote = notesService.updateRepoNote(id, note);
    if (updatedNote) {
      setRepoNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
    }
  };

  const handleDeleteRepoNote = (id: string) => {
    if (notesService.deleteRepoNote(id)) {
      setRepoNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const handleAIAnalysis = () => {
    if (!aiAnalysis) {
      const analysis = aiAnalysisService.analyzeProfile(user, repositories);
      setAiAnalysis(analysis);
    }
    setShowAIAnalysis(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRepoNote = (repoName: string) => {
    return repoNotes.find(note => note.repoName === repoName);
  };

  return (
    <div className="space-y-8">
      {/* User Header */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <img
            src={user.avatar_url}
            alt={`${user.login} avatar`}
            className="w-24 h-24 rounded-full border-4 border-gray-200 dark:border-gray-700"
          />
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {user.name || user.login}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">@{user.login}</p>
                {user.bio && (
                  <p className="text-gray-700 dark:text-gray-300 mt-2">{user.bio}</p>
                )}
              </div>
              <div className="flex space-x-2 mt-4 md:mt-0">
                <button
                  onClick={handleAIAnalysis}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Brain className="h-4 w-4" />
                  <span>AI Analysis</span>
                </button>
                <a
                  href={user.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>View on GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{user.public_repos}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Repositories</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{user.followers}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Followers</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{user.following}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Following</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{user.public_gists}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Gists</div>
          </div>
        </div>

        {/* User Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {user.location && (
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
              <MapPin className="h-4 w-4" />
              <span>{user.location}</span>
            </div>
          )}
          {user.company && (
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
              <Github className="h-4 w-4" />
              <span>{user.company}</span>
            </div>
          )}
          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
            <Calendar className="h-4 w-4" />
            <span>Joined {formatDate(user.created_at)}</span>
          </div>
          {user.blog && (
            <div className="flex items-center space-x-2">
              <ExternalLink className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              <a
                href={user.blog}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                {user.blog}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* AI Analysis Modal */}
      {showAIAnalysis && aiAnalysis && (
        <AIAnalysis
          analysis={aiAnalysis}
          onClose={() => setShowAIAnalysis(false)}
        />
      )}

      {/* User Notes */}
      <NotesSection
        title="User Notes"
        notes={userNotes}
        onAddNote={handleAddUserNote}
        onUpdateNote={handleUpdateUserNote}
        onDeleteNote={handleDeleteUserNote}
        placeholder="Add a note about this user..."
      />

      {/* Repositories */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Repositories ({repositories.length})
        </h2>
        <div className="space-y-4">
          {repositories.map((repo) => (
            <div key={repo.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {repo.name}
                    </h3>
                    {repo.fork && (
                      <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
                        Fork
                      </span>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-gray-600 dark:text-gray-300 mb-3">{repo.description}</p>
                  )}
                  <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                    {repo.language && (
                      <span className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span>{repo.language}</span>
                      </span>
                    )}
                    <span className="flex items-center space-x-1">
                      <Star className="h-4 w-4" />
                      <span>{repo.stargazers_count}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <GitFork className="h-4 w-4" />
                      <span>{repo.forks_count}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{repo.watchers_count}</span>
                    </span>
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Repository Notes */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <NotesSection
                  title={`Notes for ${repo.name}`}
                  notes={[getRepoNote(repo.name)].filter(Boolean) as RepoNote[]}
                  onAddNote={(note) => handleAddRepoNote(repo.name, note)}
                  onUpdateNote={handleUpdateRepoNote}
                  onDeleteNote={handleDeleteRepoNote}
                  placeholder={`Add a note about ${repo.name}...`}
                  compact
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
