const pool = require('./db');

const KategoriDAL = {
  async ekle(kategoriAdi, aciklama) {
    const [rows] = await pool.query('CALL sp_KategoriEkle(?, ?)', [kategoriAdi, aciklama]);
    return rows[0];
  },
  async guncelle(id, kategoriAdi, aciklama) {
    await pool.query('CALL sp_KategoriGuncelle(?, ?, ?)', [id, kategoriAdi, aciklama]);
  },
  async sil(id) {
    await pool.query('CALL sp_KategoriSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_KategorileriListele()');
    return rows[0];
  }
};

module.exports = KategoriDAL;
