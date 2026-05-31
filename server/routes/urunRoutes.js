const router = require('express').Router();
const UrunDAL = require('../dal/urunDAL');

// GET /api/urunler
router.get('/', async (req, res) => {
  try {
    const data = await UrunDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/urunler
router.post('/', async (req, res) => {
  try {
    const { urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL } = req.body;
    const data = await UrunDAL.ekle(urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL);
    res.json({ success: true, data, message: 'Ürün başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/urunler/:id
router.put('/:id', async (req, res) => {
  try {
    const { urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL, aktifMi } = req.body;
    await UrunDAL.guncelle(req.params.id, urunAdi, kategoriID, fiyat, beden, renk, aciklama, gorselURL, aktifMi);
    res.json({ success: true, message: 'Ürün başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/urunler/:id
router.delete('/:id', async (req, res) => {
  try {
    await UrunDAL.sil(req.params.id);
    res.json({ success: true, message: 'Ürün başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
