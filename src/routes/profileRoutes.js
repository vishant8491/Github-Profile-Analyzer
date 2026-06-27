const express = require('express');
const router = express.Router();
const { analyzeProfile, listProfiles, getProfile } = require('../controllers/profileController');

router.post('/analyze/:username', analyzeProfile);
router.get('/profiles', listProfiles);
router.get('/profiles/:username', getProfile);

module.exports = router;
