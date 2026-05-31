const router = require('express').Router();
const MusteriDAL = require('../dal/musteriDAL');

// GET /api/musteriler
router.get('/', async (req, res) => {
  try {
    const data = await MusteriDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/musteriler
router.post('/', async (req, res) => {
  try {
    const { ad, soyad, email, telefon, adres } = req.body;
    const data = await MusteriDAL.ekle(ad, soyad, email, telefon, adres);
    res.json({ success: true, data, message: 'Müşteri başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/musteriler/:id
router.put('/:id', async (req, res) => {
  try {
    const { ad, soyad, email, telefon, adres } = req.body;
    await MusteriDAL.guncelle(req.params.id, ad, soyad, email, telefon, adres);
    res.json({ success: true, message: 'Müşteri başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/musteriler/:id
router.delete('/:id', async (req, res) => {
  try {
    await MusteriDAL.sil(req.params.id);
    res.json({ success: true, message: 'Müşteri başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
