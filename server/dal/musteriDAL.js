const pool = require('./db');

const MusteriDAL = {
  async ekle(ad, soyad, email, telefon, adres) {
    const [rows] = await pool.query('CALL sp_MusteriEkle(?, ?, ?, ?, ?)', [ad, soyad, email, telefon, adres]);
    return rows[0];
  },
  async guncelle(id, ad, soyad, email, telefon, adres) {
    await pool.query('CALL sp_MusteriGuncelle(?, ?, ?, ?, ?, ?)', [id, ad, soyad, email, telefon, adres]);
  },
  async sil(id) {
    await pool.query('CALL sp_MusteriSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_MusterileriListele()');
    return rows[0];
  }
};

module.exports = MusteriDAL;
