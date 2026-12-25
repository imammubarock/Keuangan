/**
 * Liquid Glass Theme & Background Customizer — Keuangan Desa Tegalsari
 * Mendukung:
 *  - Mode Terang (Crystal Light Glass) & Mode Gelap (Liquid Dark Glass)
 *  - Background Preset Gradien (Silver Mist persis referensi, Mint, Aurora, Ocean, Sunset, Deep Slate)
 *  - Background Warna Bebas (1 Warna Polos atau Gradien 2 Warna pilihan sendiri)
 *  - Upload Gambar Background Kustom (otomatis dikompresi halus + kontrol Redup & Blur)
 *  - Warna Aksen Utama Bebas + Slider Transparansi Kaca
 */
(function () {
  "use strict";

  var STORAGE_KEY = "KEU_LIQUID_THEME_V1";

  var ACCENT_PRESETS = [
    { name: "Mint", hex: "#10b981" },
    { name: "Biru", hex: "#2563eb" },
    { name: "Indigo", hex: "#4f46e5" },
    { name: "Ungu", hex: "#7c3aed" },
    { name: "Rose", hex: "#e11d48" },
    { name: "Emas", hex: "#d97706" }
  ];

  var BG_PRESETS = [
    {
      id: "silver",
      name: "Silver Mist",
      light: "linear-gradient(135deg, #cfd8e3 0%, #b4c3d4 48%, #93a7be 100%)",
      dark: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0b1120 100%)"
    },
    {
      id: "mint",
      name: "Mint Frost",
      light: "linear-gradient(135deg, #c6f3e4 0%, #d9f2f7 48%, #c9dff8 100%)",
      dark: "linear-gradient(135deg, #062823 0%, #0f293a 52%, #09131f 100%)"
    },
    {
      id: "aurora",
      name: "Aurora",
      light: "linear-gradient(135deg, #d8cbff 0%, #bddcff 50%, #f5cce5 100%)",
      dark: "linear-gradient(135deg, #1d1536 0%, #132544 50%, #2a142d 100%)"
    },
    {
      id: "ocean",
      name: "Ocean",
      light: "linear-gradient(135deg, #9cc8f7 0%, #b5e7f5 50%, #c8d7fa 100%)",
      dark: "linear-gradient(135deg, #0a1f3d 0%, #0d324d 50%, #0d1633 100%)"
    },
    {
      id: "sunset",
      name: "Sunset",
      light: "linear-gradient(135deg, #fbd0d8 0%, #fde0bf 50%, #dfc9fb 100%)",
      dark: "linear-gradient(135deg, #331421 0%, #2f1e15 50%, #221536 100%)"
    },
    {
      id: "pearl",
      name: "Clean Light",
      light: "linear-gradient(135deg, #eef2f6 0%, #e4eaf1 50%, #dce4ee 100%)",
      dark: "linear-gradient(135deg, #111827 0%, #1f2937 50%, #0f172a 100%)"
    }
  ];

  var DEFAULT_THEME = {
    darkMode: false,
    accentHex: "#10b981",
    glassOpacity: 56,   // 30..92 (%)
    bgType: "preset",   // "preset" | "color" | "image"
    bgPreset: "silver",
    bgColor1: "#b8c7d9",
    bgColor2: "#8ea3bc",
    bgSolidOnly: false,
    bgImage: "",
    bgDim: 18,          // 0..75 (%)
    bgBlur: 0           // 0..16 (px)
  };

  function loadTheme() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_THEME);
      var parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_THEME, parsed || {});
    } catch (_) {
      return Object.assign({}, DEFAULT_THEME);
    }
  }

  var state = loadTheme();
  var hasUnsavedServerChanges = false;
  var isSavingPermanent = false;

  function saveTheme() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      if (typeof window.showToast === "function") {
        window.showToast("Ukuran gambar terlalu besar untuk cache lokal, tetap bisa disimpan permanen ke database.", "info");
      }
    }
  }

  function markThemeDirty() {
    hasUnsavedServerChanges = true;
    saveTheme();
    syncSaveFooterUI();
  }

  function syncSaveFooterUI() {
    var statusEl = document.getElementById("tcSaveStatusText");
    var saveBtn = document.getElementById("tcSavePermBtn");
    if (statusEl) {
      if (isSavingPermanent) {
        statusEl.textContent = "Menyimpan ke database...";
        statusEl.className = "tc-status-badge is-dirty";
      } else if (hasUnsavedServerChanges) {
        statusEl.textContent = "Ada perubahan belum disimpan permanen";
        statusEl.className = "tc-status-badge is-dirty";
      } else {
        statusEl.textContent = "Tema tersimpan permanen";
        statusEl.className = "tc-status-badge is-saved";
      }
    }
    if (saveBtn) {
      saveBtn.disabled = isSavingPermanent;
      saveBtn.innerHTML = isSavingPermanent
        ? "⏳ Menyimpan Permanen..."
        : (hasUnsavedServerChanges ? "💾 Simpan Permanen" : "✓ Simpan Permanen");
    }
  }

  function saveThemePermanentToServer(panel) {
    saveTheme();
    var hasServer = typeof google !== "undefined" && google.script && google.script.run && typeof google.script.run.saveThemeConfig === "function";
    if (!hasServer) {
      hasUnsavedServerChanges = false;
      syncSaveFooterUI();
      if (typeof window.showToast === "function") {
        window.showToast("Tema disimpan permanen di perangkat ini!", "success");
      }
      return;
    }

    isSavingPermanent = true;
    syncSaveFooterUI();
    google.script.run
      .withSuccessHandler(function (res) {
        isSavingPermanent = false;
        var parsed = res;
        if (typeof res === "string") {
          try { parsed = JSON.parse(res); } catch (_) { parsed = { success: true }; }
        }
        if (parsed && parsed.success === false) {
          syncSaveFooterUI();
          if (typeof window.showToast === "function") {
            window.showToast(parsed.error || "Gagal menyimpan tema ke database", "error");
          }
          return;
        }
        hasUnsavedServerChanges = false;
        syncSaveFooterUI();
        if (typeof window.showToast === "function") {
          window.showToast("Tema berhasil disimpan permanen ke database!", "success");
        }
        if (panel && !panel.classList.contains("hidden")) {
          setTimeout(function () { panel.classList.add("hidden"); }, 450);
        }
      })
      .withFailureHandler(function (err) {
        isSavingPermanent = false;
        syncSaveFooterUI();
        if (typeof window.showToast === "function") {
          window.showToast("Gagal menyimpan tema permanen: " + ((err && err.message) || err), "error");
        }
      })
      .saveThemeConfig(state);
  }

  function loadPermanentThemeFromServer() {
    var hasServer = typeof google !== "undefined" && google.script && google.script.run && typeof google.script.run.getThemeConfig === "function";
    if (!hasServer) return;
    google.script.run
      .withSuccessHandler(function (res) {
        var parsed = res;
        if (typeof res === "string") {
          try { parsed = JSON.parse(res); } catch (_) { parsed = null; }
        }
        if (parsed && parsed.success && parsed.hasSavedTheme && parsed.data) {
          state = Object.assign({}, DEFAULT_THEME, parsed.data);
          hasUnsavedServerChanges = false;
          applyTheme(state);
          saveTheme();
          var panel = document.getElementById("themeCustomizerPanel");
          if (panel && !panel.classList.contains("hidden")) {
            renderPanelContent(panel);
          }
        }
      })
      .withFailureHandler(function () {
        // Tetap gunakan tema cache lokal bila offline / belum deploy versi baru
      })
      .getThemeConfig();
  }

  function hexToRgba(hex, alpha) {
    var c = String(hex || "#10b981").replace("#", "");
    if (c.length !== 6) return "rgba(16, 185, 129, " + alpha + ")";
    var r = parseInt(c.substring(0, 2), 16);
    var g = parseInt(c.substring(2, 4), 16);
    var b = parseInt(c.substring(4, 6), 16);
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function applyTheme(t) {
    var root = document.documentElement;
    var safeAccent = /^#[0-9a-fA-F]{6}$/.test(t.accentHex) ? t.accentHex : "#10b981";
    var opPct = Math.max(28, Math.min(94, Number(t.glassOpacity) || 56));
    var alpha = (opPct / 100).toFixed(2);
    var cardAlpha = Math.min(0.95, opPct / 100 + 0.08).toFixed(2);
    var blurPx = Math.round(12 + ((94 - opPct) / 66) * 14);
    var isDark = Boolean(t.darkMode);

    root.setAttribute("data-dark", isDark ? "true" : "false");
    root.setAttribute("data-bg-type", t.bgType || "preset");

    root.style.setProperty("--accent", safeAccent);
    root.style.setProperty("--accent-soft", hexToRgba(safeAccent, isDark ? 0.24 : 0.16));
    root.style.setProperty("--accent-glow", hexToRgba(safeAccent, isDark ? 0.42 : 0.34));
    root.style.setProperty("--accent-border", hexToRgba(safeAccent, isDark ? 0.45 : 0.32));
    root.style.setProperty("--glass-alpha", alpha);
    root.style.setProperty("--glass-card-alpha", cardAlpha);
    root.style.setProperty("--glass-blur", blurPx + "px");

    var bgLayerValue = "";
    var overlayValue = "none";
    var bgBlurVal = "0px";

    if (t.bgType === "image" && t.bgImage) {
      var safeUrl = String(t.bgImage).replace(/"/g, '\\"');
      bgLayerValue = 'url("' + safeUrl + '")';
      var dimPct = Math.max(0, Math.min(75, Number(t.bgDim) || 0));
      var dimAlpha = (dimPct / 100).toFixed(2);
      var ovColor = isDark
        ? "rgba(8, 13, 24, " + Math.min(0.85, Number(dimAlpha) + 0.2).toFixed(2) + ")"
        : "rgba(15, 23, 42, " + dimAlpha + ")";
      overlayValue = "linear-gradient(" + ovColor + ", " + ovColor + ")";
      bgBlurVal = Math.max(0, Math.min(18, Number(t.bgBlur) || 0)) + "px";
    } else if (t.bgType === "color") {
      var c1 = /^#[0-9a-fA-F]{6}$/.test(t.bgColor1) ? t.bgColor1 : "#b8c7d9";
      var c2 = /^#[0-9a-fA-F]{6}$/.test(t.bgColor2) ? t.bgColor2 : "#8ea3bc";
      bgLayerValue = t.bgSolidOnly
        ? "linear-gradient(" + c1 + ", " + c1 + ")"
        : "linear-gradient(135deg, " + c1 + " 0%, " + c2 + " 100%)";
      if (isDark) {
        overlayValue = "linear-gradient(rgba(7, 11, 20, 0.45), rgba(7, 11, 20, 0.45))";
      }
    } else {
      var preset = BG_PRESETS.find(function (p) { return p.id === t.bgPreset; }) || BG_PRESETS[0];
      bgLayerValue = isDark ? preset.dark : preset.light;
    }

    root.style.setProperty("--app-bg-layer", bgLayerValue);
    root.style.setProperty("--app-bg-overlay", overlayValue);
    root.style.setProperty("--app-bg-blur", bgBlurVal);

    syncQuickDarkButton();
  }

  function syncQuickDarkButton() {
    var btn = document.getElementById("quickDarkToggleBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", state.darkMode ? "true" : "false");
      btn.classList.toggle("is-dark", Boolean(state.darkMode));
      btn.innerHTML = state.darkMode
        ? '<span class="text-xs leading-none">☀️</span><span class="hidden sm:inline">Light</span>'
        : '<span class="text-xs leading-none">🌙</span><span class="hidden sm:inline">Dark</span>';
    }
    var mBtn = document.getElementById("mQuickDarkBtn");
    if (mBtn) {
      mBtn.textContent = state.darkMode ? "☀️" : "🌙";
    }
  }

  function compressUploadedImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Gagal membaca file gambar.")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("Format gambar tidak didukung.")); };
        img.onload = function () {
          var maxW = 1400;
          var scale = img.width > maxW ? maxW / img.width : 1;
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          if (!ctx) return reject(new Error("Canvas tidak tersedia."));
          ctx.drawImage(img, 0, 0, w, h);

          var out = canvas.toDataURL("image/webp", 0.72);
          if (out.indexOf("data:image/png") === 0 || out.length > 360000) {
            out = canvas.toDataURL("image/jpeg", 0.68);
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPanelContent(panel) {
    if (!panel) return;
    var isPreset = state.bgType === "preset";
    var isColor = state.bgType === "color";
    var isImage = state.bgType === "image";

    var presetButtons = BG_PRESETS.map(function (p) {
      var active = isPreset && state.bgPreset === p.id;
      var previewBg = state.darkMode ? p.dark : p.light;
      return (
        '<button type="button" data-theme-preset="' + p.id + '" class="tc-preset-btn' + (active ? " is-active" : "") + '">' +
          '<span class="tc-preset-swatch" style="background:' + previewBg + '"></span>' +
          '<span>' + p.name + '</span>' +
        '</button>'
      );
    }).join("");

    var accentButtons = ACCENT_PRESETS.map(function (a) {
      var active = String(state.accentHex).toLowerCase() === a.hex.toLowerCase();
      return (
        '<button type="button" data-theme-accent="' + a.hex + '" title="' + a.name + '" class="tc-accent-dot' + (active ? " is-active" : "") + '" style="background:' + a.hex + '">' +
          (active ? "✓" : "") +
        '</button>'
      );
    }).join("");

    panel.innerHTML =
      '<div class="tc-header">' +
        '<div>' +
          '<div class="tc-title">Kustomisasi Liquid Glass</div>' +
          '<div class="tc-sub">Atur tema, transparansi, warna &amp; gambar latar</div>' +
        '</div>' +
        '<button type="button" id="tcResetBtn" class="tc-reset-btn">Reset</button>' +
      '</div>' +

      /* Mode Terang / Gelap */
      '<div class="tc-row-box">' +
        '<div class="tc-row-label">' + (state.darkMode ? "🌙 Liquid Dark Glass" : "☀️ Crystal Light Glass") + '</div>' +
        '<button type="button" id="tcDarkSwitch" class="tc-switch' + (state.darkMode ? " is-on" : "") + '" aria-label="Ganti Mode Gelap">' +
          '<span class="tc-switch-knob"></span>' +
        '</button>' +
      '</div>' +

      /* Transparansi Kaca */
      '<div class="tc-section">' +
        '<div class="tc-sec-head"><span>Transparansi Kaca</span><span class="tc-val">' + (100 - state.glassOpacity) + '% Bening</span></div>' +
        '<input type="range" id="tcOpacityRange" min="28" max="92" step="1" value="' + (120 - state.glassOpacity) + '" class="tc-range" />' +
        '<div class="tc-range-hints"><span>Lebih Pekat</span><span>Lebih Bening</span></div>' +
      '</div>' +

      /* Warna Aksen */
      '<div class="tc-section">' +
        '<div class="tc-sec-head">' +
          '<span>Warna Aksen</span>' +
          '<label class="tc-color-pill">Bebas <input type="color" id="tcAccentPicker" value="' + state.accentHex + '" /></label>' +
        '</div>' +
        '<div class="tc-accent-grid">' + accentButtons + '</div>' +
      '</div>' +

      /* Jenis Background: Preset | Warna Bebas | Upload Gambar */
      '<div class="tc-section">' +
        '<div class="tc-sec-head"><span>Tipe Background</span></div>' +
        '<div class="tc-seg">' +
          '<button type="button" data-bg-tab="preset" class="' + (isPreset ? "is-active" : "") + '">Preset</button>' +
          '<button type="button" data-bg-tab="color" class="' + (isColor ? "is-active" : "") + '">Warna</button>' +
          '<button type="button" data-bg-tab="image" class="' + (isImage ? "is-active" : "") + '">Gambar</button>' +
        '</div>' +

        /* Tab 1: Preset */
        (isPreset
          ? '<div class="tc-preset-grid">' + presetButtons + '</div>'
          : "") +

        /* Tab 2: Warna Bebas */
        (isColor
          ? '<div class="tc-color-panel">' +
              '<label class="tc-check-row"><input type="checkbox" id="tcSolidToggle" ' + (state.bgSolidOnly ? "checked" : "") + ' /> <span>Gunakan 1 warna polos saja</span></label>' +
              '<div class="tc-dual-colors">' +
                '<label class="tc-color-card"><span>Warna ' + (state.bgSolidOnly ? "Utama" : "1") + '</span><input type="color" id="tcBgColor1" value="' + state.bgColor1 + '" /></label>' +
                (!state.bgSolidOnly
                  ? '<label class="tc-color-card"><span>Warna 2</span><input type="color" id="tcBgColor2" value="' + state.bgColor2 + '" /></label>'
                  : "") +
              '</div>' +
            '</div>'
          : "") +

        /* Tab 3: Upload Gambar */
        (isImage
          ? '<div class="tc-img-panel">' +
              (state.bgImage
                ? '<div class="tc-img-preview">' +
                    '<img src="' + state.bgImage + '" alt="Background Aktif" />' +
                    '<button type="button" id="tcRemoveImgBtn" class="tc-img-del">Hapus</button>' +
                  '</div>'
                : "") +
              '<input type="file" id="tcBgFileInput" accept="image/*" class="hidden" />' +
              '<button type="button" id="tcUploadBtn" class="tc-upload-btn">🖼️ ' + (state.bgImage ? "Ganti Gambar Background" : "Upload Gambar dari Perangkat") + '</button>' +
              (state.bgImage
                ? '<div class="tc-mini-sliders">' +
                    '<div class="tc-sec-head"><span>Redupkan Gambar</span><span class="tc-val">' + state.bgDim + '%</span></div>' +
                    '<input type="range" id="tcBgDimRange" min="0" max="70" step="1" value="' + state.bgDim + '" class="tc-range" />' +
                    '<div class="tc-sec-head" style="margin-top:6px;"><span>Blur Latar</span><span class="tc-val">' + state.bgBlur + 'px</span></div>' +
                    '<input type="range" id="tcBgBlurRange" min="0" max="16" step="1" value="' + state.bgBlur + '" class="tc-range" />' +
                  '</div>'
                : '<p class="tc-hint">Pilih foto/wallpaper JPG, PNG, atau WebP sesuai selera Anda.</p>') +
            '</div>'
          : "") +
      '</div>' +

      /* Footer Simpan Permanen ke Database */
      '<div class="tc-footer">' +
        '<div id="tcSaveStatusText" class="tc-status-badge ' + (hasUnsavedServerChanges ? "is-dirty" : "is-saved") + '">' +
          (hasUnsavedServerChanges ? "Ada perubahan belum disimpan permanen" : "Tema tersimpan permanen") +
        '</div>' +
        '<button type="button" id="tcSavePermBtn" class="tc-save-btn"' + (isSavingPermanent ? " disabled" : "") + '>' +
          (isSavingPermanent ? "⏳ Menyimpan Permanen..." : (hasUnsavedServerChanges ? "💾 Simpan Permanen" : "✓ Simpan Permanen")) +
        '</button>' +
      '</div>';

    bindPanelEvents(panel);
  }

  function bindPanelEvents(panel) {
    var savePermBtn = panel.querySelector("#tcSavePermBtn");
    if (savePermBtn) {
      savePermBtn.onclick = function () {
        saveThemePermanentToServer(panel);
      };
    }

    var resetBtn = panel.querySelector("#tcResetBtn");
    if (resetBtn) {
      resetBtn.onclick = function () {
        state = Object.assign({}, DEFAULT_THEME);
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    }

    var darkSw = panel.querySelector("#tcDarkSwitch");
    if (darkSw) {
      darkSw.onclick = function () {
        state.darkMode = !state.darkMode;
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    }

    var opRange = panel.querySelector("#tcOpacityRange");
    if (opRange) {
      opRange.oninput = function (e) {
        state.glassOpacity = 120 - Number(e.target.value);
        applyTheme(state);
        markThemeDirty();
        var lbl = panel.querySelector(".tc-section .tc-val");
        if (lbl) lbl.textContent = (100 - state.glassOpacity) + "% Bening";
      };
    }

    var accPicker = panel.querySelector("#tcAccentPicker");
    if (accPicker) {
      accPicker.oninput = function (e) {
        state.accentHex = e.target.value;
        applyTheme(state);
        markThemeDirty();
      };
      accPicker.onchange = function () { renderPanelContent(panel); };
    }

    panel.querySelectorAll("[data-theme-accent]").forEach(function (btn) {
      btn.onclick = function () {
        state.accentHex = btn.getAttribute("data-theme-accent");
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    });

    panel.querySelectorAll("[data-bg-tab]").forEach(function (btn) {
      btn.onclick = function () {
        state.bgType = btn.getAttribute("data-bg-tab");
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    });

    panel.querySelectorAll("[data-theme-preset]").forEach(function (btn) {
      btn.onclick = function () {
        state.bgType = "preset";
        state.bgPreset = btn.getAttribute("data-theme-preset");
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    });

    var solidToggle = panel.querySelector("#tcSolidToggle");
    if (solidToggle) {
      solidToggle.onchange = function (e) {
        state.bgType = "color";
        state.bgSolidOnly = Boolean(e.target.checked);
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    }

    var c1 = panel.querySelector("#tcBgColor1");
    if (c1) {
      c1.oninput = function (e) {
        state.bgType = "color";
        state.bgColor1 = e.target.value;
        applyTheme(state);
        markThemeDirty();
      };
    }

    var c2 = panel.querySelector("#tcBgColor2");
    if (c2) {
      c2.oninput = function (e) {
        state.bgType = "color";
        state.bgColor2 = e.target.value;
        applyTheme(state);
        markThemeDirty();
      };
    }

    var uploadBtn = panel.querySelector("#tcUploadBtn");
    var fileInput = panel.querySelector("#tcBgFileInput");
    if (uploadBtn && fileInput) {
      uploadBtn.onclick = function () { fileInput.click(); };
      fileInput.onchange = function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
          if (typeof window.showToast === "function") window.showToast("Pilih file gambar JPG/PNG/WebP", "error");
          return;
        }
        uploadBtn.textContent = "Memproses gambar...";
        uploadBtn.disabled = true;
        compressUploadedImage(file)
          .then(function (dataUrl) {
            state.bgType = "image";
            state.bgImage = dataUrl;
            applyTheme(state);
            markThemeDirty();
            renderPanelContent(panel);
            if (typeof window.showToast === "function") window.showToast("Gambar diterapkan! Klik Simpan Permanen agar tersimpan di database.", "info");
          })
          .catch(function (err) {
            uploadBtn.disabled = false;
            renderPanelContent(panel);
            if (typeof window.showToast === "function") window.showToast(err.message || "Gagal memuat gambar", "error");
          });
      };
    }

    var removeImgBtn = panel.querySelector("#tcRemoveImgBtn");
    if (removeImgBtn) {
      removeImgBtn.onclick = function () {
        state.bgImage = "";
        state.bgType = "preset";
        applyTheme(state);
        markThemeDirty();
        renderPanelContent(panel);
      };
    }

    var dimRange = panel.querySelector("#tcBgDimRange");
    if (dimRange) {
      dimRange.oninput = function (e) {
        state.bgDim = Number(e.target.value) || 0;
        applyTheme(state);
        markThemeDirty();
        var heads = panel.querySelectorAll(".tc-mini-sliders .tc-val");
        if (heads[0]) heads[0].textContent = state.bgDim + "%";
      };
    }

    var blurRange = panel.querySelector("#tcBgBlurRange");
    if (blurRange) {
      blurRange.oninput = function (e) {
        state.bgBlur = Number(e.target.value) || 0;
        applyTheme(state);
        markThemeDirty();
        var heads = panel.querySelectorAll(".tc-mini-sliders .tc-val");
        if (heads[1]) heads[1].textContent = state.bgBlur + "px";
      };
    }
  }

  // Terapkan langsung agar tidak ada kedipan warna sebelum DOM selesai
  applyTheme(state);

  document.addEventListener("DOMContentLoaded", function () {
    syncQuickDarkButton();
    // Ambil tema permanen dari database Google Sheets agar sinkron di semua perangkat & halaman login
    loadPermanentThemeFromServer();

    var quickDarkBtn = document.getElementById("quickDarkToggleBtn");
    var mQuickDarkBtn = document.getElementById("mQuickDarkBtn");
    var openThemeBtn = document.getElementById("openThemePanelBtn");
    var mOpenThemeBtn = document.getElementById("mOpenThemeBtn");
    var panel = document.getElementById("themeCustomizerPanel");

    function toggleDarkMode() {
      state.darkMode = !state.darkMode;
      applyTheme(state);
      markThemeDirty();
      if (panel && !panel.classList.contains("hidden")) {
        renderPanelContent(panel);
      }
    }

    if (quickDarkBtn) quickDarkBtn.addEventListener("click", toggleDarkMode);
    if (mQuickDarkBtn) mQuickDarkBtn.addEventListener("click", toggleDarkMode);

    function toggleThemePopover(e) {
      e.stopPropagation();
      if (!panel) return;
      var isHidden = panel.classList.contains("hidden");
      if (isHidden) {
        renderPanelContent(panel);
        panel.classList.remove("hidden");
      } else {
        panel.classList.add("hidden");
      }
    }

    if (openThemeBtn && panel) openThemeBtn.addEventListener("click", toggleThemePopover);
    if (mOpenThemeBtn && panel) mOpenThemeBtn.addEventListener("click", toggleThemePopover);

    if (panel) {
      document.addEventListener("click", function (e) {
        var clickedTrigger =
          (openThemeBtn && openThemeBtn.contains(e.target)) ||
          (mOpenThemeBtn && mOpenThemeBtn.contains(e.target));
        if (!panel.classList.contains("hidden") && !panel.contains(e.target) && !clickedTrigger) {
          panel.classList.add("hidden");
        }
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !panel.classList.contains("hidden")) {
          panel.classList.add("hidden");
        }
      });
    }
  });
})();
