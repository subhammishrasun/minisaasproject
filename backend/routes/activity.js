const router = require('express').Router();
const { getLogs, getMyLogs } = require('../controllers/activityController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/', adminOnly, getLogs);
router.get('/my', getMyLogs);

module.exports = router;
