// GitHub API client: centralizes all calls to the public GitHub REST API
// - Keeps axios config in one place
// - Provides typed helpers for user and repo data
import axios from 'axios';
import { GitHubUser, GitHubRepository } from '../types/github';

const GITHUB_API_BASE = 'https://api.github.com';

export class GitHubService {
  // Singleton instance to avoid recreating axios clients
  private static instance: GitHubService;
  private axiosInstance = axios.create({
    baseURL: GITHUB_API_BASE,
    headers: {
      'Accept': 'application/vnd.github.v3+json',
    },
  });

  private constructor() {}

  public static getInstance(): GitHubService {
    if (!GitHubService.instance) {
      GitHubService.instance = new GitHubService();
    }
    return GitHubService.instance;
  }

  // Fetch a single user's public profile
  async getUser(username: string): Promise<GitHubUser> {
    try {
      const response = await this.axiosInstance.get(`/users/${username}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error('User not found');
      }
      throw new Error('Failed to fetch user data');
    }
  }

  // Fetch public repos for a user (paginated, defaulting to largest allowed page size)
  async getUserRepositories(username: string, page: number = 1, perPage: number = 100): Promise<GitHubRepository[]> {
    try {
      const response = await this.axiosInstance.get(`/users/${username}/repos`, {
        params: {
          page,
          per_page: perPage,
          sort: 'updated',
          direction: 'desc',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch repositories');
    }
  }

  // Fetch a single repository by owner/name
  async getRepository(username: string, repoName: string): Promise<GitHubRepository> {
    try {
      const response = await this.axiosInstance.get(`/repos/${username}/${repoName}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error('Repository not found');
      }
      throw new Error('Failed to fetch repository data');
    }
  }

  // Convenience: fetch user and repos in parallel for initial load
  async getUserWithRepositories(username: string): Promise<{ user: GitHubUser; repositories: GitHubRepository[] }> {
    try {
      const [user, repositories] = await Promise.all([
        this.getUser(username),
        this.getUserRepositories(username),
      ]);
      return { user, repositories };
    } catch (error) {
      throw error;
    }
  }

  // Fetch two users concurrently for comparison screens
  async compareUsers(username1: string, username2: string): Promise<{ user1: GitHubUser; user2: GitHubUser }> {
    try {
      const [user1, user2] = await Promise.all([
        this.getUser(username1),
        this.getUser(username2),
      ]);
      return { user1, user2 };
    } catch (error) {
      throw error;
    }
  }
}

// Export shared singleton
export const githubService = GitHubService.getInstance();
