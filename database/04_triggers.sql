-- ============================================================
-- GS STORE - GALATASARAY FAN MAĞAZASI VERİTABANI
-- Dosya: 04_triggers.sql
-- Açıklama: Tetikleyiciler (Triggers)
-- Tarih: 2026-05-31
-- ============================================================

USE gsstore;

-- ============================================================
-- TETİKLEYİCİ 1: trg_SiparisDetay_AfterInsert
-- SiparisDetay tablosuna yeni kayıt eklendiğinde:
--   1. StokHareketleri tablosuna otomatik 'Cikis' kaydı oluşturur
--   2. Siparişin ToplamTutar alanını yeniden hesaplayıp günceller
-- ============================================================
DROP TRIGGER IF EXISTS trg_SiparisDetay_AfterInsert;

DELIMITER $$

CREATE TRIGGER trg_SiparisDetay_AfterInsert
AFTER INSERT ON SiparisDetay
FOR EACH ROW
BEGIN
    -- 1. Stok çıkış hareketi oluştur
    INSERT INTO StokHareketleri (UrunID, TedarikciID, HareketTipi, Miktar, Aciklama)
    VALUES (
        NEW.UrunID,
        NULL,
        'Cikis',
        NEW.Miktar,
        CONCAT('Sipariş #', NEW.SiparisID, ' için otomatik stok çıkışı')
    );

    -- 2. Siparişin toplam tutarını yeniden hesapla ve güncelle
    UPDATE Siparisler
    SET ToplamTutar = (
        SELECT IFNULL(SUM(ToplamFiyat), 0)
        FROM SiparisDetay
        WHERE SiparisID = NEW.SiparisID
    )
    WHERE SiparisID = NEW.SiparisID;
END$$

DELIMITER ;

-- ============================================================
-- TETİKLEYİCİ 2: trg_SiparisDetay_AfterDelete
-- SiparisDetay tablosundan kayıt silindiğinde:
--   1. StokHareketleri tablosuna otomatik 'Iade' kaydı oluşturur
--   2. Siparişin ToplamTutar alanını yeniden hesaplayıp günceller
-- ============================================================
DROP TRIGGER IF EXISTS trg_SiparisDetay_AfterDelete;

DELIMITER $$

CREATE TRIGGER trg_SiparisDetay_AfterDelete
AFTER DELETE ON SiparisDetay
FOR EACH ROW
BEGIN
    -- 1. Stok iade hareketi oluştur
    INSERT INTO StokHareketleri (UrunID, TedarikciID, HareketTipi, Miktar, Aciklama)
    VALUES (
        OLD.UrunID,
        NULL,
        'Iade',
        OLD.Miktar,
        CONCAT('Sipariş #', OLD.SiparisID, ' detay silme - otomatik stok iadesi')
    );

    -- 2. Siparişin toplam tutarını yeniden hesapla ve güncelle
    UPDATE Siparisler
    SET ToplamTutar = (
        SELECT IFNULL(SUM(ToplamFiyat), 0)
        FROM SiparisDetay
        WHERE SiparisID = OLD.SiparisID
    )
    WHERE SiparisID = OLD.SiparisID;
END$$

DELIMITER ;

-- ============================================================
-- Tetikleyiciler başarıyla oluşturuldu!
-- ============================================================
SELECT 'Tetikleyiciler (Triggers) başarıyla oluşturuldu!' AS Mesaj;
