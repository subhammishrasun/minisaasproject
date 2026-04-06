/**
 * Seed Script — populates MongoDB with sample admin + users + activity logs
 * Run: node seed.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const ActivityLog = require('./models/ActivityLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/user_management';

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await ActivityLog.deleteMany({});
  console.log('🗑  Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    status: 'Active',
    lastLogin: hoursAgo(1),
    lastActivity: hoursAgo(0.5),
  });

  // Create regular users
  const usersData = [
    { name: 'Alice Johnson', email: 'alice@example.com', status: 'Active', lastLogin: hoursAgo(2), lastActivity: hoursAgo(1) },
    { name: 'Bob Smith', email: 'bob@example.com', status: 'Active', lastLogin: hoursAgo(5), lastActivity: hoursAgo(3) },
    { name: 'Carol White', email: 'carol@example.com', status: 'Active', lastLogin: hoursAgo(20), lastActivity: hoursAgo(10) },
    { name: 'David Lee', email: 'david@example.com', status: 'Inactive', lastLogin: hoursAgo(200), lastActivity: hoursAgo(180) },
    { name: 'Eva Martinez', email: 'eva@example.com', status: 'Active', lastLogin: hoursAgo(48), lastActivity: hoursAgo(40) },
    { name: 'Frank Brown', email: 'frank@example.com', status: 'Inactive', lastLogin: hoursAgo(500), lastActivity: hoursAgo(400) },
    { name: 'Grace Kim', email: 'grace@example.com', status: 'Active', lastLogin: hoursAgo(100), lastActivity: hoursAgo(90) },
    { name: 'Henry Davis', email: 'henry@example.com', status: 'Active', lastLogin: hoursAgo(12), lastActivity: hoursAgo(8) },
  ];

  const users = await User.insertMany(
    usersData.map(u => ({ ...u, password: 'user123', role: 'user' }))
  );

  // Seed activity logs
  const allUsers = [admin, ...users];
  const actions = [
    { action: 'User logged in', method: 'POST', endpoint: '/api/auth/login', statusCode: 200 },
    { action: 'Viewed user list', method: 'GET', endpoint: '/api/users', statusCode: 200 },
    { action: 'Created user', method: 'POST', endpoint: '/api/users', statusCode: 201 },
    { action: 'Updated user', method: 'PUT', endpoint: '/api/users/:id', statusCode: 200 },
    { action: 'Viewed user profile', method: 'GET', endpoint: '/api/users/:id', statusCode: 200 },
  ];

  const logs = [];
  for (let i = 0; i < 40; i++) {
    const u = allUsers[Math.floor(Math.random() * allUsers.length)];
    const a = actions[Math.floor(Math.random() * actions.length)];
    logs.push({
      user: u._id,
      ...a,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      createdAt: hoursAgo(Math.random() * 168),
    });
  }

  await ActivityLog.insertMany(logs);

  console.log(`✅ Seeded: 1 admin + ${users.length} users + ${logs.length} activity logs`);
  console.log('\n📋 Login credentials:');
  console.log('  Admin  → admin@example.com  / admin123');
  console.log('  User   → alice@example.com  / user123\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
