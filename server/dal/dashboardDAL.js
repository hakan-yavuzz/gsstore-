const pool = require('./db');

const DashboardDAL = {
  async istatistikler() {
    const [rows] = await pool.query('CALL sp_DashboardIstatistik()');
    return rows[0];
  }
};

module.exports = DashboardDAL;
