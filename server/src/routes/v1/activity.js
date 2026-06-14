const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth');
const Activity = require('../../models/Activity');
const User = require('../../models/User');

// Log activity (can be called without auth for anonymous usage)
router.post('/log', async (req, res) => {
  try {
    const { toolId, toolName, category, filesCount, inputSize, outputSize, savedSize, duration, status, errorMessage } = req.body;

    const activity = await Activity.create({
      user: req.user?._id || null,
      toolId, toolName, category,
      filesCount: filesCount || 0,
      inputSize: inputSize || 0,
      outputSize: outputSize || 0,
      savedSize: savedSize || 0,
      duration: duration || 0,
      status: status || 'success',
      errorMessage: errorMessage || null,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    // Update user stats if authenticated
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: {
          'stats.filesProcessed': filesCount || 0,
          'stats.storageSaved': savedSize || 0,
          'stats.toolsUsed': 1,
        }
      });
    }

    res.status(201).json({ success: true, activity: activity._id });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Get user activity
router.get('/my', authenticate, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [activities, total] = await Promise.all([
      Activity.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit).skip(skip),
      Activity.countDocuments({ user: req.user._id }),
    ]);

    res.json({ success: true, activities, total, pages: Math.ceil(total / limit), page });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get platform stats (public)
router.get('/platform-stats', async (req, res) => {
  try {
    const [totalUsers, totalActivities] = await Promise.all([
      User.countDocuments(),
      Activity.countDocuments({ status: 'success' }),
    ]);

    res.json({
      success: true,
      stats: {
        users: totalUsers,
        filesProcessed: totalActivities,
        tools: 100,
        uptime: 99.9,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
