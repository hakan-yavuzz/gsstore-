const pool = require('./db');

const UrunDAL = {
  async ekle(urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL) {
    const [rows] = await pool.query('CALL sp_UrunEkle(?, ?, ?, ?, ?, ?, ?)', [urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL]);
    return rows[0];
  },
  async guncelle(id, urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL, aktifMi) {
    await pool.query('CALL sp_UrunGuncelle(?, ?, ?, ?, ?, ?, ?, ?, ?)', [id, urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL, aktifMi]);
  },
  async sil(id) {
    await pool.query('CALL sp_UrunSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_UrunleriListele()');
    return rows[0];
  }
};

module.exports = UrunDAL;
