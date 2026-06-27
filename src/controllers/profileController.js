const { fetchGitHubProfile } = require('../services/githubService');
const { saveProfile, getProfileByUsername, getAllProfiles } = require('../db/profileRepository');

async function analyzeProfile(req, res) {
  try {
    const { username } = req.params;

    if (!username || !username.trim()) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const githubData = await fetchGitHubProfile(username.trim());
    const savedProfile = await saveProfile(githubData);

    res.status(201).json({
      message: 'Profile analyzed and saved successfully',
      data: savedProfile,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) console.error('[analyzeProfile] error:', err);
    res.status(status).json({ error: err.message || 'Internal server error' });
  }
}


async function listProfiles(req, res) {
  try {
    const profiles = await getAllProfiles();
    res.json({ count: profiles.length, data: profiles });
  } catch (err) {
    console.error('[listProfiles] error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}


async function getProfile(req, res) {
  try {
    const { username } = req.params;
    const profile = await getProfileByUsername(username.trim());

    if (!profile) {
      return res.status(404).json({ error: `No analyzed profile found for "${username}". Analyze it first via POST /api/analyze/${username}` });
    }

    res.json({ data: profile });
  } catch (err) {
    console.error('[getProfile] error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { analyzeProfile, listProfiles, getProfile };
