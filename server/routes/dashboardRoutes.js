const router = require('express').Router();
const DashboardDAL = require('../dal/dashboardDAL');

// GET /api/dashboard
router.get('/', async (req, res) => {
  try {
    const data = await DashboardDAL.istatistikler();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
