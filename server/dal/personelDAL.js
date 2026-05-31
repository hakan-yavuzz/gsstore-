const pool = require('./db');

const PersonelDAL = {
  async ekle(ad, soyad, email, telefon, pozisyon, maas, iseBaslamaTarihi) {
    const [rows] = await pool.query('CALL sp_PersonelEkle(?, ?, ?, ?, ?, ?, ?)', [ad, soyad, email, telefon, pozisyon, maas, iseBaslamaTarihi]);
    return rows[0];
  },
  async guncelle(id, ad, soyad, email, telefon, pozisyon, maas, aktifMi) {
    await pool.query('CALL sp_PersonelGuncelle(?, ?, ?, ?, ?, ?, ?, ?)', [id, ad, soyad, email, telefon, pozisyon, maas, aktifMi]);
  },
  async sil(id) {
    await pool.query('CALL sp_PersonelSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_PersonelleriListele()');
    return rows[0];
  }
};

module.exports = PersonelDAL;
