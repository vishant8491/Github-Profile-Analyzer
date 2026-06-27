const { pool } = require('../config/db');

function toMySQLDateTime(isoString) {
  if (!isoString) return null;
  return isoString.replace('T', ' ').replace('Z', '');
}

async function saveProfile(profile) {
  const sql = `
    INSERT INTO profiles
      (username, full_name, bio, public_repos, followers, following, avatar_url, account_created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      full_name = VALUES(full_name),
      bio = VALUES(bio),
      public_repos = VALUES(public_repos),
      followers = VALUES(followers),
      following = VALUES(following),
      avatar_url = VALUES(avatar_url),
      account_created_at = VALUES(account_created_at)
  `;

  const params = [
    profile.username,
    profile.fullName,
    profile.bio,
    profile.publicRepos,
    profile.followers,
    profile.following,
    profile.avatarUrl,
    toMySQLDateTime(profile.accountCreatedAt), 
  ];

  await pool.query(sql, params);

  return getProfileByUsername(profile.username);
}

async function getProfileByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM profiles WHERE username = ?', [username]);
  return rows[0] || null;
}

async function getAllProfiles() {
  const [rows] = await pool.query('SELECT * FROM profiles ORDER BY analyzed_at DESC');
  return rows;
}

module.exports = { saveProfile, getProfileByUsername, getAllProfiles };
