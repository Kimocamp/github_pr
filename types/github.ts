export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  language: string | null;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  open_issues_count: number;
  topics: string[];
  visibility: string;
}

export interface UserComparison {
  user1: GitHubUser;
  user2: GitHubUser;
  metrics: {
    repositories: { user1: number; user2: number };
    followers: { user1: number; user2: number };
    following: { user1: number; user2: number };
    publicGists: { user1: number; user2: number };
    accountAge: { user1: number; user2: number };
  };
}

export interface UserNote {
  id: string;
  username: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepoNote {
  id: string;
  username: string;
  repoName: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIAnalysis {
  summary: string;
  strengths: string[];
  areas: string[];
  recommendations: string[];
  activityLevel: "low" | "medium" | "high";
  primaryLanguages: string[];
  repositoryTypes: string[];
}
