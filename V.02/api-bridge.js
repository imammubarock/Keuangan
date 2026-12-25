/**
 * API Bridge — Penghubung Frontend (Hosting / GitHub Pages / Cloudflare Pages)
 * ke Backend Google Apps Script Standalone (backend/Code.gs).
 *
 * Menggunakan POST dengan Content-Type "text/plain;charset=utf-8" agar browser
 * tidak memicu CORS preflight (OPTIONS) yang tidak didukung oleh Apps Script.
 */
(function () {
  "use strict";

  var KNOWN_ACTIONS = [
    "getInitialData",
    "saveTransaksi",
    "updateTransaksi",
    "deleteTransaksi",
    "addKegiatan",
    "saveKegiatan",
    "deleteKegiatan",
    "fetchSiskeudesKegiatan",
    "importSiskeudesKegiatan",
    "addAnggota",
    "saveAnggotaConfig",
    "deleteAnggotaConfig",
    "saveKwitansiConfig",
    "saveCustomYears",
    "getThemeConfig",
    "saveThemeConfig",
    "saveUserAccount",
    "deleteUserAccount",
    "resetSemuaData",
    "saveTransaksiSP",
    "updateTransaksiSP",
    "deleteTransaksiSP",
    "saveIuran",
    "updateIuran",
    "deleteIuran",
    "syncAllExistingIuran",
    "saveTransaksiAmal",
    "updateTransaksiAmal",
    "deleteTransaksiAmal",
    "saveTransaksiBpjs",
    "updateTransaksiBpjs",
    "deleteTransaksiBpjs",
    "saveTransaksiSewaRuko",
    "updateTransaksiSewaRuko",
    "setorBankSewaRukoBatch",
    "deleteTransaksiSewaRuko",
    "saveBayarRukoCicilan",
    "deleteBayarRukoCicilan",
    "saveSetorBankRukoTunggal",
    "deleteSetorBankRukoTunggal",
    "saveDenahRuko",
    "verifyLogin"
  ];

  function getApiUrl() {
    var cfg = window.APP_CONFIG || {};
    return String(cfg.GAS_API_URL || "").trim();
  }

  function isConfigured() {
    var url = getApiUrl();
    return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(\?.*)?$/i.test(url) ||
      /^https?:\/\/.+/i.test(url);
  }

  function getTimeoutMs() {
    var cfg = window.APP_CONFIG || {};
    var n = Number(cfg.REQUEST_TIMEOUT_MS);
    return !isNaN(n) && n >= 5000 ? n : 30000;
  }

  function callBackend(action, args) {
    var url = getApiUrl();
    if (!url) {
      return Promise.reject(new Error("GAS_API_URL belum diisi di file config.js."));
    }

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timerId = null;
    if (controller) {
      timerId = setTimeout(function () {
        controller.abort();
      }, getTimeoutMs());
    }

    return fetch(url, {
      method: "POST",
      redirect: "follow",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        action: action,
        args: Array.isArray(args) ? args : []
      }),
      signal: controller ? controller.signal : undefined
    })
      .then(function (resp) {
        if (!resp.ok) {
          throw new Error("Server backend mengembalikan HTTP " + resp.status);
        }
        return resp.text();
      })
      .then(function (text) {
        var parsed;
        try {
          parsed = JSON.parse(text);
        } catch (e) {
          throw new Error("Respons backend bukan JSON valid. Pastikan Web App diakses oleh 'Siapa saja (Anyone)' dan menggunakan URL /exec.");
        }
        if (!parsed || parsed.ok !== true) {
          throw new Error((parsed && parsed.error) || "Terjadi kesalahan pada server backend.");
        }
        return parsed.data;
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") {
          throw new Error("Koneksi ke server Apps Script timeout. Silakan coba lagi.");
        }
        throw err;
      })
      .finally(function () {
        if (timerId) clearTimeout(timerId);
      });
  }

  function pingBackend() {
    var url = getApiUrl();
    if (!url) {
      return Promise.resolve({ ok: false, configured: false, message: "GAS_API_URL belum diisi di config.js" });
    }
    var sep = url.indexOf("?") === -1 ? "?" : "&";
    return fetch(url + sep + "action=ping", { method: "GET", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .catch(function (err) {
        return { ok: false, configured: true, error: err && err.message ? err.message : String(err) };
      });
  }

  function createRunner(successHandler, failureHandler, userObject) {
    var runner = {
      withSuccessHandler: function (fn) {
        return createRunner(fn, failureHandler, userObject);
      },
      withFailureHandler: function (fn) {
        return createRunner(successHandler, fn, userObject);
      },
      withUserObject: function (obj) {
        return createRunner(successHandler, failureHandler, obj);
      }
    };

    function invokeAction(actionName, rawArgs) {
      var args = Array.prototype.slice.call(rawArgs || []);
      callBackend(actionName, args)
        .then(function (result) {
          if (typeof successHandler === "function") {
            successHandler(result, userObject);
          }
        })
        .catch(function (err) {
          if (typeof failureHandler === "function") {
            failureHandler(err, userObject);
          } else {
            // Pastikan loading overlay tidak nyangkut jika pemanggil lupa pasang failureHandler
            if (typeof window.hideLoading === "function") {
              try { window.hideLoading(); } catch (_) {}
            }
            if (typeof window.showToast === "function") {
              try { window.showToast("Gagal sinkron server: " + (err.message || err), "error"); } catch (_) {}
            } else {
              console.error("[BackendAPI:" + actionName + "]", err);
            }
          }
        });
    }

    for (var i = 0; i < KNOWN_ACTIONS.length; i++) {
      (function (name) {
        runner[name] = function () {
          invokeAction(name, arguments);
        };
      })(KNOWN_ACTIONS[i]);
    }

    if (typeof Proxy !== "undefined") {
      return new Proxy(runner, {
        get: function (target, prop) {
          if (prop in target) return target[prop];
          if (typeof prop === "string") {
            return function () {
              invokeAction(prop, arguments);
            };
          }
          return undefined;
        }
      });
    }

    return runner;
  }

  // Ekspos helper global
  window.BackendAPI = {
    getApiUrl: getApiUrl,
    isConfigured: isConfigured,
    call: callBackend,
    ping: pingBackend
  };

  // Jika aplikasi berjalan di hosting/GitHub (bukan di dalam HtmlService GAS)
  // dan GAS_API_URL sudah diisi di config.js, aktifkan bridge google.script.run secara otomatis
  var isNativeGAS = typeof window.google !== "undefined" &&
    window.google &&
    window.google.script &&
    window.google.script.run;

  if (!isNativeGAS && isConfigured()) {
    window.google = window.google || {};
    window.google.script = window.google.script || {};
    Object.defineProperty(window.google.script, "run", {
      configurable: true,
      get: function () {
        return createRunner(null, null, undefined);
      }
    });
  }

  // Perbarui indikator status koneksi pada layar login setelah DOM siap
  document.addEventListener("DOMContentLoaded", function () {
    var badge = document.getElementById("backendStatusBadge");
    if (!badge) return;

    if (isNativeGAS) {
      badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200";
      badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Terhubung (Apps Script)';
      return;
    }

    if (!isConfigured()) {
      badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200";
      badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500"></span> Mode Lokal (Isi GAS_API_URL di config.js)';
      return;
    }

    badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200";
    badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Mengecek koneksi backend...';

    pingBackend().then(function (res) {
      if (res && res.ok) {
        if (res.spreadsheetConfigured === false) {
          badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200";
          badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500"></span> Backend aktif, SPREADSHEET_ID belum diisi';
        } else {
          badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200";
          badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Terhubung ke Server Database';
        }
      } else {
        badge.className = "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200";
        badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-rose-500"></span> Backend tidak dapat dijangkau';
      }
    });
  });

  // Pengendali Sidebar Mobile, Judul Halaman Dinamis & Pencarian Cepat Topbar (Mint Frost UI)
  document.addEventListener("DOMContentLoaded", function () {
    var sidebar = document.getElementById("appSidebar");
    var backdrop = document.getElementById("mobileSidebarBackdrop");
    var openBtn = document.getElementById("openSidebarBtn");
    var closeBtn = document.getElementById("closeSidebarBtn");
    var pageTitle = document.getElementById("pageTitleDisplay");
    var quickSearch = document.getElementById("globalQuickSearch");

    function openSidebar() {
      if (!sidebar || !backdrop) return;
      sidebar.classList.remove("-translate-x-full");
      backdrop.classList.remove("hidden");
    }

    function closeSidebar() {
      if (!sidebar || !backdrop) return;
      sidebar.classList.add("-translate-x-full");
      backdrop.classList.add("hidden");
    }

    if (openBtn) openBtn.addEventListener("click", openSidebar);
    if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
    if (backdrop) backdrop.addEventListener("click", closeSidebar);

    var tabTitles = {
      tabDashboardBtn: { title: "Dashboard", viewId: "viewDashboard" },
      tabArusKasBtn: { title: "Arus Kas Kegiatan", viewId: "viewArusKas" },
      tabSPBtn: { title: "Simpan Pinjam", viewId: "viewSimpanPinjam" },
      tabIuranBtn: { title: "Iuran & Wajib", viewId: "viewIuranWajib" },
      tabAmalBtn: { title: "Amal", viewId: "viewAmal" },
      tabBpjsBtn: { title: "BPJS Ketenagakerjaan", viewId: "viewBpjs" },
      tabSewaRukoBtn: { title: "Sewa Ruko", viewId: "viewSewaRuko" },
      tabRekapBtn: { title: "Rekap Keuangan", viewId: "viewRekap" },
      tabSettingBtn: { title: "Setting Master Data", viewId: "viewSetting" }
    };

    // ==================== ENGINE ANIMASI ANGKA & GRAFIK BERJALAN MAJU ====================
    var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var activeFrames = new WeakMap();

    var VIEW_METRIC_IDS = {
      viewDashboard: ["dashTotalKonsolidasi", "dashKpiAkas", "dashKpiSP", "dashKpiAmalBpjs", "dashKpiRuko", "dashKpiTunggakan"],
      viewArusKas: ["totalSaldo", "totalPemasukan", "totalPengeluaran", "akasTotalCount", "akasRasioKeluar"],
      viewSimpanPinjam: ["totalSimpanan", "totalPinjaman", "saldoNettoSP"],
      viewIuranWajib: ["iuKpiTotal", "iuKpiBayar", "iuKpiSisa"],
      viewAmal: ["totalPemasukanAmal", "totalPengeluaranAmal", "saldoNettoAmal"],
      viewBpjs: ["totalPemasukanBpjs", "totalPengeluaranBpjs", "saldoNettoBpjs"],
      viewSewaRuko: ["totalPenerimaanSewaRuko", "totalKasTunaiSewaRuko", "totalDisetorBankSewaRuko", "totalTunggakanSewaRuko"],
      viewSetting: ["setKpiAnggota", "setKpiTotalBulan", "setKpiBpjs", "setKpiTabAmal"],
      viewRekap: [
        "rekapTotalSaldo",
        "rekapMskAkas", "rekapKlrAkas", "rekapSaldoAkas",
        "rekapMskSP", "rekapKlrSP", "rekapSaldoSP",
        "rekapMskAmal", "rekapKlrAmal", "rekapSaldoAmal",
        "rekapMskBpjs", "rekapKlrBpjs", "rekapSaldoBpjs",
        "rekapMskSewaRuko", "rekapKlrSewaRuko", "rekapSaldoSewaRuko",
        "rekapTunggakanIuran"
      ]
    };

    function parseMetricText(str) {
      var raw = String(str || "").trim();
      if (!raw || raw === "-") return null;

      var isNegative = raw.indexOf("-") !== -1;
      var isPercent = raw.indexOf("%") !== -1;
      var isRupiah = /rp/i.test(raw);
      var digits = raw.replace(/[^0-9]/g, "");
      if (!digits) return null;

      var num = parseInt(digits, 10);
      if (isNaN(num)) return null;
      if (isNegative) num = -num;

      return { value: num, isRupiah: isRupiah, isPercent: isPercent, raw: raw };
    }

    function formatAnimatedMetric(val, meta) {
      var rounded = Math.round(val);
      if (meta.isPercent) {
        return rounded + "%";
      }
      if (meta.isRupiah) {
        var absStr = Math.abs(rounded).toLocaleString("id-ID");
        return (rounded < 0 ? "-Rp " : "Rp ") + absStr;
      }
      return rounded.toLocaleString("id-ID");
    }

    function animateNumberElement(el, durationMs) {
      if (!el) return;
      var prevFrame = activeFrames.get(el);
      if (prevFrame) cancelAnimationFrame(prevFrame);

      // Ambil nilai target asli (jika sedang animasi sebelumnya, pakai dataset.finalMetric agar tidak kepotong!)
      var currentText = el.getAttribute("data-animating") === "1" && el.getAttribute("data-final-metric")
        ? el.getAttribute("data-final-metric")
        : (el.textContent || "").trim();

      var meta = parseMetricText(currentText);
      if (!meta || meta.value === 0 || prefersReducedMotion) {
        el.removeAttribute("data-animating");
        return;
      }

      el.setAttribute("data-final-metric", currentText);
      el.setAttribute("data-animating", "1");

      var startTime = performance.now();
      var dur = durationMs || 720;

      function tick(now) {
        var progress = Math.min(1, (now - startTime) / dur);
        var eased = 1 - Math.pow(1 - progress, 3); // Ease-out cubic lembut
        var currentVal = meta.value * eased;

        if (progress < 1) {
          el.textContent = formatAnimatedMetric(currentVal, meta);
          var raf = requestAnimationFrame(tick);
          activeFrames.set(el, raf);
        } else {
          el.textContent = currentText;
          el.removeAttribute("data-animating");
          activeFrames.delete(el);
        }
      }

      el.textContent = formatAnimatedMetric(0, meta);
      var firstRaf = requestAnimationFrame(tick);
      activeFrames.set(el, firstRaf);
    }

    function replayChartBars(viewEl) {
      if (!viewEl || prefersReducedMotion) return;
      var rects = viewEl.querySelectorAll(".akas-bar-rect");
      if (!rects || rects.length === 0) return;
      rects.forEach(function (rect) {
        rect.style.animation = "none";
      });
      // Force reflow agar animasi tumbuh grafik berjalan ulang dengan mulus
      void viewEl.offsetWidth;
      rects.forEach(function (rect) {
        rect.style.animation = "";
      });
    }

    function triggerViewEntrance(viewId) {
      var viewEl = viewId ? document.getElementById(viewId) : document.querySelector("main > div.block");
      if (!viewEl) return;

      // 1. Replay animasi lembut tab & kartu stagger
      viewEl.classList.remove("tab-enter-active");
      void viewEl.offsetWidth;
      viewEl.classList.add("tab-enter-active");

      // 2. Animasi angka berjalan maju dari 0 -> nilai akhir
      var metricIds = VIEW_METRIC_IDS[viewEl.id] || [];
      metricIds.forEach(function (mId, idx) {
        var el = document.getElementById(mId);
        if (el) {
          // Sedikit stagger agar terasa hidup & mewah
          setTimeout(function () {
            animateNumberElement(el, 680 + Math.min(idx * 45, 220));
          }, Math.min(idx * 35, 180));
        }
      });

      // 3. Replay grafik batang bertumbuh dari kiri ke kanan
      replayChartBars(viewEl);
    }

    window.MotionUI = {
      animateView: triggerViewEntrance,
      animateNumber: animateNumberElement
    };

    function resetQuickSearchFilter() {
      if (quickSearch) quickSearch.value = "";
      document.querySelectorAll("main tbody tr[data-quick-hidden='1']").forEach(function (tr) {
        tr.style.display = "";
        tr.removeAttribute("data-quick-hidden");
      });
    }

    Object.keys(tabTitles).forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("click", function () {
        var cfg = tabTitles[id];
        if (pageTitle) {
          pageTitle.textContent = cfg.title;
          pageTitle.classList.remove("title-glide-active");
          void pageTitle.offsetWidth;
          pageTitle.classList.add("title-glide-active");
        }
        resetQuickSearchFilter();
        closeSidebar();
        // Jalankan animasi tab + angka count-up + grafik tepat setelah tab ditampilkan
        requestAnimationFrame(function () {
          triggerViewEntrance(cfg.viewId);
        });
        syncMobileActiveStates(id, cfg.title);
      });
    });

    // ==================== PENGENDALI MODE HP ALA JCONNECT ====================
    var activeMobileTabId = "tabDashboardBtn";

    // Sapaan waktu otomatis (Pagi / Siang / Sore / Malam)
    var mGreet = document.getElementById("mGreetingText");
    if (mGreet) {
      var h = new Date().getHours();
      var greet = h < 11 ? "Selamat Pagi," : h < 15 ? "Selamat Siang," : h < 19 ? "Selamat Sore," : "Selamat Malam,";
      mGreet.textContent = greet;
    }

    function syncMobileActiveStates(tabBtnId, title) {
      activeMobileTabId = tabBtnId;
      var secLbl = document.getElementById("mActiveSectionLabel");
      if (secLbl && title) secLbl.textContent = title;

      document.querySelectorAll("[data-m-tab]").forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-m-tab") === tabBtnId);
      });
      document.querySelectorAll("[data-m-nav]").forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-m-nav") === tabBtnId);
      });
    }

    function activateTabFromMobile(tabBtnId, scrollToContent) {
      var targetBtn = document.getElementById(tabBtnId);
      if (targetBtn) targetBtn.click();
      if (scrollToContent) {
        var secLbl = document.getElementById("mActiveSectionLabel");
        if (secLbl) {
          setTimeout(function () {
            secLbl.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 80);
        }
      }
    }

    document.querySelectorAll("[data-m-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateTabFromMobile(btn.getAttribute("data-m-tab"), true);
      });
    });

    document.querySelectorAll("[data-m-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateTabFromMobile(btn.getAttribute("data-m-jump"), true);
      });
    });

    document.querySelectorAll("[data-m-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tId = btn.getAttribute("data-m-nav");
        activateTabFromMobile(tId, tId !== "tabDashboardBtn");
        if (tId === "tabDashboardBtn") {
          var mainScroll = document.getElementById("appMainScroll");
          if (mainScroll) mainScroll.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });

    // Tombol Lipat / Buka Hub JConnect di HP
    var mToggleHubBtn = document.getElementById("mToggleHubBtn");
    var mHubBody = document.getElementById("mHubBody");
    if (mToggleHubBtn && mHubBody) {
      mToggleHubBtn.addEventListener("click", function () {
        var hidden = mHubBody.classList.toggle("hidden");
        mToggleHubBtn.textContent = hidden ? "Menu HP ▾" : "Ringkas ▴";
      });
    }

    // Tombol Logout & Reset Cepat di HP
    var mLogoutBtn = document.getElementById("mLogoutBtn");
    if (mLogoutBtn) {
      mLogoutBtn.addEventListener("click", function () {
        var realBtn = document.getElementById("btnLogout");
        if (realBtn) realBtn.click();
      });
    }
    var mResetQuickBtn = document.getElementById("mResetQuickBtn");
    if (mResetQuickBtn) {
      mResetQuickBtn.addEventListener("click", function () {
        var realBtn = document.getElementById("resetDataBtn");
        if (realBtn) realBtn.click();
      });
    }

    // Tombol Tengah Melayang (FAB) & Tombol "+ Catat Baru" -> buka form input sesuai tab aktif!
    function triggerActiveTabAddModal() {
      var mapAddBtn = {
        tabDashboardBtn: "bukaFormBtn",
        tabArusKasBtn: "bukaFormBtn",
        tabSPBtn: "bukaFormSPBtn",
        tabIuranBtn: "bukaFormIuranBtn",
        tabAmalBtn: "bukaFormAmalBtn",
        tabBpjsBtn: "bukaFormBpjsBtn",
        tabSewaRukoBtn: "bukaFormSewaRukoBtn",
        tabRekapBtn: "bukaFormBtn",
        tabSettingBtn: "setFocusFormBtn"
      };
      if (activeMobileTabId === "tabSettingBtn") {
        var panelKeg = document.getElementById("panelSettingKegiatan");
        var isKegActive = panelKeg && !panelKeg.classList.contains("hidden");
        var targetBtn = document.getElementById(isKegActive ? "setTambahKegiatanBtn" : "setFocusFormBtn");
        if (targetBtn) targetBtn.click();
        return;
      }
      var addId = mapAddBtn[activeMobileTabId] || "bukaFormBtn";
      var addBtn = document.getElementById(addId);
      if (addBtn) addBtn.click();
    }

    var mCenterFabBtn = document.getElementById("mCenterFabBtn");
    if (mCenterFabBtn) mCenterFabBtn.addEventListener("click", triggerActiveTabAddModal);

    var mQuickAddBannerBtn = document.getElementById("mQuickAddBannerBtn");
    if (mQuickAddBannerBtn) mQuickAddBannerBtn.addEventListener("click", triggerActiveTabAddModal);

    // Sinkronisasi Live Angka Saldo Kartu JConnect HP dari KPI utama
    var mirrorPairs = [
      ["rekapTotalSaldo", "mHeroTotalSaldo"],
      ["totalSaldo", "mHeroArusKas"],
      ["totalSaldo", "mCardArusKas"],
      ["saldoNettoSP", "mCardSP"],
      ["totalPenerimaanSewaRuko", "mCardRuko"],
      ["saldoNettoAmal", "mCardAmal"]
    ];

    function syncMobileMirrorValues() {
      mirrorPairs.forEach(function (pair) {
        var src = document.getElementById(pair[0]);
        var dst = document.getElementById(pair[1]);
        if (!src || !dst) return;
        // Ambil final metric agar tidak menampilkan angka tengah saat animasi
        var txt = (src.getAttribute("data-animating") === "1" && src.getAttribute("data-final-metric"))
          ? src.getAttribute("data-final-metric")
          : (src.textContent || "Rp 0").trim();
        if (dst.textContent !== txt) dst.textContent = txt;
      });
    }

    if (typeof MutationObserver !== "undefined") {
      var observedSrcs = {};
      mirrorPairs.forEach(function (pair) {
        if (observedSrcs[pair[0]]) return;
        observedSrcs[pair[0]] = true;
        var src = document.getElementById(pair[0]);
        if (!src) return;
        var mo = new MutationObserver(syncMobileMirrorValues);
        mo.observe(src, { childList: true, characterData: true, subtree: true });
      });
    }
    syncMobileMirrorValues();

    if (quickSearch) {
      quickSearch.addEventListener("input", function () {
        var q = String(quickSearch.value || "").trim().toLowerCase();
        var activeView = document.querySelector("main > div.block");
        if (!activeView) return;
        var rows = activeView.querySelectorAll("tbody tr");
        rows.forEach(function (tr) {
          if (!q) {
            if (tr.getAttribute("data-quick-hidden") === "1") {
              tr.style.display = "";
              tr.removeAttribute("data-quick-hidden");
            }
            return;
          }
          var txt = (tr.textContent || "").toLowerCase();
          if (txt.indexOf(q) === -1) {
            tr.style.display = "none";
            tr.setAttribute("data-quick-hidden", "1");
          } else if (tr.getAttribute("data-quick-hidden") === "1") {
            tr.style.display = "";
            tr.removeAttribute("data-quick-hidden");
          }
        });
      });
    }
  });
})();
