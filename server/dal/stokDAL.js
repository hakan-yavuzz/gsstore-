const pool = require('./db');

const StokDAL = {
  async ekle(urunID, tedarikciID, hareketTipi, miktar, aciklama) {
    const [rows] = await pool.query('CALL sp_StokHareketiEkle(?, ?, ?, ?, ?)', [urunID, tedarikciID, hareketTipi, miktar, aciklama]);
    return rows[0];
  },
  async guncelle(id, urunID, tedarikciID, hareketTipi, miktar, aciklama) {
    await pool.query('CALL sp_StokHareketiGuncelle(?, ?, ?, ?, ?, ?)', [id, urunID, tedarikciID, hareketTipi, miktar, aciklama]);
  },
  async sil(id) {
    await pool.query('CALL sp_StokHareketiSil(?)', [id]);
  },
  async listele() {
    const [rows] = await pool.query('CALL sp_StokHareketleriListele()');
    return rows[0];
  },
  async stokDurumu() {
    const [rows] = await pool.query('CALL sp_UrunStokDurumu()');
    return rows[0];
  }
};

module.exports = StokDAL;
