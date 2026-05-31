const pool = require('./db');

const SiparisDetayDAL = {
  async ekle(siparisID, urunID, miktar, birimFiyat) {
    const [rows] = await pool.query('CALL sp_SiparisDetayEkle(?, ?, ?, ?)', [siparisID, urunID, miktar, birimFiyat]);
    return rows[0];
  },
  async guncelle(id, siparisID, urunID, miktar, birimFiyat) {
    await pool.query('CALL sp_SiparisDetayGuncelle(?, ?, ?, ?, ?)', [id, siparisID, urunID, miktar, birimFiyat]);
  },
  async sil(id) {
    await pool.query('CALL sp_SiparisDetaySil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_SiparisDetaylariListele()');
    return rows[0];
  }
};

module.exports = SiparisDetayDAL;
