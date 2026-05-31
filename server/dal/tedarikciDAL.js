const pool = require('./db');

const TedarikciDAL = {
  async ekle(tedarikciAdi, yetkiliKisi, telefon, email, adres) {
    const [rows] = await pool.query('CALL sp_TedarikciEkle(?, ?, ?, ?, ?)', [tedarikciAdi, yetkiliKisi, telefon, email, adres]);
    return rows[0];
  },
  async guncelle(id, tedarikciAdi, yetkiliKisi, telefon, email, adres) {
    await pool.query('CALL sp_TedarikciGuncelle(?, ?, ?, ?, ?, ?)', [id, tedarikciAdi, yetkiliKisi, telefon, email, adres]);
  },
  async sil(id) {
    await pool.query('CALL sp_TedarikciSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_TedarikcileriListele()');
    return rows[0];
  }
};

module.exports = TedarikciDAL;
