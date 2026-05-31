const router = require('express').Router();
const TedarikciDAL = require('../dal/tedarikciDAL');

// GET /api/tedarikcilar
router.get('/', async (req, res) => {
  try {
    const data = await TedarikciDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/tedarikcilar
router.post('/', async (req, res) => {
  try {
    const { tedarikciAdi, yetkiliKisi, telefon, email, adres } = req.body;
    const data = await TedarikciDAL.ekle(tedarikciAdi, yetkiliKisi, telefon, email, adres);
    res.json({ success: true, data, message: 'Tedarikçi başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/tedarikcilar/:id
router.put('/:id', async (req, res) => {
  try {
    const { tedarikciAdi, yetkiliKisi, telefon, email, adres } = req.body;
    await TedarikciDAL.guncelle(req.params.id, tedarikciAdi, yetkiliKisi, telefon, email, adres);
    res.json({ success: true, message: 'Tedarikçi başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/tedarikcilar/:id
router.delete('/:id', async (req, res) => {
  try {
    await TedarikciDAL.sil(req.params.id);
    res.json({ success: true, message: 'Tedarikçi başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
