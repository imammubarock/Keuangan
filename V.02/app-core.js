        lucide.createIcons();

        let transaksiData = [];
        let kegiatanData = [];
        let kegiatanByYearData = [];
        let usersData = [];
        let siskeudesKegCache = [];
        let transaksiSPData = [];
        let anggotaData = [];
        let anggotaConfigData = [];
        let iuranData = [];
        let amalData = [];
        let bpjsData = [];
        let sewaRukoData = [];
        let denahRukoData = [];
        let riwayatBayarRukoData = [];
        let riwayatSetorRukoData = [];
        let isModeKelolaUnit = false;
        let activeDenahFilter = 'semua';
        let activeRiwayatRukoId = null;

        let tomSelectKegiatan = null;
        let tomSelectFilterKegiatan = null;
        let tomSelectAnggota = null;
        let tomSelectAnggotaIuran = null;

        const STORAGE_KEY = 'ARUS_KAS_DATA';
        const KEGIATAN_DB_KEY = 'ARUS_KAS_KEGIATAN_DB';
        const KEGIATAN_BY_YEAR_DB_KEY = 'ARUS_KAS_KEGIATAN_BY_YEAR_DB';
        const STORAGE_USERS_KEY = 'ARUS_KAS_USERS_DB';
        const STORAGE_SP_KEY = 'ARUS_KAS_SP_DATA';
        const ANGGOTA_DB_KEY = 'ARUS_KAS_ANGGOTA_DB';
        const ANGGOTA_CONFIG_DB_KEY = 'ARUS_KAS_ANGGOTA_CONFIG_DB';
        const STORAGE_IURAN_KEY = 'ARUS_KAS_IURAN_DATA';
        const STORAGE_AMAL_KEY = 'ARUS_KAS_AMAL_DATA';
        const STORAGE_BPJS_KEY = 'ARUS_KAS_BPJS_DATA';
        const STORAGE_SEWA_RUKO_KEY = 'ARUS_KAS_SEWA_RUKO_DATA';
        const STORAGE_DENAH_RUKO_KEY = 'ARUS_KAS_DENAH_RUKO_DATA';
        const STORAGE_RIWAYAT_BAYAR_RUKO_KEY = 'ARUS_KAS_RIWAYAT_BAYAR_RUKO_DATA';
        const STORAGE_RIWAYAT_SETOR_RUKO_KEY = 'ARUS_KAS_RIWAYAT_SETOR_RUKO_DATA';
        const STORAGE_DENAH_SIZE_KEY = 'ARUS_KAS_DENAH_SIZE_PRESET';

        const DENAH_SIZE_PRESETS = {
            kompak: { w: 105, h: 72, gap: 14, label: 'Kompak' },
            sedang: { w: 130, h: 88, gap: 16, label: 'Sedang' },
            besar: { w: 155, h: 108, gap: 18, label: 'Besar' }
        };
        let currentDenahSize = localStorage.getItem(STORAGE_DENAH_SIZE_KEY) || 'kompak';

        const DEFAULT_DENAH_RUKO = [
            { id: "RUKO-01", kode: "R-01", namaUnit: "Ruko 01", x: 20, y: 20, w: 105, h: 72 },
            { id: "RUKO-02", kode: "R-02", namaUnit: "Ruko 02", x: 140, y: 20, w: 105, h: 72 },
            { id: "RUKO-03", kode: "R-03", namaUnit: "Ruko 03", x: 260, y: 20, w: 105, h: 72 },
            { id: "RUKO-04", kode: "R-04", namaUnit: "Ruko 04", x: 380, y: 20, w: 105, h: 72 },
            { id: "RUKO-05", kode: "R-05", namaUnit: "Ruko 05", x: 500, y: 20, w: 105, h: 72 },
            { id: "RUKO-06", kode: "R-06", namaUnit: "Ruko 06", x: 620, y: 20, w: 105, h: 72 },
            { id: "RUKO-07", kode: "R-07", namaUnit: "Ruko 07", x: 740, y: 20, w: 105, h: 72 },
            { id: "RUKO-08", kode: "R-08", namaUnit: "Ruko 08", x: 860, y: 20, w: 105, h: 72 }
        ];

        // DOM Elements for Tabs
        const tabDashboardBtn = document.getElementById('tabDashboardBtn');
        const tabArusKasBtn = document.getElementById('tabArusKasBtn');
        const tabSPBtn = document.getElementById('tabSPBtn');
        const tabIuranBtn = document.getElementById('tabIuranBtn');
        const tabAmalBtn = document.getElementById('tabAmalBtn');
        const tabBpjsBtn = document.getElementById('tabBpjsBtn');
        const tabSewaRukoBtn = document.getElementById('tabSewaRukoBtn');
        const tabRekapBtn = document.getElementById('tabRekapBtn');
        const tabSettingBtn = document.getElementById('tabSettingBtn');

        const viewDashboard = document.getElementById('viewDashboard');
        const viewArusKas = document.getElementById('viewArusKas');
        const viewSimpanPinjam = document.getElementById('viewSimpanPinjam');
        const viewIuranWajib = document.getElementById('viewIuranWajib');
        const viewAmal = document.getElementById('viewAmal');
        const viewBpjs = document.getElementById('viewBpjs');
        const viewSewaRuko = document.getElementById('viewSewaRuko');
        const viewRekap = document.getElementById('viewRekap');
        const viewSetting = document.getElementById('viewSetting');

        function resetTabs() {
            [tabDashboardBtn, tabArusKasBtn, tabSPBtn, tabIuranBtn, tabAmalBtn, tabBpjsBtn, tabSewaRukoBtn, tabRekapBtn, tabSettingBtn].forEach(btn => {
                if (btn) btn.className = 'py-3 px-5 border-b-2 border-transparent text-gray-500 hover:text-gray-800 font-medium text-sm transition-colors whitespace-nowrap outline-none';
            });
            [viewDashboard, viewArusKas, viewSimpanPinjam, viewIuranWajib, viewAmal, viewBpjs, viewSewaRuko, viewRekap, viewSetting].forEach(view => {
                if (view) { view.classList.add('hidden'); view.classList.remove('block'); }
            });
        }

        if (tabDashboardBtn) {
            tabDashboardBtn.addEventListener('click', () => {
                resetTabs();
                tabDashboardBtn.className = 'py-3 px-5 border-b-2 border-blue-600 text-blue-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
                if (viewDashboard) { viewDashboard.classList.remove('hidden'); viewDashboard.classList.add('block'); }
                if (typeof updateUIDashboard === 'function') updateUIDashboard();
            });
        }

        tabArusKasBtn.addEventListener('click', () => {
            resetTabs();
            tabArusKasBtn.className = 'py-3 px-5 border-b-2 border-blue-600 text-blue-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewArusKas.classList.remove('hidden'); viewArusKas.classList.add('block');
        });

        tabSPBtn.addEventListener('click', () => {
            resetTabs();
            tabSPBtn.className = 'py-3 px-5 border-b-2 border-blue-600 text-blue-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewSimpanPinjam.classList.remove('hidden'); viewSimpanPinjam.classList.add('block');
        });

        tabIuranBtn.addEventListener('click', () => {
            resetTabs();
            tabIuranBtn.className = 'py-3 px-5 border-b-2 border-yellow-500 text-yellow-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewIuranWajib.classList.remove('hidden'); viewIuranWajib.classList.add('block');
        });

        tabAmalBtn.addEventListener('click', () => {
            resetTabs();
            tabAmalBtn.className = 'py-3 px-5 border-b-2 border-red-500 text-red-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewAmal.classList.remove('hidden'); viewAmal.classList.add('block');
        });

        tabBpjsBtn.addEventListener('click', () => {
            resetTabs();
            tabBpjsBtn.className = 'py-3 px-5 border-b-2 border-indigo-500 text-indigo-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewBpjs.classList.remove('hidden'); viewBpjs.classList.add('block');
        });

        tabSewaRukoBtn.addEventListener('click', () => {
            resetTabs();
            tabSewaRukoBtn.className = 'py-3 px-5 border-b-2 border-amber-500 text-amber-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewSewaRuko.classList.remove('hidden'); viewSewaRuko.classList.add('block');
            updateSizeButtonsUI();
            renderDenahRuko();
            updateUISewaRuko();
        });

        tabRekapBtn.addEventListener('click', () => {
            resetTabs();
            tabRekapBtn.className = 'py-3 px-5 border-b-2 border-indigo-600 text-indigo-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
            viewRekap.classList.remove('hidden'); viewRekap.classList.add('block');
            updateUIRekap();
        });

        if (tabSettingBtn) {
            tabSettingBtn.addEventListener('click', () => {
                resetTabs();
                tabSettingBtn.className = 'py-3 px-5 border-b-2 border-emerald-600 text-emerald-600 font-semibold text-sm transition-colors whitespace-nowrap outline-none';
                viewSetting.classList.remove('hidden'); viewSetting.classList.add('block');
                updateUISetting();
            });
        }

        function formatRupiah(angka) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka); }
        function formatTanggalSingkat(d) { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
        function generateId() { return Date.now().toString(36) + Math.random().toString(36).substr(2); }

        let _loadingTimer = null;
        let _loadingHideTimer = null;
        let _loadingProgress = 0;

        function setLoaderProgress_(val, subText) {
            _loadingProgress = Math.max(0, Math.min(100, Math.round(val)));
            const fill = document.getElementById('loadingProgressFill');
            const pct = document.getElementById('loadingPercentText');
            const sub = document.getElementById('loadingSubText');
            if (fill) fill.style.width = _loadingProgress + '%';
            if (pct) pct.textContent = _loadingProgress + '%';
            if (sub && subText) sub.textContent = subText;
        }

        function showLoading(subMsg) {
            const ov = document.getElementById('loadingOverlay');
            if (!ov) return;
            if (_loadingHideTimer) { clearTimeout(_loadingHideTimer); _loadingHideTimer = null; }
            if (_loadingTimer) { clearInterval(_loadingTimer); _loadingTimer = null; }

            ov.classList.remove('hidden');
            ov.style.opacity = '1';
            setLoaderProgress_(10, subMsg || 'Menyinkronkan data keuangan desa...');

            _loadingTimer = setInterval(() => {
                if (_loadingProgress < 45) {
                    setLoaderProgress_(_loadingProgress + 9, 'Mengirim permintaan ke server...');
                } else if (_loadingProgress < 75) {
                    setLoaderProgress_(_loadingProgress + 5, 'Memuat data dari Google Sheets...');
                } else if (_loadingProgress < 92) {
                    setLoaderProgress_(_loadingProgress + 2, 'Menyiapkan tampilan...');
                }
            }, 180);
        }

        function hideLoading() {
            const ov = document.getElementById('loadingOverlay');
            if (!ov) return;
            if (_loadingTimer) { clearInterval(_loadingTimer); _loadingTimer = null; }
            if (ov.classList.contains('hidden')) return;

            setLoaderProgress_(100, 'Terhubung ke database');
            _loadingHideTimer = setTimeout(() => {
                ov.style.opacity = '0';
                _loadingHideTimer = setTimeout(() => {
                    ov.classList.add('hidden');
                    ov.style.opacity = '';
                    setLoaderProgress_(0);
                }, 220);
            }, 180);
        }

        function showToast(msg, type = 'success') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            const bgClass = type === 'success' ? 'border-green-500' : (type === 'error' ? 'border-red-500' : 'border-blue-500');
            const iconClass = type === 'success' ? 'text-green-500' : (type === 'error' ? 'text-red-500' : 'text-blue-500');
            const iconName = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-circle' : 'info');

            toast.className = `bg-white border-l-4 ${bgClass} shadow-lg rounded-r-lg px-4 py-3 flex items-center gap-3 toast-enter pointer-events-auto w-72`;
            toast.innerHTML = `<i data-lucide="${iconName}" class="w-5 h-5 ${iconClass}"></i><span class="text-sm font-medium text-gray-800">${msg}</span>`;

            container.appendChild(toast);
            lucide.createIcons({ root: toast });
            setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
        }

        const isGAS = typeof google !== 'undefined' && google.script;
        const API = {
            init: function (cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => {
                            hideLoading();
                            try {
                                const d = typeof res === 'string' ? JSON.parse(res) : res;
                                const denah = d.denahRuko || [];
                                const preset = DENAH_SIZE_PRESETS[currentDenahSize] || DENAH_SIZE_PRESETS.kompak;
                                denah.forEach(u => {
                                    if (u.w === 150 && u.h === 110) {
                                        u.w = preset.w;
                                        u.h = preset.h;
                                    }
                                });
                                cb(d.transaksi, d.kegiatan, d.transaksiSP || [], d.anggota || [], d.iuran || [], d.amal || [], d.bpjs || [], d.sewaRuko || [], denah, d.riwayatBayarRuko || [], d.riwayatSetorRuko || [], d.anggotaConfig || [], d.kwitansiConfig || null, d.customYears || [], d.kegiatanByYear || null, d.users || []);
                            } catch (e) {
                                console.error('Parse init error:', e);
                                showToast('Format data awal tidak valid', 'error');
                            }
                        })
                        .withFailureHandler(err => {
                            hideLoading();
                            showToast('Gagal memuat data: ' + (err.message || err), 'error');
                        })
                        .getInitialData();
                } else {
                    const t = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
                    const k = JSON.parse(localStorage.getItem(KEGIATAN_DB_KEY) || '["Operasional Kantor", "Rapat Rutin", "Konsumsi"]').filter(x => String(x || '').trim().toLowerCase() !== 'pencairan');
                    const sp = JSON.parse(localStorage.getItem(STORAGE_SP_KEY) || '[]');
                    const a = JSON.parse(localStorage.getItem(ANGGOTA_DB_KEY) || '["H. BONIRAN", "MUHKLISIN"]');
                    const iu = JSON.parse(localStorage.getItem(STORAGE_IURAN_KEY) || '[]');
                    const am = JSON.parse(localStorage.getItem(STORAGE_AMAL_KEY) || '[]');
                    const bp = JSON.parse(localStorage.getItem(STORAGE_BPJS_KEY) || '[]');
                    const sr = JSON.parse(localStorage.getItem(STORAGE_SEWA_RUKO_KEY) || '[]');
                    let dr = JSON.parse(localStorage.getItem(STORAGE_DENAH_RUKO_KEY) || '[]');
                    if (!dr || dr.length === 0) {
                        dr = DEFAULT_DENAH_RUKO;
                        localStorage.setItem(STORAGE_DENAH_RUKO_KEY, JSON.stringify(dr));
                    } else {
                        const preset = DENAH_SIZE_PRESETS[currentDenahSize] || DENAH_SIZE_PRESETS.kompak;
                        dr.forEach(u => {
                            if (u.w === 150 && u.h === 110) {
                                u.w = preset.w;
                                u.h = preset.h;
                            }
                        });
                    }
                    let rbr = JSON.parse(localStorage.getItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY) || '[]');
                    let rsr = JSON.parse(localStorage.getItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY) || '[]');

                    // Auto-seed untuk data lama jika belum memiliki riwayat
                    const bMap = {}; rbr.forEach(b => bMap[b.sewaRukoId] = true);
                    const sMap = {}; rsr.forEach(s => sMap[s.sewaRukoId] = true);
                    sr.forEach(t => {
                        if (t.dibayar > 0 && !bMap[t.id]) {
                            rbr.push({ id: 'BR-' + t.id.substr(0, 8), sewaRukoId: t.id, noRuko: t.noRuko, tanggal: t.tglBayar, jumlah: t.dibayar, keterangan: 'Pembayaran Awal Kontrak', penerima: 'Kasir / Bendahara', timestamp: t.timestamp || new Date().toISOString() });
                        }
                        if (t.jmlSetor > 0 && !sMap[t.id]) {
                            rsr.push({ id: 'SB-' + t.id.substr(0, 8), sewaRukoId: t.id, noRuko: t.noRuko, tanggal: t.tglSetor || t.tglBayar, bankTujuan: t.bankTujuan || 'Bank Jateng - Kas Desa', noBukti: t.noBuktiSetor || '-', jumlah: t.jmlSetor, keterangan: 'Setoran Kas ke Bank', timestamp: t.timestamp || new Date().toISOString() });
                        }
                    });
                    localStorage.setItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY, JSON.stringify(rbr));
                    localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(rsr));

                    const ac = JSON.parse(localStorage.getItem(ANGGOTA_CONFIG_DB_KEY) || '[]');
                    transaksiData = t; kegiatanData = k; transaksiSPData = sp; anggotaData = a; anggotaConfigData = ac; iuranData = iu; amalData = am; bpjsData = bp; sewaRukoData = sr; denahRukoData = dr; riwayatBayarRukoData = rbr; riwayatSetorRukoData = rsr;
                    syncAllLocalLinked();

                    const kByY = JSON.parse(localStorage.getItem(KEGIATAN_BY_YEAR_DB_KEY) || 'null');
                    let localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || 'null');
                    if (!Array.isArray(localUsers) || localUsers.length === 0) {
                        localUsers = [{ username: 'admin', password: 'admin123', nama: 'Administrator Desa', role: 'Admin' }];
                        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(localUsers));
                    }
                    const safeUsers = localUsers.map(u => ({ username: u.username, nama: u.nama || u.username, role: u.role || 'Admin' }));
                    cb(transaksiData, kegiatanData, transaksiSPData, anggotaData, iuranData, amalData, bpjsData, sewaRukoData, denahRukoData, riwayatBayarRukoData, riwayatSetorRukoData, anggotaConfigData, null, customYearsList, kByY, safeUsers);
                }
            },
            saveTx: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveTransaksi(data); } else { transaksiData.push(data); localStorage.setItem(STORAGE_KEY, JSON.stringify(transaksiData)); cb(); } },
            updateTx: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateTransaksi(data); } else { const idx = transaksiData.findIndex(t => t.id === data.id); if (idx > -1) transaksiData[idx] = data; localStorage.setItem(STORAGE_KEY, JSON.stringify(transaksiData)); cb(); } },
            delTx: function (id, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteTransaksi(id); } else { transaksiData = transaksiData.filter(t => t.id !== id); localStorage.setItem(STORAGE_KEY, JSON.stringify(transaksiData)); cb(); } },
            addKeg: function (nama, tahun, cb) {
                if (typeof tahun === 'function') { cb = tahun; tahun = getActiveKegiatanYear(); }
                const thn = String(tahun || getActiveKegiatanYear());
                if (isGAS) {
                    showLoading('Menambahkan kegiatan...');
                    google.script.run.withSuccessHandler(() => { hideLoading(); cb(); }).addKegiatan(nama, thn);
                } else {
                    if (!kegiatanByYearData.some(x => x.nama.toLowerCase() === String(nama).toLowerCase() && x.tahun === thn)) {
                        kegiatanByYearData.push({ nama: String(nama).trim(), tahun: thn });
                    }
                    kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                    localStorage.setItem(KEGIATAN_BY_YEAR_DB_KEY, JSON.stringify(kegiatanByYearData));
                    localStorage.setItem(KEGIATAN_DB_KEY, JSON.stringify(kegiatanData));
                    cb();
                }
            },
            saveKegiatan: function (payload, cb) {
                const thn = String((payload && payload.tahun) || getActiveKegiatanYear());
                const req = Object.assign({}, payload, { tahun: thn });
                if (isGAS) {
                    showLoading('Menyimpan data kegiatan...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menyimpan kegiatan: ' + (err.message || err), 'error'); })
                        .saveKegiatan(req);
                } else {
                    const cleanNama = String(req.nama || '').trim();
                    const oldNama = String(req.oldNama || '').trim();
                    const dup = kegiatanByYearData.find(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === cleanNama.toLowerCase() && (!oldNama || String(k.nama || '').trim().toLowerCase() !== oldNama.toLowerCase()));
                    if (dup) return cb({ success: false, error: `Kegiatan "${cleanNama}" sudah ada di daftar tahun ${thn}.` });
                    if (oldNama) {
                        const idx = kegiatanByYearData.findIndex(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === oldNama.toLowerCase());
                        if (idx > -1) kegiatanByYearData[idx].nama = cleanNama; else kegiatanByYearData.push({ nama: cleanNama, tahun: thn });
                    } else {
                        kegiatanByYearData.push({ nama: cleanNama, tahun: thn });
                    }
                    kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                    localStorage.setItem(KEGIATAN_BY_YEAR_DB_KEY, JSON.stringify(kegiatanByYearData));
                    localStorage.setItem(KEGIATAN_DB_KEY, JSON.stringify(kegiatanData));
                    cb({ success: true, nama: cleanNama, tahun: thn });
                }
            },
            delKegiatan: function (nama, tahun, cb) {
                if (typeof tahun === 'function') { cb = tahun; tahun = getActiveKegiatanYear(); }
                const thn = String(tahun || getActiveKegiatanYear());
                if (isGAS) {
                    showLoading('Menghapus kegiatan...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menghapus kegiatan: ' + (err.message || err), 'error'); })
                        .deleteKegiatan(nama, thn);
                } else {
                    const key = String(nama || '').trim().toLowerCase();
                    kegiatanByYearData = kegiatanByYearData.filter(k => !(k.tahun === thn && String(k.nama || '').trim().toLowerCase() === key));
                    kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                    localStorage.setItem(KEGIATAN_BY_YEAR_DB_KEY, JSON.stringify(kegiatanByYearData));
                    localStorage.setItem(KEGIATAN_DB_KEY, JSON.stringify(kegiatanData));
                    cb({ success: true });
                }
            },
            fetchSiskeudesKegiatan: function (tahun, cb) {
                const thn = String(tahun || getActiveKegiatanYear());
                if (isGAS) {
                    showLoading(`Mengambil kegiatan Siskeudes TA ${thn}...`);
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: false, error: 'Respon kosong' }); })
                        .withFailureHandler(err => { hideLoading(); cb({ success: false, error: err && err.message ? err.message : String(err) }); })
                        .fetchSiskeudesKegiatan(thn);
                } else {
                    cb({ success: false, error: 'Koneksi database Siskeudes hanya tersedia saat terhubung ke server Google Apps Script.' });
                }
            },
            importSiskeudesKegiatan: function (payload, cb) {
                const thn = String((payload && payload.tahun) || getActiveKegiatanYear());
                const items = (payload && Array.isArray(payload.items)) ? payload.items : [];
                if (isGAS) {
                    showLoading(`Mengimpor ${items.length} kegiatan ke TA ${thn}...`);
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true, addedNames: items, addedCount: items.length }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal mengimpor kegiatan: ' + (err.message || err), 'error'); })
                        .importSiskeudesKegiatan({ tahun: thn, items: items });
                } else {
                    const addedNames = [];
                    items.forEach(nm => {
                        const clean = String(nm || '').trim();
                        if (!clean) return;
                        if (!kegiatanByYearData.some(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === clean.toLowerCase())) {
                            kegiatanByYearData.push({ nama: clean, tahun: thn });
                            addedNames.push(clean);
                        }
                    });
                    kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                    localStorage.setItem(KEGIATAN_BY_YEAR_DB_KEY, JSON.stringify(kegiatanByYearData));
                    localStorage.setItem(KEGIATAN_DB_KEY, JSON.stringify(kegiatanData));
                    cb({ success: true, tahun: thn, addedCount: addedNames.length, skippedCount: items.length - addedNames.length, addedNames: addedNames });
                }
            },
            resetKas: function (cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).resetSemuaData(); } else { transaksiData = []; localStorage.setItem(STORAGE_KEY, "[]"); cb(); } },

            // Simpan Pinjam
            saveSP: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveTransaksiSP(data); } else { transaksiSPData.push(data); localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData)); cb(); } },
            updateSP: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateTransaksiSP(data); } else { const idx = transaksiSPData.findIndex(t => t.id === data.id); if (idx > -1) transaksiSPData[idx] = data; localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData)); cb(); } },
            delSP: function (id, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteTransaksiSP(id); } else { transaksiSPData = transaksiSPData.filter(t => t.id !== id); localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData)); cb(); } },

            addAng: function (nama, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).addAnggota(nama); } else { anggotaData.push(nama); localStorage.setItem(ANGGOTA_DB_KEY, JSON.stringify(anggotaData)); cb(); } },
            saveAnggotaConfig: function (payload, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menyimpan setting anggota: ' + (err.message || err), 'error'); })
                        .saveAnggotaConfig(payload);
                } else {
                    const cleanNama = String(payload.nama || '').trim();
                    const oldNama = String(payload.oldNama || '').trim();
                    const key = (oldNama || cleanNama).toLowerCase();
                    const idxA = anggotaData.findIndex(x => String(x || '').trim().toLowerCase() === key);
                    if (idxA > -1) anggotaData[idxA] = cleanNama; else anggotaData.push(cleanNama);

                    const item = { nama: cleanNama, bpjsBln: Number(payload.bpjsBln) || 0, tabBln: Number(payload.tabBln) || 0, amalBln: Number(payload.amalBln) || 0, configured: true };
                    const idxC = anggotaConfigData.findIndex(x => String(x.nama || '').trim().toLowerCase() === key);
                    if (idxC > -1) anggotaConfigData[idxC] = item; else anggotaConfigData.push(item);

                    localStorage.setItem(ANGGOTA_DB_KEY, JSON.stringify(anggotaData));
                    localStorage.setItem(ANGGOTA_CONFIG_DB_KEY, JSON.stringify(anggotaConfigData));
                    cb({ success: true, data: item });
                }
            },
            delAnggotaConfig: function (nama, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menghapus anggota: ' + (err.message || err), 'error'); })
                        .deleteAnggotaConfig(nama);
                } else {
                    const key = String(nama || '').trim().toLowerCase();
                    anggotaData = anggotaData.filter(x => String(x || '').trim().toLowerCase() !== key);
                    anggotaConfigData = anggotaConfigData.filter(x => String(x.nama || '').trim().toLowerCase() !== key);
                    localStorage.setItem(ANGGOTA_DB_KEY, JSON.stringify(anggotaData));
                    localStorage.setItem(ANGGOTA_CONFIG_DB_KEY, JSON.stringify(anggotaConfigData));
                    cb({ success: true });
                }
            },
            saveKwitansiConfig: function (payload, cb) {
                if (isGAS) {
                    showLoading('Menyimpan pengaturan kwitansi...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menyimpan setting kwitansi: ' + (err.message || err), 'error'); })
                        .saveKwitansiConfig(payload);
                } else {
                    cb({ success: true, data: payload });
                }
            },
            saveCustomYears: function (yearsArr, cb) {
                try { localStorage.setItem(STORAGE_CUSTOM_YEARS_KEY, JSON.stringify(yearsArr || [])); } catch (_) {}
                if (isGAS) {
                    showLoading('Menyimpan tahun anggaran...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); if (cb) cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menyimpan tahun anggaran: ' + (err.message || err), 'error'); })
                        .saveCustomYears(yearsArr || []);
                } else {
                    if (cb) cb({ success: true, customYears: yearsArr || [] });
                }
            },

            // Iuran
            saveIuran: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveIuran(data); } else { iuranData.push(data); localStorage.setItem(STORAGE_IURAN_KEY, JSON.stringify(iuranData)); syncLocalLinked(data); cb(); } },
            updateIuran: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateIuran(data); } else { const idx = iuranData.findIndex(t => t.id === data.id); if (idx > -1) iuranData[idx] = data; localStorage.setItem(STORAGE_IURAN_KEY, JSON.stringify(iuranData)); syncLocalLinked(data); cb(); } },
            delIuran: function (id, cb) {
                if (isGAS) {
                    showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteIuran(id);
                } else {
                    iuranData = iuranData.filter(t => t.id !== id);
                    localStorage.setItem(STORAGE_IURAN_KEY, JSON.stringify(iuranData));
                    transaksiSPData = transaksiSPData.filter(t => t.sourceId !== id); localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData));
                    amalData = amalData.filter(t => t.sourceId !== id); localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData));
                    bpjsData = bpjsData.filter(t => t.sourceId !== id); localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData));
                    cb();
                }
            },

            // Amal
            saveAmal: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveTransaksiAmal(data); } else { amalData.push(data); localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData)); cb(); } },
            updateAmal: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateTransaksiAmal(data); } else { const idx = amalData.findIndex(t => t.id === data.id); if (idx > -1) amalData[idx] = data; localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData)); cb(); } },
            delAmal: function (id, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteTransaksiAmal(id); } else { amalData = amalData.filter(t => t.id !== id); localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData)); cb(); } },

            // BPJS TK
            saveBpjs: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveTransaksiBpjs(data); } else { bpjsData.push(data); localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData)); cb(); } },
            updateBpjs: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateTransaksiBpjs(data); } else { const idx = bpjsData.findIndex(t => t.id === data.id); if (idx > -1) bpjsData[idx] = data; localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData)); cb(); } },
            delBpjs: function (id, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteTransaksiBpjs(id); } else { bpjsData = bpjsData.filter(t => t.id !== id); localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData)); cb(); } },

            // Sewa Ruko & Denah
            saveSewaRuko: function (data, cb) {
                if (isGAS) {
                    showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveTransaksiSewaRuko(data);
                } else {
                    sewaRukoData.push(data);
                    if (Number(data.dibayar) > 0) {
                        riwayatBayarRukoData.push({
                            id: 'BR-' + data.id.substr(0, 8),
                            sewaRukoId: data.id,
                            noRuko: data.noRuko,
                            tanggal: data.tglBayar,
                            jumlah: Number(data.dibayar),
                            keterangan: data.keterangan || 'Pembayaran Awal Kontrak',
                            penerima: 'Kasir / Bendahara',
                            timestamp: data.timestamp || new Date().toISOString()
                        });
                        localStorage.setItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY, JSON.stringify(riwayatBayarRukoData));
                    }
                    if (Number(data.jmlSetor) > 0) {
                        riwayatSetorRukoData.push({
                            id: 'SB-' + data.id.substr(0, 8),
                            sewaRukoId: data.id,
                            noRuko: data.noRuko,
                            tanggal: data.tglSetor || data.tglBayar,
                            bankTujuan: data.bankTujuan || 'Bank Jateng - Kas Desa',
                            noBukti: data.noBuktiSetor || '-',
                            jumlah: Number(data.jmlSetor),
                            keterangan: 'Setoran Awal ke Bank',
                            timestamp: data.timestamp || new Date().toISOString()
                        });
                        localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(riwayatSetorRukoData));
                    }
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    cb();
                }
            },
            updateSewaRuko: function (data, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).updateTransaksiSewaRuko(data); } else { const idx = sewaRukoData.findIndex(t => t.id === data.id); if (idx > -1) sewaRukoData[idx] = data; localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData)); cb(); } },
            delSewaRuko: function (id, cb) {
                if (isGAS) {
                    showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).deleteTransaksiSewaRuko(id);
                } else {
                    sewaRukoData = sewaRukoData.filter(t => t.id !== id);
                    riwayatBayarRukoData = riwayatBayarRukoData.filter(b => b.sewaRukoId !== id);
                    riwayatSetorRukoData = riwayatSetorRukoData.filter(s => s.sewaRukoId !== id);
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    localStorage.setItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY, JSON.stringify(riwayatBayarRukoData));
                    localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(riwayatSetorRukoData));
                    cb();
                }
            },
            saveDenah: function (units, cb) { if (isGAS) { showLoading(); google.script.run.withSuccessHandler(() => { hideLoading(); cb() }).saveDenahRuko(units); } else { denahRukoData = units; localStorage.setItem(STORAGE_DENAH_RUKO_KEY, JSON.stringify(denahRukoData)); cb(); } },
            setorBankBatch: function (payload, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run.withSuccessHandler(() => { hideLoading(); cb(); }).setorBankSewaRukoBatch(payload);
                } else {
                    const idSet = new Set(payload.ids || []);
                    const tglSetor = payload.tglSetor || new Date().toISOString().split('T')[0];
                    const bankTujuan = payload.bankTujuan || 'Bank Jateng - Kas Desa';
                    const noBuktiSetor = payload.noBuktiSetor || '';
                    const ts = new Date().toISOString();

                    sewaRukoData.forEach(t => {
                        if (idSet.has(t.id)) {
                            const dibayar = Number(t.dibayar) || 0;
                            const tarif = Number(t.tarifSewa) || 0;
                            const maxPlafon = Math.max(tarif, dibayar);
                            const prevSetor = Number(t.jmlSetor) || 0;
                            let newNominal = maxPlafon;
                            let setorSekarang = 0;
                            if (payload.itemTotals && payload.itemTotals[t.id] !== undefined) {
                                newNominal = Number(payload.itemTotals[t.id]);
                                setorSekarang = Math.max(0, newNominal - prevSetor);
                            } else if (payload.itemNominals && payload.itemNominals[t.id] !== undefined) {
                                setorSekarang = Number(payload.itemNominals[t.id]);
                                newNominal = prevSetor + setorSekarang;
                            } else if (payload.jmlSetor) {
                                newNominal = Number(payload.jmlSetor);
                                setorSekarang = Math.max(0, newNominal - prevSetor);
                            }
                            if (newNominal > maxPlafon) newNominal = maxPlafon;
                            t.statusSetor = newNominal >= maxPlafon ? "Setor Bank" : (newNominal > 0 ? "Setor Sebagian" : "Kas Tunai");
                            t.tglSetor = tglSetor;
                            t.bankTujuan = bankTujuan;
                            t.noBuktiSetor = noBuktiSetor;
                            t.jmlSetor = newNominal;

                            if (setorSekarang > 0) {
                                riwayatSetorRukoData.push({
                                    id: 'SB-' + generateId(),
                                    sewaRukoId: t.id,
                                    noRuko: t.noRuko,
                                    tanggal: tglSetor,
                                    bankTujuan: bankTujuan,
                                    noBukti: noBuktiSetor,
                                    jumlah: setorSekarang,
                                    keterangan: 'Setoran Kas ke Bank (Kolektif)',
                                    timestamp: ts
                                });
                            }
                        }
                    });
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(riwayatSetorRukoData));
                    cb();
                }
            },
            saveBayarRukoCicilan: function (payload, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? JSON.parse(res) : {}); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal simpan cicilan: ' + (err.message || err), 'error'); })
                        .saveBayarRukoCicilan(payload);
                } else {
                    riwayatBayarRukoData.push(payload);
                    const t = sewaRukoData.find(x => x.id === payload.sewaRukoId);
                    if (t) {
                        const allPayments = riwayatBayarRukoData.filter(b => b.sewaRukoId === payload.sewaRukoId);
                        const totalDibayar = allPayments.reduce((sum, b) => sum + (Number(b.jumlah) || 0), 0);
                        const tarif = Number(t.tarifSewa) || 0;
                        t.dibayar = totalDibayar;
                        t.sisaTagihan = Math.max(0, tarif - totalDibayar);
                        t.status = totalDibayar >= tarif ? 'Lunas' : (totalDibayar > 0 ? 'Cicilan' : 'Belum Bayar');
                    }
                    localStorage.setItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY, JSON.stringify(riwayatBayarRukoData));
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    cb({ success: true });
                }
            },
            delBayarRukoCicilan: function (id, sewaRukoId, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? JSON.parse(res) : {}); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal hapus cicilan: ' + (err.message || err), 'error'); })
                        .deleteBayarRukoCicilan(id, sewaRukoId);
                } else {
                    riwayatBayarRukoData = riwayatBayarRukoData.filter(b => b.id !== id);
                    const t = sewaRukoData.find(x => x.id === sewaRukoId);
                    if (t) {
                        const allPayments = riwayatBayarRukoData.filter(b => b.sewaRukoId === sewaRukoId);
                        const totalDibayar = allPayments.reduce((sum, b) => sum + (Number(b.jumlah) || 0), 0);
                        const tarif = Number(t.tarifSewa) || 0;
                        t.dibayar = totalDibayar;
                        t.sisaTagihan = Math.max(0, tarif - totalDibayar);
                        t.status = totalDibayar >= tarif ? 'Lunas' : (totalDibayar > 0 ? 'Cicilan' : 'Belum Bayar');
                    }
                    localStorage.setItem(STORAGE_RIWAYAT_BAYAR_RUKO_KEY, JSON.stringify(riwayatBayarRukoData));
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    cb({ success: true });
                }
            },
            saveSetorBankRukoTunggal: function (payload, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? JSON.parse(res) : {}); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal simpan setoran: ' + (err.message || err), 'error'); })
                        .saveSetorBankRukoTunggal(payload);
                } else {
                    riwayatSetorRukoData.push(payload);
                    const t = sewaRukoData.find(x => x.id === payload.sewaRukoId);
                    if (t) {
                        const allDeposits = riwayatSetorRukoData.filter(s => s.sewaRukoId === payload.sewaRukoId);
                        const totalDisetor = allDeposits.reduce((sum, s) => sum + (Number(s.jumlah) || 0), 0);
                        const tarif = Number(t.tarifSewa) || 0;
                        const dibayar = Number(t.dibayar) || 0;
                        const maxPlafon = Math.max(tarif, dibayar);
                        t.jmlSetor = totalDisetor;
                        t.statusSetor = totalDisetor >= maxPlafon && maxPlafon > 0 ? "Setor Bank" : (totalDisetor > 0 ? "Setor Sebagian" : "Kas Tunai");
                        t.tglSetor = payload.tanggal;
                        t.bankTujuan = payload.bankTujuan;
                        t.noBuktiSetor = payload.noBukti;
                    }
                    localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(riwayatSetorRukoData));
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    cb({ success: true });
                }
            },
            delSetorBankRukoTunggal: function (id, sewaRukoId, cb) {
                if (isGAS) {
                    showLoading();
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? JSON.parse(res) : {}); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal hapus setoran: ' + (err.message || err), 'error'); })
                        .deleteSetorBankRukoTunggal(id, sewaRukoId);
                } else {
                    riwayatSetorRukoData = riwayatSetorRukoData.filter(s => s.id !== id);
                    const t = sewaRukoData.find(x => x.id === sewaRukoId);
                    if (t) {
                        const allDeposits = riwayatSetorRukoData.filter(s => s.sewaRukoId === sewaRukoId);
                        const totalDisetor = allDeposits.reduce((sum, s) => sum + (Number(s.jumlah) || 0), 0);
                        const tarif = Number(t.tarifSewa) || 0;
                        const dibayar = Number(t.dibayar) || 0;
                        const maxPlafon = Math.max(tarif, dibayar);
                        const last = allDeposits[allDeposits.length - 1];
                        t.jmlSetor = totalDisetor;
                        t.statusSetor = totalDisetor >= maxPlafon && maxPlafon > 0 ? "Setor Bank" : (totalDisetor > 0 ? "Setor Sebagian" : "Kas Tunai");
                        t.tglSetor = last ? last.tanggal : '';
                        t.bankTujuan = last ? last.bankTujuan : '';
                        t.noBuktiSetor = last ? last.noBukti : '';
                    }
                    localStorage.setItem(STORAGE_RIWAYAT_SETOR_RUKO_KEY, JSON.stringify(riwayatSetorRukoData));
                    localStorage.setItem(STORAGE_SEWA_RUKO_KEY, JSON.stringify(sewaRukoData));
                    cb({ success: true });
                }
            },

            login: function (user, pass, cb) {
                if (isGAS) {
                    google.script.run
                        .withSuccessHandler(res => { cb(typeof res === 'string' ? JSON.parse(res) : res); })
                        .withFailureHandler(err => {
                            showToast('Gagal terhubung ke server login: ' + (err.message || err), 'error');
                            cb({ success: false, networkError: true });
                        })
                        .verifyLogin(user, pass);
                } else {
                    setTimeout(() => {
                        let localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || 'null');
                        if (!Array.isArray(localUsers) || localUsers.length === 0) {
                            localUsers = [{ username: 'admin', password: 'admin123', nama: 'Administrator Desa', role: 'Admin' }];
                        }
                        const found = localUsers.find(u => String(u.username || '').trim().toLowerCase() === String(user || '').trim().toLowerCase() && String(u.password || '') === String(pass || ''));
                        if (found) cb({ success: true, user: { username: found.username, nama: found.nama || found.username, role: found.role || 'Admin' } });
                        else cb({ success: false });
                    }, 280);
                }
            },
            saveUserAccount: function (payload, cb) {
                if (isGAS) {
                    showLoading('Menyimpan akun login...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menyimpan akun: ' + (err.message || err), 'error'); })
                        .saveUserAccount(payload);
                } else {
                    let localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[{"username":"admin","password":"admin123","nama":"Administrator Desa","role":"Admin"}]');
                    const oldU = String(payload.oldUsername || '').trim().toLowerCase();
                    const newU = String(payload.username || '').trim();
                    const idxOld = oldU ? localUsers.findIndex(u => String(u.username || '').trim().toLowerCase() === oldU) : -1;
                    const idxDup = localUsers.findIndex(u => String(u.username || '').trim().toLowerCase() === newU.toLowerCase());
                    if (idxDup > -1 && idxDup !== idxOld) return cb({ success: false, error: `Username "${newU}" sudah digunakan.` });
                    if (idxOld > -1) {
                        localUsers[idxOld] = { username: newU, password: payload.password || localUsers[idxOld].password, nama: payload.nama || newU, role: payload.role || 'Admin' };
                    } else {
                        if (!payload.password) return cb({ success: false, error: 'Password wajib diisi untuk akun baru.' });
                        localUsers.push({ username: newU, password: payload.password, nama: payload.nama || newU, role: payload.role || 'Admin' });
                    }
                    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(localUsers));
                    cb({ success: true, user: { username: newU, nama: payload.nama || newU, role: payload.role || 'Admin' } });
                }
            },
            delUserAccount: function (username, cb) {
                if (isGAS) {
                    showLoading('Menghapus akun login...');
                    google.script.run
                        .withSuccessHandler(res => { hideLoading(); cb(res ? (typeof res === 'string' ? JSON.parse(res) : res) : { success: true }); })
                        .withFailureHandler(err => { hideLoading(); showToast('Gagal menghapus akun: ' + (err.message || err), 'error'); })
                        .deleteUserAccount(username);
                } else {
                    let localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
                    if (localUsers.length <= 1) return cb({ success: false, error: 'Minimal harus tersisa 1 akun login aktif.' });
                    localUsers = localUsers.filter(u => String(u.username || '').trim().toLowerCase() !== String(username || '').trim().toLowerCase());
                    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(localUsers));
                    cb({ success: true });
                }
            }
        };

        function syncLocalLinked(iuran) {
            // 1. Simpan Pinjam
            transaksiSPData = transaksiSPData.filter(t => t.sourceId !== iuran.id);
            if (iuran.jmlTab > 0) {
                transaksiSPData.push({
                    id: "SP-" + iuran.id,
                    tanggal: iuran.tglBayar || new Date().toISOString().split('T')[0],
                    anggota: iuran.nama,
                    jenis: "Simpanan",
                    jumlah: iuran.jmlTab,
                    keterangan: "Simpanan Wajib (Iuran) Periode " + iuran.periode,
                    timestamp: new Date().toISOString(),
                    sourceId: iuran.id
                });
            }
            localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData));

            // 2. Amal
            amalData = amalData.filter(t => t.sourceId !== iuran.id);
            if (iuran.jmlAmal > 0) {
                amalData.push({
                    id: "AM-" + iuran.id,
                    tanggal: iuran.tglBayar || new Date().toISOString().split('T')[0],
                    nama: iuran.nama,
                    jenis: "Pemasukan",
                    jumlah: iuran.jmlAmal,
                    keterangan: "Pemasukan Amal (Iuran) Periode " + iuran.periode,
                    timestamp: new Date().toISOString(),
                    sourceId: iuran.id
                });
            }
            localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData));

            // 3. BPJS TK
            bpjsData = bpjsData.filter(t => t.sourceId !== iuran.id);
            if (iuran.jmlBpjs > 0) {
                bpjsData.push({
                    id: "BP-" + iuran.id,
                    tanggal: iuran.tglBayar || new Date().toISOString().split('T')[0],
                    nama: iuran.nama,
                    jenis: "Pemasukan",
                    jumlah: iuran.jmlBpjs,
                    keterangan: "Pemasukan BPJS-TK (Iuran) Periode " + iuran.periode,
                    timestamp: new Date().toISOString(),
                    sourceId: iuran.id
                });
            }
            localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData));
        }

        function syncAllLocalLinked() {
            let changed = false;
            (iuranData || []).forEach(iuran => {
                const dateStr = iuran.tglBayar || new Date().toISOString().split('T')[0];

                // 1. Simpan Pinjam
                const hasSP = (transaksiSPData || []).some(t => t.sourceId === iuran.id);
                if (iuran.jmlTab > 0 && !hasSP) {
                    transaksiSPData.push({
                        id: "SP-" + iuran.id,
                        tanggal: dateStr,
                        anggota: iuran.nama,
                        jenis: "Simpanan",
                        jumlah: iuran.jmlTab,
                        keterangan: "Simpanan Wajib (Iuran) Periode " + iuran.periode,
                        timestamp: new Date().toISOString(),
                        sourceId: iuran.id
                    });
                    changed = true;
                }

                // 2. Amal
                const hasAmal = (amalData || []).some(t => t.sourceId === iuran.id);
                if (iuran.jmlAmal > 0 && !hasAmal) {
                    amalData.push({
                        id: "AM-" + iuran.id,
                        tanggal: dateStr,
                        nama: iuran.nama,
                        jenis: "Pemasukan",
                        jumlah: iuran.jmlAmal,
                        keterangan: "Pemasukan Amal (Iuran) Periode " + iuran.periode,
                        timestamp: new Date().toISOString(),
                        sourceId: iuran.id
                    });
                    changed = true;
                }

                // 3. BPJS TK
                const hasBpjs = (bpjsData || []).some(t => t.sourceId === iuran.id);
                if (iuran.jmlBpjs > 0 && !hasBpjs) {
                    bpjsData.push({
                        id: "BP-" + iuran.id,
                        tanggal: dateStr,
                        nama: iuran.nama,
                        jenis: "Pemasukan",
                        jumlah: iuran.jmlBpjs,
                        keterangan: "Pemasukan BPJS-TK (Iuran) Periode " + iuran.periode,
                        timestamp: new Date().toISOString(),
                        sourceId: iuran.id
                    });
                    changed = true;
                }
            });

            if (changed) {
                localStorage.setItem(STORAGE_SP_KEY, JSON.stringify(transaksiSPData));
                localStorage.setItem(STORAGE_AMAL_KEY, JSON.stringify(amalData));
                localStorage.setItem(STORAGE_BPJS_KEY, JSON.stringify(bpjsData));
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('tanggal').value = today;
            document.getElementById('tanggalSP').value = today;

            const headerDateEl = document.getElementById('headerDate');
            if (headerDateEl) {
                const opsiTanggal = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                headerDateEl.textContent = new Date().toLocaleDateString('id-ID', opsiTanggal);
            }

            const isLoggedIn = sessionStorage.getItem('KASPRO_LOGGED_IN');
            const loginScreen = document.getElementById('loginScreen');
            if (typeof updateActiveUserUI === 'function') updateActiveUserUI();

            if (isLoggedIn === 'true') {
                loginScreen.classList.add('hidden');
                document.body.classList.remove('overflow-hidden');
                inisialisasiData();
            } else {
                loginScreen.classList.remove('hidden');
                document.body.classList.add('overflow-hidden');
            }
        });

        function getLegacyTarifAnggota(nama) {
            const nU = String(nama || '').toUpperCase();
            if (nU.includes('BONIRAN')) return { bpjsBln: 95500, amalBln: 200000, tabBln: 100000 };
            if (nU.includes('FERY')) return { bpjsBln: 111600, amalBln: 100000, tabBln: 100000 };
            if (nU.includes('MUHKLISIN') || nU.includes('MUKHLISIN') || nU.includes('MUNFARIDAH') || nU.includes('TYAS') || nU.includes('IMAM') || nU.includes('ASYHARUDDIN') || nU.includes('FEBRI') || nU.includes('ZAKIA') || nU.includes('ANIKMATUL')) {
                return { bpjsBln: 73500, amalBln: 50000, tabBln: 100000 };
            }
            if (nU.includes('SITI') || nU.includes('ANNISA') || nU.includes('CHAILA')) {
                return { bpjsBln: 0, amalBln: 0, tabBln: 100000 };
            }
            return null;
        }

        function buildMergedAnggotaConfig(names, rawConfigs) {
            const map = new Map();
            (rawConfigs || []).forEach(c => {
                const nm = String(c && c.nama || '').trim();
                if (!nm) return;
                map.set(nm.toLowerCase(), {
                    nama: nm,
                    bpjsBln: Number(c.bpjsBln) || 0,
                    tabBln: Number(c.tabBln) || 0,
                    amalBln: Number(c.amalBln) || 0,
                    configured: Boolean(c.configured)
                });
            });
            (names || []).forEach(n => {
                const nm = String(n || '').trim();
                if (!nm) return;
                const key = nm.toLowerCase();
                const existing = map.get(key);
                if (!existing) {
                    const leg = getLegacyTarifAnggota(nm);
                    map.set(key, {
                        nama: nm,
                        bpjsBln: leg ? leg.bpjsBln : 0,
                        tabBln: leg ? leg.tabBln : 0,
                        amalBln: leg ? leg.amalBln : 0,
                        configured: false
                    });
                } else if (!existing.configured && existing.bpjsBln === 0 && existing.tabBln === 0 && existing.amalBln === 0) {
                    const leg = getLegacyTarifAnggota(nm);
                    if (leg) {
                        existing.bpjsBln = leg.bpjsBln;
                        existing.tabBln = leg.tabBln;
                        existing.amalBln = leg.amalBln;
                    }
                }
            });
            return Array.from(map.values()).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        }

        window._getKwitansiSourceData = () => ({ sewaRuko: sewaRukoData || [], riwayatBayar: riwayatBayarRukoData || [] });
        window._saveKwitansiConfigToApi = (payload, cb) => API.saveKwitansiConfig(payload, cb);

        // ==================== FILTER TAHUN ANGGARAN GLOBAL (OPSI A: MULTI-TAHUN 1 DATABASE) ====================
        const STORAGE_GLOBAL_YEAR_KEY = 'KEU_ACTIVE_YEAR_V1';
        const STORAGE_CUSTOM_YEARS_KEY = 'KEU_CUSTOM_YEARS_V1';
        let customYearsList = (() => {
            try {
                const raw = localStorage.getItem(STORAGE_CUSTOM_YEARS_KEY);
                const arr = raw ? JSON.parse(raw) : [];
                return Array.isArray(arr) ? arr.map(String).filter(y => /^20\d{2}$/.test(y)) : [];
            } catch {
                return [];
            }
        })();
        let activeYearFilter = (() => {
            try {
                const saved = localStorage.getItem(STORAGE_GLOBAL_YEAR_KEY);
                return saved || String(new Date().getFullYear());
            } catch {
                return String(new Date().getFullYear());
            }
        })();

        function getDefaultInputDate() {
            const now = new Date();
            const curY = String(now.getFullYear());
            if (activeYearFilter && activeYearFilter !== 'semua' && /^\d{4}$/.test(activeYearFilter) && activeYearFilter !== curY) {
                return `${activeYearFilter}-01-01`;
            }
            return now.toISOString().split('T')[0];
        }

        function extractYearFromDate(val) {
            if (!val) return '';
            const str = String(val).trim();
            // Pure YYYY-MM-DD (tanpa waktu UTC)
            const pure = str.match(/^(\d{4})-\d{2}-\d{2}$/);
            if (pure) return pure[1];
            // ISO UTC timestamp (misal 2026-12-31T17:00:00.000Z = 01 Jan 2027 WIB) -> wajib pakai timezone lokal!
            const d = new Date(str);
            if (!isNaN(d.getTime())) return String(d.getFullYear());
            const m = str.match(/\b(20\d{2})\b/);
            return m ? m[1] : '';
        }

        function extractYearFromPeriode(periodeStr) {
            if (!periodeStr) return '';
            const m = String(periodeStr).match(/\b(20\d{2})\b/);
            return m ? m[1] : '';
        }

        function getEffectiveEntryYear(item) {
            if (!item) return '';
            // Jika transaksi otomatis dari Iuran & Wajib, prioritaskan tahun yang tertera pada Periode (misal "... Periode Januari 2027")
            if (item.sourceId && item.keterangan) {
                const py = extractYearFromPeriode(item.keterangan);
                if (py) return py;
            }
            return extractYearFromDate(item.tanggal);
        }

        function matchesActiveYearDate(dateVal) {
            if (!activeYearFilter || activeYearFilter === 'semua') return true;
            return extractYearFromDate(dateVal) === activeYearFilter;
        }

        function matchesActiveYearItem(item) {
            if (!activeYearFilter || activeYearFilter === 'semua') return true;
            return getEffectiveEntryYear(item) === activeYearFilter;
        }

        function matchesActiveYearPeriode(periodeStr) {
            if (!activeYearFilter || activeYearFilter === 'semua') return true;
            return extractYearFromPeriode(periodeStr) === activeYearFilter;
        }

        function matchesActiveYearRuko(t) {
            if (!activeYearFilter || activeYearFilter === 'semua') return true;
            const targetY = parseInt(activeYearFilter, 10);
            const yBayar = parseInt(extractYearFromDate(t.tglBayar), 10);
            const yAwal = parseInt(extractYearFromDate(t.periodeAwal), 10);
            const yAkhir = parseInt(extractYearFromDate(t.periodeAkhir), 10);
            if (yBayar === targetY || yAwal === targetY || yAkhir === targetY) return true;
            if (!isNaN(yAwal) && !isNaN(yAkhir) && yAwal <= targetY && targetY <= yAkhir) return true;
            return false;
        }

        function getActiveYearLabel() {
            return (!activeYearFilter || activeYearFilter === 'semua') ? 'Semua Tahun' : ('Tahun ' + activeYearFilter);
        }

        // ==================== PINDAHAN SALDO AWAL DARI TAHUN SEBELUMNYA ====================
        function isBeforeActiveYearDate(dateVal) {
            if (!activeYearFilter || activeYearFilter === 'semua') return false;
            const targetY = parseInt(activeYearFilter, 10);
            const y = parseInt(extractYearFromDate(dateVal), 10);
            return !isNaN(targetY) && !isNaN(y) && y < targetY;
        }

        function isBeforeActiveYearItem(item) {
            if (!activeYearFilter || activeYearFilter === 'semua') return false;
            const targetY = parseInt(activeYearFilter, 10);
            const y = parseInt(getEffectiveEntryYear(item), 10);
            return !isNaN(targetY) && !isNaN(y) && y < targetY;
        }

        function getCarryOverAkas() {
            if (!activeYearFilter || activeYearFilter === 'semua') return 0;
            let sld = 0;
            (transaksiData || []).forEach(t => {
                if (!isBeforeActiveYearDate(t.tanggal)) return;
                if (t.jenis === 'masuk') sld += (Number(t.jumlah) || 0);
                else sld -= (Number(t.jumlah) || 0);
            });
            return sld;
        }

        function getCarryOverSPByAnggota(filterAnggota) {
            const empty = { rows: [], totalSimpananAwal: 0, totalPinjamanAwal: 0, totalNettoAwal: 0 };
            if (!activeYearFilter || activeYearFilter === 'semua') return empty;
            const byAnggota = {};
            (transaksiSPData || []).forEach(t => {
                if (!isBeforeActiveYearItem(t)) return;
                const nama = String(t.anggota || '').trim();
                if (!nama) return;
                if (filterAnggota && filterAnggota !== 'semua' && nama !== filterAnggota) return;
                if (!byAnggota[nama]) byAnggota[nama] = { simp: 0, tarik: 0, pinj: 0, angs: 0 };
                const jml = Number(t.jumlah) || 0;
                if (t.jenis === 'Simpanan') byAnggota[nama].simp += jml;
                else if (t.jenis === 'Tarikan') byAnggota[nama].tarik += jml;
                else if (t.jenis === 'Pinjaman') byAnggota[nama].pinj += jml;
                else if (t.jenis === 'Angsuran') byAnggota[nama].angs += jml;
            });

            const rows = [];
            let totalSimpananAwal = 0;
            let totalPinjamanAwal = 0;
            Object.keys(byAnggota).sort((a, b) => a.localeCompare(b, 'id')).forEach(nama => {
                const st = byAnggota[nama];
                const sisaTabungan = st.simp - st.tarik;
                const sisaHutang = st.pinj - st.angs;
                const netto = sisaTabungan - sisaHutang;
                if (netto === 0) return;
                if (netto > 0) {
                    totalSimpananAwal += netto;
                    rows.push({ anggota: nama, netto, jenis: 'Simpanan', jumlah: netto, sisaTabungan, sisaHutang });
                } else {
                    const hutangBersih = Math.abs(netto);
                    totalPinjamanAwal += hutangBersih;
                    rows.push({ anggota: nama, netto, jenis: 'Pinjaman', jumlah: hutangBersih, sisaTabungan, sisaHutang });
                }
            });
            return {
                rows,
                totalSimpananAwal,
                totalPinjamanAwal,
                totalNettoAwal: totalSimpananAwal - totalPinjamanAwal
            };
        }

        function getCarryOverAmal() {
            if (!activeYearFilter || activeYearFilter === 'semua') return 0;
            let sld = 0;
            (amalData || []).forEach(t => {
                if (!isBeforeActiveYearItem(t)) return;
                if (t.jenis === 'Pemasukan') sld += (Number(t.jumlah) || 0);
                else if (t.jenis === 'Pengeluaran') sld -= (Number(t.jumlah) || 0);
            });
            return sld;
        }

        function getCarryOverBpjs() {
            if (!activeYearFilter || activeYearFilter === 'semua') return 0;
            let sld = 0;
            (bpjsData || []).forEach(t => {
                if (!isBeforeActiveYearItem(t)) return;
                if (t.jenis === 'Pemasukan') sld += (Number(t.jumlah) || 0);
                else if (t.jenis === 'Pengeluaran') sld -= (Number(t.jumlah) || 0);
            });
            return sld;
        }

        function collectAvailableYearsMap() {
            const counts = {};
            const nowYear = String(new Date().getFullYear());
            counts[nowYear] = 0;

            (customYearsList || []).forEach(y => {
                if (/^20\d{2}$/.test(y) && counts[y] === undefined) counts[y] = 0;
            });

            const bump = (y) => { if (y && /^20\d{2}$/.test(y)) counts[y] = (counts[y] || 0) + 1; };
            (transaksiData || []).forEach(t => bump(extractYearFromDate(t.tanggal)));
            (transaksiSPData || []).forEach(t => bump(getEffectiveEntryYear(t)));
            (amalData || []).forEach(t => bump(getEffectiveEntryYear(t)));
            (bpjsData || []).forEach(t => bump(getEffectiveEntryYear(t)));
            (iuranData || []).forEach(t => bump(extractYearFromPeriode(t.periode)));
            (sewaRukoData || []).forEach(t => bump(extractYearFromDate(t.tglBayar || t.periodeAwal)));

            return counts;
        }

        function refreshGlobalYearOptions() {
            const nowYear = String(new Date().getFullYear());
            const counts = collectAvailableYearsMap();
            const sortedYears = Object.keys(counts).sort((a, b) => Number(b) - Number(a));

            if (activeYearFilter !== 'semua' && !counts.hasOwnProperty(activeYearFilter)) {
                activeYearFilter = nowYear;
            }

            const desktopSel = document.getElementById('globalYearSelect');
            const mobileSel = document.getElementById('mGlobalYearSelect');
            if (desktopSel) {
                desktopSel.innerHTML =
                    sortedYears.map(y => `<option value="${y}">TA ${y}</option>`).join('') +
                    '<option value="semua">Semua Tahun</option>' +
                    '<option value="__add_year__">+ Tambah Tahun...</option>';
                desktopSel.value = activeYearFilter;
            }
            if (mobileSel) {
                mobileSel.innerHTML =
                    sortedYears.map(y => `<option value="${y}">TA ${y}</option>`).join('') +
                    '<option value="semua">Semua</option>' +
                    '<option value="__add_year__">+ Tahun</option>';
                mobileSel.value = activeYearFilter;
            }

            const sbBadge = document.getElementById('sidebarYearBadge');
            if (sbBadge) sbBadge.textContent = activeYearFilter === 'semua' ? 'Semua' : activeYearFilter;

            const loginYr = document.getElementById('loginFooterYear');
            if (loginYr) loginYr.textContent = nowYear;

            renderSettingTahunGrid(counts, sortedYears);
        }

        function renderSettingTahunGrid(counts, sortedYears) {
            const grid = document.getElementById('daftarTahunAnggaranGrid');
            if (!grid) return;
            const nowYear = String(new Date().getFullYear());
            grid.innerHTML = sortedYears.map(y => {
                const cnt = counts[y] || 0;
                const isActive = activeYearFilter === y;
                const isCurrent = y === nowYear;
                const isCustomEmpty = !isCurrent && cnt === 0 && (customYearsList || []).includes(y);
                return `
                    <div class="rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${isActive ? 'border-emerald-400 bg-emerald-50/50' : 'border-gray-200/80 bg-gray-50/50'}">
                        <div class="flex items-start justify-between gap-2">
                            <div>
                                <div class="flex items-center gap-1.5">
                                    <span class="text-base font-extrabold font-mono text-gray-900">TA ${y}</span>
                                    ${isCurrent ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">Tahun Ini</span>' : ''}
                                    ${isActive ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">Aktif</span>' : ''}
                                </div>
                                <p class="text-[11px] text-gray-500 mt-0.5">${cnt} catatan transaksi</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-1.5 pt-1">
                            <button type="button" onclick="setActiveYearFilter('${y}', false)"
                                class="flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${isActive ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'}">
                                ${isActive ? 'Sedang Dibuka' : 'Buka TA ' + y}
                            </button>
                            ${isCustomEmpty ? `<button type="button" onclick="hapusTahunCustom('${y}')" class="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100" title="Hapus Tahun Kosong">Hapus</button>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        const modTambahThn = document.getElementById('modalTambahTahun');
        const modTambahThnC = document.getElementById('modalTambahTahunContent');

        function openModalTambahTahun() {
            if (!modTambahThn || !modTambahThnC) return;
            const counts = collectAvailableYearsMap();
            const maxY = Math.max(...Object.keys(counts).map(Number), new Date().getFullYear());
            const inp = document.getElementById('inputTahunBaru');
            if (inp) inp.value = String(maxY + 1);
            modTambahThn.classList.remove('hidden');
            setTimeout(() => {
                modTambahThn.classList.remove('opacity-0');
                modTambahThnC.classList.remove('scale-95');
                modTambahThnC.classList.add('scale-100');
                inp?.focus();
            }, 10);
        }

        function closeModalTambahTahun() {
            if (!modTambahThn || !modTambahThnC) return;
            modTambahThn.classList.add('opacity-0');
            modTambahThnC.classList.remove('scale-100');
            modTambahThnC.classList.add('scale-95');
            setTimeout(() => modTambahThn.classList.add('hidden'), 240);
            // Kembalikan dropdown ke tahun aktif jika dibatalkan
            const dSel = document.getElementById('globalYearSelect');
            const mSel = document.getElementById('mGlobalYearSelect');
            if (dSel) dSel.value = activeYearFilter;
            if (mSel) mSel.value = activeYearFilter;
        }

        window.hapusTahunCustom = (y) => {
            if (!confirm(`Hapus Tahun Anggaran ${y} dari daftar?`)) return;
            customYearsList = (customYearsList || []).filter(x => x !== String(y));
            API.saveCustomYears(customYearsList, () => {
                if (activeYearFilter === String(y)) activeYearFilter = String(new Date().getFullYear());
                refreshGlobalYearOptions();
                setActiveYearFilter(activeYearFilter, true);
                showToast(`Tahun Anggaran ${y} dihapus`, 'info');
            });
        };

        document.getElementById('btnBukaModalTambahTahunSetting')?.addEventListener('click', openModalTambahTahun);
        document.getElementById('tutupModalTambahTahunBtn')?.addEventListener('click', closeModalTambahTahun);
        document.getElementById('batalModalTambahTahunBtn')?.addEventListener('click', closeModalTambahTahun);
        modTambahThn?.addEventListener('click', (e) => { if (e.target === modTambahThn) closeModalTambahTahun(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modTambahThn && !modTambahThn.classList.contains('hidden')) closeModalTambahTahun();
        });

        document.getElementById('formTambahTahun')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = String(document.getElementById('inputTahunBaru')?.value || '').trim();
            if (!/^20\d{2}$/.test(val)) return showToast('Masukkan tahun 4 digit yang valid (contoh: 2027)', 'error');
            if (!customYearsList.includes(val)) customYearsList.push(val);
            API.saveCustomYears(customYearsList, () => {
                closeModalTambahTahun();
                refreshGlobalYearOptions();
                setActiveYearFilter(val, true);
                showToast(`Tahun Anggaran ${val} berhasil dibuat & diaktifkan!`, 'success');
            });
        });

        function handleGlobalYearChange(val) {
            if (val === '__add_year__') {
                openModalTambahTahun();
                return;
            }
            setActiveYearFilter(val, false);
        }

        function getActiveKegiatanYear() {
            return (activeYearFilter && activeYearFilter !== 'semua' && /^20\d{2}$/.test(activeYearFilter))
                ? activeYearFilter
                : String(new Date().getFullYear());
        }

        function getKegiatanForActiveYear() {
            const list = (kegiatanByYearData || []).filter(item => {
                if (!item || !item.nama) return false;
                if (String(item.nama).trim().toLowerCase() === 'pencairan') return false;
                if (!activeYearFilter || activeYearFilter === 'semua') return true;
                return String(item.tahun || '2026') === activeYearFilter;
            }).map(item => String(item.nama).trim()).filter(Boolean);

            return [...new Set(list)];
        }

        function setActiveYearFilter(yr, silent) {
            activeYearFilter = yr || String(new Date().getFullYear());
            try { localStorage.setItem(STORAGE_GLOBAL_YEAR_KEY, activeYearFilter); } catch (_) {}

            const desktopSel = document.getElementById('globalYearSelect');
            const mobileSel = document.getElementById('mGlobalYearSelect');
            if (desktopSel) desktopSel.value = activeYearFilter;
            if (mobileSel) mobileSel.value = activeYearFilter;

            const sbBadge = document.getElementById('sidebarYearBadge');
            if (sbBadge) sbBadge.textContent = activeYearFilter === 'semua' ? 'Semua' : activeYearFilter;

            // Reset sub-filter bulan/periode agar tidak bentrok dengan tahun baru
            const fBln = document.getElementById('filterBulan');
            if (fBln) fBln.value = 'semua';
            const fTgl = document.getElementById('filterTanggal');
            if (fTgl) fTgl.value = '';
            const fIuPer = document.getElementById('filterIuranPeriode');
            if (fIuPer) fIuPer.value = 'semua';
            akasCurrentPage = 1;

            updateUIAkas(); updateUISP(); updateUIIuran(); updateUIAmal(); updateUIBpjs();
            renderDenahRuko(); updateUISewaRuko(); updateUIRekap();
            if (typeof updateUISettingKegiatan === 'function') updateUISettingKegiatan();

            if (window.MotionUI) {
                requestAnimationFrame(() => window.MotionUI.animateView());
            }
            if (!silent) {
                showToast(`Menampilkan data: ${getActiveYearLabel()}`, 'info');
            }
        }
        window.setActiveYearFilter = setActiveYearFilter;

        document.getElementById('globalYearSelect')?.addEventListener('change', (e) => handleGlobalYearChange(e.target.value));
        document.getElementById('mGlobalYearSelect')?.addEventListener('change', (e) => handleGlobalYearChange(e.target.value));
        refreshGlobalYearOptions();

        function inisialisasiData() {
            API.init((t, k, sp, a, iu, am, bp, sr, dr, rbr, rsr, ac, kwCfg, srvCustomYears, srvKegByYear, srvUsers) => {
                transaksiData = t;
                kegiatanData = (k || []).filter(x => String(x || '').trim().toLowerCase() !== 'pencairan');
                if (Array.isArray(srvKegByYear) && srvKegByYear.length > 0) {
                    kegiatanByYearData = srvKegByYear
                        .map(x => ({ nama: String(x.nama || '').trim(), tahun: String(x.tahun || '2026').trim() }))
                        .filter(x => x.nama && x.nama.toLowerCase() !== 'pencairan');
                } else {
                    kegiatanByYearData = [...new Set(kegiatanData)]
                        .map(nm => ({ nama: String(nm || '').trim(), tahun: '2026' }))
                        .filter(x => x.nama && x.nama.toLowerCase() !== 'pencairan');
                }
                usersData = Array.isArray(srvUsers) ? srvUsers : [];
                transaksiSPData = sp;
                anggotaData = a || [];
                anggotaConfigData = buildMergedAnggotaConfig(anggotaData, ac || []);
                if (window.KwitansiRuko && kwCfg) window.KwitansiRuko.applyServerConfig(kwCfg);
                if (Array.isArray(srvCustomYears) && srvCustomYears.length > 0) {
                    customYearsList = [...new Set([...(customYearsList || []), ...srvCustomYears.map(String).filter(y => /^20\d{2}$/.test(y))])];
                    try { localStorage.setItem(STORAGE_CUSTOM_YEARS_KEY, JSON.stringify(customYearsList)); } catch (_) {}
                }
                iuranData = iu || [];
                amalData = am || []; bpjsData = bp || []; sewaRukoData = sr || [];
                denahRukoData = (dr && dr.length > 0) ? dr : DEFAULT_DENAH_RUKO;
                riwayatBayarRukoData = rbr || [];
                riwayatSetorRukoData = rsr || [];
                refreshGlobalYearOptions();
                updateUIAkas(); updateUISP(); updateUIIuran(); updateUIAmal(); updateUIBpjs();
                renderDenahRuko(); updateUISewaRuko(); updateUIRekap(); updateUISetting();
                if (window.MotionUI) {
                    requestAnimationFrame(() => window.MotionUI.animateView());
                }
                if (!isGAS) showToast('Berjalan mode lokal', 'info');
            });
        }

        // ==================== PROFIL USER AKTIF, INTIP PASSWORD & ANIMASI LOGIN ====================
        function getUserInitials(name) {
            const parts = String(name || 'AD').trim().split(/\s+/).filter(Boolean);
            if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
            return (parts[0] || 'AD').slice(0, 2).toUpperCase();
        }

        function updateActiveUserUI(userObj) {
            let u = userObj;
            if (!u) {
                try { u = JSON.parse(sessionStorage.getItem('KASPRO_USER_INFO') || 'null'); } catch (_) { u = null; }
            }
            const nama = String((u && (u.nama || u.username)) || 'Administrator Desa').trim();
            const role = String((u && u.role) || 'Admin').trim();
            const uname = String((u && u.username) || 'admin').trim();
            const initials = getUserInitials(nama);

            const av = document.getElementById('topbarUserAvatar');
            const nm = document.getElementById('topbarUserName');
            const rl = document.getElementById('topbarUserRole');
            const btnLo = document.getElementById('btnLogout');
            if (av) av.textContent = initials;
            if (nm) nm.textContent = nama;
            if (rl) rl.textContent = role;
            if (btnLo) btnLo.title = `${nama} (${role}) • @${uname} — Klik untuk keluar`;

            const mAv = document.getElementById('mUserAvatar');
            const mNm = document.getElementById('mUserDisplayName');
            const mRl = document.getElementById('mUserRoleBadge');
            if (mAv) mAv.textContent = initials;
            if (mNm) mNm.textContent = nama;
            if (mRl) mRl.textContent = role;

            const dashGreet = document.getElementById('dashGreetingBadge');
            if (dashGreet) {
                const h = new Date().getHours();
                const salam = h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 19 ? 'Selamat Sore' : 'Selamat Malam';
                dashGreet.textContent = `${salam}, ${nama}`;
            }
        }

        // Toggle Intip Password di Halaman Login
        const toggleLoginPassBtn = document.getElementById('toggleLoginPassBtn');
        const loginPassInput = document.getElementById('loginPass');
        if (toggleLoginPassBtn && loginPassInput) {
            toggleLoginPassBtn.addEventListener('click', () => {
                const isHidden = loginPassInput.type === 'password';
                loginPassInput.type = isHidden ? 'text' : 'password';
                toggleLoginPassBtn.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
                toggleLoginPassBtn.title = isHidden ? 'Sembunyikan password' : 'Tampilkan password';
                toggleLoginPassBtn.innerHTML = `<i data-lucide="${isHidden ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
                lucide.createIcons({ root: toggleLoginPassBtn });
                loginPassInput.focus();
            });
        }

        // Efek Getar saat Login Gagal
        function playLoginCardShake() {
            const card = document.querySelector('#loginScreen .frost-login-card');
            const uInp = document.getElementById('loginUser');
            const pInp = document.getElementById('loginPass');
            if (card) {
                card.classList.remove('login-shake-error');
                void card.offsetWidth;
                card.classList.add('login-shake-error');
                setTimeout(() => card.classList.remove('login-shake-error'), 560);
            }
            [uInp, pInp].forEach(inp => {
                if (!inp) return;
                inp.classList.add('login-input-error');
                setTimeout(() => inp.classList.remove('login-input-error'), 900);
            });
            if (pInp) {
                pInp.focus();
                if (typeof pInp.select === 'function') pInp.select();
            }
        }

        // Efek Kaca Pecah (Halaman Login Asli Pecah Berkeping-keping) saat Login Berhasil
        function playLoginGlassShatter(onRevealApp, onComplete) {
            const loginScreen = document.getElementById('loginScreen');
            if (!loginScreen) {
                if (onRevealApp) onRevealApp();
                if (onComplete) onComplete();
                return;
            }

            document.getElementById('loginGlassShatterLayer')?.remove();

            const card = loginScreen.querySelector('.frost-login-card');
            const isDark = document.documentElement.getAttribute('data-dark') === 'true';
            const typedUser = document.getElementById('loginUser')?.value || '';
            const typedPass = document.getElementById('loginPass')?.value || '';
            const passType = document.getElementById('loginPass')?.type || 'password';

            // Buat template kloningan halaman login asli (tanpa duplikasi id) agar tiap pecahan menampilkan bagian nyata dari halaman login
            const baseClone = typeof loginScreen.cloneNode === 'function' ? loginScreen.cloneNode(true) : null;
            if (baseClone) {
                const clonedUser = baseClone.querySelector('#loginUser');
                const clonedPass = baseClone.querySelector('#loginPass');
                if (clonedUser) clonedUser.setAttribute('value', typedUser);
                if (clonedPass) {
                    clonedPass.setAttribute('type', passType);
                    clonedPass.setAttribute('value', typedPass);
                }
                baseClone.removeAttribute('id');
                baseClone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
                baseClone.classList.remove('hidden', 'opacity-0', 'transition-opacity', 'duration-500');
                baseClone.classList.add('glass-shard-login-clone');
            }

            const layer = document.createElement('div');
            layer.id = 'loginGlassShatterLayer';
            layer.className = 'glass-shatter-overlay';

            // 1. Garis retakan kristal SVG memancar dari tengah kartu login
            const crackSvg = `
                <svg class="glass-crack-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <g stroke="${isDark ? 'rgba(224,242,254,0.92)' : 'rgba(255,255,255,0.96)'}" stroke-width="0.48" fill="none" stroke-linecap="round">
                        <polyline points="50,50 42,36 28,22 8,6" />
                        <polyline points="50,50 56,34 68,18 88,4" />
                        <polyline points="50,50 66,44 84,36 100,28" />
                        <polyline points="50,50 64,60 82,74 98,94" />
                        <polyline points="50,50 52,68 48,84 44,100" />
                        <polyline points="50,50 36,64 22,80 6,96" />
                        <polyline points="50,50 32,48 16,52 0,58" />
                        <polyline points="50,50 38,32 34,14 30,0" />
                        <polyline points="42,36 56,34 66,44 64,60 52,68 36,64 32,48 42,36" stroke-width="0.34" opacity="0.85" />
                        <polyline points="28,22 68,18 84,36 82,74 48,84 22,80 16,52 28,22" stroke-width="0.26" opacity="0.6" />
                    </g>
                </svg>
                <div class="glass-impact-flash"></div>
            `;
            layer.innerHTML = crackSvg;

            // 2. 16 pecahan kaca poligonal yang masing-masing membawa potongan nyata halaman login
            const shards = [
                { poly: '0% 0%, 32% 0%, 42% 36%, 22% 24%', tx: -26, ty: -16, rot: -36, rx: 42, ry: -28, d: 0 },
                { poly: '32% 0%, 62% 0%, 56% 34%, 42% 36%', tx: 4, ty: -22, rot: 22, rx: 50, ry: 18, d: 20 },
                { poly: '62% 0%, 100% 0%, 84% 36%, 56% 34%', tx: 30, ty: -14, rot: 42, rx: 36, ry: 35, d: 10 },
                { poly: '0% 0%, 22% 24%, 32% 48%, 0% 56%', tx: -34, ty: 10, rot: -46, rx: -25, ry: -45, d: 25 },
                { poly: '22% 24%, 42% 36%, 50% 50%, 32% 48%', tx: -18, ty: -4, rot: -52, rx: 60, ry: -40, d: 0 },
                { poly: '42% 36%, 56% 34%, 50% 50%', tx: 2, ty: -12, rot: 36, rx: 68, ry: 20, d: 0 },
                { poly: '56% 34%, 84% 36%, 66% 44%, 50% 50%', tx: 20, ty: -6, rot: 46, rx: 52, ry: 44, d: 10 },
                { poly: '84% 36%, 100% 0%, 100% 42%, 66% 44%', tx: 36, ty: 8, rot: 52, rx: -20, ry: 48, d: 30 },
                { poly: '66% 44%, 100% 42%, 100% 78%, 64% 60%', tx: 34, ty: 24, rot: 40, rx: -44, ry: 38, d: 15 },
                { poly: '50% 50%, 66% 44%, 64% 60%, 52% 68%', tx: 16, ty: 28, rot: 62, rx: -58, ry: 32, d: 0 },
                { poly: '50% 50%, 52% 68%, 36% 64%, 32% 48%', tx: -14, ty: 26, rot: -58, rx: -55, ry: -36, d: 0 },
                { poly: '0% 56%, 32% 48%, 36% 64%, 0% 100%', tx: -34, ty: 34, rot: -42, rx: -38, ry: -46, d: 20 },
                { poly: '36% 64%, 52% 68%, 46% 100%, 0% 100%', tx: -16, ty: 44, rot: -32, rx: -62, ry: -22, d: 35 },
                { poly: '52% 68%, 64% 60%, 82% 100%, 46% 100%', tx: 12, ty: 46, rot: 34, rx: -60, ry: 24, d: 30 },
                { poly: '64% 60%, 100% 78%, 100% 100%, 82% 100%', tx: 32, ty: 40, rot: 46, rx: -45, ry: 40, d: 25 },
                { poly: '0% 100%, 22% 80%, 36% 64%, 14% 100%', tx: -28, ty: 42, rot: -50, rx: -48, ry: -30, d: 40 }
            ];

            shards.forEach(s => {
                const piece = document.createElement('div');
                piece.className = 'glass-shard';
                piece.style.clipPath = `polygon(${s.poly})`;
                piece.style.setProperty('--tx', `${s.tx}vw`);
                piece.style.setProperty('--ty', `${s.ty + 26}vh`);
                piece.style.setProperty('--rot', `${s.rot}deg`);
                piece.style.setProperty('--rx', `${s.rx}deg`);
                piece.style.setProperty('--ry', `${s.ry}deg`);
                piece.style.setProperty('--delay', `${s.d}ms`);
                if (baseClone) {
                    piece.appendChild(baseClone.cloneNode(true));
                }
                layer.appendChild(piece);
            });

            document.body.appendChild(layer);

            // Tahap 1: Retakan muncul tepat di atas halaman login (150ms)
            if (card) card.classList.add('login-card-cracking');

            // Tahap 2: Halaman login asli disembunyikan, 16 pecahan halaman login meledak berhamburan,
            // dan progress bar "Menghubungkan ke database" langsung muncul di belakang pecahan!
            setTimeout(() => {
                loginScreen.classList.add('opacity-0');
                loginScreen.classList.add('hidden');
                if (card) card.classList.remove('login-card-cracking');
                document.body.classList.remove('overflow-hidden');
                layer.classList.add('is-shattering');
                if (onRevealApp) onRevealApp();
            }, 160);

            // Tahap 3: Bersihkan pecahan setelah selesai jatuh & menghilang
            setTimeout(() => {
                layer.remove();
                if (onComplete) onComplete();
            }, 980);
        }

        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            const loginSubmitBtn = loginForm.querySelector('button[type="submit"]');
            const defaultLoginBtnHtml = loginSubmitBtn ? loginSubmitBtn.innerHTML : 'Masuk ke Sistem';

            const setLoginBtnBusy = (busy) => {
                if (!loginSubmitBtn) return;
                loginSubmitBtn.disabled = busy;
                loginSubmitBtn.innerHTML = busy
                    ? '<span class="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span><span>Memeriksa...</span>'
                    : defaultLoginBtnHtml;
                if (!busy) lucide.createIcons({ root: loginSubmitBtn });
            };

            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const user = String(document.getElementById('loginUser').value || '').trim();
                const pass = String(document.getElementById('loginPass').value || '').trim();

                setLoginBtnBusy(true);
                API.login(user, pass, (res) => {
                    setLoginBtnBusy(false);
                    if (res && res.success) {
                        sessionStorage.setItem('KASPRO_LOGGED_IN', 'true');
                        const activeUser = res.user || { username: user, nama: user, role: 'Admin' };
                        try { sessionStorage.setItem('KASPRO_USER_INFO', JSON.stringify(activeUser)); } catch (_) {}
                        updateActiveUserUI(activeUser);

                        playLoginGlassShatter(() => {
                            // Tampilkan progress bar "Menghubungkan ke database" SETELAH login berhasil
                            showLoading('Menghubungkan ke database...');
                            inisialisasiData();
                            if (!isGAS) setTimeout(() => hideLoading(), 550);
                            document.getElementById('loginUser').value = '';
                            document.getElementById('loginPass').value = '';
                            if (loginPassInput) loginPassInput.type = 'password';
                            if (toggleLoginPassBtn) {
                                toggleLoginPassBtn.innerHTML = '<i data-lucide="eye" class="w-4 h-4"></i>';
                                lucide.createIcons({ root: toggleLoginPassBtn });
                            }
                        }, () => {
                            showToast(`Selamat datang, ${activeUser.nama || user}!`, 'success');
                        });
                    } else if (!res || !res.networkError) {
                        playLoginCardShake();
                        showToast('Username atau Password salah!', 'error');
                    }
                });
            });
        }

        const logoutModal = document.getElementById('modalConfirmLogout');
        const logoutModalC = document.getElementById('modalConfirmLogoutContent');

        function openLogoutConfirmModal() {
            if (!logoutModal || !logoutModalC) {
                if (confirm('Apakah Anda yakin ingin keluar dari aplikasi?')) executeLogoutNow();
                return;
            }
            const descEl = document.getElementById('logoutConfirmDesc');
            if (descEl) {
                let activeLabel = '';
                try {
                    const u = JSON.parse(sessionStorage.getItem('KASPRO_USER_INFO') || 'null');
                    if (u && (u.nama || u.username)) {
                        activeLabel = ` dari akun <b>${u.nama || u.username}</b> (${u.role || 'Admin'})`;
                    }
                } catch (_) {}
                descEl.innerHTML = `Apakah Anda yakin ingin keluar${activeLabel}?`;
            }
            logoutModal.classList.remove('hidden');
            setTimeout(() => {
                logoutModal.classList.remove('opacity-0');
                logoutModalC.classList.remove('scale-95');
                logoutModalC.classList.add('scale-100');
            }, 10);
        }

        function closeLogoutConfirmModal() {
            if (!logoutModal || !logoutModalC) return;
            logoutModal.classList.add('opacity-0');
            logoutModalC.classList.remove('scale-100');
            logoutModalC.classList.add('scale-95');
            setTimeout(() => logoutModal.classList.add('hidden'), 220);
        }

        function executeLogoutNow() {
            closeLogoutConfirmModal();
            sessionStorage.removeItem('KASPRO_LOGGED_IN');
            sessionStorage.removeItem('KASPRO_USER_INFO');
            const loginScreen = document.getElementById('loginScreen');
            loginScreen.classList.remove('hidden');
            document.body.classList.add('overflow-hidden');
            if (loginPassInput) loginPassInput.type = 'password';
            if (toggleLoginPassBtn) {
                toggleLoginPassBtn.innerHTML = '<i data-lucide="eye" class="w-4 h-4"></i>';
                lucide.createIcons({ root: toggleLoginPassBtn });
            }

            transaksiData = []; transaksiSPData = []; iuranData = []; amalData = []; bpjsData = []; sewaRukoData = []; riwayatBayarRukoData = []; riwayatSetorRukoData = [];
            updateUIAkas(); updateUISP(); updateUIIuran(); updateUIAmal(); updateUIBpjs(); renderDenahRuko(); updateUISewaRuko(); updateUIRekap();

            setTimeout(() => { loginScreen.classList.remove('opacity-0'); }, 10);
            showToast('Anda telah keluar (Logout)', 'info');
        }

        document.getElementById('btnLogout')?.addEventListener('click', openLogoutConfirmModal);
        document.getElementById('batalLogoutBtn')?.addEventListener('click', closeLogoutConfirmModal);
        document.getElementById('confirmLogoutBtn')?.addEventListener('click', executeLogoutNow);
        logoutModal?.addEventListener('click', (e) => { if (e.target === logoutModal) closeLogoutConfirmModal(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && logoutModal && !logoutModal.classList.contains('hidden')) {
                closeLogoutConfirmModal();
            }
        });

        let idEditAkas = null;
        let akasFilterJenis = 'semua'; // 'semua' | 'masuk' | 'keluar'
        let akasCurrentPage = 1;
        let akasPageSize = 15;
        let akasShowChart = (() => {
            try { return localStorage.getItem('KEU_AKAS_SHOW_CHART') !== 'false'; } catch { return true; }
        })();

        function renderAkasTrendChart(sourceList) {
            const panel = document.getElementById('akasChartPanel');
            const container = document.getElementById('akasTrendChart');
            const btnText = document.getElementById('toggleAkasChartText');
            if (!panel || !container) return;

            if (!akasShowChart) {
                panel.classList.add('hidden');
                if (btnText) btnText.textContent = 'Grafik';
                return;
            }
            panel.classList.remove('hidden');
            if (btnText) btnText.textContent = 'Tutup';

            // Kelompokkan per bulan (YYYY-MM), ambil maksimal 12 bulan terakhir
            const map = {};
            (sourceList || []).forEach(t => {
                if (!t.tanggal) return;
                const d = new Date(t.tanggal);
                if (isNaN(d.getTime())) return;
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                if (!map[key]) map[key] = { key, masuk: 0, keluar: 0 };
                if (t.jenis === 'masuk') map[key].masuk += (Number(t.jumlah) || 0);
                else map[key].keluar += (Number(t.jumlah) || 0);
            });

            const months = Object.values(map).sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
            if (months.length === 0) {
                container.innerHTML = '<div class="py-6 text-center text-xs text-gray-400">Belum ada data transaksi untuk ditampilkan pada grafik.</div>';
                return;
            }

            const maxVal = Math.max(1, ...months.map(m => Math.max(m.masuk, m.keluar)));
            const chartH = 128;
            const padTop = 14;
            const padBottom = 26;
            const plotH = chartH - padTop - padBottom;
            const colW = Math.max(54, Math.floor(640 / Math.max(months.length, 4)));
            const svgW = Math.max(460, months.length * colW + 24);

            const fmtShort = (v) => {
                if (v >= 1000000000) return (v / 1000000000).toFixed(1) + 'M';
                if (v >= 1000000) return (v / 1000000).toFixed(1) + 'jt';
                if (v >= 1000) return Math.round(v / 1000) + 'rb';
                return String(Math.round(v));
            };

            let barsSvg = '';
            months.forEach((m, idx) => {
                const [y, mm] = m.key.split('-');
                const dt = new Date(Number(y), Number(mm) - 1, 1);
                const lbl = dt.toLocaleDateString('id-ID', { month: 'short' }) + ' ' + String(y).slice(-2);
                const cx = 16 + idx * colW + colW / 2;
                const hM = Math.max(m.masuk > 0 ? 4 : 0, Math.round((m.masuk / maxVal) * plotH));
                const hK = Math.max(m.keluar > 0 ? 4 : 0, Math.round((m.keluar / maxVal) * plotH));
                const yM = padTop + (plotH - hM);
                const yK = padTop + (plotH - hK);
                const bw = 13;

                const delayM = idx * 55;
                const delayK = idx * 55 + 35;
                barsSvg += `
                    <g class="akas-bar-group">
                        <title>${lbl} — Masuk: ${formatRupiah(m.masuk)} | Keluar: ${formatRupiah(m.keluar)}</title>
                        <rect class="akas-bar-rect" style="--bar-delay:${delayM}ms" x="${cx - bw - 2}" y="${yM}" width="${bw}" height="${hM}" rx="4" fill="#10b981" opacity="0.88" />
                        <rect class="akas-bar-rect" style="--bar-delay:${delayK}ms" x="${cx + 2}" y="${yK}" width="${bw}" height="${hK}" rx="4" fill="#fb7185" opacity="0.88" />
                        <text x="${cx}" y="${chartH - 7}" text-anchor="middle" font-size="10" font-weight="600" fill="#64748b">${lbl}</text>
                    </g>`;
            });

            container.innerHTML = `
                <svg viewBox="0 0 ${svgW} ${chartH}" class="w-full h-[132px] min-w-[420px]" preserveAspectRatio="xMidYMid meet">
                    <line x1="12" y1="${padTop}" x2="${svgW - 12}" y2="${padTop}" stroke="#eef2f6" stroke-dasharray="3 3" />
                    <line x1="12" y1="${padTop + plotH / 2}" x2="${svgW - 12}" y2="${padTop + plotH / 2}" stroke="#eef2f6" stroke-dasharray="3 3" />
                    <line x1="12" y1="${padTop + plotH}" x2="${svgW - 12}" y2="${padTop + plotH}" stroke="#e2e8f0" />
                    <text x="${svgW - 14}" y="${padTop - 3}" text-anchor="end" font-size="9.5" fill="#94a3b8">${fmtShort(maxVal)}</text>
                    <text x="${svgW - 14}" y="${padTop + plotH / 2 - 3}" text-anchor="end" font-size="9.5" fill="#94a3b8">${fmtShort(maxVal / 2)}</text>
                    ${barsSvg}
                </svg>`;
        }

        function getFilteredAkasBase() {
            const fBln = document.getElementById('filterBulan').value;
            const fTgl = document.getElementById('filterTanggal').value;
            const fKeg = tomSelectFilterKegiatan ? tomSelectFilterKegiatan.getValue() : document.getElementById('filterKegiatan').value;
            const fTxt = document.getElementById('filterPenerima').value.toLowerCase();
            return transaksiData.filter(t => {
                if (!matchesActiveYearDate(t.tanggal)) return false;
                const b = `${new Date(t.tanggal).getFullYear()}-${String(new Date(t.tanggal).getMonth() + 1).padStart(2, '0')}`;
                return (fBln === 'semua' || b === fBln) && (!fTgl || t.tanggal === fTgl) && (!fKeg || fKeg === 'semua' || t.kegiatan === fKeg) &&
                    (!fTxt || (t.uraian && t.uraian.toLowerCase().includes(fTxt)) ||
                        (t.penerima && t.penerima.toLowerCase().includes(fTxt)) ||
                        (t.kegiatan && t.kegiatan.toLowerCase().includes(fTxt)));
            });
        }

        function updateUIAkas() {
            refreshGlobalYearOptions();
            renderKegOptions(); updateFilterBulan();
            const baseFiltered = getFilteredAkasBase();
            const filtered = getFilteredAkas();

            // Hitung KPI & jumlah chip dari baseFiltered + Pindahan Saldo Kas dari Tahun Sebelumnya
            let mskAll = 0, klrAll = 0, cntMasuk = 0, cntKeluar = 0;
            baseFiltered.forEach(t => {
                if (t.jenis === 'masuk') { mskAll += (Number(t.jumlah) || 0); cntMasuk++; }
                else { klrAll += (Number(t.jumlah) || 0); cntKeluar++; }
            });
            const fBlnCur = document.getElementById('filterBulan').value;
            const fTglCur = document.getElementById('filterTanggal').value;
            const fKegCur = tomSelectFilterKegiatan ? tomSelectFilterKegiatan.getValue() : document.getElementById('filterKegiatan').value;
            const fTxtCur = document.getElementById('filterPenerima').value.trim();
            const isUnfilteredAkas = (fBlnCur === 'semua' && !fTglCur && (!fKegCur || fKegCur === 'semua') && !fTxtCur);
            const saldoAwalAkas = isUnfilteredAkas ? getCarryOverAkas() : 0;
            const sldAll = saldoAwalAkas + mskAll - klrAll;
            const rasio = (mskAll + Math.max(0, saldoAwalAkas)) > 0 ? Math.min(999, Math.round((klrAll / (mskAll + Math.max(0, saldoAwalAkas))) * 100)) : 0;

            document.getElementById('totalPemasukan').textContent = formatRupiah(mskAll);
            document.getElementById('totalPengeluaran').textContent = formatRupiah(klrAll);
            const elSld = document.getElementById('totalSaldo');
            elSld.textContent = formatRupiah(sldAll);
            elSld.className = `text-xl font-extrabold tracking-tight break-words ${sldAll < 0 ? 'text-rose-600' : 'text-gray-900'}`;

            const elAkasNote = document.getElementById('akasSaldoAwalNote');
            if (elAkasNote) {
                if (saldoAwalAkas !== 0) {
                    elAkasNote.textContent = `Termasuk Saldo Awal (< ${activeYearFilter}): ${formatRupiah(saldoAwalAkas)}`;
                    elAkasNote.classList.remove('hidden');
                } else {
                    elAkasNote.classList.add('hidden');
                }
            }

            const elStatus = document.getElementById('akasSaldoStatus');
            if (elStatus) {
                elStatus.textContent = sldAll < 0 ? 'Defisit' : 'Surplus';
                elStatus.className = `text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${sldAll < 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`;
            }
            const elCM = document.getElementById('akasCountMasuk');
            if (elCM) elCM.textContent = `${cntMasuk} tx`;
            const elRK = document.getElementById('akasRasioKeluar');
            if (elRK) elRK.textContent = `${rasio}%`;
            const elTC = document.getElementById('akasTotalCount');
            if (elTC) elTC.textContent = String(baseFiltered.length);
            const elCK = document.getElementById('akasCountKeluar');
            if (elCK) elCK.textContent = `${cntMasuk} masuk • ${cntKeluar} keluar`;

            const cSemua = document.getElementById('chipCountSemua');
            const cMasuk = document.getElementById('chipCountMasuk');
            const cKeluar = document.getElementById('chipCountKeluar');
            if (cSemua) cSemua.textContent = baseFiltered.length;
            if (cMasuk) cMasuk.textContent = cntMasuk;
            if (cKeluar) cKeluar.textContent = cntKeluar;

            document.querySelectorAll('.akas-jenis-chip').forEach(btn => {
                const active = btn.getAttribute('data-akas-jenis') === akasFilterJenis;
                btn.classList.toggle('is-active', active);
            });

            renderAkasTrendChart(baseFiltered);

            const tbody = document.getElementById('daftarTransaksi');
            const mobileWrap = document.getElementById('daftarTransaksiMobile');
            tbody.querySelectorAll('tr.data-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            const sorted = [...filtered].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
            const totalItems = sorted.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / akasPageSize));
            if (akasCurrentPage > totalPages) akasCurrentPage = totalPages;
            if (akasCurrentPage < 1) akasCurrentPage = 1;

            const startIdx = (akasCurrentPage - 1) * akasPageSize;
            const pageItems = sorted.slice(startIdx, startIdx + akasPageSize);

            const pageInfo = document.getElementById('akasPageInfo');
            const pageNum = document.getElementById('akasPageNumber');
            const prevBtn = document.getElementById('akasPrevPageBtn');
            const nextBtn = document.getElementById('akasNextPageBtn');
            if (pageInfo) {
                pageInfo.textContent = totalItems === 0
                    ? 'Menampilkan 0 transaksi'
                    : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + pageItems.length, totalItems)} dari ${totalItems} transaksi`;
            }
            if (pageNum) pageNum.textContent = `Hal ${akasCurrentPage} / ${totalPages}`;
            if (prevBtn) prevBtn.disabled = akasCurrentPage <= 1;
            if (nextBtn) nextBtn.disabled = akasCurrentPage >= totalPages;

            const showCarryAkasRow = (saldoAwalAkas !== 0 && akasCurrentPage === 1 && akasFilterJenis === 'semua');

            if (pageItems.length === 0 && !showCarryAkasRow) {
                document.getElementById('emptyState').classList.remove('hidden');
                if (mobileWrap) {
                    mobileWrap.innerHTML = '<div class="py-10 px-4 text-center text-xs text-gray-400">Belum ada transaksi sesuai filter.</div>';
                }
            } else {
                document.getElementById('emptyState').classList.add('hidden');
                if (showCarryAkasRow) {
                    const trCo = document.createElement('tr');
                    trCo.className = 'data-row carryover-row';
                    trCo.innerHTML = `
                        <td class="whitespace-nowrap font-bold text-blue-700">01 Jan ${activeYearFilter}</td>
                        <td class="font-bold text-blue-700">Saldo Awal</td>
                        <td class="font-semibold text-gray-800">Pindahan Total Saldo Kas dari Tahun Sebelumnya (&lt; ${activeYearFilter})</td>
                        <td class="text-right text-gray-400">-</td>
                        <td class="text-center text-gray-400">-</td>
                        <td class="text-right font-mono font-extrabold whitespace-nowrap ${saldoAwalAkas >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${saldoAwalAkas >= 0 ? '+' : ''}${formatRupiah(saldoAwalAkas)}</td>
                        <td class="text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">Otomatis</span></td>
                    `;
                    tbody.appendChild(trCo);
                    if (mobileWrap) {
                        const cCo = document.createElement('div');
                        cCo.className = 'p-3.5 bg-blue-50/60 border-l-4 border-blue-500 flex items-center justify-between gap-2';
                        cCo.innerHTML = `
                            <div class="min-w-0">
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Saldo Awal ${activeYearFilter}</span>
                                <p class="text-xs font-bold text-gray-900 mt-1">Pindahan Total Saldo Kas (&lt; ${activeYearFilter})</p>
                            </div>
                            <p class="text-sm font-extrabold font-mono shrink-0 ${saldoAwalAkas >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatRupiah(saldoAwalAkas)}</p>
                        `;
                        mobileWrap.appendChild(cCo);
                    }
                }
                pageItems.forEach((t, idx) => {
                    const rowNum = startIdx + idx + 1;
                    const isM = t.jenis === 'masuk';
                    const badgeCls = isM ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70' : 'bg-rose-50 text-rose-600 border border-rose-200/70';
                    const txt = isM ? 'Masuk' : 'Keluar';

                    const tr = document.createElement('tr');
                    tr.className = 'data-row group';
                    const dotCls = isM ? 'bg-emerald-500' : 'bg-rose-400';
                    const qtyText = t.qty ? `${t.qty}${t.satuan ? ' ' + t.satuan : ''}` : '-';
                    const hargaText = t.qty ? formatRupiah(t.harga) : '-';
                    tr.innerHTML = `
                        <td class="whitespace-nowrap text-gray-600">
                            <span class="inline-flex items-center gap-2">
                                <span class="w-2 h-2 rounded-full ${dotCls} shrink-0" title="${txt}"></span>
                                <span>${formatTanggalSingkat(t.tanggal)}</span>
                            </span>
                        </td>
                        <td class="text-gray-600 truncate max-w-[165px]" title="${t.kegiatan || '-'}">${t.kegiatan || '-'}</td>
                        <td class="text-gray-800">
                            <span class="font-medium">${t.uraian || '-'}</span>${t.penerima ? `<span class="text-gray-400 text-xs"> · ${t.penerima}</span>` : ''}
                        </td>
                        <td class="text-right whitespace-nowrap text-gray-500 font-mono">${hargaText}</td>
                        <td class="text-right whitespace-nowrap text-gray-500">${qtyText}</td>
                        <td class="text-right whitespace-nowrap font-bold font-mono ${isM ? 'text-emerald-600' : 'text-rose-600'}">${isM ? '+' : '-'} ${formatRupiah(t.jumlah)}</td>
                        <td class="text-center whitespace-nowrap">
                            <div class="inline-flex items-center gap-1">
                                <button onclick="editAkas('${t.id}')" class="text-gray-400 hover:text-emerald-700 p-1 rounded-md hover:bg-emerald-100/70 transition-colors" title="Edit Transaksi"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                                <button onclick="hapusAkas('${t.id}')" class="text-gray-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-100/70 transition-colors" title="Hapus Transaksi"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                            </div>
                        </td>
                    `;
                    tbody.appendChild(tr);

                    if (mobileWrap) {
                        const card = document.createElement('div');
                        card.className = 'p-3.5 space-y-2 bg-white/80';
                        card.innerHTML = `
                            <div class="flex items-start justify-between gap-2">
                                <div class="min-w-0">
                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-md ${badgeCls}">${txt}</span>
                                        <span class="text-[11px] font-medium text-gray-500">${formatTanggalSingkat(t.tanggal)}</span>
                                    </div>
                                    <p class="text-sm font-bold text-gray-900 mt-1 leading-snug">${t.uraian || '-'}</p>
                                </div>
                                <div class="text-right shrink-0">
                                    <p class="text-sm font-extrabold ${isM ? 'text-emerald-600' : 'text-rose-600'}">${isM ? '+' : '-'} ${formatRupiah(t.jumlah)}</p>
                                    ${t.qty ? `<p class="text-[10px] text-gray-400">${t.qty} ${t.satuan} × ${formatRupiah(t.harga)}</p>` : ''}
                                </div>
                            </div>
                            <div class="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
                                <div class="text-[11px] text-gray-500 truncate">
                                    <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">${t.kegiatan || '-'}</span>
                                    ${t.penerima ? `<span class="ml-1.5">• ${t.penerima}</span>` : ''}
                                </div>
                                <div class="flex items-center gap-1 shrink-0">
                                    <button onclick="editAkas('${t.id}')" class="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-lg">Edit</button>
                                    <button onclick="hapusAkas('${t.id}')" class="px-2 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                                </div>
                            </div>
                        `;
                        mobileWrap.appendChild(card);
                    }
                });
                lucide.createIcons({ root: tbody });
            }
        }

        let isRenderingKegOptions = false;
        function renderKegOptions() {
            if (isRenderingKegOptions) return;
            isRenderingKegOptions = true;
            try {
                const yearKegList = getKegiatanForActiveYear();
                const selForm = document.getElementById('kegiatan'); const selFilt = document.getElementById('filterKegiatan');
                const valF = tomSelectKegiatan ? tomSelectKegiatan.getValue() : selForm.value;
                const valFilt = tomSelectFilterKegiatan ? tomSelectFilterKegiatan.getValue() : selFilt.value;
                selForm.innerHTML = '<option value="">Pilih / Cari Kegiatan...</option>';
                selFilt.innerHTML = '<option value="">Pilih / Cari Kegiatan...</option><option value="semua">Semua Kegiatan</option>';
                [...new Set(yearKegList)].filter(k => k.toLowerCase() !== 'pencairan').sort((a, b) => a.localeCompare(b, 'id')).forEach(k => {
                    selForm.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`);
                    selFilt.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`);
                });

                if (!tomSelectKegiatan) {
                    tomSelectKegiatan = new TomSelect('#kegiatan', { create: false, sortField: { field: "text", direction: "asc" }, placeholder: "Pilih / Cari Kegiatan..." });
                } else {
                    tomSelectKegiatan.clearOptions();
                    tomSelectKegiatan.sync();
                    if (valF && yearKegList.includes(valF)) tomSelectKegiatan.setValue(valF, true);
                    else tomSelectKegiatan.clear(true);
                }

                if (!tomSelectFilterKegiatan) {
                    tomSelectFilterKegiatan = new TomSelect('#filterKegiatan', {
                        create: false,
                        allowEmptyOption: true,
                        placeholder: "Pilih / Cari Kegiatan..."
                    });
                    tomSelectFilterKegiatan.on('change', () => {
                        akasCurrentPage = 1;
                        updateUIAkas();
                    });
                } else {
                    tomSelectFilterKegiatan.clearOptions();
                    tomSelectFilterKegiatan.sync();
                    if (valFilt && (valFilt === 'semua' || yearKegList.includes(valFilt))) tomSelectFilterKegiatan.setValue(valFilt, true);
                    else tomSelectFilterKegiatan.clear(true);
                }
            } finally {
                isRenderingKegOptions = false;
            }
        }

        function updateFilterBulan() {
            const sel = document.getElementById('filterBulan'); const val = sel.value;
            const b = new Set();
            transaksiData.filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => b.add(`${new Date(t.tanggal).getFullYear()}-${String(new Date(t.tanggal).getMonth() + 1).padStart(2, '0')}`));
            sel.innerHTML = '<option value="semua">Semua Bulan</option>';
            Array.from(b).sort().reverse().forEach(m => {
                const [y, mm] = m.split('-'); const d = new Date(y, parseInt(mm) - 1);
                sel.insertAdjacentHTML('beforeend', `<option value="${m}">${d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</option>`);
            });
            if (val && Array.from(sel.options).some(o => o.value === val)) sel.value = val;
        }

        function getFilteredAkas() {
            const base = getFilteredAkasBase();
            if (akasFilterJenis === 'semua') return base;
            return base.filter(t => t.jenis === akasFilterJenis);
        }

        const tModal = document.getElementById('transaksiModal'); const tCont = document.getElementById('transaksiModalContent');
        const setJM = (jenis) => {
            document.getElementById('jenisTransaksi').value = jenis;
            document.getElementById('btnPemasukan').className = jenis === 'masuk' ? 'w-1/2 px-4 py-2 text-sm font-medium rounded-md bg-white text-blue-700 shadow-sm' : 'w-1/2 px-4 py-2 text-sm font-medium rounded-md bg-transparent text-gray-500';
            document.getElementById('btnPengeluaran').className = jenis === 'keluar' ? 'w-1/2 px-4 py-2 text-sm font-medium rounded-md bg-white text-red-700 shadow-sm' : 'w-1/2 px-4 py-2 text-sm font-medium rounded-md bg-transparent text-gray-500';
        }
        document.getElementById('btnPemasukan').addEventListener('click', () => setJM('masuk'));
        document.getElementById('btnPengeluaran').addEventListener('click', () => setJM('keluar'));

        document.getElementById('bukaFormBtn').addEventListener('click', () => {
            idEditAkas = null;
            document.getElementById('transaksiForm').reset();
            if (tomSelectKegiatan) tomSelectKegiatan.clear();
            const today = getDefaultInputDate();
            document.getElementById('tanggal').value = today;
            setJM('masuk');

            tModal.classList.remove('hidden');
            setTimeout(() => { tModal.classList.remove('opacity-0'); tCont.classList.remove('scale-95'); }, 10);
        });
        const clsTForm = () => { tModal.classList.add('opacity-0'); tCont.classList.add('scale-95'); setTimeout(() => tModal.classList.add('hidden'), 300); }
        document.getElementById('tutupFormBtn').addEventListener('click', clsTForm); document.getElementById('batalFormBtn').addEventListener('click', clsTForm);

        window.editAkas = (id) => {
            const tx = transaksiData.find(t => t.id === id);
            if (!tx) return;
            idEditAkas = id;

            setJM(tx.jenis);

            let rawDate = tx.tanggal || '';
            if (rawDate.includes('T')) rawDate = rawDate.split('T')[0];

            document.getElementById('tanggal').value = rawDate;
            document.getElementById('penerima').value = tx.penerima || '';
            document.getElementById('kegiatan').value = tx.kegiatan;
            if (tomSelectKegiatan) tomSelectKegiatan.setValue(tx.kegiatan);
            document.getElementById('uraian').value = tx.uraian;
            document.getElementById('harga').value = tx.harga ? new Intl.NumberFormat('id-ID').format(tx.harga) : '';
            document.getElementById('qty').value = tx.qty || '';
            document.getElementById('satuan').value = tx.satuan || '';
            document.getElementById('jumlah').value = new Intl.NumberFormat('id-ID').format(tx.jumlah);

            tModal.classList.remove('hidden');
            setTimeout(() => { tModal.classList.remove('opacity-0'); tCont.classList.remove('scale-95'); }, 10);
        };

        const hitungAkas = () => {
            const h = parseInt(document.getElementById('harga').value.replace(/[^,\d]/g, '') || 0);
            const q = parseFloat(document.getElementById('qty').value || 0);
            document.getElementById('jumlah').value = (h * q) > 0 ? new Intl.NumberFormat('id-ID').format(h * q) : '';
        };
        document.getElementById('harga').addEventListener('input', (e) => {
            let v = e.target.value.replace(/[^,\d]/g, '');
            e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : ''; hitungAkas();
        });
        document.getElementById('qty').addEventListener('input', hitungAkas);

        document.getElementById('transaksiForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const tx = {
                id: idEditAkas || generateId(),
                jenis: document.getElementById('jenisTransaksi').value,
                tanggal: document.getElementById('tanggal').value, penerima: document.getElementById('penerima').value,
                kegiatan: document.getElementById('kegiatan').value, uraian: document.getElementById('uraian').value,
                harga: parseInt(document.getElementById('harga').value.replace(/[^0-9]/g, '') || 0),
                qty: parseFloat(document.getElementById('qty').value || 0), satuan: document.getElementById('satuan').value,
                jumlah: parseInt(document.getElementById('jumlah').value.replace(/[^0-9]/g, '') || 0),
                timestamp: new Date().toISOString()
            };
            if (!tx.kegiatan || !tx.jumlah) return showToast('Lengkapi form/jumlah', 'error');

            if (idEditAkas) {
                API.updateTx(tx, () => {
                    if (isGAS) { const idx = transaksiData.findIndex(t => t.id === tx.id); if (idx > -1) transaksiData[idx] = tx; }
                    updateUIAkas(); clsTForm(); showToast('Transaksi berhasil diubah');
                });
            } else {
                API.saveTx(tx, () => {
                    if (isGAS) transaksiData.push(tx); updateUIAkas(); clsTForm();
                    document.getElementById('transaksiForm').reset();
                    document.getElementById('tanggal').value = tx.tanggal; setJM('masuk');
                    showToast('Transaksi disimpan');
                });
            }
        });

        const kMod = document.getElementById('kegiatanModal');
        document.getElementById('btnTambahKegiatan').addEventListener('click', () => { kMod.classList.remove('hidden'); setTimeout(() => kMod.classList.remove('opacity-0'), 10); });
        const clsK = () => { kMod.classList.add('opacity-0'); setTimeout(() => kMod.classList.add('hidden'), 300); }
        document.getElementById('cancelKegiatanBtn').addEventListener('click', clsK);
        document.getElementById('saveKegiatanBtn').addEventListener('click', () => {
            const val = document.getElementById('namaKegiatanBaru').value.trim();
            const thn = getActiveKegiatanYear();
            if (val) API.addKeg(val, thn, () => {
                if (!kegiatanByYearData.some(x => x.nama.toLowerCase() === val.toLowerCase() && x.tahun === thn)) {
                    kegiatanByYearData.push({ nama: val, tahun: thn });
                }
                if (isGAS && !kegiatanData.includes(val)) kegiatanData.push(val);
                renderKegOptions();
                if (typeof updateUISettingKegiatan === 'function') updateUISettingKegiatan();
                document.getElementById('kegiatan').value = val;
                if (tomSelectKegiatan) tomSelectKegiatan.setValue(val);
                clsK();
                document.getElementById('namaKegiatanBaru').value = '';
                showToast(`Kegiatan ditambah ke TA ${thn}`);
            });
        });

        window.hapusAkas = (id) => API.delTx(id, () => { if (isGAS) transaksiData = transaksiData.filter(t => t.id !== id); updateUIAkas(); showToast('Dihapus', 'info'); });

        ['filterBulan', 'filterTanggal', 'filterKegiatan', 'filterPenerima'].forEach(id => document.getElementById(id).addEventListener('change', () => { akasCurrentPage = 1; updateUIAkas(); }));
        document.getElementById('filterPenerima').addEventListener('keyup', () => { akasCurrentPage = 1; updateUIAkas(); });
        document.querySelectorAll('.akas-jenis-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                akasFilterJenis = btn.getAttribute('data-akas-jenis') || 'semua';
                akasCurrentPage = 1;
                updateUIAkas();
            });
        });
        document.getElementById('toggleAkasChartBtn')?.addEventListener('click', () => {
            akasShowChart = !akasShowChart;
            try { localStorage.setItem('KEU_AKAS_SHOW_CHART', akasShowChart ? 'true' : 'false'); } catch { }
            renderAkasTrendChart(getFilteredAkasBase());
        });
        document.getElementById('akasPageSize')?.addEventListener('change', (e) => {
            akasPageSize = Number(e.target.value) || 15;
            akasCurrentPage = 1;
            updateUIAkas();
        });
        document.getElementById('akasPrevPageBtn')?.addEventListener('click', () => {
            if (akasCurrentPage > 1) { akasCurrentPage--; updateUIAkas(); }
        });
        document.getElementById('akasNextPageBtn')?.addEventListener('click', () => {
            akasCurrentPage++;
            updateUIAkas();
        });
        document.getElementById('resetFilterBtn').addEventListener('click', () => {
            document.getElementById('filterBulan').value = 'semua'; document.getElementById('filterTanggal').value = '';
            document.getElementById('filterKegiatan').value = '';
            if (tomSelectFilterKegiatan) tomSelectFilterKegiatan.clear();
            document.getElementById('filterPenerima').value = '';
            akasFilterJenis = 'semua';
            akasCurrentPage = 1;
            updateUIAkas();
        });

        const rMod = document.getElementById('resetModal');
        document.getElementById('resetDataBtn').addEventListener('click', () => { rMod.classList.remove('hidden'); setTimeout(() => rMod.classList.remove('opacity-0'), 10); });
        const clsR = () => { rMod.classList.add('opacity-0'); setTimeout(() => rMod.classList.add('hidden'), 300); }
        document.getElementById('cancelResetBtn').addEventListener('click', clsR);
        document.getElementById('confirmResetBtn').addEventListener('click', () => { API.resetKas(() => { if (isGAS) transaksiData = []; updateUIAkas(); clsR(); showToast('Kas direset'); }); });

        document.getElementById('exportPdfBtn').addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape');

            doc.setFontSize(16); doc.text(`Laporan Keuangan Desa Tegalsari (${getActiveYearLabel()})`, 14, 15);

            const selBulan = document.getElementById('filterBulan');
            const txtBulan = selBulan.options[selBulan.selectedIndex].text;
            doc.setFontSize(11);
            doc.text(`Periode/Filter: ${txtBulan}`, 14, 22);

            const filtered = getFilteredAkas();
            const sorted = [...filtered].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            const saldoAwalAkasPdf = getCarryOverAkas();
            const tableData = [];
            if (saldoAwalAkasPdf !== 0) {
                tableData.push([
                    '-',
                    `01 Jan ${activeYearFilter}`,
                    'Saldo Awal',
                    'Pindahan Kas',
                    `Saldo Awal Kas dari Tahun Sebelumnya (< ${activeYearFilter})`,
                    '-',
                    formatRupiah(saldoAwalAkasPdf)
                ]);
            }
            sorted.forEach((t, i) => {
                const uDesc = t.penerima ? `${t.uraian}\n(Penerima: ${t.penerima})` : t.uraian;
                const detailHarga = t.qty ? `${t.qty} ${t.satuan} x ${formatRupiah(t.harga).replace('Rp', '')}` : '-';
                tableData.push([
                    i + 1,
                    formatTanggalSingkat(t.tanggal),
                    t.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran',
                    t.kegiatan,
                    uDesc,
                    detailHarga,
                    formatRupiah(t.jumlah)
                ]);
            });

            doc.autoTable({
                startY: 28,
                head: [['No', 'Tanggal', 'Jenis', 'Kegiatan', 'Keterangan / Penerima', 'Detail Harga', 'Total (Rp)']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [37, 99, 235] },
                styles: { fontSize: 9 },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 10 },
                    1: { cellWidth: 28 },
                    2: { cellWidth: 22 },
                    3: { cellWidth: 40 },
                    4: { cellWidth: 70 },
                    5: { halign: 'right', cellWidth: 40 },
                    6: { halign: 'right', fontStyle: 'bold', cellWidth: 35 }
                }
            });

            let msk = 0, klr = 0; filtered.forEach(t => { if (t.jenis === 'masuk') msk += t.jumlah; else klr += t.jumlah; });
            const finalY = doc.lastAutoTable.finalY || 28;
            doc.setFontSize(11);
            let yOff = finalY + 10;
            if (saldoAwalAkasPdf !== 0) {
                doc.text(`Saldo Awal (< ${activeYearFilter}): ${formatRupiah(saldoAwalAkasPdf)}`, 14, yOff);
                yOff += 7;
            }
            doc.text(`Total Pemasukan: ${formatRupiah(msk)}`, 14, yOff);
            doc.text(`Total Pengeluaran: ${formatRupiah(klr)}`, 14, yOff + 7);
            doc.setFont(undefined, 'bold');
            doc.text(`Saldo Akhir: ${formatRupiah(saldoAwalAkasPdf + msk - klr)}`, 14, yOff + 14);

            doc.save(`Laporan_Kas_${new Date().getTime()}.pdf`);
            showToast('PDF Kas berhasil dibuat', 'success');
        });

        let idEditSP = null;

        function updateUISP() {
            renderAnggotaOptions();

            const fA = document.getElementById('filterAnggotaSP').value;
            const fJ = document.getElementById('filterJenisSP').value;
            const filtered = transaksiSPData.filter(t => matchesActiveYearItem(t) && (fA === 'semua' || t.anggota === fA) && (fJ === 'semua' || t.jenis === fJ));
            const coSP = getCarryOverSPByAnggota(fA);
            const coSPRowsVisible = coSP.rows.filter(r => fJ === 'semua' || r.jenis === fJ);

            let mS = 0, kS = 0, mP = 0, kP = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Simpanan') mS += t.jumlah; else if (t.jenis === 'Tarikan') kS += t.jumlah;
                else if (t.jenis === 'Pinjaman') kP += t.jumlah; else if (t.jenis === 'Angsuran') mP += t.jumlah;
            });

            const addSimpAwal = (fJ === 'semua' || fJ === 'Simpanan') ? coSP.totalSimpananAwal : 0;
            const addPinjAwal = (fJ === 'semua' || fJ === 'Pinjaman') ? coSP.totalPinjamanAwal : 0;
            const simpananBersih = addSimpAwal + (mS - kS);
            const sisaPinjaman = addPinjAwal + (kP - mP);
            const saldoNetto = simpananBersih - sisaPinjaman;

            document.getElementById('totalSimpanan').textContent = formatRupiah(simpananBersih);
            document.getElementById('totalPinjaman').textContent = formatRupiah(sisaPinjaman);
            document.getElementById('saldoNettoSP').textContent = formatRupiah(saldoNetto);

            const elNetto = document.getElementById('saldoNettoSP');
            if (saldoNetto < 0) elNetto.className = 'text-2xl font-bold text-red-600 break-words';
            else elNetto.className = 'text-2xl font-bold text-blue-600 break-words';

            const spNote = document.getElementById('spSaldoAwalNote');
            if (spNote) {
                if (coSP.rows.length > 0 && (addSimpAwal > 0 || addPinjAwal > 0)) {
                    spNote.textContent = `Termasuk pindahan ${coSP.rows.length} anggota (< ${activeYearFilter}): ${formatRupiah(addSimpAwal - addPinjAwal)}`;
                    spNote.classList.remove('hidden');
                } else {
                    spNote.classList.add('hidden');
                }
            }

            const titleEl = document.getElementById('titleDashboardSP');
            if (fA === 'semua') {
                titleEl.innerHTML = '<i data-lucide="piggy-bank" class="w-5 h-5 text-gray-500"></i> Ringkasan Keseluruhan (Koperasi)';
                document.getElementById('labelTotalSimpanan').textContent = 'Total Dana Simpanan (Kas Koperasi)';
                document.getElementById('labelTotalPinjaman').textContent = 'Total Pinjaman Keluar (Piutang)';
            } else {
                titleEl.innerHTML = `<i data-lucide="user" class="w-5 h-5 text-blue-500"></i> Ringkasan Anggota: <span class="text-blue-700">${fA}</span>`;
                document.getElementById('labelTotalSimpanan').textContent = `Total Simpanan ${fA}`;
                document.getElementById('labelTotalPinjaman').textContent = `Sisa Pinjaman ${fA}`;
            }
            lucide.createIcons({ root: titleEl });

            const tbody = document.getElementById('daftarTransaksiSP');
            tbody.querySelectorAll('tr.sp-row').forEach(tr => tr.remove());
            const sorted = [...filtered].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

            if (sorted.length === 0 && coSPRowsVisible.length === 0) document.getElementById('emptyStateSP').classList.remove('hidden');
            else {
                document.getElementById('emptyStateSP').classList.add('hidden');
                coSPRowsVisible.forEach(r => {
                    const isSimp = r.jenis === 'Simpanan';
                    const bg = isSimp ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800';
                    const tc = isSimp ? 'text-emerald-700' : 'text-amber-700';
                    const trCo = document.createElement('tr');
                    trCo.className = 'sp-row carryover-row';
                    trCo.innerHTML = `
                        <td class="py-3 px-4 text-xs text-center font-bold text-blue-600">SA</td>
                        <td class="py-3 px-4 text-sm font-semibold text-blue-700 whitespace-nowrap">01 Jan ${activeYearFilter}</td>
                        <td class="py-3 px-4 text-sm font-bold text-gray-900">${r.anggota}</td>
                        <td class="py-3 px-4 text-sm">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${bg}">Saldo Awal ${r.jenis}</span>
                            <span class="ml-1 px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-700 border border-blue-200">Pindahan &lt; ${activeYearFilter}</span>
                        </td>
                        <td class="py-3 px-4 text-xs text-gray-600">Sisa tabungan bersih setelah dikurangi hutang/penarikan (&lt; ${activeYearFilter})</td>
                        <td class="py-3 px-4 text-sm font-extrabold font-mono text-right ${tc}">${isSimp ? '+' : '-'} ${formatRupiah(r.jumlah)}</td>
                        <td class="py-3 px-4 text-center"><span class="text-[11px] text-blue-600 font-semibold italic">Otomatis</span></td>
                    `;
                    tbody.appendChild(trCo);
                });
                sorted.forEach((t, i) => {
                    const isM = t.jenis === 'Simpanan' || t.jenis === 'Angsuran';
                    const bg = isM ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700';
                    const tc = isM ? 'text-green-600' : 'text-orange-500';
                    const isLinked = t.sourceId ? true : false;
                    const tr = document.createElement('tr');
                    tr.className = 'sp-row hover:bg-gray-50 group';
                    tr.innerHTML = `
                        <td class="py-3 px-4 text-sm text-center text-gray-500">${i + 1}</td>
                        <td class="py-3 px-4 text-sm">${formatTanggalSingkat(t.tanggal)}</td>
                        <td class="py-3 px-4 text-sm font-semibold">${t.anggota}</td>
                        <td class="py-3 px-4 text-sm">
                            <span class="px-2 py-0.5 rounded text-[10px] ${bg}">${t.jenis}</span>
                            ${isLinked ? `<span class="ml-1 px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-700 border border-blue-200">Iuran</span>` : ''}
                        </td>
                        <td class="py-3 px-4 text-sm text-gray-600">${t.keterangan || '-'}</td>
                        <td class="py-3 px-4 text-sm font-bold text-right ${tc}">${isM ? '+' : '-'} ${formatRupiah(t.jumlah)}</td>
                        <td class="py-3 px-4 text-center">
                            ${isLinked ? `
                                <span class="text-xs text-gray-400 italic">Otomatis</span>
                            ` : `
                                <div class="flex justify-center items-center gap-1 mx-auto">
                                    <button onclick="editSP('${t.id}')" class="text-gray-400 hover:text-blue-500 p-1 rounded hover:bg-blue-50" title="Edit"><i data-lucide="edit" class="w-4 h-4"></i></button>
                                    <button onclick="hapusSP('${t.id}')" class="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                                </div>
                            `}
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
                lucide.createIcons({ root: tbody });
            }
        }

        function renderAnggotaOptions() {
            const selF = document.getElementById('anggotaSP'); const selFi = document.getElementById('filterAnggotaSP');
            const vF = selF.value; const vFi = selFi.value;
            selF.innerHTML = '<option value="">Pilih / Cari Anggota...</option>'; selFi.innerHTML = '<option value="semua">Semua Anggota</option>';
            [...anggotaData].sort().forEach(a => {
                selF.insertAdjacentHTML('beforeend', `<option value="${a}">${a}</option>`);
                selFi.insertAdjacentHTML('beforeend', `<option value="${a}">${a}</option>`);
            });
            if (vF) selF.value = vF; if (vFi) selFi.value = vFi;

            if (!tomSelectAnggota) {
                tomSelectAnggota = new TomSelect('#anggotaSP', { create: false, sortField: { field: "text", direction: "asc" } });
            } else {
                tomSelectAnggota.sync();
                if (vF) tomSelectAnggota.setValue(vF);
            }

            const selIuran = document.getElementById('iuAnggota');
            const vIuran = selIuran.value;
            selIuran.innerHTML = '<option value="">Pilih / Cari Anggota...</option>';
            [...anggotaData].sort().forEach(a => selIuran.insertAdjacentHTML('beforeend', `<option value="${a}">${a}</option>`));
            if (vIuran) selIuran.value = vIuran;

            if (!tomSelectAnggotaIuran) {
                tomSelectAnggotaIuran = new TomSelect('#iuAnggota', { create: false, sortField: { field: "text", direction: "asc" } });
            } else {
                tomSelectAnggotaIuran.sync();
                if (vIuran) tomSelectAnggotaIuran.setValue(vIuran);
            }
        }

        const spMod = document.getElementById('modalSP'); const spCont = document.getElementById('modalSPContent');
        document.getElementById('bukaFormSPBtn').addEventListener('click', () => {
            idEditSP = null;
            document.getElementById('formSP').reset();
            if (tomSelectAnggota) tomSelectAnggota.clear();
            document.getElementById('tanggalSP').value = getDefaultInputDate();

            spMod.classList.remove('hidden');
            setTimeout(() => { spMod.classList.remove('opacity-0'); spCont.classList.remove('scale-95'); }, 10);
        });
        const clsSP = () => { spMod.classList.add('opacity-0'); spCont.classList.add('scale-95'); setTimeout(() => spMod.classList.add('hidden'), 300); }
        document.getElementById('tutupFormSPBtn').addEventListener('click', clsSP); document.getElementById('batalFormSPBtn').addEventListener('click', clsSP);

        window.editSP = (id) => {
            const tx = transaksiSPData.find(t => t.id === id);
            if (!tx) return;
            idEditSP = id;

            let rawDate = tx.tanggal || '';
            if (rawDate.includes('T')) rawDate = rawDate.split('T')[0];

            document.getElementById('tanggalSP').value = rawDate;
            document.getElementById('anggotaSP').value = tx.anggota;
            if (tomSelectAnggota) tomSelectAnggota.setValue(tx.anggota);
            document.getElementById('jenisSP').value = tx.jenis;
            document.getElementById('jumlahSP').value = new Intl.NumberFormat('id-ID').format(tx.jumlah);
            document.getElementById('keteranganSP').value = tx.keterangan || '';

            spMod.classList.remove('hidden');
            setTimeout(() => { spMod.classList.remove('opacity-0'); spCont.classList.remove('scale-95'); }, 10);
        };

        document.getElementById('jumlahSP').addEventListener('input', e => {
            let v = e.target.value.replace(/[^,\d]/g, ''); e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
        });

        document.getElementById('formSP').addEventListener('submit', (e) => {
            e.preventDefault();
            const t = {
                id: idEditSP || generateId(),
                tanggal: document.getElementById('tanggalSP').value,
                anggota: document.getElementById('anggotaSP').value, jenis: document.getElementById('jenisSP').value,
                jumlah: parseInt(document.getElementById('jumlahSP').value.replace(/[^0-9]/g, '') || 0),
                keterangan: document.getElementById('keteranganSP').value, timestamp: new Date().toISOString()
            };
            if (!t.anggota || !t.jumlah) return showToast('Lengkapi form', 'error');

            if (idEditSP) {
                API.updateSP(t, () => {
                    if (isGAS) { const idx = transaksiSPData.findIndex(x => x.id === t.id); if (idx > -1) transaksiSPData[idx] = t; }
                    updateUISP(); clsSP(); showToast('SP Diubah');
                });
            } else {
                API.saveSP(t, () => {
                    if (isGAS) transaksiSPData.push(t);
                    updateUISP(); clsSP();
                    document.getElementById('jumlahSP').value = ''; document.getElementById('keteranganSP').value = '';
                    showToast('SP Disimpan');
                });
            }
        });

        const aMod = document.getElementById('modalAnggota');
        document.getElementById('btnTambahAnggota').addEventListener('click', () => { aMod.classList.remove('hidden'); setTimeout(() => aMod.classList.remove('opacity-0'), 10); });
        const clsA = () => { aMod.classList.add('opacity-0'); setTimeout(() => aMod.classList.add('hidden'), 300); }
        document.getElementById('batalAnggotaBtn').addEventListener('click', clsA);
        document.getElementById('simpanAnggotaBtn').addEventListener('click', () => {
            const val = document.getElementById('namaAnggotaBaru').value.trim();
            if (val) API.addAng(val, () => {
                if (isGAS) anggotaData.push(val);
                renderAnggotaOptions();
                document.getElementById('anggotaSP').value = val;
                if (tomSelectAnggota) tomSelectAnggota.setValue(val);
                clsA();
                document.getElementById('namaAnggotaBaru').value = '';
                showToast('Anggota ditambah');
            });
        });

        window.hapusSP = (id) => API.delSP(id, () => { if (isGAS) transaksiSPData = transaksiSPData.filter(t => t.id !== id); updateUISP(); showToast('SP Dihapus', 'info'); });

        ['filterAnggotaSP', 'filterJenisSP'].forEach(id => document.getElementById(id).addEventListener('change', updateUISP));
        document.getElementById('resetFilterSPBtn').addEventListener('click', () => { document.getElementById('filterAnggotaSP').value = 'semua'; document.getElementById('filterJenisSP').value = 'semua'; updateUISP(); });

        document.getElementById('exportPdfSPBtn').addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape');

            doc.setFontSize(16); doc.text(`Laporan Simpan Pinjam Koperasi (${getActiveYearLabel()})`, 14, 15);

            const fA = document.getElementById('filterAnggotaSP').value;
            const fJ = document.getElementById('filterJenisSP').value;
            doc.setFontSize(11);
            doc.text(`Anggota: ${fA === 'semua' ? 'Semua' : fA} | Jenis Transaksi: ${fJ === 'semua' ? 'Semua' : fJ}`, 14, 22);

            const filtered = transaksiSPData.filter(t => matchesActiveYearItem(t) && (fA === 'semua' || t.anggota === fA) && (fJ === 'semua' || t.jenis === fJ));
            const coSP = getCarryOverSPByAnggota(fA);
            const coRowsPdf = coSP.rows.filter(r => fJ === 'semua' || r.jenis === fJ);
            const sorted = [...filtered].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            const tableData = [];
            coRowsPdf.forEach(r => {
                tableData.push(['SA', `01 Jan ${activeYearFilter}`, r.anggota, `Saldo Awal ${r.jenis}`, `Pindahan bersih (< ${activeYearFilter})`, formatRupiah(r.jumlah)]);
            });
            sorted.forEach((t, i) => {
                tableData.push([i + 1, formatTanggalSingkat(t.tanggal), t.anggota, t.jenis, t.keterangan || '-', formatRupiah(t.jumlah)]);
            });

            doc.autoTable({
                startY: 28, head: [['No', 'Tanggal', 'Anggota', 'Jenis', 'Keterangan', 'Jumlah (Rp)']], body: tableData,
                theme: 'striped', headStyles: { fillColor: [22, 163, 74] },
                styles: { fontSize: 9 }
            });

            let mS = 0, kS = 0, mP = 0, kP = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Simpanan') mS += t.jumlah; else if (t.jenis === 'Tarikan') kS += t.jumlah;
                else if (t.jenis === 'Pinjaman') kP += t.jumlah; else if (t.jenis === 'Angsuran') mP += t.jumlah;
            });
            const sB = ((fJ === 'semua' || fJ === 'Simpanan') ? coSP.totalSimpananAwal : 0) + (mS - kS);
            const sP = ((fJ === 'semua' || fJ === 'Pinjaman') ? coSP.totalPinjamanAwal : 0) + (kP - mP);
            const sN = sB - sP;

            const finalY = doc.lastAutoTable.finalY || 28;
            doc.setFontSize(11);
            doc.text(`Total Dana Simpanan (Kas): ${formatRupiah(sB)}`, 14, finalY + 10);
            doc.text(`Total Pinjaman Keluar (Piutang): ${formatRupiah(sP)}`, 14, finalY + 17);
            doc.setFont(undefined, 'bold');
            doc.text(`Saldo Netto: ${formatRupiah(sN)}`, 14, finalY + 24);

            doc.save(`Laporan_SP_${new Date().getTime()}.pdf`);
            showToast('PDF SP berhasil dibuat', 'success');
        });

        let idEditIuran = null;

        function updateFilterPeriodeIuran() {
            const sel = document.getElementById('filterIuranPeriode');
            const val = sel.value;
            const periodes = new Set();
            iuranData.filter(t => matchesActiveYearPeriode(t.periode)).forEach(t => { if (t.periode) periodes.add(t.periode) });
            sel.innerHTML = '<option value="semua">Semua Periode</option>';
            Array.from(periodes).sort().forEach(p => {
                sel.insertAdjacentHTML('beforeend', `<option value="${p}">${p}</option>`);
            });
            if (val && Array.from(sel.options).some(o => o.value === val)) sel.value = val;
        }

        function getFilteredIuran() {
            const fTxt = document.getElementById('filterIuranText').value.toLowerCase();
            const fPeriode = document.getElementById('filterIuranPeriode').value;

            return iuranData.filter(t =>
                matchesActiveYearPeriode(t.periode) &&
                (fPeriode === 'semua' || t.periode === fPeriode) &&
                (!fTxt || (t.nama && t.nama.toLowerCase().includes(fTxt)))
            );
        }

        function updateUIIuran() {
            updateFilterPeriodeIuran();
            const filtered = getFilteredIuran();
            const tbody = document.getElementById('daftarIuran');
            const tfoot = document.getElementById('footerIuran');
            const mobileWrap = document.getElementById('daftarIuranMobile');

            tbody.querySelectorAll('tr.iu-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            let sumJBpjs = 0, sumJAmal = 0, sumJTab = 0, sumPot = 0, sumSppd = 0, sumPotLain = 0, sumTotal = 0, sumBayar = 0, sumSisa = 0;

            const fmtPlain = (v) => v ? formatRupiah(v).replace('Rp', '').trim() : '-';

            if (filtered.length === 0) {
                document.getElementById('emptyStateIuran').classList.remove('hidden');
                tfoot.innerHTML = '';
                if (mobileWrap) {
                    mobileWrap.innerHTML = '<div class="py-10 px-4 text-center text-xs text-gray-400">Belum ada data iuran sesuai filter.</div>';
                }
            } else {
                document.getElementById('emptyStateIuran').classList.add('hidden');

                filtered.forEach((t, i) => {
                    sumJBpjs += (Number(t.jmlBpjs) || 0);
                    sumJAmal += (Number(t.jmlAmal) || 0);
                    sumJTab += (Number(t.jmlTab) || 0);
                    sumPot += (Number(t.potLalu) || 0);
                    sumSppd += (Number(t.titipSppd) || 0);
                    sumPotLain += (Number(t.potLain) || 0);
                    sumTotal += (Number(t.total) || 0);
                    sumBayar += (Number(t.dibayar) || 0);
                    sumSisa += (Number(t.sisa) || 0);

                    const bln = Number(t.jmlBulan) || 1;
                    const tr = document.createElement('tr');
                    tr.className = 'iu-row group';
                    tr.innerHTML = `
                        <td class="text-center text-gray-400 font-semibold">${i + 1}</td>
                        <td>
                            <div class="font-semibold text-gray-800 leading-tight">${t.nama}</div>
                            <div class="text-[10.5px] text-gray-400 mt-0.5">${t.periode} · ${bln} bln</div>
                        </td>
                        <td class="text-right font-mono whitespace-nowrap" title="Tarif/bln: ${formatRupiah(t.bpjsBln)} (${bln} bln)">${fmtPlain(t.jmlBpjs)}</td>
                        <td class="text-right font-mono whitespace-nowrap" title="Tarif/bln: ${formatRupiah(t.amalBln)} (${bln} bln)">${fmtPlain(t.jmlAmal)}</td>
                        <td class="text-right font-mono whitespace-nowrap" title="Tarif/bln: ${formatRupiah(t.tabBln)} (${bln} bln)">${fmtPlain(t.jmlTab)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(t.potLalu)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(t.titipSppd)}</td>
                        <td class="text-right font-mono whitespace-nowrap" title="${t.ketPotLain || ''}">${fmtPlain(t.potLain)}</td>
                        <td class="text-right font-mono font-bold text-gray-900 whitespace-nowrap">${fmtPlain(t.total)}</td>
                        <td class="text-right font-mono font-semibold text-emerald-600 whitespace-nowrap">${fmtPlain(t.dibayar)}</td>
                        <td class="text-right font-mono font-semibold whitespace-nowrap ${t.sisa > 0 ? 'text-rose-600' : 'text-gray-400'}">${t.sisa > 0 ? fmtPlain(t.sisa) : '-'}</td>
                        <td class="text-center whitespace-nowrap">
                            <div class="inline-flex items-center gap-0.5">
                                <button onclick="editIuran('${t.id}')" class="text-gray-500 hover:text-emerald-700 p-1 rounded-md hover:bg-emerald-100/80 transition-colors" title="Edit Iuran"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                                <button onclick="hapusIuran('${t.id}')" class="text-gray-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-100/80 transition-colors" title="Hapus Iuran"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                            </div>
                        </td>
                    `;
                    tbody.appendChild(tr);

                    if (mobileWrap) {
                        const card = document.createElement('div');
                        card.className = 'p-3.5 space-y-2 bg-white/90';
                        card.innerHTML = `
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <p class="text-sm font-bold text-gray-900">${t.nama}</p>
                                    <p class="text-[11px] text-gray-500">${t.periode} · ${bln} bulan</p>
                                </div>
                                <div class="text-right">
                                    <p class="text-sm font-extrabold text-gray-900">${formatRupiah(t.total)}</p>
                                    <p class="text-[11px] font-semibold ${t.sisa > 0 ? 'text-rose-600' : 'text-emerald-600'}">
                                        ${t.sisa > 0 ? 'Sisa ' + formatRupiah(t.sisa) : 'Lunas'}
                                    </p>
                                </div>
                            </div>
                            <div class="grid grid-cols-3 gap-1.5 text-[11px] text-gray-600 bg-gray-50 rounded-lg p-2">
                                <div>BPJS: <b class="text-gray-800">${fmtPlain(t.jmlBpjs)}</b></div>
                                <div>Amal: <b class="text-gray-800">${fmtPlain(t.jmlAmal)}</b></div>
                                <div>Tab: <b class="text-gray-800">${fmtPlain(t.jmlTab)}</b></div>
                                <div>Pot.Lalu: <b class="text-gray-800">${fmtPlain(t.potLalu)}</b></div>
                                <div>SPPD: <b class="text-gray-800">${fmtPlain(t.titipSppd)}</b></div>
                                <div>Bayar: <b class="text-emerald-600">${fmtPlain(t.dibayar)}</b></div>
                            </div>
                            <div class="flex justify-end gap-1.5 pt-1">
                                <button onclick="editIuran('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-lg">Edit</button>
                                <button onclick="hapusIuran('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                            </div>
                        `;
                        mobileWrap.appendChild(card);
                    }
                });

                tfoot.innerHTML = `
                    <tr>
                        <td colspan="2" class="text-right">TOTAL</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumJBpjs)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumJAmal)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumJTab)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumPot)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumSppd)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumPotLain)}</td>
                        <td class="text-right font-mono whitespace-nowrap">${fmtPlain(sumTotal)}</td>
                        <td class="text-right font-mono text-emerald-700 whitespace-nowrap">${fmtPlain(sumBayar)}</td>
                        <td class="text-right font-mono text-rose-600 whitespace-nowrap">${fmtPlain(sumSisa)}</td>
                        <td class="text-center">-</td>
                    </tr>
                `;
                lucide.createIcons({ root: tbody });
            }

            const elKpiTotal = document.getElementById('iuKpiTotal');
            const elKpiBayar = document.getElementById('iuKpiBayar');
            const elKpiSisa = document.getElementById('iuKpiSisa');
            if (elKpiTotal) elKpiTotal.textContent = formatRupiah(sumTotal);
            if (elKpiBayar) elKpiBayar.textContent = formatRupiah(sumBayar);
            if (elKpiSisa) elKpiSisa.textContent = formatRupiah(sumSisa);
        }

        const parseNum = (val) => parseInt(val.toString().replace(/[^0-9]/g, '') || 0);
        const formatNum = (num) => num > 0 ? new Intl.NumberFormat('id-ID').format(num) : '';

        function hitungOtomatisIuran() {
            const bln = parseInt(document.getElementById('iuJmlBulan').value || 1);

            const bBln = parseNum(document.getElementById('iuBpjsBln').value);
            const aBln = parseNum(document.getElementById('iuAmalBln').value);
            const tBln = parseNum(document.getElementById('iuTabBln').value);

            const jBpjs = bln * bBln;
            const jAmal = bln * aBln;
            const jTab = bln * tBln;

            document.getElementById('iuJmlBpjs').value = formatNum(jBpjs);
            document.getElementById('iuJmlAmal').value = formatNum(jAmal);
            document.getElementById('iuJmlTab').value = formatNum(jTab);

            const potLalu = parseNum(document.getElementById('iuPotLalu').value);
            const sppd = parseNum(document.getElementById('iuTitipSppd').value);
            const potLain = parseNum(document.getElementById('iuPotLain').value);

            const total = jBpjs + jAmal + jTab + potLalu + sppd + potLain;
            document.getElementById('iuTotal').value = total > 0 ? formatRupiah(total) : 'Rp 0';

            const dibayar = parseNum(document.getElementById('iuDibayar').value);
            const sisa = total - dibayar;
            document.getElementById('iuSisa').value = sisa > 0 ? formatRupiah(sisa) : 'Rp 0';
        }

        document.getElementById('iuJmlBulan').addEventListener('input', hitungOtomatisIuran);
        document.querySelectorAll('.iu-input').forEach(input => {
            input.addEventListener('input', function (e) {
                let val = this.value.replace(/[^,\d]/g, '');
                this.value = val ? new Intl.NumberFormat('id-ID').format(val) : '';
                hitungOtomatisIuran();
            });
        });

        const iuMod = document.getElementById('modalIuran'); const iuCont = document.getElementById('modalIuranContent');

        let isEditingDataLoad = false;
        const bulanNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        function updatePeriode() {
            if (isEditingDataLoad) return;
            const mStart = parseInt(document.getElementById('iuBulanMulai').value);
            const mEnd = parseInt(document.getElementById('iuBulanAkhir').value);
            const yr = document.getElementById('iuTahun').value;

            if (mEnd >= mStart) document.getElementById('iuJmlBulan').value = (mEnd - mStart) + 1;
            else document.getElementById('iuJmlBulan').value = 1;

            if (mStart === mEnd) document.getElementById('iuPeriode').value = `${bulanNames[mStart - 1]} ${yr}`;
            else document.getElementById('iuPeriode').value = `${bulanNames[mStart - 1]} s/d ${bulanNames[mEnd - 1]} ${yr}`;

            hitungOtomatisIuran();
        }

        ['iuBulanMulai', 'iuBulanAkhir', 'iuTahun'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', updatePeriode);
        });

        document.getElementById('iuAnggota').addEventListener('change', (e) => {
            if (isEditingDataLoad) return;
            const nama = e.target.value;
            if (!nama) return;

            let tarif = { bpjs: 0, amal: 0, tab: 0 };
            const cfg = anggotaConfigData.find(c => String(c.nama || '').trim().toLowerCase() === String(nama).trim().toLowerCase());

            if (cfg && (cfg.configured || cfg.bpjsBln > 0 || cfg.tabBln > 0 || cfg.amalBln > 0)) {
                tarif = { bpjs: cfg.bpjsBln, amal: cfg.amalBln, tab: cfg.tabBln };
            } else {
                const leg = getLegacyTarifAnggota(nama);
                if (leg) {
                    tarif = { bpjs: leg.bpjsBln, amal: leg.amalBln, tab: leg.tabBln };
                } else {
                    const r = iuranData.filter(i => i.nama === nama).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                    if (r.length > 0) tarif = { bpjs: r[0].bpjsBln, amal: r[0].amalBln, tab: r[0].tabBln };
                }
            }

            document.getElementById('iuBpjsBln').value = formatNum(tarif.bpjs);
            document.getElementById('iuAmalBln').value = formatNum(tarif.amal);
            document.getElementById('iuTabBln').value = formatNum(tarif.tab);

            const r2 = iuranData.filter(i => i.nama === nama).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            document.getElementById('iuPotLalu').value = formatNum(r2.length > 0 ? r2[0].sisa : 0);

            hitungOtomatisIuran();
        });

        // ==================== LOGIKA MENU SETTING ANGGOTA & TARIF IURAN ====================
        function updateSetPreviewTotal() {
            const b = parseNum(document.getElementById('setBpjsBln')?.value || 0);
            const t = parseNum(document.getElementById('setTabBln')?.value || 0);
            const a = parseNum(document.getElementById('setAmalBln')?.value || 0);
            const el = document.getElementById('setPreviewTotal');
            if (el) el.textContent = formatRupiah(b + t + a);
        }

        const setAngMod = document.getElementById('modalSettingAnggota');
        const setAngModC = document.getElementById('modalSettingAnggotaContent');

        function openModalSettingAnggota() {
            if (!setAngMod || !setAngModC) return;
            setAngMod.classList.remove('hidden');
            setTimeout(() => {
                setAngMod.classList.remove('opacity-0');
                setAngModC.classList.remove('scale-95');
                setAngModC.classList.add('scale-100');
                document.getElementById('setNamaAnggota')?.focus();
            }, 10);
        }

        function closeModalSettingAnggota() {
            if (!setAngMod || !setAngModC) return;
            setAngMod.classList.add('opacity-0');
            setAngModC.classList.remove('scale-100');
            setAngModC.classList.add('scale-95');
            setTimeout(() => {
                setAngMod.classList.add('hidden');
            }, 250);
        }

        function resetFormSettingAnggota() {
            const form = document.getElementById('formSettingAnggota');
            if (form) form.reset();
            const oldEl = document.getElementById('setOldNama');
            if (oldEl) oldEl.value = '';
            const lbl = document.getElementById('setSubmitLabel');
            if (lbl) lbl.textContent = 'Simpan';
            const hd = document.getElementById('setFormHeading');
            if (hd) hd.innerHTML = '<i data-lucide="user-plus" class="w-5 h-5 text-emerald-600"></i><span>Tambah Anggota &amp; Tarif</span>';
            updateSetPreviewTotal();
            if (hd) lucide.createIcons({ root: hd });
        }

        function updateUISetting() {
            anggotaConfigData = buildMergedAnggotaConfig(anggotaData, anggotaConfigData);
            const q = String(document.getElementById('filterSettingAnggota')?.value || '').trim().toLowerCase();
            const list = anggotaConfigData.filter(c => !q || c.nama.toLowerCase().includes(q));

            let sumBpjs = 0, sumTab = 0, sumAmal = 0;
            anggotaConfigData.forEach(c => {
                sumBpjs += (Number(c.bpjsBln) || 0);
                sumTab += (Number(c.tabBln) || 0);
                sumAmal += (Number(c.amalBln) || 0);
            });
            const sumAll = sumBpjs + sumTab + sumAmal;

            const kAng = document.getElementById('setKpiAnggota');
            const kTot = document.getElementById('setKpiTotalBulan');
            const kBpjs = document.getElementById('setKpiBpjs');
            const kTA = document.getElementById('setKpiTabAmal');
            if (kAng) kAng.textContent = String(anggotaConfigData.length);
            if (kTot) kTot.textContent = formatRupiah(sumAll);
            if (kBpjs) kBpjs.textContent = formatRupiah(sumBpjs);
            if (kTA) kTA.textContent = formatRupiah(sumTab + sumAmal);

            const tbody = document.getElementById('daftarSettingAnggota');
            const tfoot = document.getElementById('footerSettingAnggota');
            const mobileWrap = document.getElementById('daftarSettingAnggotaMobile');
            const emptyRow = document.getElementById('emptyStateSetting');
            if (!tbody) return;

            tbody.querySelectorAll('tr.set-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            const fmtPlain = (v) => v ? formatRupiah(v).replace('Rp', '').trim() : '-';

            if (list.length === 0) {
                if (emptyRow) emptyRow.classList.remove('hidden');
                if (tfoot) tfoot.innerHTML = '';
                if (mobileWrap) mobileWrap.innerHTML = '<div class="py-10 text-center text-xs text-gray-400">Belum ada anggota sesuai pencarian.</div>';
                return;
            }
            if (emptyRow) emptyRow.classList.add('hidden');

            let fBpjs = 0, fTab = 0, fAmal = 0;
            list.forEach((c, idx) => {
                const bp = Number(c.bpjsBln) || 0;
                const tb = Number(c.tabBln) || 0;
                const am = Number(c.amalBln) || 0;
                const tot = bp + tb + am;
                fBpjs += bp; fTab += tb; fAmal += am;
                const safeNamaArg = c.nama.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

                const tr = document.createElement('tr');
                tr.className = 'set-row group';
                tr.innerHTML = `
                    <td class="text-center text-gray-400 font-semibold">${idx + 1}</td>
                    <td class="font-semibold text-gray-900">${c.nama}</td>
                    <td class="text-right font-mono">${fmtPlain(bp)}</td>
                    <td class="text-right font-mono text-emerald-700 font-semibold">${fmtPlain(tb)}</td>
                    <td class="text-right font-mono text-rose-600">${fmtPlain(am)}</td>
                    <td class="text-right font-mono font-bold text-gray-900">${formatRupiah(tot)}</td>
                    <td class="text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                            <button type="button" onclick="editSettingAnggota('${safeNamaArg}')" class="text-gray-500 hover:text-emerald-700 p-1 rounded-md hover:bg-emerald-50 transition-colors" title="Edit Anggota &amp; Tarif"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="hapusSettingAnggota('${safeNamaArg}')" class="text-gray-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors" title="Hapus Anggota"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);

                if (mobileWrap) {
                    const card = document.createElement('div');
                    card.className = 'p-3.5 space-y-2 bg-white/85';
                    card.innerHTML = `
                        <div class="flex items-center justify-between gap-2">
                            <p class="text-sm font-bold text-gray-900">${c.nama}</p>
                            <p class="text-xs font-extrabold font-mono text-emerald-700">${formatRupiah(tot)}/bln</p>
                        </div>
                        <div class="grid grid-cols-3 gap-1.5 text-[11px] bg-gray-50 rounded-lg p-2 text-gray-600">
                            <div>BPJS: <b class="text-gray-800">${fmtPlain(bp)}</b></div>
                            <div>Tab: <b class="text-emerald-700">${fmtPlain(tb)}</b></div>
                            <div>Amal: <b class="text-rose-600">${fmtPlain(am)}</b></div>
                        </div>
                        <div class="flex justify-end gap-1.5">
                            <button type="button" onclick="editSettingAnggota('${safeNamaArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-lg">Edit Tarif</button>
                            <button type="button" onclick="hapusSettingAnggota('${safeNamaArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                        </div>
                    `;
                    mobileWrap.appendChild(card);
                }
            });

            if (tfoot) {
                tfoot.innerHTML = `
                    <tr>
                        <td colspan="2" class="text-right">TOTAL POTENSI / BULAN</td>
                        <td class="text-right font-mono">${fmtPlain(fBpjs)}</td>
                        <td class="text-right font-mono text-emerald-700">${fmtPlain(fTab)}</td>
                        <td class="text-right font-mono text-rose-600">${fmtPlain(fAmal)}</td>
                        <td class="text-right font-mono">${formatRupiah(fBpjs + fTab + fAmal)}</td>
                        <td class="text-center">-</td>
                    </tr>
                `;
            }
            lucide.createIcons({ root: tbody });
            if (typeof updateUISettingKegiatan === 'function') updateUISettingKegiatan();
            if (typeof updateUISettingAkun === 'function') updateUISettingAkun();
        }

        window.editSettingAnggota = (nama) => {
            const cfg = anggotaConfigData.find(c => c.nama === nama);
            if (!cfg) return;
            document.getElementById('setOldNama').value = cfg.nama;
            document.getElementById('setNamaAnggota').value = cfg.nama;
            document.getElementById('setBpjsBln').value = formatNum(cfg.bpjsBln);
            document.getElementById('setTabBln').value = formatNum(cfg.tabBln);
            document.getElementById('setAmalBln').value = formatNum(cfg.amalBln);
            document.getElementById('setSubmitLabel').textContent = 'Perbarui';
            const hd = document.getElementById('setFormHeading');
            if (hd) {
                hd.innerHTML = '<i data-lucide="edit-3" class="w-5 h-5 text-amber-600"></i><span>Edit Anggota &amp; Tarif</span>';
                lucide.createIcons({ root: hd });
            }
            updateSetPreviewTotal();
            openModalSettingAnggota();
        };

        window.hapusSettingAnggota = (nama) => {
            if (!confirm(`Hapus anggota "${nama}" dari daftar setting? (Riwayat transaksi lama tetap aman)`)) return;
            API.delAnggotaConfig(nama, () => {
                const key = String(nama).trim().toLowerCase();
                anggotaData = anggotaData.filter(x => String(x || '').trim().toLowerCase() !== key);
                anggotaConfigData = anggotaConfigData.filter(x => String(x.nama || '').trim().toLowerCase() !== key);
                renderAnggotaOptions();
                updateUISetting();
                showToast(`Anggota ${nama} berhasil dihapus`, 'info');
            });
        };

        document.querySelectorAll('.set-tarif-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const num = parseNum(e.target.value);
                e.target.value = formatNum(num);
                updateSetPreviewTotal();
            });
        });

        document.getElementById('setCancelEditBtn')?.addEventListener('click', closeModalSettingAnggota);
        document.getElementById('tutupModalSettingBtn')?.addEventListener('click', closeModalSettingAnggota);
        setAngMod?.addEventListener('click', (e) => {
            if (e.target === setAngMod) closeModalSettingAnggota();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && setAngMod && !setAngMod.classList.contains('hidden')) {
                closeModalSettingAnggota();
            }
        });
        document.getElementById('filterSettingAnggota')?.addEventListener('input', updateUISetting);
        document.getElementById('setFocusFormBtn')?.addEventListener('click', () => {
            resetFormSettingAnggota();
            openModalSettingAnggota();
        });

        document.getElementById('formSettingAnggota')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nama = String(document.getElementById('setNamaAnggota').value || '').trim();
            const oldNama = String(document.getElementById('setOldNama').value || '').trim();
            if (!nama) return showToast('Nama anggota wajib diisi!', 'error');

            const payload = {
                oldNama: oldNama,
                nama: nama,
                bpjsBln: parseNum(document.getElementById('setBpjsBln').value),
                tabBln: parseNum(document.getElementById('setTabBln').value),
                amalBln: parseNum(document.getElementById('setAmalBln').value)
            };

            API.saveAnggotaConfig(payload, (res) => {
                if (res && res.success === false) {
                    return showToast(res.error || 'Gagal menyimpan anggota', 'error');
                }
                const key = (oldNama || nama).toLowerCase();
                const idxA = anggotaData.findIndex(x => String(x || '').trim().toLowerCase() === key);
                if (idxA > -1) anggotaData[idxA] = nama; else anggotaData.push(nama);

                const savedItem = { nama, bpjsBln: payload.bpjsBln, tabBln: payload.tabBln, amalBln: payload.amalBln, configured: true };
                const idxC = anggotaConfigData.findIndex(x => String(x.nama || '').trim().toLowerCase() === key);
                if (idxC > -1) anggotaConfigData[idxC] = savedItem; else anggotaConfigData.push(savedItem);

                renderAnggotaOptions();
                updateUISetting();
                resetFormSettingAnggota();
                closeModalSettingAnggota();
                showToast(oldNama ? `Tarif & data ${nama} diperbarui!` : `Anggota ${nama} berhasil ditambahkan!`, 'success');
            });
        });

        // ==================== SETTING SUB-TABS & DAFTAR KEGIATAN ====================
        function switchSettingSubTab(which) {
            const btnAng = document.getElementById('subTabSettingAnggota');
            const btnKeg = document.getElementById('subTabSettingKegiatan');
            const btnKw = document.getElementById('subTabSettingKwitansi');
            const btnThn = document.getElementById('subTabSettingTahun');
            const btnAkun = document.getElementById('subTabSettingAkun');
            const panAng = document.getElementById('panelSettingAnggota');
            const panKeg = document.getElementById('panelSettingKegiatan');
            const panKw = document.getElementById('panelSettingKwitansi');
            const panThn = document.getElementById('panelSettingTahun');
            const panAkun = document.getElementById('panelSettingAkun');
            if (!btnAng || !btnKeg || !panAng || !panKeg) return;
            [btnAng, btnKeg, btnKw, btnThn, btnAkun].forEach(b => b && b.classList.remove('is-active'));
            [panAng, panKeg, panKw, panThn, panAkun].forEach(p => p && p.classList.add('hidden'));
            if (which === 'kegiatan') {
                btnKeg.classList.add('is-active');
                panKeg.classList.remove('hidden');
                updateUISettingKegiatan();
            } else if (which === 'kwitansi' && btnKw && panKw) {
                btnKw.classList.add('is-active');
                panKw.classList.remove('hidden');
            } else if (which === 'tahun' && btnThn && panThn) {
                btnThn.classList.add('is-active');
                panThn.classList.remove('hidden');
                refreshGlobalYearOptions();
            } else if (which === 'akun' && btnAkun && panAkun) {
                btnAkun.classList.add('is-active');
                panAkun.classList.remove('hidden');
                updateUISettingAkun();
            } else {
                btnAng.classList.add('is-active');
                panAng.classList.remove('hidden');
            }
        }
        document.getElementById('subTabSettingAnggota')?.addEventListener('click', () => switchSettingSubTab('anggota'));
        document.getElementById('subTabSettingKegiatan')?.addEventListener('click', () => switchSettingSubTab('kegiatan'));
        document.getElementById('subTabSettingKwitansi')?.addEventListener('click', () => switchSettingSubTab('kwitansi'));
        document.getElementById('subTabSettingTahun')?.addEventListener('click', () => switchSettingSubTab('tahun'));
        document.getElementById('subTabSettingAkun')?.addEventListener('click', () => switchSettingSubTab('akun'));

        const setKegMod = document.getElementById('modalSettingKegiatan');
        const setKegModC = document.getElementById('modalSettingKegiatanContent');

        function openModalSettingKegiatan() {
            if (!setKegMod || !setKegModC) return;
            setKegMod.classList.remove('hidden');
            setTimeout(() => {
                setKegMod.classList.remove('opacity-0');
                setKegModC.classList.remove('scale-95');
                setKegModC.classList.add('scale-100');
                document.getElementById('setKegNama')?.focus();
            }, 10);
        }

        function closeModalSettingKegiatan() {
            if (!setKegMod || !setKegModC) return;
            setKegMod.classList.add('opacity-0');
            setKegModC.classList.remove('scale-100');
            setKegModC.classList.add('scale-95');
            setTimeout(() => setKegMod.classList.add('hidden'), 250);
        }

        function resetFormSettingKegiatan() {
            document.getElementById('formSettingKegiatan')?.reset();
            const oldEl = document.getElementById('setKegOldNama');
            if (oldEl) oldEl.value = '';
            const lbl = document.getElementById('setKegSubmitLabel');
            if (lbl) lbl.textContent = 'Simpan';
            const hd = document.getElementById('setKegFormHeading');
            if (hd) {
                hd.innerHTML = '<i data-lucide="folder-plus" class="w-5 h-5 text-blue-600"></i><span>Tambah Kegiatan Baru</span>';
                lucide.createIcons({ root: hd });
            }
        }

        function updateUISettingKegiatan() {
            const uniqueList = getKegiatanForActiveYear();
            uniqueList.sort((a, b) => a.localeCompare(b, 'id'));

            const titleEl = document.getElementById('settingKegiatanTitle');
            if (titleEl) {
                titleEl.textContent = `Daftar Kegiatan / Program Desa (${getActiveYearLabel()})`;
            }

            const badgeAng = document.getElementById('badgeCountSettingAnggota');
            const badgeKeg = document.getElementById('badgeCountSettingKegiatan');
            if (badgeAng) badgeAng.textContent = String((anggotaConfigData || []).length);
            if (badgeKeg) badgeKeg.textContent = String(uniqueList.length);

            const q = String(document.getElementById('filterSettingKegiatan')?.value || '').trim().toLowerCase();
            const filtered = uniqueList.filter(k => !q || k.toLowerCase().includes(q));

            const usageMap = {};
            (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => {
                const key = String(t.kegiatan || '').trim().toLowerCase();
                if (key) usageMap[key] = (usageMap[key] || 0) + 1;
            });

            const tbody = document.getElementById('daftarSettingKegiatan');
            const mobileWrap = document.getElementById('daftarSettingKegiatanMobile');
            const emptyRow = document.getElementById('emptyStateSettingKegiatan');
            if (!tbody) return;

            tbody.querySelectorAll('tr.set-keg-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            if (filtered.length === 0) {
                if (emptyRow) {
                    emptyRow.classList.remove('hidden');
                    const td = emptyRow.querySelector('td');
                    if (td) td.textContent = q ? 'Tidak ada kegiatan sesuai pencarian.' : `Belum ada kegiatan untuk ${getActiveYearLabel()}. Klik "Ambil dari Siskeudes" atau "Tambah Manual".`;
                }
                if (mobileWrap) mobileWrap.innerHTML = `<div class="py-10 text-center text-xs text-gray-400">${q ? 'Tidak ada kegiatan sesuai pencarian.' : 'Belum ada kegiatan. Klik Ambil dari Siskeudes atau Tambah Manual.'}</div>`;
                return;
            }
            if (emptyRow) emptyRow.classList.add('hidden');

            filtered.forEach((keg, idx) => {
                const count = usageMap[keg.toLowerCase()] || 0;
                const safeArg = keg.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

                const tr = document.createElement('tr');
                tr.className = 'set-keg-row group';
                tr.innerHTML = `
                    <td class="text-center text-gray-400 font-semibold">${idx + 1}</td>
                    <td class="font-semibold text-gray-900">
                        <span>${keg}</span>
                    </td>
                    <td class="text-center">
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${count > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}">${count} transaksi</span>
                    </td>
                    <td class="text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                            <button type="button" onclick="editSettingKegiatan('${safeArg}')" class="text-gray-500 hover:text-blue-700 p-1 rounded-md hover:bg-blue-50 transition-colors" title="Edit Nama Kegiatan"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="hapusSettingKegiatan('${safeArg}')" class="text-gray-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors" title="Hapus Kegiatan"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);

                if (mobileWrap) {
                    const card = document.createElement('div');
                    card.className = 'p-3.5 flex items-center justify-between gap-3 bg-white/85';
                    card.innerHTML = `
                        <div class="min-w-0">
                            <p class="text-sm font-bold text-gray-900 truncate">${keg}</p>
                            <p class="text-[11px] text-gray-500 mt-0.5">${count} transaksi tercatat</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="editSettingKegiatan('${safeArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-lg">Edit</button>
                            <button type="button" onclick="hapusSettingKegiatan('${safeArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                        </div>
                    `;
                    mobileWrap.appendChild(card);
                }
            });
            lucide.createIcons({ root: tbody });
        }

        window.editSettingKegiatan = (nama) => {
            document.getElementById('setKegOldNama').value = nama;
            document.getElementById('setKegNama').value = nama;
            document.getElementById('setKegSubmitLabel').textContent = 'Perbarui';
            const hd = document.getElementById('setKegFormHeading');
            if (hd) {
                hd.innerHTML = '<i data-lucide="edit-3" class="w-5 h-5 text-amber-600"></i><span>Edit Nama Kegiatan</span>';
                lucide.createIcons({ root: hd });
            }
            openModalSettingKegiatan();
        };

        window.hapusSettingKegiatan = (nama) => {
            const thn = getActiveKegiatanYear();
            if (!confirm(`Hapus kegiatan "${nama}" dari daftar TA ${thn}? (Kegiatan tahun lain & transaksi lama tetap aman)`)) return;
            API.delKegiatan(nama, thn, (res) => {
                if (res && res.success === false) return showToast(res.error || 'Gagal menghapus kegiatan', 'error');
                const key = String(nama).trim().toLowerCase();
                kegiatanByYearData = kegiatanByYearData.filter(k => !(k.tahun === thn && String(k.nama || '').trim().toLowerCase() === key));
                kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                renderKegOptions();
                updateUISettingKegiatan();
                showToast(`Kegiatan "${nama}" dihapus dari TA ${thn}`, 'info');
            });
        };

        document.getElementById('filterSettingKegiatan')?.addEventListener('input', updateUISettingKegiatan);
        document.getElementById('setTambahKegiatanBtn')?.addEventListener('click', () => {
            resetFormSettingKegiatan();
            openModalSettingKegiatan();
        });
        document.getElementById('tutupModalSettingKegBtn')?.addEventListener('click', closeModalSettingKegiatan);
        document.getElementById('batalModalSettingKegBtn')?.addEventListener('click', closeModalSettingKegiatan);
        setKegMod?.addEventListener('click', (e) => { if (e.target === setKegMod) closeModalSettingKegiatan(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && setKegMod && !setKegMod.classList.contains('hidden')) {
                closeModalSettingKegiatan();
            }
        });

        document.getElementById('formSettingKegiatan')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nama = String(document.getElementById('setKegNama').value || '').trim();
            const oldNama = String(document.getElementById('setKegOldNama').value || '').trim();
            const thn = getActiveKegiatanYear();
            if (!nama) return showToast('Nama kegiatan wajib diisi!', 'error');

            API.saveKegiatan({ oldNama, nama, tahun: thn }, (res) => {
                if (res && res.success === false) return showToast(res.error || 'Gagal menyimpan kegiatan', 'error');
                if (oldNama) {
                    const idx = kegiatanByYearData.findIndex(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === oldNama.toLowerCase());
                    if (idx > -1) kegiatanByYearData[idx].nama = nama; else kegiatanByYearData.push({ nama, tahun: thn });
                } else if (!kegiatanByYearData.some(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === nama.toLowerCase())) {
                    kegiatanByYearData.push({ nama, tahun: thn });
                }
                kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                renderKegOptions();
                updateUISettingKegiatan();
                resetFormSettingKegiatan();
                closeModalSettingKegiatan();
                showToast(oldNama ? `Kegiatan TA ${thn} diperbarui menjadi "${nama}"!` : `Kegiatan "${nama}" ditambahkan ke TA ${thn}!`, 'success');
            });
        });

        // ==================== IMPOR KEGIATAN DARI DATABASE SISKEUDES ====================
        const sisKegMod = document.getElementById('modalSiskeudesKegiatan');
        const sisKegModC = document.getElementById('modalSiskeudesKegiatanContent');
        let sisKegSelectedSet = new Set();

        function openModalSiskeudesKegiatan() {
            if (!sisKegMod || !sisKegModC) return;
            const thn = getActiveKegiatanYear();
            const badge = document.getElementById('sisKegYearBadge');
            if (badge) badge.textContent = `TA ${thn}`;
            const searchEl = document.getElementById('sisKegSearch');
            if (searchEl) searchEl.value = '';
            sisKegSelectedSet.clear();

            sisKegMod.classList.remove('hidden');
            setTimeout(() => {
                sisKegMod.classList.remove('opacity-0');
                sisKegModC.classList.remove('scale-95');
                sisKegModC.classList.add('scale-100');
            }, 10);
            loadSiskeudesKegiatanList(thn);
        }

        function closeModalSiskeudesKegiatan() {
            if (!sisKegMod || !sisKegModC) return;
            sisKegMod.classList.add('opacity-0');
            sisKegModC.classList.remove('scale-100');
            sisKegModC.classList.add('scale-95');
            setTimeout(() => sisKegMod.classList.add('hidden'), 250);
        }

        function updateSisSelectedCounter() {
            const countEl = document.getElementById('sisKegSelectedCount');
            const submitBtn = document.getElementById('btnImportSiskeudesSubmit');
            const n = sisKegSelectedSet.size;
            if (countEl) countEl.textContent = `${n} kegiatan baru dipilih`;
            if (submitBtn) submitBtn.disabled = n === 0;
        }

        function renderSiskeudesKegiatanList() {
            const container = document.getElementById('sisKegListContainer');
            if (!container) return;
            const existingSet = new Set(getKegiatanForActiveYear().map(k => k.toLowerCase()));
            const q = String(document.getElementById('sisKegSearch')?.value || '').trim().toLowerCase();

            const filtered = (siskeudesKegCache || []).filter(item => {
                if (!q) return true;
                return String(item.nama || '').toLowerCase().includes(q)
                    || String(item.code || '').toLowerCase().includes(q)
                    || String(item.sumberCode || '').toLowerCase().includes(q);
            });

            if (filtered.length === 0) {
                container.innerHTML = `<div class="py-10 text-center text-xs text-gray-400">${q ? 'Tidak ada kegiatan Siskeudes yang cocok dengan pencarian.' : 'Belum ada data kegiatan di database Siskeudes untuk tahun ini.'}</div>`;
                updateSisSelectedCounter();
                return;
            }

            container.innerHTML = filtered.map((item, idx) => {
                const nama = String(item.nama || '').trim();
                const exists = existingSet.has(nama.toLowerCase());
                const checked = !exists && sisKegSelectedSet.has(nama);
                const safeVal = nama.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
                const codeBadge = item.code ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">${item.code}</span>` : '';
                const sumberBadge = item.sumberCode ? `<span class="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">${item.sumberCode}</span>` : '';
                const paguText = item.pagu > 0 ? `<span class="text-[11px] font-mono text-gray-500">Pagu: ${formatRupiah(item.pagu)}</span>` : '';

                return `
                    <label class="flex items-start gap-3 p-2.5 rounded-xl border transition-all ${exists ? 'bg-emerald-50/40 border-emerald-200/70 opacity-75 cursor-not-allowed' : (checked ? 'bg-blue-50/60 border-blue-300 cursor-pointer' : 'bg-white border-gray-200/80 hover:border-blue-300 cursor-pointer')}">
                        <input type="checkbox" class="sis-keg-cb mt-1 w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                            data-keg-nama="${safeVal}" ${exists ? 'disabled' : ''} ${checked ? 'checked' : ''}>
                        <div class="flex-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
                                ${codeBadge}
                                ${sumberBadge}
                                ${exists ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">Sudah Ada</span>' : ''}
                            </div>
                            <p class="text-xs sm:text-sm font-semibold text-gray-900 leading-snug">${safeVal}</p>
                            ${paguText ? `<div class="mt-0.5">${paguText}</div>` : ''}
                        </div>
                    </label>
                `;
            }).join('');

            container.querySelectorAll('.sis-keg-cb').forEach(cb => {
                cb.addEventListener('change', () => {
                    const nm = cb.getAttribute('data-keg-nama');
                    if (!nm) return;
                    if (cb.checked) sisKegSelectedSet.add(nm);
                    else sisKegSelectedSet.delete(nm);
                    updateSisSelectedCounter();
                });
            });
            updateSisSelectedCounter();
        }

        function loadSiskeudesKegiatanList(tahun) {
            const thn = String(tahun || getActiveKegiatanYear());
            const container = document.getElementById('sisKegListContainer');
            const infoEl = document.getElementById('sisKegSheetInfo');
            if (container) container.innerHTML = `<div class="py-12 text-center text-xs text-gray-500">Mengambil data kegiatan Siskeudes TA ${thn}...</div>`;
            if (infoEl) infoEl.textContent = `Menghubungkan ke database Siskeudes TA ${thn}...`;

            API.fetchSiskeudesKegiatan(thn, (res) => {
                if (!res || !res.success) {
                    siskeudesKegCache = [];
                    if (infoEl) infoEl.textContent = `Gagal memuat kegiatan Siskeudes TA ${thn}`;
                    if (container) {
                        container.innerHTML = `
                            <div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs space-y-1">
                                <p class="font-bold">Tidak dapat memuat kegiatan dari database Siskeudes</p>
                                <p>${(res && res.error) ? res.error : 'Periksa koneksi atau izin akses Spreadsheet Siskeudes.'}</p>
                            </div>
                        `;
                    }
                    updateSisSelectedCounter();
                    return;
                }
                siskeudesKegCache = Array.isArray(res.items) ? res.items : [];
                if (infoEl) {
                    infoEl.textContent = `Sumber: sheet "${res.sheetUsed || 'kegiatan'}" • ${siskeudesKegCache.length} kegiatan ditemukan untuk TA ${thn}`;
                }
                renderSiskeudesKegiatanList();
            });
        }

        document.getElementById('btnAmbilSiskeudesKeg')?.addEventListener('click', openModalSiskeudesKegiatan);
        document.getElementById('btnAmbilSiskeudesFromQuick')?.addEventListener('click', () => {
            document.getElementById('cancelKegiatanBtn')?.click();
            openModalSiskeudesKegiatan();
        });
        document.getElementById('tutupModalSiskeudesBtn')?.addEventListener('click', closeModalSiskeudesKegiatan);
        document.getElementById('batalModalSiskeudesBtn')?.addEventListener('click', closeModalSiskeudesKegiatan);
        sisKegMod?.addEventListener('click', (e) => { if (e.target === sisKegMod) closeModalSiskeudesKegiatan(); });
        document.getElementById('sisKegSearch')?.addEventListener('input', renderSiskeudesKegiatanList);
        document.getElementById('btnSisReload')?.addEventListener('click', () => loadSiskeudesKegiatanList(getActiveKegiatanYear()));

        document.getElementById('btnSisPilihSemuaBaru')?.addEventListener('click', () => {
            const existingSet = new Set(getKegiatanForActiveYear().map(k => k.toLowerCase()));
            const q = String(document.getElementById('sisKegSearch')?.value || '').trim().toLowerCase();
            (siskeudesKegCache || []).forEach(item => {
                const nm = String(item.nama || '').trim();
                if (!nm || existingSet.has(nm.toLowerCase())) return;
                if (q && !(nm.toLowerCase().includes(q) || String(item.code || '').toLowerCase().includes(q) || String(item.sumberCode || '').toLowerCase().includes(q))) return;
                sisKegSelectedSet.add(nm);
            });
            renderSiskeudesKegiatanList();
        });

        document.getElementById('btnSisResetPilih')?.addEventListener('click', () => {
            sisKegSelectedSet.clear();
            renderSiskeudesKegiatanList();
        });

        document.getElementById('btnImportSiskeudesSubmit')?.addEventListener('click', () => {
            const selected = Array.from(sisKegSelectedSet);
            if (selected.length === 0) return showToast('Pilih minimal 1 kegiatan Siskeudes terlebih dahulu.', 'error');
            const thn = getActiveKegiatanYear();
            API.importSiskeudesKegiatan({ tahun: thn, items: selected }, (res) => {
                if (res && res.success === false) return showToast(res.error || 'Gagal mengimpor kegiatan', 'error');
                const addedNames = Array.isArray(res.addedNames) ? res.addedNames : selected;
                addedNames.forEach(nm => {
                    if (!kegiatanByYearData.some(k => k.tahun === thn && String(k.nama || '').trim().toLowerCase() === String(nm).trim().toLowerCase())) {
                        kegiatanByYearData.push({ nama: String(nm).trim(), tahun: thn });
                    }
                });
                kegiatanData = [...new Set(kegiatanByYearData.map(x => x.nama))];
                renderKegOptions();
                updateUISettingKegiatan();
                sisKegSelectedSet.clear();
                closeModalSiskeudesKegiatan();
                const cnt = typeof res.addedCount === 'number' ? res.addedCount : addedNames.length;
                showToast(`${cnt} kegiatan Siskeudes berhasil diimpor ke TA ${thn}!`, 'success');
            });
        });

        // ==================== SETTING AKUN LOGIN (SHEET USERS) ====================
        const setAkunMod = document.getElementById('modalSettingAkun');
        const setAkunModC = document.getElementById('modalSettingAkunContent');

        function openModalSettingAkun() {
            if (!setAkunMod || !setAkunModC) return;
            setAkunMod.classList.remove('hidden');
            setTimeout(() => {
                setAkunMod.classList.remove('opacity-0');
                setAkunModC.classList.remove('scale-95');
                setAkunModC.classList.add('scale-100');
                document.getElementById('setAkunUsername')?.focus();
            }, 10);
        }

        function closeModalSettingAkun() {
            if (!setAkunMod || !setAkunModC) return;
            setAkunMod.classList.add('opacity-0');
            setAkunModC.classList.remove('scale-100');
            setAkunModC.classList.add('scale-95');
            setTimeout(() => setAkunMod.classList.add('hidden'), 250);
        }

        function resetFormSettingAkun() {
            document.getElementById('formSettingAkun')?.reset();
            const oldEl = document.getElementById('setAkunOldUsername');
            if (oldEl) oldEl.value = '';
            const passEl = document.getElementById('setAkunPassword');
            if (passEl) { passEl.type = 'password'; passEl.required = true; passEl.placeholder = 'Masukkan password...'; }
            const hintEl = document.getElementById('setAkunPassHint');
            if (hintEl) hintEl.textContent = 'Wajib diisi untuk akun baru.';
            const lbl = document.getElementById('setAkunSubmitLabel');
            if (lbl) lbl.textContent = 'Simpan';
            const hd = document.getElementById('setAkunFormHeading');
            if (hd) {
                hd.innerHTML = '<i data-lucide="user-plus" class="w-5 h-5 text-blue-600"></i><span>Tambah Akun Login</span>';
                lucide.createIcons({ root: hd });
            }
        }

        function updateUISettingAkun() {
            const list = Array.isArray(usersData) ? usersData : [];
            const badge = document.getElementById('badgeCountSettingAkun');
            if (badge) badge.textContent = String(list.length);

            const tbody = document.getElementById('daftarSettingAkun');
            const mobileWrap = document.getElementById('daftarSettingAkunMobile');
            const emptyRow = document.getElementById('emptyStateSettingAkun');
            if (!tbody) return;

            tbody.querySelectorAll('tr.set-akun-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            if (list.length === 0) {
                if (emptyRow) emptyRow.classList.remove('hidden');
                if (mobileWrap) mobileWrap.innerHTML = '<div class="py-10 text-center text-xs text-gray-400">Belum ada akun login terdaftar.</div>';
                return;
            }
            if (emptyRow) emptyRow.classList.add('hidden');

            list.forEach((u, idx) => {
                const uname = String(u.username || '').trim();
                const nama = String(u.nama || uname).trim();
                const role = String(u.role || 'Admin').trim();
                const safeArg = uname.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

                const tr = document.createElement('tr');
                tr.className = 'set-akun-row group';
                tr.innerHTML = `
                    <td class="text-center text-gray-400 font-semibold">${idx + 1}</td>
                    <td class="font-mono font-bold text-gray-900">${uname}</td>
                    <td class="font-semibold text-gray-700">${nama}</td>
                    <td class="text-center">
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700">${role}</span>
                    </td>
                    <td class="text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                            <button type="button" onclick="editSettingAkun('${safeArg}')" class="text-gray-500 hover:text-blue-700 p-1 rounded-md hover:bg-blue-50 transition-colors" title="Edit Akun / Ganti Password"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="hapusSettingAkun('${safeArg}')" class="text-gray-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors" title="Hapus Akun"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);

                if (mobileWrap) {
                    const card = document.createElement('div');
                    card.className = 'p-3.5 flex items-center justify-between gap-3 bg-white/85';
                    card.innerHTML = `
                        <div class="min-w-0">
                            <p class="text-sm font-bold text-gray-900 truncate">${nama} <span class="text-[11px] font-normal text-blue-600">(${role})</span></p>
                            <p class="text-[11px] font-mono text-gray-500 mt-0.5">@${uname}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="editSettingAkun('${safeArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-lg">Edit</button>
                            <button type="button" onclick="hapusSettingAkun('${safeArg}')" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                        </div>
                    `;
                    mobileWrap.appendChild(card);
                }
            });
            lucide.createIcons({ root: tbody });
        }

        window.editSettingAkun = (username) => {
            const acc = (usersData || []).find(u => String(u.username || '').toLowerCase() === String(username || '').toLowerCase());
            if (!acc) return;
            document.getElementById('setAkunOldUsername').value = acc.username;
            document.getElementById('setAkunUsername').value = acc.username;
            document.getElementById('setAkunNama').value = acc.nama || acc.username;
            document.getElementById('setAkunRole').value = acc.role || 'Admin';
            const passEl = document.getElementById('setAkunPassword');
            if (passEl) { passEl.value = ''; passEl.type = 'password'; passEl.required = false; passEl.placeholder = 'Kosongkan jika tidak mengubah password'; }
            const hintEl = document.getElementById('setAkunPassHint');
            if (hintEl) hintEl.textContent = 'Kosongkan kolom password jika hanya mengubah nama/role.';
            document.getElementById('setAkunSubmitLabel').textContent = 'Perbarui';
            const hd = document.getElementById('setAkunFormHeading');
            if (hd) {
                hd.innerHTML = '<i data-lucide="key-round" class="w-5 h-5 text-amber-600"></i><span>Edit Akun / Ganti Password</span>';
                lucide.createIcons({ root: hd });
            }
            openModalSettingAkun();
        };

        window.hapusSettingAkun = (username) => {
            if (!confirm(`Hapus akun login "${username}" dari database sheet Users?`)) return;
            API.delUserAccount(username, (res) => {
                if (res && res.success === false) return showToast(res.error || 'Gagal menghapus akun', 'error');
                usersData = (usersData || []).filter(u => String(u.username || '').toLowerCase() !== String(username || '').toLowerCase());
                updateUISettingAkun();
                showToast(`Akun "${username}" berhasil dihapus.`, 'info');
            });
        };

        document.getElementById('setTambahAkunBtn')?.addEventListener('click', () => {
            resetFormSettingAkun();
            openModalSettingAkun();
        });
        document.getElementById('tutupModalSettingAkunBtn')?.addEventListener('click', closeModalSettingAkun);
        document.getElementById('batalModalSettingAkunBtn')?.addEventListener('click', closeModalSettingAkun);
        setAkunMod?.addEventListener('click', (e) => { if (e.target === setAkunMod) closeModalSettingAkun(); });
        document.getElementById('btnToggleSetAkunPass')?.addEventListener('click', () => {
            const p = document.getElementById('setAkunPassword');
            if (p) p.type = (p.type === 'password') ? 'text' : 'password';
        });

        document.getElementById('formSettingAkun')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const oldUsername = String(document.getElementById('setAkunOldUsername').value || '').trim();
            const username = String(document.getElementById('setAkunUsername').value || '').trim();
            const nama = String(document.getElementById('setAkunNama').value || '').trim();
            const role = String(document.getElementById('setAkunRole').value || 'Admin').trim();
            const password = String(document.getElementById('setAkunPassword').value || '').trim();

            if (!username) return showToast('Username wajib diisi!', 'error');
            if (!oldUsername && !password) return showToast('Password wajib diisi untuk akun baru!', 'error');

            API.saveUserAccount({ oldUsername, username, nama: nama || username, role, password }, (res) => {
                if (res && res.success === false) return showToast(res.error || 'Gagal menyimpan akun', 'error');
                const saved = (res && res.user) ? res.user : { username, nama: nama || username, role };
                const key = (oldUsername || username).toLowerCase();
                const idx = (usersData || []).findIndex(u => String(u.username || '').toLowerCase() === key);
                if (idx > -1) usersData[idx] = saved; else usersData.push(saved);
                try {
                    const cur = JSON.parse(sessionStorage.getItem('KASPRO_USER_INFO') || 'null');
                    if (cur && String(cur.username || '').toLowerCase() === key) {
                        sessionStorage.setItem('KASPRO_USER_INFO', JSON.stringify(saved));
                        if (typeof updateActiveUserUI === 'function') updateActiveUserUI(saved);
                    }
                } catch (_) {}
                updateUISettingAkun();
                resetFormSettingAkun();
                closeModalSettingAkun();
                showToast(oldUsername ? `Akun "${username}" berhasil diperbarui!` : `Akun "${username}" ditambahkan ke sheet Users!`, 'success');
            });
        });

        document.getElementById('bukaFormIuranBtn').addEventListener('click', () => {
            idEditIuran = null;
            isEditingDataLoad = true;
            document.getElementById('formIuran').reset();
            if (tomSelectAnggotaIuran) tomSelectAnggotaIuran.clear();

            const nowYear = new Date().getFullYear();
            const currentYear = (activeYearFilter && activeYearFilter !== 'semua' && /^\d{4}$/.test(activeYearFilter))
                ? parseInt(activeYearFilter, 10)
                : nowYear;
            const currentMonth = (currentYear !== nowYear) ? 1 : (new Date().getMonth() + 1);
            document.getElementById('iuBulanMulai').value = currentMonth;
            document.getElementById('iuBulanAkhir').value = currentMonth;
            document.getElementById('iuTahun').value = currentYear;

            document.getElementById('iuTotal').value = 'Rp 0'; document.getElementById('iuSisa').value = 'Rp 0';

            isEditingDataLoad = false;
            updatePeriode();

            iuMod.classList.remove('hidden');
            setTimeout(() => { iuMod.classList.remove('opacity-0'); iuCont.classList.remove('scale-95'); }, 10);
        });

        const clsIuran = () => { iuMod.classList.add('opacity-0'); iuCont.classList.add('scale-95'); setTimeout(() => iuMod.classList.add('hidden'), 300); }
        document.getElementById('tutupFormIuranBtn').addEventListener('click', clsIuran);
        document.getElementById('batalFormIuranBtn').addEventListener('click', clsIuran);
        iuMod.addEventListener('click', (e) => { if (e.target === iuMod) clsIuran(); });
        document.getElementById('iuBayarLunasBtn')?.addEventListener('click', () => {
            const totalNum = parseNum(document.getElementById('iuTotal').value);
            document.getElementById('iuDibayar').value = formatNum(totalNum);
            hitungOtomatisIuran();
        });

        window.editIuran = (id) => {
            const t = iuranData.find(x => x.id === id);
            if (!t) return;
            idEditIuran = id;
            isEditingDataLoad = true;

            document.getElementById('iuPeriode').value = t.periode || '';

            if (t.periode) {
                const pSplit = t.periode.split(' ');
                const thnEkstrak = parseInt(pSplit[pSplit.length - 1]);
                if (!isNaN(thnEkstrak)) document.getElementById('iuTahun').value = thnEkstrak;
            }

            document.getElementById('iuAnggota').value = t.nama;
            if (tomSelectAnggotaIuran) tomSelectAnggotaIuran.setValue(t.nama);

            document.getElementById('iuJmlBulan').value = t.jmlBulan;
            document.getElementById('iuBpjsBln').value = formatNum(t.bpjsBln);
            document.getElementById('iuAmalBln').value = formatNum(t.amalBln);
            document.getElementById('iuTabBln').value = formatNum(t.tabBln);
            document.getElementById('iuPotLalu').value = formatNum(t.potLalu);
            document.getElementById('iuTitipSppd').value = formatNum(t.titipSppd);
            document.getElementById('iuPotLain').value = formatNum(t.potLain || 0);
            document.getElementById('iuDibayar').value = formatNum(t.dibayar);

            hitungOtomatisIuran();
            isEditingDataLoad = false;

            iuMod.classList.remove('hidden');
            setTimeout(() => { iuMod.classList.remove('opacity-0'); iuCont.classList.remove('scale-95'); }, 10);
        };

        document.getElementById('formIuran').addEventListener('submit', (e) => {
            e.preventDefault();

            const bln = parseInt(document.getElementById('iuJmlBulan').value || 1);
            const bBln = parseNum(document.getElementById('iuBpjsBln').value);
            const aBln = parseNum(document.getElementById('iuAmalBln').value);
            const tBln = parseNum(document.getElementById('iuTabBln').value);

            const jBpjs = bln * bBln; const jAmal = bln * aBln; const jTab = bln * tBln;
            const potLalu = parseNum(document.getElementById('iuPotLalu').value);
            const sppd = parseNum(document.getElementById('iuTitipSppd').value);
            const potLain = parseNum(document.getElementById('iuPotLain').value);
            const total = jBpjs + jAmal + jTab + potLalu + sppd + potLain;
            const dibayar = parseNum(document.getElementById('iuDibayar').value);
            const sisa = total - dibayar;

            const iuThnVal = parseInt(document.getElementById('iuTahun').value || new Date().getFullYear(), 10);
            const iuBlnVal = String(parseInt(document.getElementById('iuBulanMulai').value || 1, 10)).padStart(2, '0');
            const nowY = new Date().getFullYear();
            const computedTglBayar = (iuThnVal !== nowY)
                ? `${iuThnVal}-${iuBlnVal}-01`
                : new Date().toISOString().split('T')[0];

            const data = {
                id: idEditIuran || generateId(),
                periode: document.getElementById('iuPeriode').value,
                nama: document.getElementById('iuAnggota').value,
                jmlBulan: bln,
                bpjsBln: bBln, jmlBpjs: jBpjs,
                amalBln: aBln, jmlAmal: jAmal,
                tabBln: tBln, jmlTab: jTab,
                potLalu: potLalu, titipSppd: sppd, potLain: potLain,
                total: total, dibayar: dibayar, sisa: sisa,
                tglBayar: computedTglBayar,
                timestamp: new Date().toISOString()
            };

            if (!data.nama) return showToast('Pilih anggota', 'error');

            if (idEditIuran) {
                API.updateIuran(data, () => {
                    inisialisasiData();
                    clsIuran(); showToast('Data Iuran diubah');
                });
            } else {
                API.saveIuran(data, () => {
                    inisialisasiData();
                    clsIuran(); showToast('Data Iuran disimpan');
                });
            }
        });

        window.hapusIuran = (id) => {
            if (confirm('Hapus data iuran ini?')) {
                API.delIuran(id, () => {
                    inisialisasiData();
                    showToast('Dihapus', 'info');
                });
            }
        };

        document.getElementById('filterIuranText').addEventListener('keyup', updateUIIuran);
        document.getElementById('filterIuranPeriode').addEventListener('change', updateUIIuran);
        document.getElementById('resetFilterIuranBtn').addEventListener('click', () => {
            document.getElementById('filterIuranText').value = '';
            document.getElementById('filterIuranPeriode').value = 'semua';
            updateUIIuran();
        });

        document.getElementById('exportPdfIuranBtn').addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const filtered = getFilteredIuran();
            if (!filtered || filtered.length === 0) return showToast('Tidak ada data iuran untuk dicetak', 'error');

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape', 'mm', 'a4');

            // Kop Dokumen Resmi
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(71, 85, 105);
            doc.text('PEMERINTAH KABUPATEN BANYUWANGI - KECAMATAN TEGALSARI', 14, 12);

            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text('PEMERINTAH DESA TEGALSARI', 14, 18);

            doc.setFontSize(11);
            doc.setTextColor(180, 83, 9);
            doc.text('DAFTAR POTONGAN IURAN & SIMPANAN WAJIB PERANGKAT DESA', 14, 24);

            // Garis Pembatas Kop
            doc.setDrawColor(203, 213, 225);
            doc.setLineWidth(0.8);
            doc.line(14, 27, 283, 27);
            doc.setLineWidth(0.2);
            doc.line(14, 28, 283, 28);

            // Sub-info: Periode, Jumlah Data, Tanggal Cetak
            const periodeFilt = document.getElementById('filterIuranPeriode').value;
            const teksPeriode = periodeFilt === 'semua' ? 'Semua Periode' : periodeFilt;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            doc.setTextColor(51, 65, 85);
            doc.text(`Periode : ${teksPeriode}   |   Jumlah Perangkat : ${filtered.length} Orang`, 14, 33);

            const nowStr = new Date().toLocaleDateString('id-ID', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            doc.text(`Dicetak : ${nowStr} WIB`, 283, 33, { align: 'right' });

            const head = [
                [
                    { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Periode', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Nama Anggota', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Bln', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'BPJS Ketenagakerjaan', colSpan: 2, styles: { halign: 'center' } },
                    { content: 'Kas Amal', colSpan: 2, styles: { halign: 'center' } },
                    { content: 'Tabungan', colSpan: 2, styles: { halign: 'center' } },
                    { content: 'Pot. Lalu', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Titip SPPD', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Pot. Lain', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'TOTAL (Rp)', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Dibayar (Rp)', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
                    { content: 'Sisa (Rp)', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } }
                ],
                [
                    { content: 'Tarif', styles: { halign: 'center' } },
                    { content: 'Jumlah', styles: { halign: 'center' } },
                    { content: 'Tarif', styles: { halign: 'center' } },
                    { content: 'Jumlah', styles: { halign: 'center' } },
                    { content: 'Tarif', styles: { halign: 'center' } },
                    { content: 'Jumlah', styles: { halign: 'center' } }
                ]
            ];

            const fmtRp = (num) => (!num || num === 0) ? '-' : new Intl.NumberFormat('id-ID').format(num);

            const body = [];
            let sumJBpjs = 0, sumJAmal = 0, sumJTab = 0, sumPot = 0, sumSppd = 0, sumPotLain = 0, sumTotal = 0, sumBayar = 0, sumSisa = 0;

            filtered.forEach((t, i) => {
                sumJBpjs += (t.jmlBpjs || 0);
                sumJAmal += (t.jmlAmal || 0);
                sumJTab += (t.jmlTab || 0);
                sumPot += (t.potLalu || 0);
                sumSppd += (t.titipSppd || 0);
                sumPotLain += (t.potLain || 0);
                sumTotal += (t.total || 0);
                sumBayar += (t.dibayar || 0);
                sumSisa += (t.sisa || 0);

                body.push([
                    { content: String(i + 1), styles: { halign: 'center' } },
                    { content: t.periode || '-', styles: { halign: 'center' } },
                    { content: t.nama || '-', styles: { halign: 'left', fontStyle: 'bold' } },
                    { content: String(t.jmlBulan || 1), styles: { halign: 'center' } },
                    { content: fmtRp(t.bpjsBln), styles: { halign: 'right', textColor: [100, 116, 139] } },
                    { content: fmtRp(t.jmlBpjs), styles: { halign: 'right', fontStyle: 'bold' } },
                    { content: fmtRp(t.amalBln), styles: { halign: 'right', textColor: [100, 116, 139] } },
                    { content: fmtRp(t.jmlAmal), styles: { halign: 'right', fontStyle: 'bold' } },
                    { content: fmtRp(t.tabBln), styles: { halign: 'right', textColor: [100, 116, 139] } },
                    { content: fmtRp(t.jmlTab), styles: { halign: 'right', fontStyle: 'bold' } },
                    { content: fmtRp(t.potLalu), styles: { halign: 'right' } },
                    { content: fmtRp(t.titipSppd), styles: { halign: 'right' } },
                    { content: fmtRp(t.potLain), styles: { halign: 'right' } },
                    { content: fmtRp(t.total), styles: { halign: 'right', fontStyle: 'bold', textColor: [30, 41, 59] } },
                    { content: fmtRp(t.dibayar), styles: { halign: 'right', fontStyle: 'bold', textColor: [22, 101, 52] } },
                    { content: fmtRp(t.sisa), styles: { halign: 'right', fontStyle: 'bold', textColor: t.sisa > 0 ? [220, 38, 38] : [100, 116, 139] } }
                ]);
            });

            // Baris Total Keseluruhan
            body.push([
                { content: 'TOTAL KESELURUHAN', colSpan: 4, styles: { halign: 'center', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: '-', styles: { halign: 'center', fillColor: [241, 245, 249], textColor: [100, 116, 139] } },
                { content: fmtRp(sumJBpjs), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: '-', styles: { halign: 'center', fillColor: [241, 245, 249], textColor: [100, 116, 139] } },
                { content: fmtRp(sumJAmal), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: '-', styles: { halign: 'center', fillColor: [241, 245, 249], textColor: [100, 116, 139] } },
                { content: fmtRp(sumJTab), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: fmtRp(sumPot), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: fmtRp(sumSppd), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: fmtRp(sumPotLain), styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
                { content: fmtRp(sumTotal), styles: { halign: 'right', fontStyle: 'bold', fillColor: [254, 243, 199], textColor: [146, 64, 14] } },
                { content: fmtRp(sumBayar), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [22, 101, 52] } },
                { content: fmtRp(sumSisa), styles: { halign: 'right', fontStyle: 'bold', fillColor: sumSisa > 0 ? [254, 242, 242] : [241, 245, 249], textColor: sumSisa > 0 ? [185, 28, 28] : [100, 116, 139] } }
            ]);

            doc.autoTable({
                startY: 36,
                head: head,
                body: body,
                theme: 'grid',
                headStyles: {
                    fillColor: [30, 41, 59],
                    textColor: [255, 255, 255],
                    fontSize: 6.8,
                    fontStyle: 'bold',
                    halign: 'center',
                    valign: 'middle'
                },
                styles: {
                    fontSize: 6.8,
                    cellPadding: { top: 1.5, right: 1.2, bottom: 1.5, left: 1.2 },
                    lineColor: [226, 232, 240],
                    lineWidth: 0.15
                },
                alternateRowStyles: {
                    fillColor: [248, 250, 252]
                },
                columnStyles: {
                    0: { cellWidth: 7 },
                    1: { cellWidth: 20 },
                    2: { cellWidth: 32 },
                    3: { cellWidth: 7 },
                    4: { cellWidth: 14 },
                    5: { cellWidth: 16 },
                    6: { cellWidth: 14 },
                    7: { cellWidth: 16 },
                    8: { cellWidth: 14 },
                    9: { cellWidth: 16 },
                    10: { cellWidth: 15 },
                    11: { cellWidth: 15 },
                    12: { cellWidth: 15 },
                    13: { cellWidth: 22 },
                    14: { cellWidth: 21 },
                    15: { cellWidth: 21 }
                }
            });

            let currentY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 6 : 40;

            // Cek jika halaman tidak cukup untuk kartu ringkasan dan tanda tangan
            if (currentY + 46 > 198) {
                doc.addPage();
                currentY = 15;
            }

            // Kartu Ringkasan Eksekutif
            const cardW = 60;
            const cardH = 13;
            const cardGap = 8;
            const startCardX = 14;

            // Card 1: Total Kewajiban
            doc.setFillColor(254, 243, 199);
            doc.setDrawColor(245, 158, 11);
            doc.setLineWidth(0.3);
            doc.roundedRect(startCardX, currentY, cardW, cardH, 1.5, 1.5, 'FD');
            doc.setFontSize(6.8); doc.setFont('helvetica', 'bold'); doc.setTextColor(146, 64, 14);
            doc.text('TOTAL KEWAJIBAN / POTONGAN', startCardX + 3, currentY + 4.5);
            doc.setFontSize(9.5); doc.setTextColor(180, 83, 9);
            doc.text(formatRupiah(sumTotal), startCardX + 3, currentY + 10.5);

            // Card 2: Total Disetor
            const card2X = startCardX + cardW + cardGap;
            doc.setFillColor(240, 253, 244);
            doc.setDrawColor(34, 197, 94);
            doc.roundedRect(card2X, currentY, cardW, cardH, 1.5, 1.5, 'FD');
            doc.setFontSize(6.8); doc.setFont('helvetica', 'bold'); doc.setTextColor(22, 101, 52);
            doc.text('TOTAL TELAH DISETOR / DIBAYAR', card2X + 3, currentY + 4.5);
            doc.setFontSize(9.5); doc.setTextColor(21, 128, 61);
            doc.text(formatRupiah(sumBayar), card2X + 3, currentY + 10.5);

            // Card 3: Total Sisa
            const card3X = card2X + cardW + cardGap;
            doc.setFillColor(sumSisa > 0 ? 254 : 241, sumSisa > 0 ? 242 : 245, sumSisa > 0 ? 242 : 249);
            doc.setDrawColor(sumSisa > 0 ? 239 : 148, sumSisa > 0 ? 68 : 163, sumSisa > 0 ? 68 : 184);
            doc.roundedRect(card3X, currentY, cardW, cardH, 1.5, 1.5, 'FD');
            doc.setFontSize(6.8); doc.setFont('helvetica', 'bold'); doc.setTextColor(sumSisa > 0 ? 153 : 71, sumSisa > 0 ? 27 : 85, sumSisa > 0 ? 27 : 105);
            doc.text('TOTAL SISA TUNGGAKAN', card3X + 3, currentY + 4.5);
            doc.setFontSize(9.5); doc.setTextColor(sumSisa > 0 ? 185 : 51, sumSisa > 0 ? 28 : 65, sumSisa > 0 ? 28 : 85);
            doc.text(formatRupiah(sumSisa), card3X + 3, currentY + 10.5);

            currentY += cardH + 7;

            // Kolom Tanda Tangan Pengesahan
            if (currentY + 28 > 198) {
                doc.addPage();
                currentY = 15;
            }

            const dateNow = new Date().toLocaleDateString('id-ID', {
                day: 'numeric', month: 'long', year: 'numeric'
            });

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(30, 41, 59);

            // Kiri: Mengetahui Kepala Desa
            doc.text('Mengetahui,', 25, currentY);
            doc.setFont('helvetica', 'bold');
            doc.text('Kepala Desa Tegalsari', 25, currentY + 4.5);
            doc.setFont('helvetica', 'normal');
            doc.text('( .................................................... )', 25, currentY + 22);

            // Kanan: Bendahara Desa
            doc.text(`Tegalsari, ${dateNow}`, 215, currentY);
            doc.setFont('helvetica', 'bold');
            doc.text('Bendahara Desa Tegalsari', 215, currentY + 4.5);
            doc.setFont('helvetica', 'normal');
            doc.text('( .................................................... )', 215, currentY + 22);

            // Watermark & Penomoran Halaman (Two-Pass)
            const totalPages = doc.internal.getNumberOfPages();
            for (let p = 1; p <= totalPages; p++) {
                doc.setPage(p);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7.5);
                doc.setTextColor(148, 163, 184);

                doc.setDrawColor(226, 232, 240);
                doc.setLineWidth(0.2);
                doc.line(14, 201, 283, 201);

                doc.text('Sistem Informasi Pengelolaan Keuangan Desa Tegalsari', 14, 205);
                doc.text(`Halaman ${p} dari ${totalPages}`, 283, 205, { align: 'right' });
            }

            const cleanName = periodeFilt === 'semua' ? 'Semua_Periode' : periodeFilt.replace(/[^a-zA-Z0-9]/g, '_');
            doc.save(`Laporan_Iuran_Wajib_${cleanName}_${new Date().getTime()}.pdf`);
            showToast('PDF Iuran Wajib berhasil diunduh', 'success');
        });

        // ==================== AMAL TABS & VIEW ====================
        let idEditAmal = null;
        function updateUIAmal() {
            const fN = document.getElementById('filterNamaAmal').value.toLowerCase();
            const fJ = document.getElementById('filterJenisAmal').value;
            const filtered = (amalData || []).filter(t =>
                matchesActiveYearItem(t) &&
                (!fN || (t.nama && t.nama.toLowerCase().includes(fN))) &&
                (fJ === 'semua' || t.jenis === fJ)
            );

            let mS = 0, kS = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Pemasukan') mS += t.jumlah;
                else if (t.jenis === 'Pengeluaran') kS += t.jumlah;
            });
            const saldoAwalAmal = (!fN && fJ === 'semua') ? getCarryOverAmal() : 0;
            const saldoNetto = saldoAwalAmal + mS - kS;

            document.getElementById('totalPemasukanAmal').textContent = formatRupiah(mS);
            document.getElementById('totalPengeluaranAmal').textContent = formatRupiah(kS);
            document.getElementById('saldoNettoAmal').textContent = formatRupiah(saldoNetto);

            const elNetto = document.getElementById('saldoNettoAmal');
            if (saldoNetto < 0) elNetto.className = 'text-3xl font-bold text-red-600 break-words';
            else elNetto.className = 'text-3xl font-bold text-red-700 break-words';

            const amalNote = document.getElementById('amalSaldoAwalNote');
            if (amalNote) {
                if (saldoAwalAmal !== 0) {
                    amalNote.textContent = `Termasuk Saldo Awal (< ${activeYearFilter}): ${formatRupiah(saldoAwalAmal)}`;
                    amalNote.classList.remove('hidden');
                } else {
                    amalNote.classList.add('hidden');
                }
            }

            const tbody = document.getElementById('daftarTransaksiAmal');
            tbody.querySelectorAll('tr.amal-row').forEach(tr => tr.remove());
            const sorted = [...filtered].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

            if (sorted.length === 0 && saldoAwalAmal === 0) {
                document.getElementById('emptyStateAmal').classList.remove('hidden');
            } else {
                document.getElementById('emptyStateAmal').classList.add('hidden');
                if (saldoAwalAmal !== 0) {
                    const trCo = document.createElement('tr');
                    trCo.className = 'amal-row carryover-row';
                    trCo.innerHTML = `
                        <td class="py-3 px-4 text-xs text-center font-bold text-blue-600">SA</td>
                        <td class="py-3 px-4 text-sm font-semibold text-blue-700">01 Jan ${activeYearFilter}</td>
                        <td class="py-3 px-4 text-sm font-bold text-gray-900">Saldo Awal Amal</td>
                        <td class="py-3 px-4 text-sm"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">Pindahan &lt; ${activeYearFilter}</span></td>
                        <td class="py-3 px-4 text-sm text-gray-600">Pindahan saldo kas amal dari tahun sebelumnya</td>
                        <td class="py-3 px-4 text-sm font-extrabold font-mono text-right ${saldoAwalAmal >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${saldoAwalAmal >= 0 ? '+' : ''} ${formatRupiah(saldoAwalAmal)}</td>
                        <td class="py-3 px-4 text-center"><span class="text-xs text-blue-600 font-semibold italic">Otomatis</span></td>
                    `;
                    tbody.appendChild(trCo);
                }
                sorted.forEach((t, i) => {
                    const isM = t.jenis === 'Pemasukan';
                    const bg = isM ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
                    const tc = isM ? 'text-green-600' : 'text-red-500';
                    const isLinked = t.sourceId ? true : false;
                    const tr = document.createElement('tr');
                    tr.className = 'amal-row hover:bg-gray-50 group';
                    tr.innerHTML = `
                        <td class="py-3 px-4 text-sm text-center text-gray-500">${i + 1}</td>
                        <td class="py-3 px-4 text-sm">${formatTanggalSingkat(t.tanggal)}</td>
                        <td class="py-3 px-4 text-sm font-semibold">${t.nama}</td>
                        <td class="py-3 px-4 text-sm">
                            <span class="px-2 py-0.5 rounded text-[10px] ${bg}">${t.jenis}</span>
                            ${isLinked ? `<span class="ml-1 px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-700 border border-blue-200">Iuran</span>` : ''}
                        </td>
                        <td class="py-3 px-4 text-sm text-gray-600">${t.keterangan || '-'}</td>
                        <td class="py-3 px-4 text-sm font-bold text-right ${tc}">${isM ? '+' : '-'} ${formatRupiah(t.jumlah)}</td>
                        <td class="py-3 px-4 text-center">
                            ${isLinked ? `
                                <span class="text-xs text-gray-400 italic">Otomatis</span>
                            ` : `
                                <div class="flex justify-center items-center gap-1 mx-auto">
                                    <button onclick="editAmal('${t.id}')" class="text-gray-400 hover:text-blue-500 p-1 rounded hover:bg-blue-50" title="Edit"><i data-lucide="edit" class="w-4 h-4"></i></button>
                                    <button onclick="hapusAmal('${t.id}')" class="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                                </div>
                            `}
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
                lucide.createIcons({ root: tbody });
            }
        }

        const amMod = document.getElementById('modalAmal');
        const amCont = document.getElementById('modalAmalContent');
        document.getElementById('bukaFormAmalBtn').addEventListener('click', () => {
            idEditAmal = null;
            document.getElementById('formAmal').reset();
            document.getElementById('tanggalAmal').value = getDefaultInputDate();
            amMod.classList.remove('hidden');
            setTimeout(() => { amMod.classList.remove('opacity-0'); amCont.classList.remove('scale-95'); }, 10);
        });
        const clsAmal = () => { amMod.classList.add('opacity-0'); amCont.classList.add('scale-95'); setTimeout(() => amMod.classList.add('hidden'), 300); }
        document.getElementById('tutupFormAmalBtn').addEventListener('click', clsAmal);
        document.getElementById('batalFormAmalBtn').addEventListener('click', clsAmal);

        window.editAmal = (id) => {
            const tx = amalData.find(t => t.id === id);
            if (!tx) return;
            idEditAmal = id;

            let rawDate = tx.tanggal || '';
            if (rawDate.includes('T')) rawDate = rawDate.split('T')[0];

            document.getElementById('tanggalAmal').value = rawDate;
            document.getElementById('namaAmal').value = tx.nama;
            document.getElementById('jenisAmal').value = tx.jenis;
            document.getElementById('jumlahAmal').value = new Intl.NumberFormat('id-ID').format(tx.jumlah);
            document.getElementById('keteranganAmal').value = tx.keterangan || '';

            amMod.classList.remove('hidden');
            setTimeout(() => { amMod.classList.remove('opacity-0'); amCont.classList.remove('scale-95'); }, 10);
        };

        document.getElementById('jumlahAmal').addEventListener('input', e => {
            let v = e.target.value.replace(/[^,\d]/g, '');
            e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
        });

        document.getElementById('formAmal').addEventListener('submit', (e) => {
            e.preventDefault();
            const t = {
                id: idEditAmal || generateId(),
                tanggal: document.getElementById('tanggalAmal').value,
                nama: document.getElementById('namaAmal').value,
                jenis: document.getElementById('jenisAmal').value,
                jumlah: parseInt(document.getElementById('jumlahAmal').value.replace(/[^0-9]/g, '') || 0),
                keterangan: document.getElementById('keteranganAmal').value,
                timestamp: new Date().toISOString()
            };
            if (!t.nama || !t.jumlah) return showToast('Lengkapi form/jumlah', 'error');

            if (idEditAmal) {
                API.updateAmal(t, () => {
                    if (isGAS) { const idx = amalData.findIndex(x => x.id === t.id); if (idx > -1) amalData[idx] = t; }
                    updateUIAmal(); clsAmal(); showToast('Transaksi Amal diubah');
                });
            } else {
                API.saveAmal(t, () => {
                    if (isGAS) amalData.push(t);
                    updateUIAmal(); clsAmal();
                    showToast('Transaksi Amal disimpan');
                });
            }
        });

        window.hapusAmal = (id) => {
            if (confirm('Hapus transaksi amal ini?')) {
                API.delAmal(id, () => {
                    if (isGAS) amalData = amalData.filter(t => t.id !== id);
                    updateUIAmal(); showToast('Dihapus', 'info');
                });
            }
        };

        ['filterNamaAmal', 'filterJenisAmal'].forEach(id => document.getElementById(id).addEventListener('change', updateUIAmal));
        document.getElementById('filterNamaAmal').addEventListener('keyup', updateUIAmal);
        document.getElementById('resetFilterAmalBtn').addEventListener('click', () => {
            document.getElementById('filterNamaAmal').value = '';
            document.getElementById('filterJenisAmal').value = 'semua';
            updateUIAmal();
        });

        document.getElementById('exportPdfAmalBtn').addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape');

            doc.setFontSize(16); doc.text(`Laporan Transaksi Kas Amal (${getActiveYearLabel()})`, 14, 15);

            const fN = document.getElementById('filterNamaAmal').value;
            const fJ = document.getElementById('filterJenisAmal').value;
            doc.setFontSize(11);
            doc.text(`Nama/Penerima: ${fN || 'Semua'} | Jenis: ${fJ === 'semua' ? 'Semua' : fJ}`, 14, 22);

            const filtered = amalData.filter(t =>
                matchesActiveYearItem(t) &&
                (!fN || (t.nama && t.nama.toLowerCase().includes(fN.toLowerCase()))) &&
                (fJ === 'semua' || t.jenis === fJ)
            );
            const sorted = [...filtered].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            const saldoAwalAmalPdf = (!fN && fJ === 'semua') ? getCarryOverAmal() : 0;
            const tableData = [];
            if (saldoAwalAmalPdf !== 0) {
                tableData.push(['SA', `01 Jan ${activeYearFilter}`, 'Saldo Awal Amal', 'Pindahan', `Saldo amal tahun sebelumnya (< ${activeYearFilter})`, formatRupiah(saldoAwalAmalPdf)]);
            }
            sorted.forEach((t, i) => {
                tableData.push([i + 1, formatTanggalSingkat(t.tanggal), t.nama, t.jenis, t.keterangan || '-', formatRupiah(t.jumlah)]);
            });

            doc.autoTable({
                startY: 28, head: [['No', 'Tanggal', 'Nama / Penerima', 'Jenis', 'Keterangan', 'Jumlah (Rp)']], body: tableData,
                theme: 'striped', headStyles: { fillColor: [220, 38, 38] },
                styles: { fontSize: 9 }
            });

            let mS = 0, kS = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Pemasukan') mS += t.jumlah;
                else if (t.jenis === 'Pengeluaran') kS += t.jumlah;
            });
            const sN = saldoAwalAmalPdf + mS - kS;

            const finalY = doc.lastAutoTable.finalY || 28;
            doc.setFontSize(11);
            let yOffA = finalY + 10;
            if (saldoAwalAmalPdf !== 0) {
                doc.text(`Saldo Awal Amal (< ${activeYearFilter}): ${formatRupiah(saldoAwalAmalPdf)}`, 14, yOffA);
                yOffA += 7;
            }
            doc.text(`Total Pemasukan Amal: ${formatRupiah(mS)}`, 14, yOffA);
            doc.text(`Total Pengeluaran Amal: ${formatRupiah(kS)}`, 14, yOffA + 7);
            doc.setFont(undefined, 'bold');
            doc.text(`Saldo Akhir Amal: ${formatRupiah(sN)}`, 14, yOffA + 14);

            doc.save(`Laporan_Amal_${new Date().getTime()}.pdf`);
            showToast('PDF Amal berhasil dibuat', 'success');
        });

        // ==================== BPJS TK TABS & VIEW ====================
        let idEditBpjs = null;
        function updateUIBpjs() {
            const fN = document.getElementById('filterNamaBpjs').value.toLowerCase();
            const fJ = document.getElementById('filterJenisBpjs').value;
            const filtered = (bpjsData || []).filter(t =>
                matchesActiveYearItem(t) &&
                (!fN || (t.nama && t.nama.toLowerCase().includes(fN))) &&
                (fJ === 'semua' || t.jenis === fJ)
            );

            let mS = 0, kS = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Pemasukan') mS += t.jumlah;
                else if (t.jenis === 'Pengeluaran') kS += t.jumlah;
            });
            const saldoAwalBpjs = (!fN && fJ === 'semua') ? getCarryOverBpjs() : 0;
            const saldoNetto = saldoAwalBpjs + mS - kS;

            document.getElementById('totalPemasukanBpjs').textContent = formatRupiah(mS);
            document.getElementById('totalPengeluaranBpjs').textContent = formatRupiah(kS);
            document.getElementById('saldoNettoBpjs').textContent = formatRupiah(saldoNetto);

            const elNetto = document.getElementById('saldoNettoBpjs');
            if (saldoNetto < 0) elNetto.className = 'text-3xl font-bold text-red-600 break-words';
            else elNetto.className = 'text-3xl font-bold text-indigo-700 break-words';

            const bpjsNote = document.getElementById('bpjsSaldoAwalNote');
            if (bpjsNote) {
                if (saldoAwalBpjs !== 0) {
                    bpjsNote.textContent = `Termasuk Saldo Awal (< ${activeYearFilter}): ${formatRupiah(saldoAwalBpjs)}`;
                    bpjsNote.classList.remove('hidden');
                } else {
                    bpjsNote.classList.add('hidden');
                }
            }

            const tbody = document.getElementById('daftarTransaksiBpjs');
            tbody.querySelectorAll('tr.bpjs-row').forEach(tr => tr.remove());
            const sorted = [...filtered].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

            if (sorted.length === 0 && saldoAwalBpjs === 0) {
                document.getElementById('emptyStateBpjs').classList.remove('hidden');
            } else {
                document.getElementById('emptyStateBpjs').classList.add('hidden');
                if (saldoAwalBpjs !== 0) {
                    const trCo = document.createElement('tr');
                    trCo.className = 'bpjs-row carryover-row';
                    trCo.innerHTML = `
                        <td class="py-3 px-4 text-xs text-center font-bold text-blue-600">SA</td>
                        <td class="py-3 px-4 text-sm font-semibold text-blue-700">01 Jan ${activeYearFilter}</td>
                        <td class="py-3 px-4 text-sm font-bold text-gray-900">Saldo Awal BPJS TK</td>
                        <td class="py-3 px-4 text-sm"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">Pindahan &lt; ${activeYearFilter}</span></td>
                        <td class="py-3 px-4 text-sm text-gray-600">Pindahan sisa saldo BPJS Ketenagakerjaan dari tahun sebelumnya</td>
                        <td class="py-3 px-4 text-sm font-extrabold font-mono text-right ${saldoAwalBpjs >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${saldoAwalBpjs >= 0 ? '+' : ''} ${formatRupiah(saldoAwalBpjs)}</td>
                        <td class="py-3 px-4 text-center"><span class="text-xs text-blue-600 font-semibold italic">Otomatis</span></td>
                    `;
                    tbody.appendChild(trCo);
                }
                sorted.forEach((t, i) => {
                    const isM = t.jenis === 'Pemasukan';
                    const bg = isM ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700';
                    const tc = isM ? 'text-green-600' : 'text-indigo-500';
                    const isLinked = t.sourceId ? true : false;
                    const tr = document.createElement('tr');
                    tr.className = 'bpjs-row hover:bg-gray-50 group';
                    tr.innerHTML = `
                        <td class="py-3 px-4 text-sm text-center text-gray-500">${i + 1}</td>
                        <td class="py-3 px-4 text-sm">${formatTanggalSingkat(t.tanggal)}</td>
                        <td class="py-3 px-4 text-sm font-semibold">${t.nama}</td>
                        <td class="py-3 px-4 text-sm">
                            <span class="px-2 py-0.5 rounded text-[10px] ${bg}">${t.jenis}</span>
                            ${isLinked ? `<span class="ml-1 px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-700 border border-blue-200">Iuran</span>` : ''}
                        </td>
                        <td class="py-3 px-4 text-sm text-gray-600">${t.keterangan || '-'}</td>
                        <td class="py-3 px-4 text-sm font-bold text-right ${tc}">${isM ? '+' : '-'} ${formatRupiah(t.jumlah)}</td>
                        <td class="py-3 px-4 text-center">
                            ${isLinked ? `
                                <span class="text-xs text-gray-400 italic">Otomatis</span>
                            ` : `
                                <div class="flex justify-center items-center gap-1 mx-auto">
                                    <button onclick="editBpjs('${t.id}')" class="text-gray-400 hover:text-blue-500 p-1 rounded hover:bg-blue-50" title="Edit"><i data-lucide="edit" class="w-4 h-4"></i></button>
                                    <button onclick="hapusBpjs('${t.id}')" class="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                                </div>
                            `}
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
                lucide.createIcons({ root: tbody });
            }
        }

        const bpMod = document.getElementById('modalBpjs');
        const bpCont = document.getElementById('modalBpjsContent');
        document.getElementById('bukaFormBpjsBtn').addEventListener('click', () => {
            idEditBpjs = null;
            document.getElementById('formBpjs').reset();
            document.getElementById('tanggalBpjs').value = getDefaultInputDate();
            bpMod.classList.remove('hidden');
            setTimeout(() => { bpMod.classList.remove('opacity-0'); bpCont.classList.remove('scale-95'); }, 10);
        });
        const clsBpjs = () => { bpMod.classList.add('opacity-0'); bpCont.classList.add('scale-95'); setTimeout(() => bpMod.classList.add('hidden'), 300); }
        document.getElementById('tutupFormBpjsBtn').addEventListener('click', clsBpjs);
        document.getElementById('batalFormBpjsBtn').addEventListener('click', clsBpjs);

        window.editBpjs = (id) => {
            const tx = bpjsData.find(t => t.id === id);
            if (!tx) return;
            idEditBpjs = id;

            let rawDate = tx.tanggal || '';
            if (rawDate.includes('T')) rawDate = rawDate.split('T')[0];

            document.getElementById('tanggalBpjs').value = rawDate;
            document.getElementById('namaBpjs').value = tx.nama;
            document.getElementById('jenisBpjs').value = tx.jenis;
            document.getElementById('jumlahBpjs').value = new Intl.NumberFormat('id-ID').format(tx.jumlah);
            document.getElementById('keteranganBpjs').value = tx.keterangan || '';

            bpMod.classList.remove('hidden');
            setTimeout(() => { bpMod.classList.remove('opacity-0'); bpCont.classList.remove('scale-95'); }, 10);
        };

        document.getElementById('jumlahBpjs').addEventListener('input', e => {
            let v = e.target.value.replace(/[^,\d]/g, '');
            e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
        });

        document.getElementById('formBpjs').addEventListener('submit', (e) => {
            e.preventDefault();
            const t = {
                id: idEditBpjs || generateId(),
                tanggal: document.getElementById('tanggalBpjs').value,
                nama: document.getElementById('namaBpjs').value,
                jenis: document.getElementById('jenisBpjs').value,
                jumlah: parseInt(document.getElementById('jumlahBpjs').value.replace(/[^0-9]/g, '') || 0),
                keterangan: document.getElementById('keteranganBpjs').value,
                timestamp: new Date().toISOString()
            };
            if (!t.nama || !t.jumlah) return showToast('Lengkapi form/jumlah', 'error');

            if (idEditBpjs) {
                API.updateBpjs(t, () => {
                    if (isGAS) { const idx = bpjsData.findIndex(x => x.id === t.id); if (idx > -1) bpjsData[idx] = t; }
                    updateUIBpjs(); clsBpjs(); showToast('Transaksi BPJS TK diubah');
                });
            } else {
                API.saveBpjs(t, () => {
                    if (isGAS) bpjsData.push(t);
                    updateUIBpjs(); clsBpjs();
                    showToast('Transaksi BPJS TK disimpan');
                });
            }
        });

        window.hapusBpjs = (id) => {
            if (confirm('Hapus transaksi BPJS TK ini?')) {
                API.delBpjs(id, () => {
                    if (isGAS) bpjsData = bpjsData.filter(t => t.id !== id);
                    updateUIBpjs(); showToast('Dihapus', 'info');
                });
            }
        };

        ['filterNamaBpjs', 'filterJenisBpjs'].forEach(id => document.getElementById(id).addEventListener('change', updateUIBpjs));
        document.getElementById('filterNamaBpjs').addEventListener('keyup', updateUIBpjs);
        document.getElementById('resetFilterBpjsBtn').addEventListener('click', () => {
            document.getElementById('filterNamaBpjs').value = '';
            document.getElementById('filterJenisBpjs').value = 'semua';
            updateUIBpjs();
        });

        document.getElementById('exportPdfBpjsBtn').addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape');

            doc.setFontSize(16); doc.text(`Laporan Transaksi Kas BPJS Ketenagakerjaan (${getActiveYearLabel()})`, 14, 15);

            const fN = document.getElementById('filterNamaBpjs').value;
            const fJ = document.getElementById('filterJenisBpjs').value;
            doc.setFontSize(11);
            doc.text(`Pihak Terkait/Anggota: ${fN || 'Semua'} | Jenis: ${fJ === 'semua' ? 'Semua' : fJ}`, 14, 22);

            const filtered = bpjsData.filter(t =>
                matchesActiveYearItem(t) &&
                (!fN || (t.nama && t.nama.toLowerCase().includes(fN.toLowerCase()))) &&
                (fJ === 'semua' || t.jenis === fJ)
            );
            const sorted = [...filtered].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            const saldoAwalBpjsPdf = (!fN && fJ === 'semua') ? getCarryOverBpjs() : 0;
            const tableData = [];
            if (saldoAwalBpjsPdf !== 0) {
                tableData.push(['SA', `01 Jan ${activeYearFilter}`, 'Saldo Awal BPJS TK', 'Pindahan', `Sisa saldo BPJS tahun sebelumnya (< ${activeYearFilter})`, formatRupiah(saldoAwalBpjsPdf)]);
            }
            sorted.forEach((t, i) => {
                tableData.push([i + 1, formatTanggalSingkat(t.tanggal), t.nama, t.jenis, t.keterangan || '-', formatRupiah(t.jumlah)]);
            });

            doc.autoTable({
                startY: 28, head: [['No', 'Tanggal', 'Nama / Pihak Terkait', 'Jenis', 'Keterangan', 'Jumlah (Rp)']], body: tableData,
                theme: 'striped', headStyles: { fillColor: [79, 70, 229] },
                styles: { fontSize: 9 }
            });

            let mS = 0, kS = 0;
            filtered.forEach(t => {
                if (t.jenis === 'Pemasukan') mS += t.jumlah;
                else if (t.jenis === 'Pengeluaran') kS += t.jumlah;
            });
            const sN = saldoAwalBpjsPdf + mS - kS;

            const finalY = doc.lastAutoTable.finalY || 28;
            doc.setFontSize(11);
            let yOffB = finalY + 10;
            if (saldoAwalBpjsPdf !== 0) {
                doc.text(`Saldo Awal BPJS TK (< ${activeYearFilter}): ${formatRupiah(saldoAwalBpjsPdf)}`, 14, yOffB);
                yOffB += 7;
            }
            doc.text(`Total Pemasukan BPJS TK: ${formatRupiah(mS)}`, 14, yOffB);
            doc.text(`Total Pengeluaran BPJS TK: ${formatRupiah(kS)}`, 14, yOffB + 7);
            doc.setFont(undefined, 'bold');
            doc.text(`Saldo Akhir BPJS TK: ${formatRupiah(sN)}`, 14, yOffB + 14);

            doc.save(`Laporan_BPJS_${new Date().getTime()}.pdf`);
            showToast('PDF BPJS TK berhasil dibuat', 'success');
        });

