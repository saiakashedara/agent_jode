const { analyzeGitHubProfile } = require("../services/githubService");
const {
  getAllProfiles,
  getProfileByUsername,
  upsertProfileAnalysis
} = require("../models/profileModel");

async function analyzeProfile(req, res) {
  const { username } = req.params;

  if (!username || username.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "GitHub username is required"
    });
  }

  const analysis = await analyzeGitHubProfile(username.trim());
  const savedProfile = await upsertProfileAnalysis(analysis);

  return res.status(201).json({
    success: true,
    message: "GitHub profile analyzed and stored successfully",
    data: savedProfile
  });
}

async function listProfiles(req, res) {
  const profiles = await getAllProfiles();

  return res.json({
    success: true,
    count: profiles.length,
    data: profiles
  });
}

async function getProfile(req, res) {
  const { username } = req.params;
  const profile = await getProfileByUsername(username);

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: `No stored analysis found for "${username}"`
    });
  }

  return res.json({
    success: true,
    data: profile
  });
}

module.exports = {
  analyzeProfile,
  listProfiles,
  getProfile
};
