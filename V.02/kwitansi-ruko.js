/**
 * Kwitansi & Tanda Bayar Sewa Ruko — Keuangan Desa Tegalsari
 * Fitur:
 * 1. Format Kwitansi Resmi Desa + Terbilang Otomatis + Stempel Digital (LUNAS / CICILAN)
 * 2. Mode Cetak: A5 Standar, A4 Rangkap 2 (Asli Penyewa & Arsip Desa), & Struk Thermal (80mm/58mm)
 * 3. Cetak dari Tabel Kontrak Sewa Ruko & per Baris Riwayat Cicilan
 * 4. QR Code Verifikasi Keaslian + Profil Kwitansi di Menu Setting
 */
(function () {
  "use strict";

  var KWITANSI_STORAGE_KEY = "ARUS_KAS_KWITANSI_CONFIG_V1";

  var DEFAULT_KWITANSI_CONFIG = {
    namaInstansi: "PEMERINTAH DESA TEGALSARI",
    subKop: "KECAMATAN TEGALSARI • KABUPATEN BANYUWANGI",
    alamat: "Kantor Desa Tegalsari, Kec. Tegalsari, Kab. Banyuwangi",
    namaBendahara: "Bendahara Desa Tegalsari",
    jabatanBendahara: "Kaur Keuangan / Bendahara Desa",
    prefixNomor: "KW-RUKO",
    catatanKaki: "Kwitansi ini sah sebagai bukti pembayaran resmi Sewa Ruko Milik Desa Tegalsari.",
    logoDataUrl: ""
  };

  var DEFAULT_LOGO_PATH = "./logo-desa.png";
  var preloadedDefaultLogoDataUrl = "";

  var activeConfig = Object.assign({}, DEFAULT_KWITANSI_CONFIG);
  var activeKwitansiData = null;
  var activePrintMode = "a5"; // 'a5' | 'a4_dup' | 'thermal'

  function preloadDefaultLogo() {
    try {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        try {
          var maxDim = 220;
          var scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          var w = Math.max(1, Math.round((img.width || 120) * scale));
          var h = Math.max(1, Math.round((img.height || 120) * scale));
          var c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          preloadedDefaultLogoDataUrl = c.toDataURL("image/png");
          syncAllAppLogoImages();
        } catch (_) {}
      };
      img.src = DEFAULT_LOGO_PATH;
    } catch (_) {}
  }

  function getEffectiveLogoSrc() {
    var cfg = loadLocalConfig();
    if (cfg.logoDataUrl && String(cfg.logoDataUrl).indexOf("data:image/") === 0) {
      return cfg.logoDataUrl;
    }
    return preloadedDefaultLogoDataUrl || DEFAULT_LOGO_PATH;
  }

  function getEffectiveLogoDataUrlForPdf() {
    var cfg = loadLocalConfig();
    if (cfg.logoDataUrl && String(cfg.logoDataUrl).indexOf("data:image/") === 0) {
      return cfg.logoDataUrl;
    }
    return preloadedDefaultLogoDataUrl || "";
  }

  function syncAllAppLogoImages() {
    var src = getEffectiveLogoSrc();
    document.querySelectorAll(".desa-logo-img").forEach(function (el) {
      if (el.getAttribute("src") !== src) el.setAttribute("src", src);
    });
    var prev = document.getElementById("kwSetLogoPreview");
    if (prev && prev.getAttribute("src") !== src) prev.setAttribute("src", src);
  }

  function loadLocalConfig() {
    try {
      var raw = localStorage.getItem(KWITANSI_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          activeConfig = Object.assign({}, DEFAULT_KWITANSI_CONFIG, parsed);
        }
      }
    } catch (_) {}
    return activeConfig;
  }

  function saveLocalConfig(cfg) {
    activeConfig = Object.assign({}, DEFAULT_KWITANSI_CONFIG, cfg || {});
    try {
      localStorage.setItem(KWITANSI_STORAGE_KEY, JSON.stringify(activeConfig));
    } catch (_) {}
    return activeConfig;
  }

  loadLocalConfig();

  // ==================== TERBILANG OTOMATIS (BAHASA INDONESIA) ====================
  function terbilangCore(n) {
    var angka = [
      "", "Satu", "Dua", "Tiga", "Empat", "Lima",
      "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"
    ];
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n < 12) return angka[n];
    if (n < 20) return terbilangCore(n - 10) + " Belas";
    if (n < 100) return terbilangCore(Math.floor(n / 10)) + " Puluh" + (n % 10 ? " " + terbilangCore(n % 10) : "");
    if (n < 200) return "Seratus" + (n - 100 ? " " + terbilangCore(n - 100) : "");
    if (n < 1000) return terbilangCore(Math.floor(n / 100)) + " Ratus" + (n % 100 ? " " + terbilangCore(n % 100) : "");
    if (n < 2000) return "Seribu" + (n - 1000 ? " " + terbilangCore(n - 1000) : "");
    if (n < 1000000) return terbilangCore(Math.floor(n / 1000)) + " Ribu" + (n % 1000 ? " " + terbilangCore(n % 1000) : "");
    if (n < 1000000000) return terbilangCore(Math.floor(n / 1000000)) + " Juta" + (n % 1000000 ? " " + terbilangCore(n % 1000000) : "");
    if (n < 1000000000000) return terbilangCore(Math.floor(n / 1000000000)) + " Miliar" + (n % 1000000000 ? " " + terbilangCore(n % 1000000000) : "");
    return terbilangCore(Math.floor(n / 1000000000000)) + " Triliun" + (n % 1000000000000 ? " " + terbilangCore(n % 1000000000000) : "");
  }

  function terbilangRupiah(val) {
    var num = Math.round(Number(val) || 0);
    if (num <= 0) return "Nol Rupiah";
    return terbilangCore(num).replace(/\s+/g, " ").trim() + " Rupiah";
  }

  function fmtRp(n) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(Number(n) || 0);
  }

  function fmtDateId(d) {
    if (!d) return "-";
    try {
      var dt = new Date(d);
      if (isNaN(dt.getTime())) return String(d);
      return dt.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    } catch (_) {
      return String(d);
    }
  }

  function fmtDateShort(d) {
    if (!d) return "-";
    try {
      var dt = new Date(d);
      if (isNaN(dt.getTime())) return String(d);
      return dt.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
    } catch (_) {
      return String(d);
    }
  }

  function esc(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== QR CODE VERIFIKASI GENERATOR ====================
  function generateQrDataUrl(text, sizePx) {
    sizePx = sizePx || 120;
    try {
      if (typeof window.qrcode === "function") {
        var qr = window.qrcode(0, "M");
        qr.addData(String(text || ""));
        qr.make();
        var count = qr.getModuleCount();
        var pad = 2;
        var cell = Math.max(2, Math.floor(sizePx / (count + pad * 2)));
        var dim = cell * (count + pad * 2);
        var canvas = document.createElement("canvas");
        canvas.width = dim;
        canvas.height = dim;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, dim, dim);
        ctx.fillStyle = "#0f172a";
        for (var r = 0; r < count; r++) {
          for (var c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect((c + pad) * cell, (r + pad) * cell, cell, cell);
            }
          }
        }
        return canvas.toDataURL("image/png");
      }
    } catch (e) {
      console.warn("QR generate error:", e);
    }
    return "";
  }

  // ==================== SUSUN DATA KWITANSI ====================
  function buildKwitansiData(sewaRukoId, cicilanId) {
    var listRuko = (typeof window._getKwitansiSourceData === "function")
      ? window._getKwitansiSourceData()
      : { sewaRuko: [], riwayatBayar: [] };

    var kontrak = (listRuko.sewaRuko || []).find(function (x) { return String(x.id) === String(sewaRukoId); });
    if (!kontrak) return null;

    var allCicilan = (listRuko.riwayatBayar || [])
      .filter(function (b) { return String(b.sewaRukoId) === String(sewaRukoId); })
      .sort(function (a, b) { return new Date(a.tanggal) - new Date(b.tanggal); });

    var kontrakIndex = (listRuko.sewaRuko || []).findIndex(function (x) { return String(x.id) === String(sewaRukoId); });
    var seqNum = String((kontrakIndex >= 0 ? kontrakIndex : 0) + 1).padStart(3, "0");

    var tarif = Number(kontrak.tarifSewa) || 0;
    var totalDibayarAll = Number(kontrak.dibayar) || 0;
    var sisaAll = Math.max(0, tarif - totalDibayarAll);
    var cfg = loadLocalConfig();
    var prefix = String(cfg.prefixNomor || "KW-RUKO").trim().toUpperCase();

    var isCicilan = Boolean(cicilanId);
    var selectedCicilan = null;
    var cicilanKe = 0;

    if (isCicilan) {
      for (var i = 0; i < allCicilan.length; i++) {
        if (String(allCicilan[i].id) === String(cicilanId)) {
          selectedCicilan = allCicilan[i];
          cicilanKe = i + 1;
          break;
        }
      }
    }

    var tglBayar = selectedCicilan ? selectedCicilan.tanggal : (kontrak.tglBayar || new Date().toISOString().split("T")[0]);
    var tahun = String(tglBayar || "2026").slice(0, 4);
    var unitCode = String(kontrak.noRuko || "RUKO").replace(/\s+/g, "");

    var nominalBayar = selectedCicilan ? (Number(selectedCicilan.jumlah) || 0) : totalDibayarAll;
    var kumulatifSampaiIni = totalDibayarAll;
    if (selectedCicilan) {
      kumulatifSampaiIni = 0;
      for (var j = 0; j < cicilanKe; j++) {
        kumulatifSampaiIni += (Number(allCicilan[j].jumlah) || 0);
      }
    }
    var sisaSaatIni = Math.max(0, tarif - kumulatifSampaiIni);
    var isLunas = sisaSaatIni <= 0 && tarif > 0;

    var nomorKwitansi = selectedCicilan
      ? (prefix + "/" + tahun + "/" + unitCode + "-C" + String(cicilanKe).padStart(2, "0"))
      : (prefix + "/" + tahun + "/" + seqNum + "-" + unitCode);

    var uraian = selectedCicilan
      ? ("Pembayaran Sewa Ruko Unit " + kontrak.noRuko + " (" + (selectedCicilan.keterangan || ("Cicilan ke-" + cicilanKe)) + ") — Periode " + fmtDateShort(kontrak.periodeAwal) + " s/d " + fmtDateShort(kontrak.periodeAkhir))
      : ("Pembayaran Sewa Ruko Unit " + kontrak.noRuko + " — Periode " + fmtDateShort(kontrak.periodeAwal) + " s/d " + fmtDateShort(kontrak.periodeAkhir) + (kontrak.keterangan ? " (" + kontrak.keterangan + ")" : ""));

    var qrPayload = [
      cfg.namaInstansi,
      "NO: " + nomorKwitansi,
      "UNIT: " + kontrak.noRuko,
      "PENYEWA: " + kontrak.namaPenyewa,
      "NOMINAL: " + fmtRp(nominalBayar),
      "STATUS: " + (isLunas ? "LUNAS" : "CICILAN (Sisa " + fmtRp(sisaSaatIni) + ")"),
      "TGL: " + fmtDateShort(tglBayar)
    ].join(" | ");

    return {
      isCicilan: Boolean(selectedCicilan),
      cicilanKe: cicilanKe,
      nomor: nomorKwitansi,
      tanggal: tglBayar,
      tanggalText: fmtDateId(tglBayar),
      noRuko: kontrak.noRuko || "-",
      namaPenyewa: kontrak.namaPenyewa || "-",
      noKontak: kontrak.noKontak || "-",
      periodeAwal: fmtDateShort(kontrak.periodeAwal),
      periodeAkhir: fmtDateShort(kontrak.periodeAkhir),
      keteranganKontrak: kontrak.keterangan || "",
      uraian: uraian,
      tarifSewa: tarif,
      nominalBayar: nominalBayar,
      terbilang: terbilangRupiah(nominalBayar),
      totalDibayar: kumulatifSampaiIni,
      sisaTagihan: sisaSaatIni,
      isLunas: isLunas,
      statusLabel: isLunas ? "LUNAS" : "CICILAN",
      cicilanList: allCicilan,
      qrPayload: qrPayload,
      qrDataUrl: generateQrDataUrl(qrPayload, 140),
      config: cfg
    };
  }

  // ==================== RENDER HTML KWITANSI (A5 / A4 RANGKAP 2 / THERMAL) ====================
  function renderSingleReceiptSheet(d, copyBadge) {
    var cfg = d.config;
    var logoSrc = getEffectiveLogoSrc();
    var stampClass = d.isLunas ? "kw-stamp-lunas" : "kw-stamp-cicilan";
    var stampText = d.isLunas ? "LUNAS" : "BELUM LUNAS";

    var cicilanMiniHtml = "";
    if (!d.isCicilan && d.cicilanList && d.cicilanList.length > 0) {
      var rowsHtml = d.cicilanList.map(function (c, idx) {
        return '<tr>' +
          '<td style="text-align:center;">' + (idx + 1) + '</td>' +
          '<td>' + esc(fmtDateShort(c.tanggal)) + '</td>' +
          '<td>' + esc(c.keterangan || ("Pembayaran #" + (idx + 1))) + '</td>' +
          '<td style="text-align:right;font-family:monospace;font-weight:700;">' + esc(fmtRp(c.jumlah)) + '</td>' +
          '</tr>';
      }).join("");
      cicilanMiniHtml =
        '<div class="kw-history-box">' +
        '<div class="kw-history-title">Rincian Riwayat Pembayaran (' + d.cicilanList.length + ' kali)</div>' +
        '<table class="kw-history-table"><thead><tr><th style="width:26px;text-align:center;">No</th><th style="width:86px;">Tanggal</th><th>Keterangan</th><th style="width:105px;text-align:right;">Nominal</th></tr></thead><tbody>' +
        rowsHtml +
        '</tbody></table></div>';
    }

    return (
      '<div class="kw-sheet">' +
        '<div class="kw-kop">' +
          '<div class="kw-kop-left">' +
            '<img src="' + esc(logoSrc) + '" alt="Logo Desa Tegalsari" class="kw-logo-img">' +
            '<div>' +
              '<div class="kw-instansi">' + esc(cfg.namaInstansi) + '</div>' +
              '<div class="kw-subkop">' + esc(cfg.subKop) + '</div>' +
              '<div class="kw-alamat">' + esc(cfg.alamat) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="kw-kop-right">' +
            '<div class="kw-doc-title">KWITANSI PEMBAYARAN</div>' +
            '<div class="kw-doc-no">No. ' + esc(d.nomor) + '</div>' +
            (copyBadge ? '<div class="kw-copy-badge">' + esc(copyBadge) + '</div>' : '') +
          '</div>' +
        '</div>' +

        '<div class="kw-body">' +
          '<table class="kw-meta-table">' +
            '<tr><td class="kw-lbl">Sudah Terima Dari</td><td class="kw-sep">:</td><td class="kw-val"><b>' + esc(d.namaPenyewa) + '</b>' + (d.noKontak && d.noKontak !== "-" ? ' <span class="kw-muted">(' + esc(d.noKontak) + ')</span>' : '') + '</td></tr>' +
            '<tr><td class="kw-lbl">Unit / Masa Sewa</td><td class="kw-sep">:</td><td class="kw-val"><span class="kw-unit-pill">' + esc(d.noRuko) + '</span> &nbsp; Periode <b>' + esc(d.periodeAwal) + '</b> s/d <b>' + esc(d.periodeAkhir) + '</b></td></tr>' +
            '<tr><td class="kw-lbl">Uang Sejumlah</td><td class="kw-sep">:</td><td class="kw-val"><div class="kw-terbilang">"' + esc(d.terbilang) + '"</div></td></tr>' +
            '<tr><td class="kw-lbl">Untuk Pembayaran</td><td class="kw-sep">:</td><td class="kw-val">' + esc(d.uraian) + '</td></tr>' +
          '</table>' +

          '<div class="kw-summary-grid">' +
            '<div class="kw-sum-item"><span>Tarif Kontrak</span><b>' + esc(fmtRp(d.tarifSewa)) + '</b></div>' +
            '<div class="kw-sum-item kw-sum-main"><span>' + (d.isCicilan ? ('Dibayar (Cicilan #' + d.cicilanKe + ')') : 'Total Dibayar') + '</span><b>' + esc(fmtRp(d.nominalBayar)) + '</b></div>' +
            '<div class="kw-sum-item"><span>Akumulasi Bayar</span><b>' + esc(fmtRp(d.totalDibayar)) + '</b></div>' +
            '<div class="kw-sum-item ' + (d.sisaTagihan > 0 ? 'kw-sum-due' : 'kw-sum-paid') + '"><span>Sisa Tagihan</span><b>' + esc(d.sisaTagihan > 0 ? fmtRp(d.sisaTagihan) : 'Rp 0 (Lunas)') + '</b></div>' +
          '</div>' +

          cicilanMiniHtml +
        '</div>' +

        '<div class="kw-footer">' +
          '<div class="kw-qr-wrap">' +
            (d.qrDataUrl ? '<img src="' + d.qrDataUrl + '" alt="QR Verifikasi" class="kw-qr-img">' : '') +
            '<div class="kw-qr-text">' +
              '<b>Verifikasi Digital</b>' +
              '<span>' + esc(d.nomor) + '</span>' +
              '<span>' + esc(d.tanggalText) + '</span>' +
            '</div>' +
          '</div>' +

          '<div class="kw-stamp-wrap">' +
            '<div class="kw-stamp ' + stampClass + '">' + stampText + '</div>' +
          '</div>' +

          '<div class="kw-sign-grid">' +
            '<div class="kw-sign-col">' +
              '<div class="kw-sign-role">Penyetor / Penyewa</div>' +
              '<div class="kw-sign-space"></div>' +
              '<div class="kw-sign-name">' + esc(d.namaPenyewa) + '</div>' +
            '</div>' +
            '<div class="kw-sign-col">' +
              '<div class="kw-sign-date">Tegalsari, ' + esc(d.tanggalText) + '</div>' +
              '<div class="kw-sign-role">' + esc(cfg.jabatanBendahara) + '</div>' +
              '<div class="kw-sign-space"></div>' +
              '<div class="kw-sign-name">' + esc(cfg.namaBendahara) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="kw-footnote">' + esc(cfg.catatanKaki) + '</div>' +
      '</div>'
    );
  }

  function renderThermalReceipt(d) {
    var cfg = d.config;
    var histHtml = "";
    if (!d.isCicilan && d.cicilanList && d.cicilanList.length > 0) {
      histHtml = '<div class="kwt-sep"></div><div class="kwt-sec">RIWAYAT BAYAR:</div>' +
        d.cicilanList.map(function (c, idx) {
          return '<div class="kwt-row"><span>' + (idx + 1) + '. ' + esc(fmtDateShort(c.tanggal)) + '</span><b>' + esc(fmtRp(c.jumlah)) + '</b></div>';
        }).join("");
    }

    var logoSrc = getEffectiveLogoSrc();
    return (
      '<div class="kw-thermal">' +
        '<div class="kwt-center">' +
          '<img src="' + esc(logoSrc) + '" alt="Logo Desa" class="kwt-logo">' +
          '<div class="kwt-title">' + esc(cfg.namaInstansi) + '</div>' +
          '<div class="kwt-sub">' + esc(cfg.alamat) + '</div>' +
          '<div class="kwt-badge">TANDA BAYAR SEWA RUKO</div>' +
        '</div>' +
        '<div class="kwt-sep"></div>' +
        '<div class="kwt-row"><span>No. Kwitansi</span><b>' + esc(d.nomor) + '</b></div>' +
        '<div class="kwt-row"><span>Tanggal</span><span>' + esc(fmtDateShort(d.tanggal)) + '</span></div>' +
        '<div class="kwt-row"><span>Unit Ruko</span><b>' + esc(d.noRuko) + '</b></div>' +
        '<div class="kwt-row"><span>Penyewa</span><b>' + esc(d.namaPenyewa) + '</b></div>' +
        '<div class="kwt-row"><span>Periode</span><span>' + esc(d.periodeAwal) + ' - ' + esc(d.periodeAkhir) + '</span></div>' +
        '<div class="kwt-sep"></div>' +
        '<div class="kwt-row"><span>Tarif Sewa</span><span>' + esc(fmtRp(d.tarifSewa)) + '</span></div>' +
        '<div class="kwt-row kwt-big"><span>' + (d.isCicilan ? ('BAYAR #' + d.cicilanKe) : 'TOTAL BAYAR') + '</span><b>' + esc(fmtRp(d.nominalBayar)) + '</b></div>' +
        '<div class="kwt-terbilang">#' + esc(d.terbilang) + '#</div>' +
        '<div class="kwt-row"><span>Akumulasi</span><span>' + esc(fmtRp(d.totalDibayar)) + '</span></div>' +
        '<div class="kwt-row"><span>Sisa Tagihan</span><b>' + esc(fmtRp(d.sisaTagihan)) + '</b></div>' +
        '<div class="kwt-status ' + (d.isLunas ? 'is-lunas' : 'is-cicil') + '">STATUS: ' + (d.isLunas ? 'LUNAS' : 'BELUM LUNAS / CICILAN') + '</div>' +
        histHtml +
        '<div class="kwt-sep"></div>' +
        (d.qrDataUrl ? '<div class="kwt-center"><img src="' + d.qrDataUrl + '" class="kwt-qr" alt="QR"></div>' : '') +
        '<div class="kwt-center kwt-sign">Penerima: ' + esc(cfg.namaBendahara) + '</div>' +
        '<div class="kwt-center kwt-foot">' + esc(cfg.catatanKaki) + '</div>' +
      '</div>'
    );
  }

  function buildPreviewMarkup(d, mode) {
    if (mode === "thermal") {
      return '<div class="kw-preview-thermal-wrap">' + renderThermalReceipt(d) + '</div>';
    }
    if (mode === "a4_dup") {
      return (
        '<div class="kw-a4-dup-wrap">' +
          renderSingleReceiptSheet(d, "LEMBAR 1 • ASLI UNTUK PENYEWA") +
          '<div class="kw-cut-line"><span>✂ Potong di sepanjang garis ini</span></div>' +
          renderSingleReceiptSheet(d, "LEMBAR 2 • ARSIP BENDAHARA DESA") +
        '</div>'
      );
    }
    return '<div class="kw-a5-wrap">' + renderSingleReceiptSheet(d, "BUKTI PEMBAYARAN RESMI") + '</div>';
  }

  // ==================== SHARED PRINT CSS ====================
  function getStandalonePrintStyles(mode) {
    var pageRule = "@page { size: A5 landscape; margin: 7mm; }";
    if (mode === "a4_dup") pageRule = "@page { size: A4 portrait; margin: 8mm; }";
    if (mode === "thermal") pageRule = "@page { size: 80mm auto; margin: 3mm; }";

    return (
      pageRule +
      " * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }" +
      " body { margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; background: #fff; }" +
      " .kw-sheet { border: 1.8px solid #1e293b; border-radius: 10px; padding: 14px 16px 10px; background: #fff; position: relative; }" +
      " .kw-kop { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 10px; }" +
      " .kw-kop-left { display: flex; align-items: center; gap: 10px; }" +
      " .kw-logo-img { width: 42px; height: 48px; object-fit: contain; flex-shrink: 0; }" +
      " .kw-emblem { width: 38px; height: 38px; border-radius: 9px; background: #0f172a; color: #fff; font-weight: 900; font-size: 14px; display: flex; align-items: center; justify-content: center; letter-spacing: 0.05em; flex-shrink: 0; }" +
      " .kw-instansi { font-size: 13px; font-weight: 900; letter-spacing: 0.03em; color: #0f172a; line-height: 1.2; }" +
      " .kw-subkop { font-size: 9.5px; font-weight: 700; color: #334155; letter-spacing: 0.04em; margin-top: 1px; }" +
      " .kw-alamat { font-size: 9px; color: #64748b; margin-top: 1px; }" +
      " .kw-kop-right { text-align: right; flex-shrink: 0; }" +
      " .kw-doc-title { font-size: 12px; font-weight: 900; color: #0f172a; letter-spacing: 0.06em; }" +
      " .kw-doc-no { font-size: 10px; font-family: monospace; font-weight: 700; color: #0369a1; margin-top: 2px; }" +
      " .kw-copy-badge { display: inline-block; margin-top: 3px; font-size: 8px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155; letter-spacing: 0.04em; }" +
      " .kw-meta-table { width: 100%; border-collapse: collapse; font-size: 10.5px; margin-bottom: 9px; }" +
      " .kw-meta-table td { padding: 3px 2px; vertical-align: top; }" +
      " .kw-lbl { width: 118px; color: #475569; font-weight: 600; white-space: nowrap; }" +
      " .kw-sep { width: 10px; color: #64748b; font-weight: 700; }" +
      " .kw-val { color: #0f172a; }" +
      " .kw-muted { color: #64748b; font-size: 9.5px; }" +
      " .kw-unit-pill { display: inline-block; padding: 1px 7px; border-radius: 5px; background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; font-weight: 800; font-size: 10px; }" +
      " .kw-terbilang { background: repeating-linear-gradient(-45deg, #f8fafc, #f8fafc 6px, #f1f5f9 6px, #f1f5f9 12px); border: 1px solid #cbd5e1; border-left: 3px solid #0f172a; border-radius: 6px; padding: 4px 8px; font-style: italic; font-weight: 700; font-size: 10.5px; color: #0f172a; }" +
      " .kw-summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 8px; }" +
      " .kw-sum-item { border: 1px solid #e2e8f0; border-radius: 7px; padding: 5px 8px; background: #f8fafc; }" +
      " .kw-sum-item span { display: block; font-size: 8.5px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.03em; }" +
      " .kw-sum-item b { display: block; font-size: 11px; font-family: monospace; font-weight: 800; color: #0f172a; margin-top: 1px; }" +
      " .kw-sum-main { background: #ecfdf5; border-color: #6ee7b7; }" +
      " .kw-sum-main b { color: #047857; font-size: 12px; }" +
      " .kw-sum-due { background: #fff1f2; border-color: #fda4af; }" +
      " .kw-sum-due b { color: #be123c; }" +
      " .kw-sum-paid { background: #f0fdf4; border-color: #86efac; }" +
      " .kw-sum-paid b { color: #15803d; }" +
      " .kw-history-box { margin-bottom: 8px; border: 1px solid #e2e8f0; border-radius: 7px; overflow: hidden; }" +
      " .kw-history-title { background: #f1f5f9; padding: 3px 8px; font-size: 9px; font-weight: 800; color: #334155; text-transform: uppercase; }" +
      " .kw-history-table { width: 100%; border-collapse: collapse; font-size: 9px; }" +
      " .kw-history-table th { background: #f8fafc; color: #475569; text-align: left; padding: 3px 6px; border-bottom: 1px solid #e2e8f0; font-weight: 700; }" +
      " .kw-history-table td { padding: 2.5px 6px; border-bottom: 1px solid #f1f5f9; color: #1e293b; }" +
      " .kw-footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1; }" +
      " .kw-qr-wrap { display: flex; align-items: center; gap: 7px; }" +
      " .kw-qr-img { width: 54px; height: 54px; border: 1px solid #cbd5e1; border-radius: 5px; padding: 2px; background: #fff; }" +
      " .kw-qr-text { font-size: 8px; color: #475569; line-height: 1.35; }" +
      " .kw-qr-text b { display: block; color: #0f172a; font-size: 8.5px; }" +
      " .kw-qr-text span { display: block; font-family: monospace; }" +
      " .kw-stamp-wrap { display: flex; align-items: center; justify-content: center; }" +
      " .kw-stamp { font-size: 13px; font-weight: 900; letter-spacing: 0.14em; padding: 4px 12px; border-radius: 6px; transform: rotate(-6deg); text-transform: uppercase; }" +
      " .kw-stamp-lunas { border: 2.5px solid #059669; color: #059669; background: rgba(16, 185, 129, 0.08); }" +
      " .kw-stamp-cicilan { border: 2.5px solid #d97706; color: #b45309; background: rgba(245, 158, 11, 0.1); }" +
      " .kw-sign-grid { display: flex; gap: 22px; text-align: center; font-size: 9.5px; }" +
      " .kw-sign-col { min-width: 118px; }" +
      " .kw-sign-date { font-size: 9px; color: #334155; }" +
      " .kw-sign-role { font-size: 9px; font-weight: 700; color: #475569; }" +
      " .kw-sign-space { height: 34px; }" +
      " .kw-sign-name { font-weight: 800; color: #0f172a; border-top: 1px solid #475569; padding-top: 2px; font-size: 9.5px; }" +
      " .kw-footnote { margin-top: 7px; font-size: 8px; color: #64748b; text-align: center; font-style: italic; }" +
      " .kw-cut-line { margin: 10px 0; border-top: 1.5px dashed #94a3b8; text-align: center; position: relative; height: 12px; }" +
      " .kw-cut-line span { position: relative; top: -8px; background: #fff; padding: 0 10px; font-size: 8.5px; color: #64748b; font-weight: 700; }" +
      /* Thermal 80mm / 58mm */
      " .kw-thermal { width: 72mm; margin: 0 auto; font-family: 'Courier New', monospace; font-size: 11px; color: #000; padding: 4px; }" +
      " .kwt-center { text-align: center; }" +
      " .kwt-logo { width: 36px; height: 42px; object-fit: contain; margin: 0 auto 3px; display: block; }" +
      " .kwt-title { font-weight: 900; font-size: 12px; }" +
      " .kwt-sub { font-size: 9.5px; color: #333; margin-top: 2px; }" +
      " .kwt-badge { display: inline-block; margin-top: 5px; font-weight: 800; font-size: 10px; border: 1px solid #000; padding: 2px 8px; }" +
      " .kwt-sep { border-top: 1px dashed #000; margin: 6px 0; }" +
      " .kwt-row { display: flex; justify-content: space-between; gap: 6px; margin: 2px 0; }" +
      " .kwt-big { font-size: 13px; margin: 4px 0; }" +
      " .kwt-terbilang { font-size: 9.5px; font-style: italic; margin: 3px 0 5px; text-align: center; }" +
      " .kwt-status { text-align: center; font-weight: 900; padding: 3px; border: 1.5px solid #000; margin-top: 5px; font-size: 10.5px; }" +
      " .kwt-sec { font-weight: 800; font-size: 10px; margin-bottom: 2px; }" +
      " .kwt-qr { width: 88px; height: 88px; margin: 4px auto; }" +
      " .kwt-sign { font-size: 10px; font-weight: 700; margin-top: 4px; }" +
      " .kwt-foot { font-size: 8.5px; color: #333; margin-top: 4px; }"
    );
  }

  // ==================== CETAK LANGSUNG (WINDOW PRINT) ====================
  function printKwitansiCurrent() {
    if (!activeKwitansiData) return;
    var win = window.open("", "_blank", "width=920,height=700");
    if (!win) {
      if (typeof window.showToast === "function") window.showToast("Popup browser diblokir. Izinkan pop-up untuk mencetak.", "error");
      return;
    }
    var html =
      '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Kwitansi ' + esc(activeKwitansiData.nomor) + '</title>' +
      '<style>' + getStandalonePrintStyles(activePrintMode) + '</style></head><body>' +
      buildPreviewMarkup(activeKwitansiData, activePrintMode) +
      '<script>window.onload=function(){setTimeout(function(){window.print();},180);};<\/script></body></html>';
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  // ==================== DOWNLOAD PDF VEKTOR (jsPDF) ====================
  function drawPdfReceiptBlock(doc, d, offsetY, boxH, copyLabel) {
    var cfg = d.config;
    var left = 10;
    var right = 200;
    var width = right - left;
    var y = offsetY;

    // Outer frame
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(0.5);
    doc.roundedRect(left, y, width, boxH, 3, 3, "S");

    // Kop header (Logo Desa Tegalsari)
    var pdfLogo = getEffectiveLogoDataUrlForPdf();
    if (pdfLogo) {
      try {
        var fmt = pdfLogo.indexOf("image/jpeg") > -1 ? "JPEG" : "PNG";
        doc.addImage(pdfLogo, fmt, left + 4, y + 3, 11.5, 13);
      } catch (_) {}
    } else {
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(left + 4, y + 4, 11, 11, 2, 2, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("DS", left + 9.5, y + 10.7, { align: "center" });
    }

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.text(cfg.namaInstansi, left + 18, y + 7.5);
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(cfg.subKop, left + 18, y + 11.2);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(cfg.alamat, left + 18, y + 14.5);

    // Right title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text("KWITANSI PEMBAYARAN", right - 4, y + 7.5, { align: "right" });
    doc.setFont("courier", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(3, 105, 161);
    doc.text("No. " + d.nomor, right - 4, y + 11.3, { align: "right" });
    if (copyLabel) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(71, 85, 105);
      doc.text(copyLabel, right - 4, y + 14.7, { align: "right" });
    }

    // Divider
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.6);
    doc.line(left + 4, y + 17.5, right - 4, y + 17.5);

    // Meta rows
    var curY = y + 23;
    var lblX = left + 5;
    var sepX = left + 39;
    var valX = left + 42;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text("Sudah Terima Dari", lblX, curY);
    doc.text(":", sepX, curY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(d.namaPenyewa + (d.noKontak && d.noKontak !== "-" ? " (" + d.noKontak + ")" : ""), valX, curY);

    curY += 5.5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("Unit / Masa Sewa", lblX, curY);
    doc.text(":", sepX, curY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(d.noRuko + "  |  Periode " + d.periodeAwal + " s/d " + d.periodeAkhir, valX, curY);

    curY += 5.5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("Uang Sejumlah", lblX, curY + 1.2);
    doc.text(":", sepX, curY + 1.2);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(valX, curY - 3, width - 47, 7, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bolditalic");
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8.5);
    var terbLines = doc.splitTextToSize('"' + d.terbilang + '"', width - 51);
    doc.text(terbLines[0] || "", valX + 2.5, curY + 1.3);

    curY += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text("Untuk Pembayaran", lblX, curY);
    doc.text(":", sepX, curY);
    doc.setTextColor(15, 23, 42);
    var uraianLines = doc.splitTextToSize(d.uraian, width - 47);
    doc.text(uraianLines.slice(0, 2), valX, curY);

    // 4 Summary boxes
    var sumY = curY + (uraianLines.length > 1 ? 8 : 5);
    var colW = (width - 14) / 4;
    var items = [
      { label: "TARIF KONTRAK", val: fmtRp(d.tarifSewa), bg: [248, 250, 252], bd: [226, 232, 240], fg: [15, 23, 42] },
      { label: d.isCicilan ? ("DIBAYAR (#" + d.cicilanKe + ")") : "TOTAL DIBAYAR", val: fmtRp(d.nominalBayar), bg: [236, 253, 245], bd: [110, 231, 183], fg: [4, 120, 87] },
      { label: "AKUMULASI BAYAR", val: fmtRp(d.totalDibayar), bg: [248, 250, 252], bd: [226, 232, 240], fg: [15, 23, 42] },
      { label: "SISA TAGIHAN", val: d.sisaTagihan > 0 ? fmtRp(d.sisaTagihan) : "Rp 0 (Lunas)", bg: d.sisaTagihan > 0 ? [255, 241, 242] : [240, 253, 244], bd: d.sisaTagihan > 0 ? [253, 164, 175] : [134, 239, 172], fg: d.sisaTagihan > 0 ? [190, 18, 60] : [21, 128, 61] }
    ];
    items.forEach(function (it, i) {
      var bx = left + 4 + i * (colW + 2);
      doc.setFillColor(it.bg[0], it.bg[1], it.bg[2]);
      doc.setDrawColor(it.bd[0], it.bd[1], it.bd[2]);
      doc.setLineWidth(0.3);
      doc.roundedRect(bx, sumY, colW, 12, 1.5, 1.5, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(it.label, bx + 2.5, sumY + 4.3);
      doc.setFont("courier", "bold");
      doc.setFontSize(9);
      doc.setTextColor(it.fg[0], it.fg[1], it.fg[2]);
      doc.text(it.val, bx + 2.5, sumY + 9.5);
    });

    // Footer: QR, Stamp, Signatures
    var footY = y + boxH - 31;
    doc.setDrawColor(203, 213, 225);
    doc.setLineDashPattern([1.5, 1.5], 0);
    doc.line(left + 4, footY - 2, right - 4, footY - 2);
    doc.setLineDashPattern([], 0);

    if (d.qrDataUrl) {
      try {
        doc.addImage(d.qrDataUrl, "PNG", left + 5, footY + 1, 20, 20);
      } catch (_) {}
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text("Verifikasi Digital", left + 27, footY + 7);
    doc.setFont("courier", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(d.nomor, left + 27, footY + 11);
    doc.text(d.tanggalText, left + 27, footY + 15);

    // Digital stamp
    var stX = left + 74;
    var stY = footY + 7;
    if (d.isLunas) {
      doc.setDrawColor(5, 150, 105);
      doc.setTextColor(5, 150, 105);
    } else {
      doc.setDrawColor(217, 119, 6);
      doc.setTextColor(180, 83, 9);
    }
    doc.setLineWidth(0.7);
    doc.roundedRect(stX, stY, 34, 9.5, 1.5, 1.5, "S");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(d.isLunas ? "LUNAS" : "BELUM LUNAS", stX + 17, stY + 6.3, { align: "center" });

    // Signatures
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text("Penyetor / Penyewa", right - 64, footY + 4.5, { align: "center" });
    doc.text("Tegalsari, " + d.tanggalText, right - 24, footY + 2.5, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.text(cfg.jabatanBendahara, right - 24, footY + 6, { align: "center" });

    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.3);
    doc.line(right - 80, footY + 18, right - 48, footY + 18);
    doc.line(right - 42, footY + 18, right - 6, footY + 18);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8);
    doc.text(d.namaPenyewa, right - 64, footY + 21.5, { align: "center" });
    doc.text(cfg.namaBendahara, right - 24, footY + 21.5, { align: "center" });

    // Footnote
    doc.setFont("helvetica", "italic");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(cfg.catatanKaki, left + width / 2, y + boxH - 2.5, { align: "center" });
  }

  function downloadKwitansiPdfCurrent() {
    if (!activeKwitansiData || !window.jspdf || !window.jspdf.jsPDF) {
      if (typeof window.showToast === "function") window.showToast("Library PDF belum siap.", "error");
      return;
    }
    var jsPDF = window.jspdf.jsPDF;
    var d = activeKwitansiData;
    var safeName = "Kwitansi_" + String(d.noRuko || "Ruko").replace(/[^a-zA-Z0-9_-]/g, "") + "_" + String(d.namaPenyewa || "Penyewa").replace(/[^a-zA-Z0-9_-]/g, "_");

    if (activePrintMode === "thermal") {
      var docT = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, 160] });
      var y = 7;
      var tLogo = getEffectiveLogoDataUrlForPdf();
      if (tLogo) {
        try {
          var tFmt = tLogo.indexOf("image/jpeg") > -1 ? "JPEG" : "PNG";
          docT.addImage(tLogo, tFmt, 33.5, y, 13, 15);
          y += 18;
        } catch (_) {}
      }
      docT.setFont("courier", "bold");
      docT.setFontSize(9.5);
      docT.text(d.config.namaInstansi, 40, y, { align: "center" });
      y += 4;
      docT.setFont("courier", "normal");
      docT.setFontSize(7);
      docT.text("TANDA BAYAR SEWA RUKO", 40, y, { align: "center" });
      y += 4;
      docT.text("----------------------------------", 40, y, { align: "center" });
      y += 4.5;
      var rows = [
        ["No", d.nomor],
        ["Tanggal", fmtDateShort(d.tanggal)],
        ["Unit", d.noRuko],
        ["Penyewa", d.namaPenyewa],
        ["Periode", d.periodeAwal + "-" + d.periodeAkhir],
        ["Tarif", fmtRp(d.tarifSewa)],
        ["Bayar", fmtRp(d.nominalBayar)],
        ["Akumulasi", fmtRp(d.totalDibayar)],
        ["Sisa", fmtRp(d.sisaTagihan)],
        ["Status", d.isLunas ? "LUNAS" : "CICILAN"]
      ];
      rows.forEach(function (r) {
        docT.setFont("courier", r[0] === "Bayar" || r[0] === "Status" ? "bold" : "normal");
        docT.setFontSize(7.5);
        docT.text(r[0], 5, y);
        docT.text(String(r[1]), 75, y, { align: "right" });
        y += 4.5;
      });
      y += 1;
      docT.setFont("courier", "italic");
      docT.setFontSize(6.5);
      var tl = docT.splitTextToSize("#" + d.terbilang + "#", 70);
      docT.text(tl, 40, y, { align: "center" });
      y += tl.length * 3.5 + 2;
      if (d.qrDataUrl) {
        try { docT.addImage(d.qrDataUrl, "PNG", 27, y, 26, 26); y += 29; } catch (_) {}
      }
      docT.setFont("courier", "bold");
      docT.setFontSize(7);
      docT.text("Penerima: " + d.config.namaBendahara, 40, y, { align: "center" });
      docT.save(safeName + "_Thermal.pdf");
      return;
    }

    if (activePrintMode === "a4_dup") {
      var docDup = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      drawPdfReceiptBlock(docDup, d, 10, 128, "LEMBAR 1 • ASLI UNTUK PENYEWA");
      docDup.setDrawColor(148, 163, 184);
      docDup.setLineDashPattern([2, 2], 0);
      docDup.line(10, 148, 200, 148);
      docDup.setLineDashPattern([], 0);
      docDup.setFont("helvetica", "bold");
      docDup.setFontSize(7);
      docDup.setTextColor(100, 116, 139);
      docDup.text("Potong di sepanjang garis ini", 105, 146.5, { align: "center" });
      drawPdfReceiptBlock(docDup, d, 156, 128, "LEMBAR 2 • ARSIP BENDAHARA DESA");
      docDup.save(safeName + "_Rangkap2.pdf");
      return;
    }

    var docA5 = new jsPDF({ orientation: "landscape", unit: "mm", format: "a5" });
    drawPdfReceiptBlock(docA5, d, 10, 128, "BUKTI PEMBAYARAN RESMI");
    docA5.save(safeName + "_A5.pdf");
  }

  // ==================== MODAL PREVIEW CONTROLLER ====================
  function updateModeButtons() {
    document.querySelectorAll("[data-kw-mode]").forEach(function (btn) {
      var isAct = btn.getAttribute("data-kw-mode") === activePrintMode;
      btn.classList.toggle("is-active", isAct);
    });
  }

  function renderPreviewIntoModal() {
    var box = document.getElementById("kwitansiPreviewCanvas");
    if (!box || !activeKwitansiData) return;
    box.innerHTML = buildPreviewMarkup(activeKwitansiData, activePrintMode);
    updateModeButtons();
  }

  function openKwitansiModal() {
    var mod = document.getElementById("modalKwitansiRuko");
    var cont = document.getElementById("modalKwitansiRukoContent");
    if (!mod || !cont) return;
    mod.classList.remove("hidden");
    setTimeout(function () {
      mod.classList.remove("opacity-0");
      cont.classList.remove("scale-95");
      cont.classList.add("scale-100");
    }, 10);
  }

  function closeKwitansiModal() {
    var mod = document.getElementById("modalKwitansiRuko");
    var cont = document.getElementById("modalKwitansiRukoContent");
    if (!mod || !cont) return;
    mod.classList.add("opacity-0");
    cont.classList.remove("scale-100");
    cont.classList.add("scale-95");
    setTimeout(function () {
      mod.classList.add("hidden");
    }, 250);
  }

  window.bukaKwitansiRuko = function (sewaRukoId, cicilanId) {
    var data = buildKwitansiData(sewaRukoId, cicilanId);
    if (!data) {
      if (typeof window.showToast === "function") window.showToast("Data kontrak ruko tidak ditemukan.", "error");
      return;
    }
    activeKwitansiData = data;
    var sub = document.getElementById("kwitansiModalSubtitle");
    if (sub) {
      sub.textContent = (data.isCicilan ? ("Kwitansi Cicilan #" + data.cicilanKe) : "Kwitansi Rekap Kontrak") + " • " + data.noRuko + " • " + data.namaPenyewa;
    }
    renderPreviewIntoModal();
    openKwitansiModal();
  };

  window.KwitansiRuko = {
    getConfig: loadLocalConfig,
    setConfig: saveLocalConfig,
    applyServerConfig: function (serverCfg) {
      if (serverCfg && typeof serverCfg === "object" && Object.keys(serverCfg).length > 0) {
        saveLocalConfig(serverCfg);
      }
      fillSettingKwitansiForm();
    },
    terbilangRupiah: terbilangRupiah
  };

  function fillSettingKwitansiForm() {
    var cfg = loadLocalConfig();
    var map = {
      kwSetInstansi: cfg.namaInstansi,
      kwSetSubKop: cfg.subKop,
      kwSetAlamat: cfg.alamat,
      kwSetBendahara: cfg.namaBendahara,
      kwSetJabatan: cfg.jabatanBendahara,
      kwSetPrefix: cfg.prefixNomor,
      kwSetCatatan: cfg.catatanKaki
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = map[id] || "";
    });
    syncAllAppLogoImages();
  }

  document.addEventListener("DOMContentLoaded", function () {
    preloadDefaultLogo();
    fillSettingKwitansiForm();

    // Upload Logo Desa kustom (dikompresi halus agar muat di Google Sheets)
    var logoInput = document.getElementById("kwSetLogoInput");
    logoInput?.addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxDim = 160;
          var scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = c.toDataURL("image/png");
          if (dataUrl.length > 45000) {
            dataUrl = c.toDataURL("image/jpeg", 0.85);
          }
          activeConfig.logoDataUrl = dataUrl;
          saveLocalConfig(activeConfig);
          syncAllAppLogoImages();
          if (typeof window.showToast === "function") {
            window.showToast("Logo siap — klik Simpan Pengaturan Kwitansi untuk sinkron ke server.", "info");
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("kwResetLogoBtn")?.addEventListener("click", function () {
      activeConfig.logoDataUrl = "";
      saveLocalConfig(activeConfig);
      if (logoInput) logoInput.value = "";
      syncAllAppLogoImages();
      if (typeof window.showToast === "function") {
        window.showToast("Logo dikembalikan ke Logo Resmi Desa Tegalsari.", "info");
      }
    });

    document.querySelectorAll("[data-kw-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activePrintMode = btn.getAttribute("data-kw-mode") || "a5";
        renderPreviewIntoModal();
      });
    });

    document.getElementById("tutupModalKwitansiBtn")?.addEventListener("click", closeKwitansiModal);
    document.getElementById("batalModalKwitansiBtn")?.addEventListener("click", closeKwitansiModal);
    document.getElementById("btnPrintKwitansiNow")?.addEventListener("click", printKwitansiCurrent);
    document.getElementById("btnDownloadKwitansiPdf")?.addEventListener("click", downloadKwitansiPdfCurrent);

    var mod = document.getElementById("modalKwitansiRuko");
    mod?.addEventListener("click", function (e) {
      if (e.target === mod) closeKwitansiModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mod && !mod.classList.contains("hidden")) {
        closeKwitansiModal();
      }
    });

    var formSet = document.getElementById("formSettingKwitansi");
    formSet?.addEventListener("submit", function (e) {
      e.preventDefault();
      var payload = {
        namaInstansi: String(document.getElementById("kwSetInstansi")?.value || "").trim() || DEFAULT_KWITANSI_CONFIG.namaInstansi,
        subKop: String(document.getElementById("kwSetSubKop")?.value || "").trim(),
        alamat: String(document.getElementById("kwSetAlamat")?.value || "").trim(),
        namaBendahara: String(document.getElementById("kwSetBendahara")?.value || "").trim() || DEFAULT_KWITANSI_CONFIG.namaBendahara,
        jabatanBendahara: String(document.getElementById("kwSetJabatan")?.value || "").trim() || DEFAULT_KWITANSI_CONFIG.jabatanBendahara,
        prefixNomor: String(document.getElementById("kwSetPrefix")?.value || "KW-RUKO").trim().toUpperCase(),
        catatanKaki: String(document.getElementById("kwSetCatatan")?.value || "").trim(),
        logoDataUrl: activeConfig.logoDataUrl || ""
      };
      saveLocalConfig(payload);
      if (typeof window._saveKwitansiConfigToApi === "function") {
        window._saveKwitansiConfigToApi(payload, function () {
          if (typeof window.showToast === "function") window.showToast("Pengaturan Kwitansi berhasil disimpan!", "success");
        });
      } else if (typeof window.showToast === "function") {
        window.showToast("Pengaturan Kwitansi tersimpan di perangkat!", "success");
      }
    });
  });
})();
