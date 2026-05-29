const axios = require("axios");

const githubClient = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  },
  timeout: 15000
});

githubClient.interceptors.request.use((config) => {
  if (process.env.GITHUB_TOKEN) {
    config.headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return config;
});

async function fetchGitHubUser(username) {
  try {
    const { data } = await githubClient.get(`/users/${encodeURIComponent(username)}`);
    return data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      const notFound = new Error(`GitHub user "${username}" was not found`);
      notFound.statusCode = 404;
      throw notFound;
    }

    throw new Error("Unable to fetch GitHub profile data");
  }
}

async function fetchPublicRepositories(username) {
  const repositories = [];
  let page = 1;
  const perPage = 100;

  while (page <= 10) {
    const { data } = await githubClient.get(`/users/${encodeURIComponent(username)}/repos`, {
      params: {
        per_page: perPage,
        page,
        sort: "updated",
        direction: "desc"
      }
    });

    repositories.push(...data);

    if (data.length < perPage) {
      break;
    }

    page += 1;
  }

  return repositories;
}

function calculateRepositoryInsights(repositories) {
  const languageCounts = {};
  let totalStars = 0;
  let totalForks = 0;
  let totalOpenIssues = 0;
  let forkedRepositories = 0;
  let originalRepositories = 0;
  let mostStarredRepository = null;
  let recentlyUpdatedRepository = null;

  repositories.forEach((repo) => {
    totalStars += repo.stargazers_count || 0;
    totalForks += repo.forks_count || 0;
    totalOpenIssues += repo.open_issues_count || 0;

    if (repo.fork) {
      forkedRepositories += 1;
    } else {
      originalRepositories += 1;
    }

    if (repo.language) {
      languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
    }

    if (!mostStarredRepository || repo.stargazers_count > mostStarredRepository.stars) {
      mostStarredRepository = {
        name: repo.name,
        url: repo.html_url,
        stars: repo.stargazers_count || 0
      };
    }

    if (
      !recentlyUpdatedRepository ||
      new Date(repo.updated_at) > new Date(recentlyUpdatedRepository.updatedAt)
    ) {
      recentlyUpdatedRepository = {
        name: repo.name,
        url: repo.html_url,
        updatedAt: repo.updated_at
      };
    }
  });

  const topLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language, count]) => ({ language, count }));

  return {
    totalStars,
    totalForks,
    totalOpenIssues,
    forkedRepositories,
    originalRepositories,
    topLanguages,
    mostStarredRepository,
    recentlyUpdatedRepository
  };
}

async function analyzeGitHubProfile(username) {
  const user = await fetchGitHubUser(username);
  const repositories = await fetchPublicRepositories(user.login);
  const repoInsights = calculateRepositoryInsights(repositories);

  return {
    githubId: user.id,
    username: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    profileUrl: user.html_url,
    bio: user.bio,
    company: user.company,
    blog: user.blog,
    location: user.location,
    email: user.email,
    publicRepos: user.public_repos || 0,
    publicGists: user.public_gists || 0,
    followers: user.followers || 0,
    following: user.following || 0,
    accountCreatedAt: user.created_at,
    githubUpdatedAt: user.updated_at,
    analyzedAt: new Date().toISOString(),
    ...repoInsights
  };
}

module.exports = {
  analyzeGitHubProfile
};
