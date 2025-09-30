// AIAnalysisService: heuristic summarization of a user's profile and repositories
// - No external LLM calls: runs locally and deterministically
// - Produces a summary, strengths/areas, language and activity signals
import { GitHubUser, GitHubRepository, AIAnalysis } from '../types/github';

export class AIAnalysisService {
  private static instance: AIAnalysisService;

  private constructor() {}

  public static getInstance(): AIAnalysisService {
    if (!AIAnalysisService.instance) {
      AIAnalysisService.instance = new AIAnalysisService();
    }
    return AIAnalysisService.instance;
  }

  // Entrypoint: build the aggregate analysis object used by the UI
  analyzeProfile(user: GitHubUser, repositories: GitHubRepository[]): AIAnalysis {
    // Activity derived from last user update; repository recency augments this elsewhere
    const now = new Date();
    const accountAge = now.getTime() - new Date(user.created_at).getTime();
    const daysSinceLastUpdate = now.getTime() - new Date(user.updated_at).getTime();
    const daysSinceLastUpdateCount = Math.floor(daysSinceLastUpdate / (1000 * 60 * 60 * 24));

    let activityLevel: 'low' | 'medium' | 'high' = 'low';
    if (daysSinceLastUpdateCount < 7) activityLevel = 'high';
    else if (daysSinceLastUpdateCount < 30) activityLevel = 'medium';

    // Language mix across repositories
    const languageStats = this.analyzeLanguages(repositories);
    const primaryLanguages = Object.entries(languageStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([lang]) => lang);

    // Repo "types" are coarse heuristics that feed the explanation chips
    const repositoryTypes = this.analyzeRepositoryTypes(repositories);

    // Compose sections shown in the AI modal
    const summary = this.generateSummary(user, repositories, activityLevel, primaryLanguages);
    const strengths = this.identifyStrengths(user, repositories, primaryLanguages);
    const areas = this.identifyAreas(user, repositories, primaryLanguages);
    const recommendations = this.generateRecommendations(user, repositories, activityLevel, primaryLanguages);

    return {
      summary,
      strengths,
      areas,
      recommendations,
      activityLevel,
      primaryLanguages,
      repositoryTypes,
    };
  }

  // Map language -> count of repos using it
  private analyzeLanguages(repositories: GitHubRepository[]): Record<string, number> {
    const languageStats: Record<string, number> = {};

    repositories.forEach(repo => {
      if (repo.language) {
        languageStats[repo.language] = (languageStats[repo.language] || 0) + 1;
      }
    });

    return languageStats;
  }

  // Tag repos by fork/original, popularity and recency
  private analyzeRepositoryTypes(repositories: GitHubRepository[]): string[] {
    const types: string[] = [];

    const forkCount = repositories.filter(r => r.fork).length;
    const originalCount = repositories.length - forkCount;

    if (originalCount > forkCount) types.push('Original Projects');
    if (forkCount > 0) types.push('Contributions');

    const starredRepos = repositories.filter(r => r.stargazers_count > 0);
    if (starredRepos.length > 0) types.push('Popular Projects');

    const recentRepos = repositories.filter(r => {
      const daysSinceUpdate = (Date.now() - new Date(r.updated_at).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate < 30;
    });
    if (recentRepos.length > 0) types.push('Active Development');

    return types;
  }

  private generateSummary(user: GitHubUser, repositories: GitHubRepository[], activityLevel: string, primaryLanguages: string[]): string {
    const accountAgeYears = Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365));
    const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const originalRepos = repositories.filter(r => !r.fork).length;

    return `${user.name || user.login} is a ${activityLevel}-activity developer with ${accountAgeYears} years on GitHub. ` +
           `They have ${originalRepos} original repositories and ${totalStars} total stars. ` +
           `Their primary languages are ${primaryLanguages.join(', ')}. ` +
           `They have ${user.followers} followers and follow ${user.following} developers.`;
  }

  private identifyStrengths(user: GitHubUser, repositories: GitHubRepository[], primaryLanguages: string[]): string[] {
    const strengths: string[] = [];

    if (user.followers > 100) strengths.push('Strong community presence');
    if (repositories.length > 20) strengths.push('High repository count');

    const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    if (totalStars > 100) strengths.push('Popular repositories');

    const recentActivity = repositories.filter(r => {
      const daysSinceUpdate = (Date.now() - new Date(r.updated_at).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate < 30;
    }).length;

    if (recentActivity > 5) strengths.push('Active development');

    if (primaryLanguages.length > 1) strengths.push('Multi-language expertise');

    const originalRepos = repositories.filter(r => !r.fork).length;
    if (originalRepos > repositories.length * 0.7) strengths.push('Focus on original projects');

    return strengths;
  }

  private identifyAreas(user: GitHubUser, repositories: GitHubRepository[], primaryLanguages: string[]): string[] {
    const areas: string[] = [];

    if (user.followers < 10) areas.push('Build community presence');
    if (repositories.length < 5) areas.push('Create more repositories');

    const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    if (totalStars < 10) areas.push('Improve repository quality and documentation');

    const reposWithDescription = repositories.filter(r => r.description && r.description.length > 10).length;
    if (reposWithDescription < repositories.length * 0.5) areas.push('Add better repository descriptions');

    const recentActivity = repositories.filter(r => {
      const daysSinceUpdate = (Date.now() - new Date(r.updated_at).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate < 30;
    }).length;

    if (recentActivity < 2) areas.push('Increase development activity');

    return areas;
  }

  private generateRecommendations(user: GitHubUser, repositories: GitHubRepository[], activityLevel: string, primaryLanguages: string[]): string[] {
    const recommendations: string[] = [];

    if (activityLevel === 'low') {
      recommendations.push('Consider contributing to open source projects to increase activity');
    }

    if (user.followers < 50) {
      recommendations.push('Engage with the community by following other developers and contributing to discussions');
    }

    const reposWithReadme = repositories.filter(r => r.description && r.description.length > 20).length;
    if (reposWithReadme < repositories.length * 0.7) {
      recommendations.push('Add comprehensive README files to your repositories');
    }

    if (primaryLanguages.length === 1) {
      recommendations.push('Consider exploring new programming languages to broaden your skillset');
    }

    const originalRepos = repositories.filter(r => !r.fork).length;
    if (originalRepos < 3) {
      recommendations.push('Create more original projects to showcase your skills');
    }

    return recommendations;
  }
}

export const aiAnalysisService = AIAnalysisService.getInstance();
