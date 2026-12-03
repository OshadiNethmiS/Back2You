const express = require('express');
const router = express.Router();
const UserNotification = require('../models/UserNotification');
const jwt = require('jsonwebtoken');

// GET /api/notifications - Fetch user notifications (public and user-specific)
router.get('/', async (req, res) => {
  try {
    let userId = null;
    
    // Safely and optionally parse auth token if present
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        if (decoded && decoded.id) {
          userId = decoded.id;
        }
      } catch (e) {
        // Invalid token, treat as guest/public
      }
    }

    // Query system-wide (userId: null) OR user-specific (userId: userId) notifications
    const query = {
      $or: [
        { userId: null },
        ...(userId ? [{ userId }] : [])
      ]
    };

    const notifications = await UserNotification.find(query)
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(notifications);
  } catch (err) {
    console.error('❌ FETCH USER NOTIFICATIONS ERROR:', err.message);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
