import os
import sys
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, color_hex):
    """Set the background color of a table cell."""
    shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading_elm)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Set inner margins (padding) of a table cell in dxa (1 pt = 20 dxa)."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_code_block(doc, text):
    """Add a styled code block to the document (Courier New, light gray shading, border)."""
    # Create a table with 1 row and 1 cell to act as a shaded container
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    
    # Set width of table to 6 inches
    tbl.columns[0].width = Inches(6.0)
    
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.0)
    
    # Styling cell
    set_cell_background(cell, "F5F5F5")
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    
    # Border styling (light gray left border, or thin light gray border around)
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="D0D0D0"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="C8102E"/>' # Red left accent border
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="D0D0D0"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="D0D0D0"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(tcBorders)
    
    # Add text
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    
    run = p.add_run(text)
    run.font.name = 'Courier New'
    run.font.size = Pt(8.5)
    run.font.color.rgb = RGBColor(30, 30, 30)

def set_row_cant_split(row):
    """Prevent table row from splitting across pages."""
    trPr = row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))

def create_report(project_dir):
    print("Word belgesi oluşturma işlemi başlatıldı...")
    doc = Document()
    
    # Page Margins: 1 inch (72 pt) all sides
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        
    # Styles Setup
    styles = doc.styles
    
    # Colors
    COLOR_RED = RGBColor(200, 16, 46)     # GS Red (#C8102E)
    COLOR_GOLD = RGBColor(253, 184, 19)   # GS Gold (#FDB813)
    COLOR_DARK = RGBColor(40, 40, 40)
    
    # Configure Normal Style
    normal_style = styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = COLOR_DARK
    
    # Configure Headings
    h1_style = styles['Heading 1']
    h1_style.font.name = 'Calibri'
    h1_style.font.size = Pt(18)
    h1_style.font.bold = True
    h1_style.font.color.rgb = COLOR_RED
    
    h2_style = styles['Heading 2']
    h2_style.font.name = 'Calibri'
    h2_style.font.size = Pt(14)
    h2_style.font.bold = True
    h2_style.font.color.rgb = COLOR_GOLD
    
    h3_style = styles['Heading 3']
    h3_style.font.name = 'Calibri'
    h3_style.font.size = Pt(12)
    h3_style.font.bold = True
    h3_style.font.italic = True
    h3_style.font.color.rgb = COLOR_RED

    # -------------------------------------------------------------
    # 0. COVER PAGE (KAPAK)
    # -------------------------------------------------------------
    p_logo = doc.add_paragraph()
    p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_logo = p_logo.add_run("🦁 GALATASARAY SPOR KULÜBÜ 🦁")
    r_logo.font.size = Pt(16)
    r_logo.font.bold = True
    r_logo.font.color.rgb = COLOR_GOLD
    p_logo.paragraph_format.space_before = Pt(40)
    p_logo.paragraph_format.space_after = Pt(20)
    
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = p_title.add_run("GS STORE TARAFTAR MAĞAZASI\nSATIŞ VE STOK OTOMASYONU\nVERİTABANI PROJE RAPORU")
    r_title.font.size = Pt(24)
    r_title.font.bold = True
    r_title.font.color.rgb = COLOR_RED
    p_title.paragraph_format.space_before = Pt(30)
    p_title.paragraph_format.space_after = Pt(40)
    
    p_course = doc.add_paragraph()
    p_course.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_course = p_course.add_run("BTS304 - VERİTABANI YÖNETİM SİSTEMLERİ-II")
    r_course.font.size = Pt(14)
    r_course.font.bold = True
    r_course.font.color.rgb = COLOR_DARK
    p_course.paragraph_format.space_after = Pt(80)
    
    p_student = doc.add_paragraph()
    p_student.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_student_lbl = p_student.add_run("Öğrenci Bilgileri:\n")
    r_student_lbl.font.size = Pt(12)
    r_student_lbl.font.italic = True
    r_student_name = p_student.add_run("Hakan Yavuz\n")
    r_student_name.font.size = Pt(16)
    r_student_name.font.bold = True
    r_student_name.font.color.rgb = COLOR_RED
    r_student_id = p_student.add_run("Öğrenci No: 23010708050\n")
    r_student_id.font.size = Pt(14)
    r_student_id.font.bold = True
    r_student_id.font.color.rgb = COLOR_GOLD
    p_student.paragraph_format.space_after = Pt(100)
    
    p_date = doc.add_paragraph()
    p_date.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_date = p_date.add_run("Haziran 2026")
    r_date.font.size = Pt(12)
    r_date.font.color.rgb = RGBColor(120, 120, 120)
    
    doc.add_page_break()

    # -------------------------------------------------------------
    # ADIM 1: SENARYO
    # -------------------------------------------------------------
    doc.add_heading("Adım 1: Proje Senaryosu", level=1)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(12)
    p.paragraph_format.line_spacing = 1.15
    
    lead_text = p.add_run(
        "GS Store, Galatasaray Spor Kulübü'nün resmi taraftar ürünleri mağazası zinciridir. "
        "Mağazada lisanslı futbol formaları, eşofmanlar, antrenman ürünleri, atkı, bere, şapka, "
        "kupa, anahtarlık gibi aksesuarlar ile çocuk ve ev-yaşam ürünleri satılmaktadır. "
        "Bu proje kapsamında geliştirilen otomasyon sistemi, bir GS Store şubesinin veya genel merkez "
        "depolarının ürün yönetimini, kategorizasyonunu, stok giriş-çıkış işlemlerini, tedarikçi yönetimini, "
        "müşteri siparişlerini ve satışları yöneten personel operasyonlarını otomatize etmek amacıyla tasarlanmıştır.\n\n"
        "Sistemin ana işleyiş senaryosu şu şekildedir:\n"
    )
    
    bullet_points = [
        ("Müşteriler (Musteriler):", " Mağazaya kayıt olurlar. Sistemde ad, soyad, e-posta, telefon ve adres bilgileri saklanır. Alışveriş geçmişleri siparişler üzerinden takip edilir."),
        ("Kategoriler (Kategoriler) ve Ürünler (Urunler):", " Satışa sunulan tüm ürünler belirli kategoriler altında toplanır. Her ürünün adı, kategorisi, fiyatı, bedeni, rengi, açıklaması, görsel URL'si ve aktiflik durumu kaydedilir."),
        ("Tedarikçiler (Tedarikcilar):", " Ürünler, anlaşmalı tedarikçilerden (Nike, Puma, yerli üreticiler vb.) temin edilir. Sistemde tedarikçinin iletişim ve yetkili kişi bilgileri saklanır."),
        ("Stok Hareketleri (StokHareketleri):", " Ürünlerin stok durumları doğrudan SQL Trigger ve Fonksiyonları ile takip edilir. Tedarikçiden ürün geldiğinde sisteme 'Giris' hareketi yapılır. Satış yapıldığında sistem otomatik olarak 'Cikis' hareketi kaydeder, iadelerde ise 'Iade' hareketi ile stoklar otomatik güncellenir."),
        ("Personeller (Personel):", " Sipariş işlemlerini yürüten ve mağazada görev alan personeldir. Ad, soyad, görev pozisyonu, maaş, işe başlama tarihi ve aktiflik durumları takip edilir."),
        ("Siparişler (Siparisler) ve Sipariş Detayları (SiparisDetay):", " Müşterilerin satın aldığı ürünler sipariş olarak kaydedilir. Siparişi yöneten personel ve siparişi veren müşteri sipariş tablosunda ilişkilendirilir. Sipariş detaylarında satılan ürünler, miktarları ve birim fiyatları saklanır. Bir sipariş detay satırı eklendiğinde veya silindiğinde tetikleyiciler (trigger) devreye girerek ürün stoğunu ve siparişin toplam tutarını anında otomatik olarak günceller.")
    ]
    
    for title, desc in bullet_points:
        bp = doc.add_paragraph(style='List Bullet')
        bp.paragraph_format.space_after = Pt(4)
        run_title = bp.add_run(title)
        run_title.bold = True
        run_title.font.color.rgb = COLOR_RED
        bp.add_run(desc)

    doc.add_page_break()

    # -------------------------------------------------------------
    # ADIM 2: ER DİYAGRAMI VE İLİŞKİLER
    # -------------------------------------------------------------
    doc.add_heading("Adım 2: Varlık İlişki (ER) Diyagramı ve İlişkiler", level=1)
    
    doc.add_heading("2.1. Varlıklar ve Nitelikleri (Entities & Attributes)", level=2)
    p_er = doc.add_paragraph("Veritabanımızda yer alan 8 temel varlık ve bunların nitelikleri (nitelik tipleri, anahtar özellikleri) aşağıda listelenmiştir:")
    p_er.paragraph_format.space_after = Pt(12)
    
    # Add Table of Entities
    entities = [
        ("Kategoriler", "KategoriID (PK, AutoInc), KategoriAdi (Unique, Not Null), Aciklama"),
        ("Urunler", "UrunID (PK, AutoInc), UrunAdi (Not Null), KategoriID (FK), Fiyat (Decimal, >0), Beden, Renk, Aciklama, GorselURL, AktifMi, EklenmeTarihi"),
        ("Musteriler", "MusteriID (PK, AutoInc), Ad (Not Null), Soyad (Not Null), Email (Unique), Telefon, Adres, KayitTarihi"),
        ("Personel", "PersonelID (PK, AutoInc), Ad (Not Null), Soyad (Not Null), Email (Unique), Telefon, Pozisyon (Not Null), Maas (Decimal, >=0), IseBaslamaTarihi, AktifMi"),
        ("Tedarikcilar", "TedarikciID (PK, AutoInc), TedarikciAdi (Not Null), YetkiliKisi, Telefon, Email, Adres"),
        ("Siparisler", "SiparisID (PK, AutoInc), MusteriID (FK), PersonelID (FK), SiparisTarihi, ToplamTutar, Durum (Check: Beklemede, Hazirlaniyor, Kargoda, TeslimEdildi, IptalEdildi)"),
        ("SiparisDetay", "DetayID (PK, AutoInc), SiparisID (FK, Cascade Delete), UrunID (FK), Miktar (Int, >0), BirimFiyat (Decimal, Not Null), ToplamFiyat (Decimal, Not Null)"),
        ("StokHareketleri", "HareketID (PK, AutoInc), UrunID (FK), TedarikciID (FK, Nullable), HareketTipi (Check: Giris, Cikis, Iade), Miktar (Int, >0), HareketTarihi, Aciklama")
    ]
    
    table_ent = doc.add_table(rows=1, cols=3)
    table_ent.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = table_ent.rows[0].cells
    hdr_cells[0].text = 'Varlık Adı'
    hdr_cells[1].text = 'Birincil Anahtar (PK)'
    hdr_cells[2].text = 'Nitelikler ve Kısıtlar (Attributes & Constraints)'
    
    # Format Header Row
    for cell in hdr_cells:
        set_cell_background(cell, "C8102E") # Red Header
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        cell.paragraphs[0].runs[0].font.bold = True
        cell.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        
    for name, attrs in entities:
        row_cells = table_ent.add_row().cells
        set_row_cant_split(table_ent.rows[-1])
        row_cells[0].text = name
        # Find PK
        pk_val = attrs.split(',')[0].replace(" (PK, AutoInc)", "").strip()
        row_cells[1].text = pk_val
        row_cells[2].text = attrs
        
        # Apply padding and borders
        for i, cell in enumerate(row_cells):
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            set_cell_background(cell, "FBFBFB" if len(table_ent.rows) % 2 == 0 else "FFFFFF")
            # Style text
            for p in cell.paragraphs:
                p.paragraph_format.line_spacing = 1.15
                if i < 2:
                    p.runs[0].font.bold = True
                    p.runs[0].font.color.rgb = COLOR_RED if i == 0 else COLOR_GOLD
    
    doc.add_paragraph().paragraph_format.space_before = Pt(12)
    
    doc.add_heading("2.2. İlişkiler ve Kardinaliteler (Relationships & Cardinalities)", level=2)
    p_rel = doc.add_paragraph("Tablolar arası ilişkiler ve veritabanı kısıtları şu şekildedir:")
    p_rel.paragraph_format.space_after = Pt(8)
    
    rels = [
        ("Kategoriler ──► Urunler", "Birden Çoğa (1:N)", "Bir kategori altında sıfır veya birden fazla ürün bulunabilir. Urunler tablosundaki KategoriID alanı Kategoriler tablosuna yabancı anahtar (FK) ile bağlıdır."),
        ("Musteriler ──► Siparisler", "Birden Çoğa (1:N)", "Bir müşteri sistem üzerinden birden fazla sipariş verebilir. Müşteri silindiğinde geçmiş sipariş verilerinin kaybolmaması için yabancı anahtar kısıtı (RESTRICT) uygulanmıştır."),
        ("Personel ──► Siparisler", "Birden Çoğa (1:N)", "Bir personel birden fazla siparişi işleme alabilir ve yönetebilir."),
        ("Tedarikcilar ──► StokHareketleri", "Birden Çoğa (1:N)", "Bir tedarikçiden birden fazla kez ürün tedariği (stok girişi) yapılabilir. TedarikciID nullable'dır, çünkü satış işlemlerinde tedarikçi bilgisi gerekmez."),
        ("Urunler ──► SiparisDetay", "Birden Çoğa (1:N)", "Satışa sunulan bir ürün birden fazla siparişin detay satırlarında yer alabilir."),
        ("Urunler ──► StokHareketleri", "Birden Çoğa (1:N)", "Bir ürünün zaman içerisinde birden çok stok hareketi (Giriş, Çıkış, İade) oluşabilir."),
        ("Siparisler ──► SiparisDetay", "Birden Çoğa (1:N) [Cascade]", "Her siparişin en az bir veya daha çok detay satırı vardır. Sipariş silindiğinde o siparişe bağlı detaylar otomatik silinir (ON DELETE CASCADE).")
    ]
    
    table_rel = doc.add_table(rows=1, cols=3)
    table_rel.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells_rel = table_rel.rows[0].cells
    hdr_cells_rel[0].text = 'İlişkili Tablolar'
    hdr_cells_rel[1].text = 'İlişki Tipi'
    hdr_cells_rel[2].text = 'Açıklama'
    
    for cell in hdr_cells_rel:
        set_cell_background(cell, "FDB813") # Gold Header
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        cell.paragraphs[0].runs[0].font.bold = True
        cell.paragraphs[0].runs[0].font.color.rgb = COLOR_DARK
        
    for tables, rel_type, desc in rels:
        row_cells = table_rel.add_row().cells
        set_row_cant_split(table_rel.rows[-1])
        row_cells[0].text = tables
        row_cells[1].text = rel_type
        row_cells[2].text = desc
        
        for i, cell in enumerate(row_cells):
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            set_cell_background(cell, "FBFBFB" if len(table_rel.rows) % 2 == 0 else "FFFFFF")
            for p in cell.paragraphs:
                p.paragraph_format.line_spacing = 1.15
                if i == 0:
                    p.runs[0].font.bold = True
                    p.runs[0].font.color.rgb = COLOR_RED
                elif i == 1:
                    p.runs[0].font.bold = True
                    p.runs[0].font.color.rgb = COLOR_DARK
                    
    doc.add_paragraph().paragraph_format.space_before = Pt(12)
    
    doc.add_heading("2.3. Varlık-İlişki Şeması (ER Diagram)", level=2)
    doc.add_paragraph(
        "Veritabanı ilişkileri ve fiziksel şema aşağıdaki ER modelinde görselleştirilmiştir. "
        "Şemadaki anahtar simgeleri (PK/FK), veri tipleri ve tablolar arası bire-çok (1:N) "
        "kardinalite çizgileri veritabanının bütünlüğünü yansıtmaktadır."
    )
    
    # Check if er_diyagrami.png exists in project folder and insert it
    er_image_path = os.path.join(project_dir, 'er_diyagrami.png')
    if os.path.exists(er_image_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.add_run().add_picture(er_image_path, width=Inches(6.0))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_cap = p_cap.add_run("Şekil 1: GS Store Veritabanı Varlık-İlişki (ER) Şeması")
        r_cap.font.italic = True
        r_cap.font.size = Pt(9.5)
        p_cap.paragraph_format.space_after = Pt(12)
    else:
        # Instructions to insert image from workbench or draw.io
        p_img_inst = doc.add_paragraph()
        p_img_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_img_inst = p_img_inst.add_run(
            "\n[LÜTFEN BURAYA VERİTABANININ ER DİYAGRAMI EKRAN GÖRÜNTÜSÜNÜ EKLEYİNİZ]\n"
            "(Görsel Ekle -> Cihaz -> MySQL Workbench EER Diagram veya Proje Klasöründeki Görsel)\n"
        )
        r_img_inst.font.bold = True
        r_img_inst.font.size = Pt(12)
        r_img_inst.font.color.rgb = COLOR_RED
    
    doc.add_page_break()

    # -------------------------------------------------------------
    # ADIM 3: FİZİKSEL TASARIM VE SQL KODLARI
    # -------------------------------------------------------------
    doc.add_heading("Adım 3: Fiziksel Tasarım ve SQL Kodları", level=1)
    doc.add_paragraph(
        "Bu bölümde veritabanının MySQL Workbench üzerinde ayağa kaldırılmasını sağlayan, "
        "tüm kısıtları içeren DDL tabloları, CRUD stored procedure'leri, tetikleyiciler (triggers) "
        "ve kullanıcı tanımlı fonksiyonlar (functions) listelenmiştir."
    )
    
    sql_files = [
        ("3.1. Veritabanı ve Tablo Oluşturma Scripti (01_create_database.sql)", "01_create_database.sql"),
        ("3.2. Stored Procedure'ler (02_stored_procedures.sql)", "02_stored_procedures.sql"),
        ("3.3. Kullanıcı Tanımlı Fonksiyonlar (03_functions.sql)", "03_functions.sql"),
        ("3.4. Tetikleyiciler - Triggers (04_triggers.sql)", "04_triggers.sql"),
        ("3.5. Örnek Veri Seti (05_sample_data.sql)", "05_sample_data.sql")
    ]
    
    for title, filename in sql_files:
        doc.add_heading(title, level=2)
        filepath = os.path.join(project_dir, 'database', filename)
        if os.path.exists(filepath):
            print(f"Reading SQL file: {filename}")
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Since stored_procedures.sql can be very long (27KB), we add it in chunks or full block.
            # To ensure word doesn't crash on huge runs, we can limit or add paragraphs inside the block.
            # python-docx table cells can have multiple paragraphs.
            add_code_block(doc, content)
        else:
            doc.add_paragraph(f"HATA: {filename} dosyası veritabanı klasöründe bulunamadı.")
            
        doc.add_paragraph().paragraph_format.space_before = Pt(12)

    doc.add_page_break()

    # -------------------------------------------------------------
    # ADIM 4: UYGULAMA GELİŞTİRME VE N-KATMANLI MİMARİ
    # -------------------------------------------------------------
    doc.add_heading("Adım 4: Uygulama Geliştirme ve Mimari", level=1)
    
    doc.add_heading("4.1. Kullanılan Teknolojiler", level=2)
    p_tech = doc.add_paragraph(
        "Uygulama modern web standartlarına uygun olarak N-Katmanlı (N-Tier) mimariyle tasarlanmıştır. "
        "Kullanılan teknolojiler şunlardır:"
    )
    p_tech.paragraph_format.space_after = Pt(8)
    
    techs = [
        ("Sunum Katmanı (Presentation Layer):", " HTML5, CSS3 ve Vanilla JavaScript. Arayüzde Galatasaray Spor Kulübü'nün resmi renkleri (Sarı-Kırmızı) ve modern cam efekti (Glassmorphism) kullanılmıştır. SPA (Single Page Application) olarak tasarlanmış, tüm sayfalar dinamik olarak JS ile yönetilmektedir."),
        ("İş Mantığı Katmanı (Business Layer - Express routes):", " Express.js sunucusu. İstemciden gelen HTTP isteklerini yönlendirir, gerekli validasyonları ve veri formatlamalarını yaparak Data Access Layer'a (DAL) iletir."),
        ("Veri Erişim Katmanı (Data Access Layer - DAL):", " Sunucu altında 'server/dal/' klasöründeki JS modülleri. MySQL veritabanına bağlantıyı yönetir. Bu katmanda proje kuralı gereği SADECE veritabanı Stored Procedure çağrıları (CALL sp_xxx) yapılmıştır. Kodda hiçbir şekilde doğrudan SELECT, INSERT, UPDATE, DELETE gibi SQL sorguları kullanılmamıştır."),
        ("Veritabanı Katmanı (Database Layer):", " MySQL Database Server. Tüm iş mantığı kısıtları, stok düşüşleri ve hesaplamalar trigger ve fonksiyonlar ile veritabanı motoru seviyesinde gerçekleştirilmektedir.")
    ]
    
    for t_title, t_desc in techs:
        bp = doc.add_paragraph(style='List Bullet')
        bp.paragraph_format.space_after = Pt(4)
        run_title = bp.add_run(t_title)
        run_title.bold = True
        run_title.font.color.rgb = COLOR_RED
        bp.add_run(t_desc)
        
    doc.add_paragraph().paragraph_format.space_before = Pt(12)

    doc.add_heading("4.2. Klasör Yapısı (Project Directory Tree)", level=2)
    doc.add_paragraph("Projenin dizin ve dosya yapısı aşağıdaki gibidir:")
    
    dir_tree = (
        "gsstore/\n"
        "├── database/\n"
        "│   ├── 01_create_database.sql      -- Tabloların oluşturulması\n"
        "│   ├── 02_stored_procedures.sql    -- 36 adet Stored Procedure\n"
        "│   ├── 03_functions.sql            -- UDF Fonksiyonları\n"
        "│   ├── 04_triggers.sql             -- Triggers (Stok Otomasyonu)\n"
        "│   └── 05_sample_data.sql          -- GS Taraftar Ürünleri ve Örnek Siparişler\n"
        "├── server/\n"
        "│   ├── dal/                        -- Veri Erişim Katmanı (Data Access Layer)\n"
        "│   │   ├── db.js                   -- MySQL Pool Bağlantısı\n"
        "│   │   ├── kategoriDAL.js          -- Kategori SP çağrıları\n"
        "│   │   ├── urunDAL.js              -- Ürün SP çağrıları\n"
        "│   │   └── ...                     -- Diğer varlık DAL dosyaları\n"
        "│   ├── routes/                     -- API Yönlendirme ve validasyon\n"
        "│   │   ├── kategoriRoutes.js\n"
        "│   │   ├── urunRoutes.js\n"
        "│   │   └── ...\n"
        "│   └── server.js                   -- Sunucu Başlangıç Noktası\n"
        "├── public/                         -- Arayüz (Presentation Layer)\n"
        "│   ├── index.html                  -- SPA Ana Sayfa\n"
        "│   ├── css/\n"
        "│   │   └── style.css               -- Sarı Kırmızı Modern Tema\n"
        "│   └── js/\n"
        "│       └── app.js                  -- AJAX ve UI Dinamik Yönetimi\n"
        "├── package.json                    -- Node.js bağımlılık tanımları\n"
        "└── README.md                       -- Kurulum rehberi"
    )
    add_code_block(doc, dir_tree)
    
    doc.add_paragraph().paragraph_format.space_before = Pt(12)

    doc.add_heading("4.3. Veri Erişim Katmanı Örneği (DAL Implementation)", level=2)
    doc.add_paragraph(
        "Aşağıdaki kod bloğunda, veritabanı işlemlerinin SADECE Stored Procedure çağrılarıyla "
        "gerçekleştirildiğine dair bir DAL kodu örneği (kategoriDAL.js) gösterilmiştir:"
    )
    
    dal_code = (
        "// server/dal/kategoriDAL.js\n"
        "const pool = require('./db');\n\n"
        "const KategoriDAL = {\n"
        "  // INSERT - sp_KategoriEkle prosedürünü çağırır\n"
        "  async ekle(kategoriAdi, aciklama) {\n"
        "    const [rows] = await pool.query('CALL sp_KategoriEkle(?, ?)', [kategoriAdi, aciklama]);\n"
        "    return rows[0][0]; // Eklenen kategoriyi döndürür\n"
        "  },\n\n"
        "  // UPDATE - sp_KategoriGuncelle prosedürünü çağırır\n"
        "  async guncelle(id, kategoriAdi, aciklama) {\n"
        "    await pool.query('CALL sp_KategoriGuncelle(?, ?, ?)', [id, kategoriAdi, aciklama]);\n"
        "  },\n\n"
        "  // DELETE - sp_KategoriSil prosedürünü çağırır\n"
        "  async sil(id) {\n"
        "    await pool.query('CALL sp_KategoriSil(?)', [id]);\n"
        "  },\n\n"
        "  // SELECT ALL - sp_KategorileriListele prosedürünü çağırır\n"
        "  async listele() {\n"
        "    const [rows] = await pool.query('CALL sp_KategorileriListele()');\n"
        "    return rows[0]; // Liste verilerini döndürür\n"
        "  }\n"
        "};\n\n"
        "module.exports = KategoriDAL;"
    )
    add_code_block(doc, dal_code)
    
    doc.add_paragraph().paragraph_format.space_before = Pt(12)

    doc.add_heading("4.4. Express Sunucu Başlangıç Kodu (server.js)", level=2)
    doc.add_paragraph(
        "Express sunucusu tüm API yollarını başlatır ve statik dosyaları (public/ klasörü) "
        "kullanıcılara sunar. Sunucu kodu aşağıda verilmiştir:"
    )
    
    server_filepath = os.path.join(project_dir, 'server', 'server.js')
    if os.path.exists(server_filepath):
        with open(server_filepath, 'r', encoding='utf-8') as f:
            server_content = f.read()
        add_code_block(doc, server_content)
    else:
        doc.add_paragraph("HATA: server.js dosyası bulunamadı.")
        
    doc.add_page_break()

    # -------------------------------------------------------------
    # ADIM 5: UYGULAMA KURULUMU VE EKRAN GÖRÜNTÜLERİ REHBERİ
    # -------------------------------------------------------------
    doc.add_heading("Adım 5: Uygulama Kurulumu ve Ekran Görüntüleri Kılavuzu", level=1)
    
    doc.add_heading("5.1. Uygulama Nasıl Çalıştırılır?", level=2)
    p_run = doc.add_paragraph("Uygulamayı yerel bilgisayarınızda çalıştırmak için aşağıdaki adımları uygulayınız:")
    p_run.paragraph_format.space_after = Pt(8)
    
    run_steps = [
        "MySQL Workbench uygulamasını açın ve 'database' klasöründeki SQL dosyalarını sırasıyla (01'den 05'e kadar) çalıştırarak şemayı ve örnek verileri kurun.",
        "Komut satırını (Terminal / PowerShell) açıp projenin ana klasörüne ('gsstore') gidin.",
        "'npm install' komutunu çalıştırarak gerekli paketleri (express, mysql2, cors) yükleyin.",
        "'npm run dev' veya 'node server/server.js' yazarak sunucuyu başlatın. Konsolda 'GS Store server http://localhost:3000 portunda çalışıyor' yazısı görünecektir.",
        "Tarayıcınızı açıp http://localhost:3000 adresine gidin. Galatasaray temalı yönetim paneli açılacaktır."
    ]
    
    for i, step in enumerate(run_steps, 1):
        sp = doc.add_paragraph()
        sp.paragraph_format.space_after = Pt(4)
        run_num = sp.add_run(f"{i}. ")
        run_num.bold = True
        run_num.font.color.rgb = COLOR_RED
        sp.add_run(step)
        
    doc.add_paragraph().paragraph_format.space_before = Pt(12)

    doc.add_heading("5.2. Arayüz Ekran Görüntüleri (Screenshots)", level=2)
    doc.add_paragraph(
        "Aşağıdaki alanlara, çalışan web uygulamasından alacağınız ekran görüntülerini ekleyiniz. "
        "Ekran görüntüleri projenin çalıştığını ve N-Katmanlı yapıyla veritabanına bağlandığını göstermektedir."
    )
    screenshot_areas = [
        ("Görüntü 1: Dashboard (Yönetim Paneli Ana Sayfa)", "Toplam gelir, toplam sipariş sayısı, ürün adetleri ve düşük stok listesini gösteren ana sayfa ekran görüntüsü.", "ss_dashboard.png"),
        ("Görüntü 2: Ürün Yönetimi Sayfası", "Sarı Kırmızı temalı ürün listesi, yeni ürün ekleme butonu ve CRUD işlemlerinin yapıldığı sayfa.", "ss_urunler.png"),
        ("Görüntü 3: Kategori Yönetimi Sayfası", "Kategorilerin listelendiği, güncellendiği ve silindiği alan.", "ss_kategoriler.png"),
        ("Görüntü 4: Sipariş Yönetimi Sayfası", "Oluşturulan siparişlerin listelendiği, sipariş detaylarının görüntülendiği ekran görüntüsü.", "ss_siparisler.png"),
        ("Görüntü 5: Stok Yönetimi Sayfası", "Ürünlerin anlık stok durumları ve stok hareketleri geçmişi tablosu.", "ss_stok.png")
    ]
    
    for scr_title, scr_desc, filename in screenshot_areas:
        doc.add_heading(scr_title, level=3)
        doc.add_paragraph(scr_desc)
        
        img_path = os.path.join(project_dir, filename)
        if os.path.exists(img_path):
            p_ss = doc.add_paragraph()
            p_ss.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_ss.add_run().add_picture(img_path, width=Inches(6.0))
            
            p_cap = doc.add_paragraph()
            p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r_cap = p_cap.add_run(f"Şekil {scr_title.split(':')[0].split()[-1]}: {scr_title.split(':')[-1].strip()}")
            r_cap.font.italic = True
            r_cap.font.size = Pt(9.5)
            p_cap.paragraph_format.space_after = Pt(12)
        else:
            p_ss = doc.add_paragraph()
            p_ss.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r_ss = p_ss.add_run(f"\n[LÜTFEN BURAYA '{scr_title.upper()}' EKRAN GÖRÜNTÜSÜNÜ YAPIŞTIRINIZ]\n")
            r_ss.font.bold = True
            r_ss.font.color.rgb = COLOR_GOLD
            doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # -------------------------------------------------------------
    # SAVE DOCUMENT
    # -------------------------------------------------------------
    output_filename = "hakan_yavuz_23010708050_proje.docx"
    output_path = os.path.join(project_dir, output_filename)
    doc.save(output_path)
    print(f"Başarıyla oluşturuldu: {output_path}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        path = sys.argv[1]
    else:
        path = os.getcwd()
    create_report(path)
