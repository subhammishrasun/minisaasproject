const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// GET /api/users  — list with filters, search, pagination
exports.getUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      filter = 'all', // all | active24h | active7d | inactive
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    // ── Search ────────────────────────────────────────────────────────────────
    if (search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // ── Activity Filter ───────────────────────────────────────────────────────
    const now = new Date();
    if (filter === 'active24h') {
      query.lastActivity = { $gte: new Date(now - 24 * 60 * 60 * 1000) };
    } else if (filter === 'active7d') {
      query.lastActivity = { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) };
    } else if (filter === 'inactive') {
      query.status = 'Inactive';
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOrder = order === 'asc' ? 1 : -1;
    const allowedSort = ['name', 'email', 'status', 'lastActivity', 'lastLogin', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(Number(limit))
        .select('-password'),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users  (admin creates user)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, status } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, role, status });

    await ActivityLog.create({
      user: req.user._id,
      action: `Admin created user: ${email}`,
      method: 'POST',
      endpoint: '/api/users',
      ip: req.ip,
      statusCode: 201,
    });

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, status, role, password } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (email) updates.email = email;
    if (status) updates.status = status;
    if (role) updates.role = role;

    let user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Handle password separately so hashing triggers
    if (password) {
      user.set({ ...updates, password });
      await user.save();
    } else {
      user = await User.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).select('-password');
    }

    await ActivityLog.create({
      user: req.user._id,
      action: `Admin updated user: ${user.email}`,
      method: 'PUT',
      endpoint: `/api/users/${req.params.id}`,
      ip: req.ip,
      statusCode: 200,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent self-delete
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    await User.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      user: req.user._id,
      action: `Admin deleted user: ${user.email}`,
      method: 'DELETE',
      endpoint: `/api/users/${req.params.id}`,
      ip: req.ip,
      statusCode: 200,
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/stats/summary
exports.getStats = async (req, res) => {
  try {
    const now = new Date();
    const [total, active, inactive, active24h, active7d] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'Active' }),
      User.countDocuments({ status: 'Inactive' }),
      User.countDocuments({ lastActivity: { $gte: new Date(now - 24 * 60 * 60 * 1000) } }),
      User.countDocuments({ lastActivity: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) } }),
    ]);

    res.json({ success: true, data: { total, active, inactive, active24h, active7d } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
