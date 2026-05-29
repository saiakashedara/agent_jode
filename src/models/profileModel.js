const { pool } = require("../config/db");

const profileColumns = `
  github_id = VALUES(github_id),
  name = VALUES(name),
  avatar_url = VALUES(avatar_url),
  profile_url = VALUES(profile_url),
  bio = VALUES(bio),
  company = VALUES(company),
  blog = VALUES(blog),
  location = VALUES(location),
  email = VALUES(email),
  public_repos = VALUES(public_repos),
  public_gists = VALUES(public_gists),
  followers = VALUES(followers),
  following = VALUES(following),
  total_stars = VALUES(total_stars),
  total_forks = VALUES(total_forks),
  total_open_issues = VALUES(total_open_issues),
  forked_repositories = VALUES(forked_repositories),
  original_repositories = VALUES(original_repositories),
  top_languages = VALUES(top_languages),
  most_starred_repository = VALUES(most_starred_repository),
  recently_updated_repository = VALUES(recently_updated_repository),
  account_created_at = VALUES(account_created_at),
  github_updated_at = VALUES(github_updated_at),
  analyzed_at = VALUES(analyzed_at)
`;

function serializeProfile(profile) {
  return {
    github_id: profile.githubId,
    username: profile.username,
    name: profile.name,
    avatar_url: profile.avatarUrl,
    profile_url: profile.profileUrl,
    bio: profile.bio,
    company: profile.company,
    blog: profile.blog,
    location: profile.location,
    email: profile.email,
    public_repos: profile.publicRepos,
    public_gists: profile.publicGists,
    followers: profile.followers,
    following: profile.following,
    total_stars: profile.totalStars,
    total_forks: profile.totalForks,
    total_open_issues: profile.totalOpenIssues,
    forked_repositories: profile.forkedRepositories,
    original_repositories: profile.originalRepositories,
    top_languages: JSON.stringify(profile.topLanguages || []),
    most_starred_repository: JSON.stringify(profile.mostStarredRepository || null),
    recently_updated_repository: JSON.stringify(profile.recentlyUpdatedRepository || null),
    account_created_at: profile.accountCreatedAt ? new Date(profile.accountCreatedAt) : null,
    github_updated_at: profile.githubUpdatedAt ? new Date(profile.githubUpdatedAt) : null,
    analyzed_at: profile.analyzedAt ? new Date(profile.analyzedAt) : new Date()
  };
}

function parseJsonField(value, fallback) {
  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function mapProfile(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    githubId: row.github_id,
    username: row.username,
    name: row.name,
    avatarUrl: row.avatar_url,
    profileUrl: row.profile_url,
    bio: row.bio,
    company: row.company,
    blog: row.blog,
    location: row.location,
    email: row.email,
    publicRepos: row.public_repos,
    publicGists: row.public_gists,
    followers: row.followers,
    following: row.following,
    totalStars: row.total_stars,
    totalForks: row.total_forks,
    totalOpenIssues: row.total_open_issues,
    forkedRepositories: row.forked_repositories,
    originalRepositories: row.original_repositories,
    topLanguages: parseJsonField(row.top_languages, []),
    mostStarredRepository: parseJsonField(row.most_starred_repository, null),
    recentlyUpdatedRepository: parseJsonField(row.recently_updated_repository, null),
    accountCreatedAt: row.account_created_at,
    githubUpdatedAt: row.github_updated_at,
    analyzedAt: row.analyzed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function upsertProfileAnalysis(profile) {
  const data = serializeProfile(profile);

  const [result] = await pool.execute(
    `
      INSERT INTO github_profiles (
        github_id, username, name, avatar_url, profile_url, bio, company, blog,
        location, email, public_repos, public_gists, followers, following,
        total_stars, total_forks, total_open_issues, forked_repositories,
        original_repositories, top_languages, most_starred_repository,
        recently_updated_repository, account_created_at, github_updated_at,
        analyzed_at
      )
      VALUES (
        :github_id, :username, :name, :avatar_url, :profile_url, :bio, :company, :blog,
        :location, :email, :public_repos, :public_gists, :followers, :following,
        :total_stars, :total_forks, :total_open_issues, :forked_repositories,
        :original_repositories, :top_languages, :most_starred_repository,
        :recently_updated_repository, :account_created_at, :github_updated_at,
        :analyzed_at
      )
      ON DUPLICATE KEY UPDATE ${profileColumns}
    `,
    data
  );

  const id = result.insertId || (await findProfileIdByUsername(profile.username));
  return getProfileById(id);
}

async function findProfileIdByUsername(username) {
  const [rows] = await pool.execute(
    "SELECT id FROM github_profiles WHERE username = :username LIMIT 1",
    { username }
  );

  return rows[0] ? rows[0].id : null;
}

async function getAllProfiles() {
  const [rows] = await pool.execute(
    "SELECT * FROM github_profiles ORDER BY analyzed_at DESC, id DESC"
  );

  return rows.map(mapProfile);
}

async function getProfileByUsername(username) {
  const [rows] = await pool.execute(
    "SELECT * FROM github_profiles WHERE username = :username LIMIT 1",
    { username }
  );

  return mapProfile(rows[0]);
}

async function getProfileById(id) {
  const [rows] = await pool.execute(
    "SELECT * FROM github_profiles WHERE id = :id LIMIT 1",
    { id }
  );

  return mapProfile(rows[0]);
}

module.exports = {
  upsertProfileAnalysis,
  getAllProfiles,
  getProfileByUsername
};
