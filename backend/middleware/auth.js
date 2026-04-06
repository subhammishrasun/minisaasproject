const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// ─── Protect Route ────────────────────────────────────────────────────────────
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    // Update lastActivity
    await User.findByIdAndUpdate(req.user._id, { lastActivity: new Date() });

    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// ─── Admin Only ───────────────────────────────────────────────────────────────
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Access denied: Admins only' });
};

// ─── Activity Logger Middleware ───────────────────────────────────────────────
exports.logActivity = (action) => async (req, res, next) => {
  res.on('finish', async () => {
    try {
      if (req.user) {
        await ActivityLog.create({
          user: req.user._id,
          action,
          method: req.method,
          endpoint: req.originalUrl,
          ip: req.ip,
          statusCode: res.statusCode,
        });
      }
    } catch (err) {
      console.error('Activity log error:', err.message);
    }
  });
  next();
};
