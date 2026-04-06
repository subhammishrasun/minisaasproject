const router = require('express').Router();
const {
  getUsers, getUser, createUser, updateUser, deleteUser, getStats,
} = require('../controllers/userController');
const { protect, adminOnly, logActivity } = require('../middleware/auth');

router.use(protect);

router.get('/stats/summary', adminOnly, getStats);
router.get('/', adminOnly, logActivity('Viewed user list'), getUsers);
router.post('/', adminOnly, logActivity('Created user'), createUser);
router.get('/:id', adminOnly, logActivity('Viewed user profile'), getUser);
router.put('/:id', adminOnly, logActivity('Updated user'), updateUser);
router.delete('/:id', adminOnly, logActivity('Deleted user'), deleteUser);

module.exports = router;
