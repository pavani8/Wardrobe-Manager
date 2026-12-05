const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { getUserTags, saveUserTags } = require('../utils/dataStore');
const {
  getPredefinedTags,
  getPredefinedColors,
  getPredefinedSeasons,
  getPredefinedOccasions
} = require('../utils/configManager');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const allTags = await getUserTags();
    const userTags = allTags.filter((t) => t.userId === req.user.userId);
    const globalTags = await getPredefinedTags();

    res.json({
      predefined: globalTags,
      custom: userTags.map((t) => t.name),
      all: [...new Set([...globalTags, ...userTags.map((t) => t.name)])]
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Tag name is required' });
    }

    const tagName = name.trim();
    const globalTags = await getPredefinedTags();
    if (globalTags.some((t) => t.toLowerCase() === tagName.toLowerCase())) {
      return res.status(400).json({ error: 'Tag already exists in predefined tags' });
    }

    const allTags = await getUserTags();
    const exists = allTags.find(
      (t) => t.userId === req.user.userId && t.name.toLowerCase() === tagName.toLowerCase()
    );
    if (exists) {
      return res.status(400).json({ error: 'Tag already exists' });
    }

    const newTag = {
      id: Date.now().toString(),
      userId: req.user.userId,
      name: tagName,
      createdAt: new Date().toISOString()
    };

    allTags.push(newTag);
    await saveUserTags(allTags);

    res.status(201).json(newTag);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    let allTags = await getUserTags();
    const idx = allTags.findIndex(
      (t) => t.id === req.params.id && t.userId === req.user.userId
    );
    if (idx === -1) return res.status(404).json({ error: 'Tag not found' });

    allTags.splice(idx, 1);
    await saveUserTags(allTags);
    res.json({ message: 'Tag deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/filter-options', async (req, res) => {
  try {
    const allTags = await getUserTags();
    const userCustom = allTags
      .filter((t) => t.userId === req.user.userId)
      .map((t) => t.name);

    res.json({
      colors: await getPredefinedColors(),
      seasons: await getPredefinedSeasons(),
      occasions: await getPredefinedOccasions(),
      tags: [...new Set([...(await getPredefinedTags()), ...userCustom])]
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
