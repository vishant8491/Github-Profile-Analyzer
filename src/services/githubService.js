const axios = require('axios');
const GITHUB_API_BASE = 'https://api.github.com';

async function fetchGitHubProfile(username) {
  try {
    const response = await axios.get(`${GITHUB_API_BASE}/users/${username}`, {
      headers: {
        'User-Agent': 'github-profile-analyzer-app',
        Accept: 'application/vnd.github+json',
      },
    });

    const data = response.data;
    return {
      username: data.login,
      fullName: data.name || null,
      bio: data.bio || null,
      publicRepos: data.public_repos,
      followers: data.followers,
      following: data.following,
      avatarUrl: data.avatar_url,
      accountCreatedAt: data.created_at,
    };
  } catch (err) {
    if (err.response && err.response.status === 404) {
      const e = new Error(`GitHub user "${username}" not found`);
      e.statusCode = 404;
      throw e;
    }
    if (err.response && err.response.status === 403) {
      const e = new Error('GitHub API rate limit exceeded — try again later');
      e.statusCode = 429;
      throw e;
    }
    throw err;
  }
}

module.exports = { fetchGitHubProfile };
