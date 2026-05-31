-- ============================================================
-- GS STORE - GALATASARAY FAN MAĞAZASI VERİTABANI
-- Dosya: 03_functions.sql
-- Açıklama: Kullanıcı tanımlı fonksiyonlar (UDF)
-- Tarih: 2026-05-31
-- ============================================================

USE gsstore;

-- Fonksiyon oluşturma izni için güvenlik ayarı
SET GLOBAL log_bin_trust_function_creators = 1;

-- ============================================================
-- FONKSİYON 1: fn_StokMiktariGetir
-- Belirtilen ürünün güncel stok miktarını hesaplar
-- Giriş ve iade hareketlerini toplar, çıkışları çıkarır
-- Hareket yoksa 0 döndürür
-- ============================================================
DROP FUNCTION IF EXISTS fn_StokMiktariGetir;

DELIMITER $$

CREATE FUNCTION fn_StokMiktariGetir(p_UrunID INT)
RETURNS INT
READS SQL DATA
DETERMINISTIC
COMMENT 'Belirtilen ürünün güncel stok miktarını hesaplar'
BEGIN
    DECLARE v_StokMiktari INT;

    SELECT IFNULL(
        SUM(CASE WHEN HareketTipi IN ('Giris', 'Iade') THEN Miktar ELSE 0 END) -
        SUM(CASE WHEN HareketTipi = 'Cikis' THEN Miktar ELSE 0 END),
        0
    )
    INTO v_StokMiktari
    FROM StokHareketleri
    WHERE UrunID = p_UrunID;

    RETURN v_StokMiktari;
END$$

DELIMITER ;

-- ============================================================
-- FONKSİYON 2: fn_MusteriToplamHarcama
-- Belirtilen müşterinin toplam harcama tutarını hesaplar
-- İptal edilen siparişler hariç tutulur
-- Sipariş yoksa 0 döndürür
-- ============================================================
DROP FUNCTION IF EXISTS fn_MusteriToplamHarcama;

DELIMITER $$

CREATE FUNCTION fn_MusteriToplamHarcama(p_MusteriID INT)
RETURNS DECIMAL(12,2)
READS SQL DATA
DETERMINISTIC
COMMENT 'Belirtilen müşterinin toplam harcama tutarını hesaplar'
BEGIN
    DECLARE v_ToplamHarcama DECIMAL(12,2);

    SELECT IFNULL(SUM(ToplamTutar), 0)
    INTO v_ToplamHarcama
    FROM Siparisler
    WHERE MusteriID = p_MusteriID
      AND Durum != 'IptalEdildi';

    RETURN v_ToplamHarcama;
END$$

DELIMITER ;

-- ============================================================
-- Fonksiyonlar başarıyla oluşturuldu!
-- ============================================================
SELECT 'Kullanıcı tanımlı fonksiyonlar başarıyla oluşturuldu!' AS Mesaj;
