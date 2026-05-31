const router = require('express').Router();
const KategoriDAL = require('../dal/kategoriDAL');

// GET /api/kategoriler
router.get('/', async (req, res) => {
  try {
    const data = await KategoriDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/kategoriler
router.post('/', async (req, res) => {
  try {
    const { kategoriAdi, aciklama } = req.body;
    const data = await KategoriDAL.ekle(kategoriAdi, aciklama);
    res.json({ success: true, data, message: 'Kategori başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/kategoriler/:id
router.put('/:id', async (req, res) => {
  try {
    const { kategoriAdi, aciklama } = req.body;
    await KategoriDAL.guncelle(req.params.id, kategoriAdi, aciklama);
    res.json({ success: true, message: 'Kategori başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/kategoriler/:id
router.delete('/:id', async (req, res) => {
  try {
    await KategoriDAL.sil(req.params.id);
    res.json({ success: true, message: 'Kategori başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
