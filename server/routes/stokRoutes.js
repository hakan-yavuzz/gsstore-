const router = require('express').Router();
const StokDAL = require('../dal/stokDAL');

// GET /api/stok-hareketleri/stok-durumu
router.get('/stok-durumu', async (req, res) => {
  try {
    const data = await StokDAL.stokDurumu();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/stok-hareketleri
router.get('/', async (req, res) => {
  try {
    const data = await StokDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/stok-hareketleri
router.post('/', async (req, res) => {
  try {
    const { urunID, tedarikciID, hareketTipi, miktar, aciklama } = req.body;
    const data = await StokDAL.ekle(urunID, tedarikciID, hareketTipi, miktar, aciklama);
    res.json({ success: true, data, message: 'Stok hareketi başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/stok-hareketleri/:id
router.put('/:id', async (req, res) => {
  try {
    const { urunID, tedarikciID, hareketTipi, miktar, aciklama } = req.body;
    await StokDAL.guncelle(req.params.id, urunID, tedarikciID, hareketTipi, miktar, aciklama);
    res.json({ success: true, message: 'Stok hareketi başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/stok-hareketleri/:id
router.delete('/:id', async (req, res) => {
  try {
    await StokDAL.sil(req.params.id);
    res.json({ success: true, message: 'Stok hareketi başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
