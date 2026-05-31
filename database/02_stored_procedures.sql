-- ============================================================
-- GS STORE - GALATASARAY FAN MAĞAZASI VERİTABANI
-- Dosya: 02_stored_procedures.sql
-- Açıklama: Tüm saklı yordamlar (Stored Procedures)
-- Tarih: 2026-05-31
-- ============================================================

USE gsstore;

-- ************************************************************
-- KATEGORİLER TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_KategoriEkle
-- Yeni bir kategori ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_KategoriEkle;

DELIMITER $$

CREATE PROCEDURE sp_KategoriEkle(
    IN p_KategoriAdi VARCHAR(100),
    IN p_Aciklama    TEXT
)
BEGIN
    INSERT INTO Kategoriler (KategoriAdi, Aciklama)
    VALUES (p_KategoriAdi, p_Aciklama);

    -- Eklenen kaydı döndür
    SELECT * FROM Kategoriler WHERE KategoriID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_KategoriGuncelle
-- Belirtilen kategoriyi günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_KategoriGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_KategoriGuncelle(
    IN p_KategoriID  INT,
    IN p_KategoriAdi VARCHAR(100),
    IN p_Aciklama    TEXT
)
BEGIN
    UPDATE Kategoriler
    SET KategoriAdi = p_KategoriAdi,
        Aciklama    = p_Aciklama
    WHERE KategoriID = p_KategoriID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_KategoriSil
-- Belirtilen kategoriyi siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_KategoriSil;

DELIMITER $$

CREATE PROCEDURE sp_KategoriSil(
    IN p_KategoriID INT
)
BEGIN
    DELETE FROM Kategoriler
    WHERE KategoriID = p_KategoriID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_KategorileriListele
-- Tüm kategorileri listeler (ID'ye göre azalan sıralama)
-- ============================================================
DROP PROCEDURE IF EXISTS sp_KategorileriListele;

DELIMITER $$

CREATE PROCEDURE sp_KategorileriListele()
BEGIN
    SELECT
        KategoriID,
        KategoriAdi,
        Aciklama
    FROM Kategoriler
    ORDER BY KategoriID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- ÜRÜNLER TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_UrunEkle
-- Yeni bir ürün ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_UrunEkle;

DELIMITER $$

CREATE PROCEDURE sp_UrunEkle(
    IN p_UrunAdi    VARCHAR(200),
    IN p_KategoriID INT,
    IN p_Fiyat      DECIMAL(10,2),
    IN p_Beden      VARCHAR(20),
    IN p_Renk       VARCHAR(50),
    IN p_Aciklama   TEXT,
    IN p_GorselURL  VARCHAR(500)
)
BEGIN
    INSERT INTO Urunler (UrunAdi, KategoriID, Fiyat, Beden, Renk, Aciklama, GorselURL)
    VALUES (p_UrunAdi, p_KategoriID, p_Fiyat, p_Beden, p_Renk, p_Aciklama, p_GorselURL);

    -- Eklenen kaydı döndür
    SELECT * FROM Urunler WHERE UrunID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_UrunGuncelle
-- Belirtilen ürünü günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_UrunGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_UrunGuncelle(
    IN p_UrunID     INT,
    IN p_UrunAdi    VARCHAR(200),
    IN p_KategoriID INT,
    IN p_Fiyat      DECIMAL(10,2),
    IN p_Beden      VARCHAR(20),
    IN p_Renk       VARCHAR(50),
    IN p_Aciklama   TEXT,
    IN p_GorselURL  VARCHAR(500),
    IN p_AktifMi    BOOLEAN
)
BEGIN
    UPDATE Urunler
    SET UrunAdi    = p_UrunAdi,
        KategoriID = p_KategoriID,
        Fiyat      = p_Fiyat,
        Beden      = p_Beden,
        Renk       = p_Renk,
        Aciklama   = p_Aciklama,
        GorselURL  = p_GorselURL,
        AktifMi    = p_AktifMi
    WHERE UrunID = p_UrunID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_UrunSil
-- Belirtilen ürünü siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_UrunSil;

DELIMITER $$

CREATE PROCEDURE sp_UrunSil(
    IN p_UrunID INT
)
BEGIN
    DELETE FROM Urunler
    WHERE UrunID = p_UrunID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_UrunleriListele
-- Tüm ürünleri kategori adı ve stok miktarı ile listeler
-- Kategoriler tablosu ile JOIN yapılır
-- StokHareketleri üzerinden stok miktarı hesaplanır
-- ============================================================
DROP PROCEDURE IF EXISTS sp_UrunleriListele;

DELIMITER $$

CREATE PROCEDURE sp_UrunleriListele()
BEGIN
    SELECT
        u.UrunID,
        u.UrunAdi,
        k.KategoriAdi,
        u.Fiyat,
        u.Beden,
        u.Renk,
        u.Aciklama,
        u.GorselURL,
        u.AktifMi,
        u.EklenmeTarihi,
        IFNULL(
            SUM(CASE WHEN sh.HareketTipi IN ('Giris', 'Iade') THEN sh.Miktar ELSE 0 END) -
            SUM(CASE WHEN sh.HareketTipi = 'Cikis' THEN sh.Miktar ELSE 0 END),
            0
        ) AS StokMiktari
    FROM Urunler u
    INNER JOIN Kategoriler k ON u.KategoriID = k.KategoriID
    LEFT JOIN StokHareketleri sh ON u.UrunID = sh.UrunID
    GROUP BY u.UrunID, u.UrunAdi, k.KategoriAdi, u.Fiyat, u.Beden,
             u.Renk, u.Aciklama, u.GorselURL, u.AktifMi, u.EklenmeTarihi
    ORDER BY u.UrunID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- MÜŞTERİLER TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_MusteriEkle
-- Yeni bir müşteri ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_MusteriEkle;

DELIMITER $$

CREATE PROCEDURE sp_MusteriEkle(
    IN p_Ad      VARCHAR(50),
    IN p_Soyad   VARCHAR(50),
    IN p_Email   VARCHAR(100),
    IN p_Telefon VARCHAR(20),
    IN p_Adres   TEXT
)
BEGIN
    INSERT INTO Musteriler (Ad, Soyad, Email, Telefon, Adres)
    VALUES (p_Ad, p_Soyad, p_Email, p_Telefon, p_Adres);

    -- Eklenen kaydı döndür
    SELECT * FROM Musteriler WHERE MusteriID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_MusteriGuncelle
-- Belirtilen müşteriyi günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_MusteriGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_MusteriGuncelle(
    IN p_MusteriID INT,
    IN p_Ad        VARCHAR(50),
    IN p_Soyad     VARCHAR(50),
    IN p_Email     VARCHAR(100),
    IN p_Telefon   VARCHAR(20),
    IN p_Adres     TEXT
)
BEGIN
    UPDATE Musteriler
    SET Ad      = p_Ad,
        Soyad   = p_Soyad,
        Email   = p_Email,
        Telefon = p_Telefon,
        Adres   = p_Adres
    WHERE MusteriID = p_MusteriID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_MusteriSil
-- Belirtilen müşteriyi siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_MusteriSil;

DELIMITER $$

CREATE PROCEDURE sp_MusteriSil(
    IN p_MusteriID INT
)
BEGIN
    DELETE FROM Musteriler
    WHERE MusteriID = p_MusteriID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_MusterileriListele
-- Tüm müşterileri listeler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_MusterileriListele;

DELIMITER $$

CREATE PROCEDURE sp_MusterileriListele()
BEGIN
    SELECT
        MusteriID,
        Ad,
        Soyad,
        Email,
        Telefon,
        Adres,
        KayitTarihi
    FROM Musteriler
    ORDER BY MusteriID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- PERSONEL TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_PersonelEkle
-- Yeni bir personel ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_PersonelEkle;

DELIMITER $$

CREATE PROCEDURE sp_PersonelEkle(
    IN p_Ad               VARCHAR(50),
    IN p_Soyad            VARCHAR(50),
    IN p_Email            VARCHAR(100),
    IN p_Telefon          VARCHAR(20),
    IN p_Pozisyon         VARCHAR(50),
    IN p_Maas             DECIMAL(10,2),
    IN p_IseBaslamaTarihi DATE
)
BEGIN
    INSERT INTO Personel (Ad, Soyad, Email, Telefon, Pozisyon, Maas, IseBaslamaTarihi)
    VALUES (p_Ad, p_Soyad, p_Email, p_Telefon, p_Pozisyon, p_Maas, p_IseBaslamaTarihi);

    -- Eklenen kaydı döndür
    SELECT * FROM Personel WHERE PersonelID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_PersonelGuncelle
-- Belirtilen personeli günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_PersonelGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_PersonelGuncelle(
    IN p_PersonelID       INT,
    IN p_Ad               VARCHAR(50),
    IN p_Soyad            VARCHAR(50),
    IN p_Email            VARCHAR(100),
    IN p_Telefon          VARCHAR(20),
    IN p_Pozisyon         VARCHAR(50),
    IN p_Maas             DECIMAL(10,2),
    IN p_IseBaslamaTarihi DATE,
    IN p_AktifMi          BOOLEAN
)
BEGIN
    UPDATE Personel
    SET Ad               = p_Ad,
        Soyad            = p_Soyad,
        Email            = p_Email,
        Telefon          = p_Telefon,
        Pozisyon         = p_Pozisyon,
        Maas             = p_Maas,
        IseBaslamaTarihi = p_IseBaslamaTarihi,
        AktifMi          = p_AktifMi
    WHERE PersonelID = p_PersonelID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_PersonelSil
-- Belirtilen personeli siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_PersonelSil;

DELIMITER $$

CREATE PROCEDURE sp_PersonelSil(
    IN p_PersonelID INT
)
BEGIN
    DELETE FROM Personel
    WHERE PersonelID = p_PersonelID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_PersonelleriListele
-- Tüm personeli listeler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_PersonelleriListele;

DELIMITER $$

CREATE PROCEDURE sp_PersonelleriListele()
BEGIN
    SELECT
        PersonelID,
        Ad,
        Soyad,
        Email,
        Telefon,
        Pozisyon,
        Maas,
        IseBaslamaTarihi,
        AktifMi
    FROM Personel
    ORDER BY PersonelID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- TEDARİKÇİLER TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_TedarikciEkle
-- Yeni bir tedarikçi ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_TedarikciEkle;

DELIMITER $$

CREATE PROCEDURE sp_TedarikciEkle(
    IN p_TedarikciAdi VARCHAR(200),
    IN p_YetkiliKisi  VARCHAR(100),
    IN p_Telefon      VARCHAR(20),
    IN p_Email        VARCHAR(100),
    IN p_Adres        TEXT
)
BEGIN
    INSERT INTO Tedarikcilar (TedarikciAdi, YetkiliKisi, Telefon, Email, Adres)
    VALUES (p_TedarikciAdi, p_YetkiliKisi, p_Telefon, p_Email, p_Adres);

    -- Eklenen kaydı döndür
    SELECT * FROM Tedarikcilar WHERE TedarikciID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_TedarikciGuncelle
-- Belirtilen tedarikçiyi günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_TedarikciGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_TedarikciGuncelle(
    IN p_TedarikciID  INT,
    IN p_TedarikciAdi VARCHAR(200),
    IN p_YetkiliKisi  VARCHAR(100),
    IN p_Telefon      VARCHAR(20),
    IN p_Email        VARCHAR(100),
    IN p_Adres        TEXT
)
BEGIN
    UPDATE Tedarikcilar
    SET TedarikciAdi = p_TedarikciAdi,
        YetkiliKisi  = p_YetkiliKisi,
        Telefon      = p_Telefon,
        Email        = p_Email,
        Adres        = p_Adres
    WHERE TedarikciID = p_TedarikciID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_TedarikciSil
-- Belirtilen tedarikçiyi siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_TedarikciSil;

DELIMITER $$

CREATE PROCEDURE sp_TedarikciSil(
    IN p_TedarikciID INT
)
BEGIN
    DELETE FROM Tedarikcilar
    WHERE TedarikciID = p_TedarikciID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_TedarikcileriListele
-- Tüm tedarikçileri listeler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_TedarikcileriListele;

DELIMITER $$

CREATE PROCEDURE sp_TedarikcileriListele()
BEGIN
    SELECT
        TedarikciID,
        TedarikciAdi,
        YetkiliKisi,
        Telefon,
        Email,
        Adres
    FROM Tedarikcilar
    ORDER BY TedarikciID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- SİPARİŞLER TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_SiparisEkle
-- Yeni bir sipariş ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisEkle;

DELIMITER $$

CREATE PROCEDURE sp_SiparisEkle(
    IN p_MusteriID  INT,
    IN p_PersonelID INT,
    IN p_Durum      VARCHAR(30)
)
BEGIN
    INSERT INTO Siparisler (MusteriID, PersonelID, Durum)
    VALUES (p_MusteriID, p_PersonelID, IFNULL(p_Durum, 'Beklemede'));

    -- Eklenen kaydı döndür
    SELECT * FROM Siparisler WHERE SiparisID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisGuncelle
-- Belirtilen siparişi günceller (durum güncellemesi)
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_SiparisGuncelle(
    IN p_SiparisID INT,
    IN p_MusteriID INT,
    IN p_PersonelID INT,
    IN p_Durum     VARCHAR(30)
)
BEGIN
    UPDATE Siparisler
    SET MusteriID  = p_MusteriID,
        PersonelID = p_PersonelID,
        Durum      = p_Durum
    WHERE SiparisID = p_SiparisID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisSil
-- Belirtilen siparişi siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisSil;

DELIMITER $$

CREATE PROCEDURE sp_SiparisSil(
    IN p_SiparisID INT
)
BEGIN
    DELETE FROM Siparisler
    WHERE SiparisID = p_SiparisID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisleriListele
-- Tüm siparişleri müşteri ve personel bilgileri ile listeler
-- Musteriler ve Personel tabloları ile JOIN yapılır
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisleriListele;

DELIMITER $$

CREATE PROCEDURE sp_SiparisleriListele()
BEGIN
    SELECT
        s.SiparisID,
        s.MusteriID,
        CONCAT(m.Ad, ' ', m.Soyad) AS MusteriAdSoyad,
        s.PersonelID,
        CONCAT(p.Ad, ' ', p.Soyad) AS PersonelAdSoyad,
        s.SiparisTarihi,
        s.ToplamTutar,
        s.Durum
    FROM Siparisler s
    INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID
    INNER JOIN Personel p ON s.PersonelID = p.PersonelID
    ORDER BY s.SiparisID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- SİPARİŞ DETAY TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_SiparisDetayEkle
-- Yeni bir sipariş detayı ekler ve eklenen kaydı döndürür
-- ToplamFiyat otomatik olarak hesaplanır (Miktar * BirimFiyat)
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisDetayEkle;

DELIMITER $$

CREATE PROCEDURE sp_SiparisDetayEkle(
    IN p_SiparisID  INT,
    IN p_UrunID     INT,
    IN p_Miktar     INT,
    IN p_BirimFiyat DECIMAL(10,2)
)
BEGIN
    DECLARE v_ToplamFiyat DECIMAL(12,2);

    -- Toplam fiyatı hesapla
    SET v_ToplamFiyat = p_Miktar * p_BirimFiyat;

    INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat)
    VALUES (p_SiparisID, p_UrunID, p_Miktar, p_BirimFiyat, v_ToplamFiyat);

    -- Eklenen kaydı döndür
    SELECT * FROM SiparisDetay WHERE DetayID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisDetayGuncelle
-- Belirtilen sipariş detayını günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisDetayGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_SiparisDetayGuncelle(
    IN p_DetayID    INT,
    IN p_SiparisID  INT,
    IN p_UrunID     INT,
    IN p_Miktar     INT,
    IN p_BirimFiyat DECIMAL(10,2)
)
BEGIN
    DECLARE v_ToplamFiyat DECIMAL(12,2);
    SET v_ToplamFiyat = p_Miktar * p_BirimFiyat;

    UPDATE SiparisDetay
    SET SiparisID  = p_SiparisID,
        UrunID     = p_UrunID,
        Miktar     = p_Miktar,
        BirimFiyat = p_BirimFiyat,
        ToplamFiyat = v_ToplamFiyat
    WHERE DetayID = p_DetayID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisDetaySil
-- Belirtilen sipariş detayını siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisDetaySil;

DELIMITER $$

CREATE PROCEDURE sp_SiparisDetaySil(
    IN p_DetayID INT
)
BEGIN
    DELETE FROM SiparisDetay
    WHERE DetayID = p_DetayID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisDetaylariListele
-- Tüm sipariş detaylarını ürün adı ile listeler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisDetaylariListele;

DELIMITER $$

CREATE PROCEDURE sp_SiparisDetaylariListele()
BEGIN
    SELECT
        sd.DetayID,
        sd.SiparisID,
        sd.UrunID,
        u.UrunAdi,
        sd.Miktar,
        sd.BirimFiyat,
        sd.ToplamFiyat
    FROM SiparisDetay sd
    INNER JOIN Urunler u ON sd.UrunID = u.UrunID
    ORDER BY sd.DetayID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- STOK HAREKETLERİ TABLOSU SAKLI YORDAMLARI
-- ************************************************************

-- ============================================================
-- SP: sp_StokHareketiEkle
-- Yeni bir stok hareketi ekler ve eklenen kaydı döndürür
-- ============================================================
DROP PROCEDURE IF EXISTS sp_StokHareketiEkle;

DELIMITER $$

CREATE PROCEDURE sp_StokHareketiEkle(
    IN p_UrunID      INT,
    IN p_TedarikciID INT,
    IN p_HareketTipi VARCHAR(20),
    IN p_Miktar      INT,
    IN p_Aciklama    TEXT
)
BEGIN
    INSERT INTO StokHareketleri (UrunID, TedarikciID, HareketTipi, Miktar, Aciklama)
    VALUES (p_UrunID, p_TedarikciID, p_HareketTipi, p_Miktar, p_Aciklama);

    -- Eklenen kaydı döndür
    SELECT * FROM StokHareketleri WHERE HareketID = LAST_INSERT_ID();
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_StokHareketiGuncelle
-- Belirtilen stok hareketini günceller
-- ============================================================
DROP PROCEDURE IF EXISTS sp_StokHareketiGuncelle;

DELIMITER $$

CREATE PROCEDURE sp_StokHareketiGuncelle(
    IN p_HareketID   INT,
    IN p_UrunID      INT,
    IN p_TedarikciID INT,
    IN p_HareketTipi VARCHAR(20),
    IN p_Miktar      INT,
    IN p_Aciklama    TEXT
)
BEGIN
    UPDATE StokHareketleri
    SET UrunID      = p_UrunID,
        TedarikciID = p_TedarikciID,
        HareketTipi = p_HareketTipi,
        Miktar      = p_Miktar,
        Aciklama    = p_Aciklama
    WHERE HareketID = p_HareketID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_StokHareketiSil
-- Belirtilen stok hareketini siler
-- ============================================================
DROP PROCEDURE IF EXISTS sp_StokHareketiSil;

DELIMITER $$

CREATE PROCEDURE sp_StokHareketiSil(
    IN p_HareketID INT
)
BEGIN
    DELETE FROM StokHareketleri
    WHERE HareketID = p_HareketID;

    SELECT ROW_COUNT() AS EtkilenenSatir;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_StokHareketleriListele
-- Tüm stok hareketlerini ürün ve tedarikçi adları ile listeler
-- Urunler ve Tedarikcilar tabloları ile JOIN yapılır
-- ============================================================
DROP PROCEDURE IF EXISTS sp_StokHareketleriListele;

DELIMITER $$

CREATE PROCEDURE sp_StokHareketleriListele()
BEGIN
    SELECT
        sh.HareketID,
        sh.UrunID,
        u.UrunAdi,
        sh.TedarikciID,
        t.TedarikciAdi,
        sh.HareketTipi,
        sh.Miktar,
        sh.HareketTarihi,
        sh.Aciklama
    FROM StokHareketleri sh
    INNER JOIN Urunler u ON sh.UrunID = u.UrunID
    LEFT JOIN Tedarikcilar t ON sh.TedarikciID = t.TedarikciID
    ORDER BY sh.HareketID DESC;
END$$

DELIMITER ;

-- ************************************************************
-- EK SAKLI YORDAMLAR (DASHBOARD, STOK, SİPARİŞ DETAY)
-- ************************************************************

-- ============================================================
-- SP: sp_DashboardIstatistik
-- Dashboard için özet istatistikleri döndürür:
--   - ToplamUrun: Aktif ürün sayısı
--   - ToplamMusteri: Toplam müşteri sayısı
--   - ToplamSiparis: Toplam sipariş sayısı
--   - ToplamGelir: Teslim edilen siparişlerin toplam tutarı
--   - BekleyenSiparis: Beklemede olan sipariş sayısı
--   - DusukStokUrun: Stoku 10'un altında olan ürün sayısı
-- ============================================================
DROP PROCEDURE IF EXISTS sp_DashboardIstatistik;

DELIMITER $$

CREATE PROCEDURE sp_DashboardIstatistik()
BEGIN
    SELECT
        -- Aktif ürün sayısı
        (SELECT COUNT(*) FROM Urunler WHERE AktifMi = TRUE) AS ToplamUrun,

        -- Toplam müşteri sayısı
        (SELECT COUNT(*) FROM Musteriler) AS ToplamMusteri,

        -- Toplam sipariş sayısı
        (SELECT COUNT(*) FROM Siparisler) AS ToplamSiparis,

        -- Teslim edilen siparişlerin toplam geliri
        (SELECT IFNULL(SUM(ToplamTutar), 0) FROM Siparisler WHERE Durum = 'TeslimEdildi') AS ToplamGelir,

        -- Beklemedeki sipariş sayısı
        (SELECT COUNT(*) FROM Siparisler WHERE Durum = 'Beklemede') AS BekleyenSiparis,

        -- Stoku 10'un altında olan ürün sayısı
        (
            SELECT COUNT(*)
            FROM Urunler u
            WHERE u.AktifMi = TRUE
              AND IFNULL(
                  (SELECT SUM(CASE WHEN sh.HareketTipi IN ('Giris','Iade') THEN sh.Miktar ELSE 0 END) -
                          SUM(CASE WHEN sh.HareketTipi = 'Cikis' THEN sh.Miktar ELSE 0 END)
                   FROM StokHareketleri sh WHERE sh.UrunID = u.UrunID),
                  0
              ) < 10
        ) AS DusukStokUrun;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_UrunStokDurumu
-- Tüm aktif ürünlerin stok durumunu gösterir
-- Her ürün için: UrunID, UrunAdi, KategoriAdi, Fiyat, StokMiktari
-- StokMiktari: Giriş + İade toplamından Çıkış toplamı çıkarılır
-- Hareketi olmayan ürünler 0 stok ile gösterilir (LEFT JOIN)
-- ============================================================
DROP PROCEDURE IF EXISTS sp_UrunStokDurumu;

DELIMITER $$

CREATE PROCEDURE sp_UrunStokDurumu()
BEGIN
    SELECT
        u.UrunID,
        u.UrunAdi,
        k.KategoriAdi,
        u.Fiyat,
        IFNULL(
            SUM(CASE WHEN sh.HareketTipi IN ('Giris', 'Iade') THEN sh.Miktar ELSE 0 END) -
            SUM(CASE WHEN sh.HareketTipi = 'Cikis' THEN sh.Miktar ELSE 0 END),
            0
        ) AS StokMiktari
    FROM Urunler u
    INNER JOIN Kategoriler k ON u.KategoriID = k.KategoriID
    LEFT JOIN StokHareketleri sh ON u.UrunID = sh.UrunID
    WHERE u.AktifMi = TRUE
    GROUP BY u.UrunID, u.UrunAdi, k.KategoriAdi, u.Fiyat
    ORDER BY StokMiktari ASC;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisDetayGetir
-- Belirtilen siparişin tüm detaylarını ürün adı ile getirir
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisDetayGetir;

DELIMITER $$

CREATE PROCEDURE sp_SiparisDetayGetir(
    IN p_SiparisID INT
)
BEGIN
    SELECT
        sd.DetayID,
        sd.SiparisID,
        sd.UrunID,
        u.UrunAdi,
        sd.Miktar,
        sd.BirimFiyat,
        sd.ToplamFiyat
    FROM SiparisDetay sd
    INNER JOIN Urunler u ON sd.UrunID = u.UrunID
    WHERE sd.SiparisID = p_SiparisID
    ORDER BY sd.DetayID;
END$$

DELIMITER ;

-- ============================================================
-- SP: sp_SiparisGuncelleToplam
-- Belirtilen siparişin ToplamTutar alanını yeniden hesaplar
-- SiparisDetay tablosundaki ToplamFiyat alanlarının toplamı
-- ============================================================
DROP PROCEDURE IF EXISTS sp_SiparisGuncelleToplam;

DELIMITER $$

CREATE PROCEDURE sp_SiparisGuncelleToplam(
    IN p_SiparisID INT
)
BEGIN
    UPDATE Siparisler
    SET ToplamTutar = (
        SELECT IFNULL(SUM(ToplamFiyat), 0)
        FROM SiparisDetay
        WHERE SiparisID = p_SiparisID
    )
    WHERE SiparisID = p_SiparisID;

    -- Güncellenmiş siparişi döndür
    SELECT SiparisID, ToplamTutar
    FROM Siparisler
    WHERE SiparisID = p_SiparisID;
END$$

DELIMITER ;

-- ============================================================
-- Tüm saklı yordamlar başarıyla oluşturuldu!
-- ============================================================
SELECT 'Tüm saklı yordamlar (Stored Procedures) başarıyla oluşturuldu!' AS Mesaj;
