const pool = require('./db');

const SiparisDAL = {
  async ekle(musteriID, personelID, durum) {
    const [rows] = await pool.query('CALL sp_SiparisEkle(?, ?, ?)', [musteriID, personelID, durum]);
    return rows[0];
  },
  async guncelle(id, musteriID, personelID, durum) {
    await pool.query('CALL sp_SiparisGuncelle(?, ?, ?, ?)', [id, musteriID, personelID, durum]);
  },
  async sil(id) {
    await pool.query('CALL sp_SiparisSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_SiparisleriListele()');
    return rows[0];
  },
  async detayGetir(siparisID) {
    const [rows] = await pool.query('CALL sp_SiparisDetayGetir(?)', [siparisID]);
    return rows[0];
  }
};

module.exports = SiparisDAL;
