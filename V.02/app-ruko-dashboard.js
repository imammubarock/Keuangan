        // ==================== SEWA RUKO & DENAH LAPANGAN (TANPA GESER) ====================
        let idEditSewaRuko = null;

        function getActiveRentalForUnit(unit) {
            if (!sewaRukoData || sewaRukoData.length === 0 || !unit) return null;
            const kode = (unit.kode || '').trim().toLowerCase();
            const nama = (unit.namaUnit || '').trim().toLowerCase();
            const id = (unit.id || '').trim().toLowerCase();
            const cleanKode = kode.replace(/[^a-z0-9]/g, '');

            const pool = sewaRukoData.filter(t => matchesActiveYearRuko(t));
            const matches = pool.filter(t => {
                if (!t.noRuko) return false;
                const noR = t.noRuko.trim().toLowerCase();
                const cleanNoR = noR.replace(/[^a-z0-9]/g, '');
                return noR === kode || noR === nama || noR === id ||
                    (cleanKode && cleanNoR === cleanKode) ||
                    (kode && noR.includes(kode)) || (noR && kode.includes(noR));
            });

            if (matches.length === 0) return null;
            matches.sort((a, b) => new Date(b.periodeAkhir || b.tglBayar || b.timestamp || 0) - new Date(a.periodeAkhir || a.tglBayar || a.timestamp || 0));
            return matches[0];
        }

        function updateSizeButtonsUI() { /* Grid responsif otomatis tanpa tombol ukuran */ }

        function findNextAvailableSlot(existingUnits, w, h, gap) {
            const idx = (existingUnits || []).length;
            const col = idx % 6;
            const row = Math.floor(idx / 6);
            return { x: 20 + col * ((w || 105) + (gap || 14)), y: 20 + row * ((h || 72) + (gap || 14)) };
        }

        function classifyUnitStatus(rental, todayStr) {
            if (!rental) return 'kosong';
            const sisa = Number(rental.sisaTagihan) || 0;
            const isOverdue = rental.periodeAkhir && rental.periodeAkhir < todayStr;
            let diffDays = 999;
            if (rental.periodeAkhir) {
                const d1 = new Date();
                const d2 = new Date(rental.periodeAkhir);
                diffDays = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
            }
            if (isOverdue || diffDays <= 15) return 'tempo';
            if (sisa > 0) return 'cicilan';
            return 'lunas';
        }

        function renderDenahRuko() {
            const grid = document.getElementById('canvasDenahRuko');
            if (!grid) return;
            grid.innerHTML = '';

            const todayStr = new Date().toISOString().split('T')[0];
            const sortedUnits = [...(denahRukoData || [])].sort((a, b) =>
                String(a.kode || a.namaUnit || '').localeCompare(String(b.kode || b.namaUnit || ''), 'id', { numeric: true, sensitivity: 'base' })
            );

            const counts = { semua: sortedUnits.length, lunas: 0, cicilan: 0, tempo: 0, kosong: 0 };
            const enriched = sortedUnits.map(unit => {
                const rental = getActiveRentalForUnit(unit);
                const statusKey = classifyUnitStatus(rental, todayStr);
                counts[statusKey] = (counts[statusKey] || 0) + 1;
                return { unit, rental, statusKey };
            });

            const cntMap = {
                cntDenahSemua: counts.semua,
                cntDenahLunas: counts.lunas,
                cntDenahCicilan: counts.cicilan,
                cntDenahTempo: counts.tempo,
                cntDenahKosong: counts.kosong
            };
            Object.keys(cntMap).forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = String(cntMap[id]);
            });

            const visibleItems = enriched.filter(item => activeDenahFilter === 'semua' || item.statusKey === activeDenahFilter);

            if (visibleItems.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full py-10 text-center rounded-2xl border border-dashed border-gray-200 text-xs text-gray-400">
                        ${sortedUnits.length === 0 ? 'Belum ada unit ruko. Klik "Tambah Unit" untuk menambahkan.' : 'Tidak ada unit ruko pada kategori filter ini.'}
                    </div>
                `;
                renderOptionsNoRuko();
                return;
            }

            visibleItems.forEach(({ unit, rental, statusKey }, idx) => {
                const isOccupied = !!rental;
                let statusLabel = 'Kosong';
                let statusDotClass = 'bg-slate-400';
                let statusPillClass = 'bg-slate-100 text-slate-600';
                let cardStateClass = 'ruko-card--kosong';
                let subLineHtml = '<span class="text-[11px] text-gray-400">Siap disewakan</span>';
                let footLeftHtml = `<span class="text-[10px] text-gray-400 truncate">${unit.namaUnit || unit.kode}</span>`;

                if (isOccupied) {
                    const sisa = Number(rental.sisaTagihan) || 0;
                    const dibayar = Number(rental.dibayar) || 0;
                    const tarif = Number(rental.tarifSewa) || 0;
                    const disetor = (rental.jmlSetor !== undefined && rental.jmlSetor !== null)
                        ? Number(rental.jmlSetor)
                        : (rental.statusSetor === 'Setor Bank' ? dibayar : 0);

                    if (statusKey === 'tempo') {
                        const isOverdue = rental.periodeAkhir && rental.periodeAkhir < todayStr;
                        statusLabel = isOverdue ? 'Jatuh Tempo' : 'Segera Habis';
                        statusDotClass = 'bg-rose-500';
                        statusPillClass = 'bg-rose-100/90 text-rose-700';
                        cardStateClass = 'ruko-card--tempo';
                    } else if (statusKey === 'cicilan') {
                        statusLabel = 'Kurang Bayar';
                        statusDotClass = 'bg-amber-500';
                        statusPillClass = 'bg-amber-100/90 text-amber-800';
                        cardStateClass = 'ruko-card--cicilan';
                    } else {
                        statusLabel = 'Lunas';
                        statusDotClass = 'bg-emerald-500';
                        statusPillClass = 'bg-emerald-100/90 text-emerald-700';
                        cardStateClass = 'ruko-card--lunas';
                    }

                    if (sisa > 0) {
                        subLineHtml = `<span class="text-[10px] font-semibold text-amber-700 truncate">Sisa ${formatRupiah(sisa)}</span>`;
                    } else if (rental.periodeAkhir) {
                        subLineHtml = `<span class="text-[10px] text-gray-500 truncate">s/d ${formatTanggalSingkat(rental.periodeAkhir)}</span>`;
                    } else {
                        subLineHtml = `<span class="text-[10px] text-emerald-600 font-semibold truncate">Terbayar penuh</span>`;
                    }

                    if (disetor >= tarif && tarif > 0) {
                        footLeftHtml = `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600"><i data-lucide="landmark" class="w-3 h-3"></i> Bank</span>`;
                    } else if (disetor > 0) {
                        footLeftHtml = `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600"><i data-lucide="landmark" class="w-3 h-3"></i> Sebagian</span>`;
                    } else {
                        footLeftHtml = `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600"><i data-lucide="wallet" class="w-3 h-3"></i> Kas Tunai</span>`;
                    }
                }

                const el = document.createElement('div');
                el.id = `ruko-box-${unit.id || idx}`;
                el.className = `ruko-unit-card ${cardStateClass} group relative rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer select-none`;

                el.innerHTML = `
                    <div class="flex items-center justify-between gap-1.5">
                        <span class="ruko-unit-code font-extrabold text-sm tracking-tight truncate">${unit.kode}</span>
                        <div class="flex items-center gap-1 shrink-0">
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPillClass}">
                                <span class="w-1.5 h-1.5 rounded-full ${statusDotClass}"></span>
                                <span>${statusLabel}</span>
                            </span>
                            ${isModeKelolaUnit ? `
                                <button type="button" onclick="event.stopPropagation(); hapusUnitDenah('${unit.id}')"
                                    class="w-6 h-6 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors"
                                    title="Hapus Unit ${unit.kode}">
                                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>

                    <div class="min-w-0 space-y-0.5">
                        <p class="ruko-unit-tenant text-xs font-bold truncate ${isOccupied ? 'text-gray-900' : 'text-gray-400 font-medium italic'}"
                            title="${isOccupied ? rental.namaPenyewa : (unit.namaUnit || 'Unit Tersedia')}">
                            ${isOccupied ? rental.namaPenyewa : (unit.namaUnit || 'Unit Tersedia')}
                        </p>
                        <div class="flex items-center min-w-0">${subLineHtml}</div>
                    </div>

                    <div class="flex items-center justify-between gap-1 pt-2 border-t border-black/5">
                        <div class="min-w-0 truncate">${footLeftHtml}</div>
                        <span class="text-[10px] font-bold shrink-0 transition-transform group-hover:translate-x-0.5 ${isOccupied ? 'text-emerald-700' : 'text-blue-600'}">
                            ${isOccupied ? 'Riwayat →' : '+ Sewa'}
                        </span>
                    </div>
                `;

                el.addEventListener('click', () => {
                    if (isOccupied) {
                        bukaModalRiwayatRuko(rental.id);
                    } else {
                        bukaFormSewaDenganUnit(unit.kode);
                    }
                });

                grid.appendChild(el);
            });

            lucide.createIcons({ root: grid });
            renderOptionsNoRuko();
        }

        // Filter pills Denah Ruko
        document.querySelectorAll('#denahFilterBar [data-denah-filter]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeDenahFilter = btn.getAttribute('data-denah-filter') || 'semua';
                document.querySelectorAll('#denahFilterBar [data-denah-filter]').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                renderDenahRuko();
            });
        });

        // Toggle Mode Kelola Unit (Hapus Unit)
        const btnKelolaUnit = document.getElementById('btnKelolaUnitDenah');
        const labelKelolaUnit = document.getElementById('labelKelolaUnitDenah');
        if (btnKelolaUnit) {
            btnKelolaUnit.addEventListener('click', () => {
                isModeKelolaUnit = !isModeKelolaUnit;
                if (isModeKelolaUnit) {
                    btnKelolaUnit.className = 'h-8 text-xs bg-rose-600 text-white font-bold px-3 rounded-xl shadow-sm transition-all flex items-center gap-1.5 border border-rose-500';
                    if (labelKelolaUnit) labelKelolaUnit.textContent = 'Selesai Kelola';
                } else {
                    btnKelolaUnit.className = 'h-8 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 rounded-xl transition-all flex items-center gap-1.5 border border-gray-200/80';
                    if (labelKelolaUnit) labelKelolaUnit.textContent = 'Kelola Unit';
                }
                renderDenahRuko();
            });
        }

        // Tambah Unit Ruko ke Denah
        const mUnit = document.getElementById('modalUnitDenah');
        const mUnitCont = document.getElementById('modalUnitDenahContent');
        const btnTambahUnit = document.getElementById('btnTambahUnitDenah');
        if (btnTambahUnit) {
            btnTambahUnit.addEventListener('click', () => {
                document.getElementById('formTambahUnitDenah').reset();
                if (tabModeSatu) tabModeSatu.click();
                mUnit.classList.remove('hidden');
                setTimeout(() => { mUnit.classList.remove('opacity-0'); mUnitCont.classList.remove('scale-95'); }, 10);
            });
        }
        const clsModalUnit = () => {
            mUnit.classList.add('opacity-0');
            mUnitCont.classList.add('scale-95');
            setTimeout(() => mUnit.classList.add('hidden'), 300);
        };
        document.getElementById('tutupModalUnitDenahBtn')?.addEventListener('click', clsModalUnit);
        document.getElementById('batalModalUnitDenahBtn')?.addEventListener('click', clsModalUnit);

        let modeTambahUnit = 'satu';
        const tabModeSatu = document.getElementById('tabModeTambahSatu');
        const tabModeBanyak = document.getElementById('tabModeTambahBanyak');
        const boxSatu = document.getElementById('boxInputSatuUnit');
        const boxBanyak = document.getElementById('boxInputBanyakUnit');

        if (tabModeSatu && tabModeBanyak) {
            tabModeSatu.addEventListener('click', () => {
                modeTambahUnit = 'satu';
                tabModeSatu.className = 'flex-1 py-2 text-center rounded-lg bg-white text-amber-900 shadow-sm transition-all';
                tabModeBanyak.className = 'flex-1 py-2 text-center rounded-lg text-gray-500 hover:text-gray-800 transition-all';
                boxSatu.classList.remove('hidden');
                boxBanyak.classList.add('hidden');
            });
            tabModeBanyak.addEventListener('click', () => {
                modeTambahUnit = 'banyak';
                tabModeBanyak.className = 'flex-1 py-2 text-center rounded-lg bg-white text-amber-900 shadow-sm transition-all';
                tabModeSatu.className = 'flex-1 py-2 text-center rounded-lg text-gray-500 hover:text-gray-800 transition-all';
                boxBanyak.classList.remove('hidden');
                boxSatu.classList.add('hidden');
            });
        }

        document.getElementById('formTambahUnitDenah')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const preset = DENAH_SIZE_PRESETS[currentDenahSize] || DENAH_SIZE_PRESETS.kompak;

            if (modeTambahUnit === 'satu') {
                const kode = document.getElementById('inputKodeUnitDenah').value.trim().toUpperCase();
                const nama = document.getElementById('inputNamaUnitDenah').value.trim();
                if (!kode) return showToast('Kode unit wajib diisi', 'error');

                const exists = denahRukoData.some(u => (u.kode || '').toUpperCase() === kode);
                if (exists) return showToast(`Kode unit ${kode} sudah ada dalam denah`, 'error');

                const slot = findNextAvailableSlot(denahRukoData, preset.w, preset.h, preset.gap);
                const newUnit = {
                    id: 'RUKO-' + generateId().toUpperCase().slice(0, 5),
                    kode: kode,
                    namaUnit: nama || kode,
                    x: slot.x,
                    y: slot.y,
                    w: preset.w,
                    h: preset.h
                };

                denahRukoData.push(newUnit);
                API.saveDenah(denahRukoData, () => {
                    renderDenahRuko();
                    updateUISewaRuko();
                    clsModalUnit();
                    showToast(`Unit ${kode} berhasil ditambahkan!`, 'success');
                });
            } else {
                const prefix = (document.getElementById('batchPrefixKode').value.trim() || 'R-').toUpperCase();
                const startNum = parseInt(document.getElementById('batchNomorAwal').value) || 1;
                const endNum = parseInt(document.getElementById('batchNomorAkhir').value) || 12;

                if (startNum > endNum) return showToast('Nomor awal tidak boleh lebih besar dari nomor akhir', 'error');
                if ((endNum - startNum + 1) > 100) return showToast('Maksimal pembuatan sekaligus adalah 100 unit', 'error');

                let countAdded = 0;
                for (let n = startNum; n <= endNum; n++) {
                    const numStr = n < 10 ? '0' + n : '' + n;
                    const kode = prefix + numStr;
                    const exists = denahRukoData.some(u => (u.kode || '').toUpperCase() === kode);
                    if (!exists) {
                        const slot = findNextAvailableSlot(denahRukoData, preset.w, preset.h, preset.gap);
                        denahRukoData.push({
                            id: 'RUKO-' + generateId().toUpperCase().slice(0, 5),
                            kode: kode,
                            namaUnit: `Ruko ${numStr}`,
                            x: slot.x,
                            y: slot.y,
                            w: preset.w,
                            h: preset.h
                        });
                        countAdded++;
                    }
                }

                if (countAdded === 0) {
                    return showToast('Semua kode unit dalam rentang tersebut sudah ada', 'info');
                }

                API.saveDenah(denahRukoData, () => {
                    renderDenahRuko();
                    updateUISewaRuko();
                    clsModalUnit();
                    showToast(`Berhasil menambahkan ${countAdded} unit ruko baru!`, 'success');
                });
            }
        });

        window.hapusUnitDenah = (id) => {
            if (confirm('Hapus unit ruko ini dari denah lapangan?')) {
                denahRukoData = denahRukoData.filter(u => u.id !== id);
                API.saveDenah(denahRukoData, () => {
                    renderDenahRuko();
                    updateUISewaRuko();
                    showToast('Unit ruko dihapus dari denah', 'info');
                });
            }
        };

        function renderOptionsNoRuko() {
            const selectEl = document.getElementById('noRukoSewa');
            if (!selectEl) return;
            const currentVal = selectEl.value;
            selectEl.innerHTML = '<option value="">Pilih Unit Ruko...</option>';

            denahRukoData.forEach(u => {
                selectEl.insertAdjacentHTML('beforeend', `<option value="${u.kode}">${u.kode} - ${u.namaUnit}</option>`);
            });
            if (currentVal) selectEl.value = currentVal;
        }

        // ==================== TRANSAKSI & TABEL SEWA RUKO (8 KOLOM KOMPAK + MOBILE) ====================
        function updateUISewaRuko() {
            const fTxt = (document.getElementById('filterCariSewaRuko')?.value || '').toLowerCase();
            const fSts = document.getElementById('filterStatusSewaRuko')?.value || 'semua';
            const fPos = document.getElementById('filterPosisiDanaSewa')?.value || 'semua';

            const yearMatchedRuko = (sewaRukoData || []).filter(t => matchesActiveYearRuko(t));
            const filtered = yearMatchedRuko.filter(t => {
                const dibayar = Number(t.dibayar) || 0;
                const tarif = Number(t.tarifSewa) || 0;
                const maxPlafon = Math.max(tarif, dibayar);
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);

                const matchTxt = !fTxt ||
                    (t.namaPenyewa && t.namaPenyewa.toLowerCase().includes(fTxt)) ||
                    (t.noRuko && t.noRuko.toLowerCase().includes(fTxt)) ||
                    (t.keterangan && t.keterangan.toLowerCase().includes(fTxt));
                const matchSts = fSts === 'semua' || t.status === fSts;
                const matchPos = fPos === 'semua' ||
                    (fPos === 'Setor Bank' && disetor >= maxPlafon && maxPlafon > 0) ||
                    (fPos === 'Kas Tunai' && disetor < maxPlafon);
                return matchTxt && matchSts && matchPos;
            });

            let totalTerbayar = 0, totalTunggakan = 0, totalDisetorBank = 0, totalTalanganDesa = 0;
            yearMatchedRuko.forEach(t => {
                const dibayar = Number(t.dibayar) || 0;
                const tarif = Number(t.tarifSewa) || 0;
                const maxPlafon = Math.max(tarif, dibayar);
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
                totalTerbayar += dibayar;
                totalTunggakan += Number(t.sisaTagihan) || 0;
                totalDisetorBank += disetor;
                if (disetor > dibayar) totalTalanganDesa += (disetor - dibayar);
            });

            const totalKasTunai = totalTerbayar - totalDisetorBank;
            let uniqueUnitsOccupied = 0;
            (denahRukoData || []).forEach(u => { if (getActiveRentalForUnit(u)) uniqueUnitsOccupied++; });
            const totalUnits = (denahRukoData || []).length;

            document.getElementById('totalPenerimaanSewaRuko').textContent = formatRupiah(totalTerbayar);
            document.getElementById('totalDisetorBankSewaRuko').textContent = formatRupiah(totalDisetorBank);
            document.getElementById('totalTunggakanSewaRuko').textContent = formatRupiah(totalTunggakan);

            const kasEl = document.getElementById('totalKasTunaiSewaRuko');
            const subKasEl = document.getElementById('subKasTunaiSewaRuko');
            if (kasEl && subKasEl) {
                if (totalKasTunai < 0) {
                    kasEl.textContent = formatRupiah(totalKasTunai);
                    kasEl.className = 'text-xl font-bold text-purple-700 break-words';
                    subKasEl.textContent = `Ditalangi Kas Desa: ${formatRupiah(totalTalanganDesa)}`;
                    subKasEl.className = 'text-[10px] font-bold text-purple-700';
                } else if (totalKasTunai === 0) {
                    kasEl.textContent = 'Rp 0';
                    kasEl.className = 'text-xl font-bold text-emerald-700 break-words';
                    subKasEl.textContent = 'Kas Kosong (Sudah Disetor Semua)';
                    subKasEl.className = 'text-[10px] font-semibold text-emerald-600';
                } else {
                    kasEl.textContent = formatRupiah(totalKasTunai);
                    kasEl.className = 'text-xl font-bold text-amber-700 break-words';
                    subKasEl.textContent = 'Sisa kas tunai di tangan';
                    subKasEl.className = 'text-[10px] font-semibold text-amber-600';
                }
            }

            const badgeKeterisian = document.getElementById('badgeKeterisianRuko');
            if (badgeKeterisian) badgeKeterisian.textContent = `${uniqueUnitsOccupied} / ${totalUnits} Terisi`;

            const tbody = document.getElementById('daftarTransaksiSewaRuko');
            const mobileWrap = document.getElementById('daftarTransaksiSewaRukoMobile');
            if (!tbody) return;
            tbody.querySelectorAll('tr.sewa-row').forEach(tr => tr.remove());
            if (mobileWrap) mobileWrap.innerHTML = '';

            const sorted = [...filtered].sort((a, b) => new Date(b.tglBayar || 0) - new Date(a.tglBayar || 0));
            const emptyEl = document.getElementById('emptyStateSewaRuko');

            if (sorted.length === 0) {
                if (emptyEl) emptyEl.classList.remove('hidden');
                if (mobileWrap) mobileWrap.innerHTML = '<div class="py-10 text-center text-xs text-gray-400">Belum ada kontrak sewa ruko untuk filter ini.</div>';
                return;
            }
            if (emptyEl) emptyEl.classList.add('hidden');

            const fmtPlain = (v) => new Intl.NumberFormat('id-ID').format(Number(v) || 0);
            sorted.forEach((t) => {
                const isLunas = t.status === 'Lunas';
                const badgeBg = isLunas ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200';
                const pAwal = t.periodeAwal ? formatTanggalSingkat(t.periodeAwal) : '-';
                const pAkhir = t.periodeAkhir ? formatTanggalSingkat(t.periodeAkhir) : '-';
                const dibayar = Number(t.dibayar) || 0;
                const tarif = Number(t.tarifSewa) || 0;
                const sisa = Number(t.sisaTagihan) || 0;
                const maxPlafon = Math.max(tarif, dibayar);
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
                const talangan = Math.max(0, disetor - dibayar);
                const saldoKas = Math.max(0, dibayar - disetor);

                let posisiBadge = '';
                if (disetor >= tarif && tarif > 0) {
                    posisiBadge = `
                        <div class="flex flex-col items-center gap-0.5">
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                                <i data-lucide="landmark" class="w-3 h-3"></i> Lunas Bank
                            </span>
                            <span class="text-[10px] font-mono text-blue-700 font-bold">${formatRupiah(disetor)}</span>
                            ${talangan > 0 ? `<span class="text-[9px] font-bold text-purple-700">Talang: ${fmtPlain(talangan)}</span>` : ''}
                        </div>
                    `;
                } else if (disetor > 0) {
                    posisiBadge = `
                        <div class="flex flex-col items-center gap-0.5">
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                Sebagian
                            </span>
                            <span class="text-[10px] text-gray-600">Kas: <b class="text-amber-700">${fmtPlain(saldoKas)}</b></span>
                            <button type="button" onclick="setorBankSatuRuko('${t.id}')" class="text-[10px] text-blue-600 font-bold hover:underline">Setor →</button>
                        </div>
                    `;
                } else {
                    posisiBadge = `
                        <div class="flex flex-col items-center gap-0.5">
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                                Kas Tunai
                            </span>
                            <span class="text-[10px] font-mono font-bold text-amber-700">${formatRupiah(saldoKas)}</span>
                            <button type="button" onclick="setorBankSatuRuko('${t.id}')" class="text-[10px] text-blue-600 font-bold hover:underline">Setor →</button>
                        </div>
                    `;
                }

                const tr = document.createElement('tr');
                tr.className = 'sewa-row group';
                tr.innerHTML = `
                    <td>
                        <div class="font-extrabold text-amber-900 text-xs">${t.noRuko}</div>
                        <span class="inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${badgeBg}">${t.status}</span>
                    </td>
                    <td>
                        <div class="font-bold text-gray-900 text-xs">${t.namaPenyewa}</div>
                        <div class="text-[10px] text-gray-500 truncate max-w-[190px]" title="${t.keterangan || ''}">${t.noKontak ? t.noKontak + ' • ' : ''}${t.keterangan || '-'}</div>
                    </td>
                    <td class="text-[11px] text-gray-600 whitespace-nowrap">
                        <div>${pAwal}</div>
                        <div class="text-gray-400 text-[10px]">s/d ${pAkhir}</div>
                    </td>
                    <td class="text-right font-mono text-xs text-gray-700 whitespace-nowrap">${fmtPlain(tarif)}</td>
                    <td class="text-right font-mono text-xs font-bold text-emerald-700 whitespace-nowrap">${fmtPlain(dibayar)}</td>
                    <td class="text-right font-mono text-xs font-bold whitespace-nowrap ${sisa > 0 ? 'text-rose-600' : 'text-gray-400'}">${sisa > 0 ? fmtPlain(sisa) : '-'}</td>
                    <td class="text-center">${posisiBadge}</td>
                    <td class="text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-0.5">
                            <button type="button" onclick="bukaModalRiwayatRuko('${t.id}')" class="text-emerald-600 hover:text-emerald-800 p-1 rounded-md hover:bg-emerald-50 transition-colors" title="Riwayat Cicilan & Setor Bank"><i data-lucide="history" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="bukaKwitansiRuko('${t.id}')" class="text-amber-600 hover:text-amber-800 p-1 rounded-md hover:bg-amber-50 transition-colors" title="Cetak Kwitansi"><i data-lucide="printer" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="editSewaRuko('${t.id}')" class="text-gray-500 hover:text-blue-600 p-1 rounded-md hover:bg-blue-50 transition-colors" title="Edit Kontrak"><i data-lucide="edit" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="hapusSewaRuko('${t.id}')" class="text-gray-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors" title="Hapus"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);

                if (mobileWrap) {
                    const card = document.createElement('div');
                    card.className = 'p-3.5 space-y-2 bg-white/85';
                    card.innerHTML = `
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <div class="flex items-center gap-1.5">
                                    <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold text-[11px]">${t.noRuko}</span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeBg}">${t.status}</span>
                                </div>
                                <p class="text-sm font-bold text-gray-900 mt-1 truncate">${t.namaPenyewa}</p>
                                <p class="text-[11px] text-gray-500">${pAwal} s/d ${pAkhir}</p>
                            </div>
                            <div class="text-right shrink-0">
                                <p class="text-xs font-extrabold font-mono text-emerald-700">${formatRupiah(dibayar)}</p>
                                <p class="text-[10px] text-gray-400">Tarif ${fmtPlain(tarif)}</p>
                                ${sisa > 0 ? `<p class="text-[10px] font-bold text-rose-600">Sisa ${fmtPlain(sisa)}</p>` : ''}
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-gray-100">
                            <button type="button" onclick="bukaModalRiwayatRuko('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-lg">Riwayat</button>
                            <button type="button" onclick="bukaKwitansiRuko('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 rounded-lg">Kwitansi</button>
                            <button type="button" onclick="editSewaRuko('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-lg">Edit</button>
                            <button type="button" onclick="hapusSewaRuko('${t.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded-lg">Hapus</button>
                        </div>
                    `;
                    mobileWrap.appendChild(card);
                }
            });
            lucide.createIcons({ root: tbody });
        }

        // ==================== MODAL KONTRAK SEWA RUKO ====================
        const modalSewa = document.getElementById('modalSewaRuko');
        const modalSewaCont = document.getElementById('modalSewaRukoContent');
        const optKasTunaiEl = document.getElementById('optKasTunai');
        const optSetorBankEl = document.getElementById('optSetorBank');
        const rowDetailBankSewa = document.getElementById('rowDetailBankSewa');

        if (optKasTunaiEl && optSetorBankEl && rowDetailBankSewa) {
            optKasTunaiEl.addEventListener('change', () => {
                if (optKasTunaiEl.checked) rowDetailBankSewa.classList.add('hidden');
            });
            optSetorBankEl.addEventListener('change', () => {
                if (optSetorBankEl.checked) rowDetailBankSewa.classList.remove('hidden');
            });
        }

        function bukaFormSewaDenganUnit(kodeRuko) {
            idEditSewaRuko = null;
            document.getElementById('formSewaRuko').reset();
            renderOptionsNoRuko();
            if (kodeRuko) {
                const sel = document.getElementById('noRukoSewa');
                const opt = Array.from(sel.options).find(o => o.value === kodeRuko || o.value.toLowerCase() === kodeRuko.toLowerCase());
                if (opt) sel.value = opt.value;
                else sel.value = kodeRuko;
            }
            const today = getDefaultInputDate();
            document.getElementById('tanggalSewaRuko').value = today;
            document.getElementById('periodeAwalSewa').value = today;

            if (optKasTunaiEl) optKasTunaiEl.checked = true;
            if (rowDetailBankSewa) rowDetailBankSewa.classList.add('hidden');
            document.getElementById('inputBankTujuanForm').value = '';
            document.getElementById('inputNoBuktiForm').value = '';
            const jmlSetorInputEl = document.getElementById('inputJmlSetorForm');
            if (jmlSetorInputEl) jmlSetorInputEl.value = '';

            modalSewa.classList.remove('hidden');
            setTimeout(() => { modalSewa.classList.remove('opacity-0'); modalSewaCont.classList.remove('scale-95'); }, 10);
        }

        document.getElementById('bukaFormSewaRukoBtn')?.addEventListener('click', () => bukaFormSewaDenganUnit(''));

        const clsModalSewa = () => {
            modalSewa.classList.add('opacity-0');
            modalSewaCont.classList.add('scale-95');
            setTimeout(() => modalSewa.classList.add('hidden'), 300);
        };
        document.getElementById('tutupFormSewaRukoBtn')?.addEventListener('click', clsModalSewa);
        document.getElementById('batalFormSewaRukoBtn')?.addEventListener('click', clsModalSewa);

        function hitungSisaSewa() {
            const tarif = parseInt(document.getElementById('tarifSewa').value.replace(/[^0-9]/g, '') || 0);
            const dibayar = parseInt(document.getElementById('dibayarSewa').value.replace(/[^0-9]/g, '') || 0);
            const sisa = Math.max(0, tarif - dibayar);
            document.getElementById('sisaTagihanSewa').value = formatRupiah(sisa);

            const inputJmlSetorForm = document.getElementById('inputJmlSetorForm');
            if (inputJmlSetorForm && (!inputJmlSetorForm.value || inputJmlSetorForm.value === '0')) {
                inputJmlSetorForm.value = dibayar ? new Intl.NumberFormat('id-ID').format(dibayar) : '';
            }
        }

        ['tarifSewa', 'dibayarSewa', 'inputJmlSetorForm'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', (e) => {
                    let v = e.target.value.replace(/[^0-9]/g, '');
                    e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
                    if (id !== 'inputJmlSetorForm') hitungSisaSewa();
                });
            }
        });

        document.getElementById('formSewaRuko')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const tarif = parseInt(document.getElementById('tarifSewa').value.replace(/[^0-9]/g, '') || 0);
            const dibayar = parseInt(document.getElementById('dibayarSewa').value.replace(/[^0-9]/g, '') || 0);
            const sisa = Math.max(0, tarif - dibayar);
            const status = sisa === 0 ? 'Lunas' : 'Kurang Bayar';

            const isBank = optSetorBankEl && optSetorBankEl.checked;
            const inputJmlSetorForm = document.getElementById('inputJmlSetorForm');
            const jmlSetorInputVal = inputJmlSetorForm ? parseInt(inputJmlSetorForm.value.replace(/[^0-9]/g, '') || 0) : 0;
            const jmlSetor = isBank ? (jmlSetorInputVal > 0 ? jmlSetorInputVal : dibayar) : 0;

            let statusSetor = 'Kas Tunai';
            if (isBank) {
                statusSetor = jmlSetor >= dibayar ? 'Setor Bank' : (jmlSetor > 0 ? 'Setor Sebagian' : 'Kas Tunai');
            }

            const bankTujuan = isBank ? (document.getElementById('inputBankTujuanForm').value.trim() || 'Bank Kas Desa') : '';
            const noBuktiSetor = isBank ? document.getElementById('inputNoBuktiForm').value.trim() : '';
            const tglSetor = isBank ? (document.getElementById('tanggalSewaRuko').value || getDefaultInputDate()) : '';

            const item = {
                id: idEditSewaRuko || ('SR-' + generateId()),
                noRuko: document.getElementById('noRukoSewa').value,
                namaPenyewa: document.getElementById('namaPenyewa').value.trim(),
                noKontak: document.getElementById('noKontakPenyewa').value.trim(),
                tglBayar: document.getElementById('tanggalSewaRuko').value,
                periodeAwal: document.getElementById('periodeAwalSewa').value,
                periodeAkhir: document.getElementById('periodeAkhirSewa').value,
                tarifSewa: tarif,
                dibayar: dibayar,
                sisaTagihan: sisa,
                status: status,
                keterangan: document.getElementById('keteranganSewa').value.trim(),
                timestamp: new Date().toISOString(),
                statusSetor: statusSetor,
                tglSetor: tglSetor,
                bankTujuan: bankTujuan,
                noBuktiSetor: noBuktiSetor,
                jmlSetor: jmlSetor
            };

            if (!item.noRuko || !item.namaPenyewa || !item.tarifSewa) {
                return showToast('Lengkapi unit ruko, nama penyewa, dan tarif', 'error');
            }

            if (idEditSewaRuko) {
                API.updateSewaRuko(item, () => {
                    if (isGAS) {
                        const idx = sewaRukoData.findIndex(x => x.id === item.id);
                        if (idx > -1) sewaRukoData[idx] = item;
                    }
                    renderDenahRuko();
                    updateUISewaRuko();
                    updateUIRekap();
                    clsModalSewa();
                    showToast('Kontrak Sewa Ruko diperbarui!', 'success');
                });
            } else {
                API.saveSewaRuko(item, () => {
                    if (isGAS) sewaRukoData.push(item);
                    renderDenahRuko();
                    updateUISewaRuko();
                    updateUIRekap();
                    clsModalSewa();
                    showToast('Kontrak Sewa Ruko berhasil disimpan!', 'success');
                });
            }
        });

        window.editSewaRuko = (id) => {
            const item = sewaRukoData.find(t => t.id === id);
            if (!item) return;
            idEditSewaRuko = id;

            renderOptionsNoRuko();
            document.getElementById('tanggalSewaRuko').value = item.tglBayar || '';
            document.getElementById('noRukoSewa').value = item.noRuko || '';
            document.getElementById('namaPenyewa').value = item.namaPenyewa || '';
            document.getElementById('noKontakPenyewa').value = item.noKontak || '';
            document.getElementById('periodeAwalSewa').value = item.periodeAwal || '';
            document.getElementById('periodeAkhirSewa').value = item.periodeAkhir || '';
            document.getElementById('tarifSewa').value = new Intl.NumberFormat('id-ID').format(item.tarifSewa || 0);
            document.getElementById('dibayarSewa').value = new Intl.NumberFormat('id-ID').format(item.dibayar || 0);
            document.getElementById('sisaTagihanSewa').value = formatRupiah(item.sisaTagihan || 0);
            document.getElementById('keteranganSewa').value = item.keterangan || '';

            const inputJmlSetorForm = document.getElementById('inputJmlSetorForm');
            if (item.statusSetor === 'Setor Bank' || item.statusSetor === 'Setor Sebagian') {
                if (optSetorBankEl) optSetorBankEl.checked = true;
                if (rowDetailBankSewa) rowDetailBankSewa.classList.remove('hidden');
                document.getElementById('inputBankTujuanForm').value = item.bankTujuan || '';
                document.getElementById('inputNoBuktiForm').value = item.noBuktiSetor || '';
                const jm = item.jmlSetor !== undefined && item.jmlSetor !== null ? Number(item.jmlSetor) : (Number(item.dibayar) || 0);
                if (inputJmlSetorForm) inputJmlSetorForm.value = jm ? new Intl.NumberFormat('id-ID').format(jm) : '';
            } else {
                if (optKasTunaiEl) optKasTunaiEl.checked = true;
                if (rowDetailBankSewa) rowDetailBankSewa.classList.add('hidden');
                document.getElementById('inputBankTujuanForm').value = '';
                document.getElementById('inputNoBuktiForm').value = '';
                if (inputJmlSetorForm) inputJmlSetorForm.value = '';
            }

            modalSewa.classList.remove('hidden');
            setTimeout(() => { modalSewa.classList.remove('opacity-0'); modalSewaCont.classList.remove('scale-95'); }, 10);
        };

        window.hapusSewaRuko = (id) => {
            if (confirm('Hapus data sewa ruko ini?')) {
                API.delSewaRuko(id, () => {
                    if (isGAS) sewaRukoData = sewaRukoData.filter(t => t.id !== id);
                    renderDenahRuko();
                    updateUISewaRuko();
                    updateUIRekap();
                    showToast('Data sewa ruko dihapus', 'info');
                });
            }
        };

        // ==================== MODAL SETOR KAS KE BANK ====================
        const modalSetorBank = document.getElementById('modalSetorBank');
        const modalSetorBankCont = document.getElementById('modalSetorBankContent');

        const clsModalSetor = () => {
            modalSetorBank.classList.add('opacity-0');
            modalSetorBankCont.classList.add('scale-95');
            setTimeout(() => modalSetorBank.classList.add('hidden'), 300);
        };

        document.getElementById('tutupModalSetorBankBtn')?.addEventListener('click', clsModalSetor);
        document.getElementById('batalModalSetorBankBtn')?.addEventListener('click', clsModalSetor);

        function hitungTotalDipilihSetor() {
            const chks = document.querySelectorAll('input[name="chkSetorRuko"]:checked');
            let total = 0, totalTalangan = 0;
            chks.forEach(c => {
                const id = c.value;
                const inputItem = document.getElementById(`inputNominalItem_${id}`);
                const val = inputItem ? parseInt(inputItem.value.replace(/[^0-9]/g, '') || 0) : 0;
                const prev = inputItem ? parseInt(inputItem.dataset.prev || 0) : 0;
                const dibayar = inputItem ? parseInt(inputItem.dataset.dibayar || 0) : 0;
                const sisaKas = Math.max(0, dibayar - prev);
                total += val;
                if (val > sisaKas) totalTalangan += (val - sisaKas);
            });
            const lbl = document.getElementById('labelTotalDipilihSetor');
            if (lbl) {
                lbl.innerHTML = `Total Setor: <b>${formatRupiah(total)}</b> (${chks.length} unit)${totalTalangan > 0 ? ` <span class="text-purple-700 font-bold block sm:inline sm:ml-2 text-xs">(Talangan: ${formatRupiah(totalTalangan)})</span>` : ''}`;
            }
            const inputMain = document.getElementById('inputJmlSetorBank');
            if (inputMain) inputMain.value = total ? new Intl.NumberFormat('id-ID').format(total) : '';
        }

        const inputMainSetorBank = document.getElementById('inputJmlSetorBank');
        if (inputMainSetorBank) {
            inputMainSetorBank.addEventListener('input', (e) => {
                let v = e.target.value.replace(/[^0-9]/g, '');
                e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
            });
        }

        function bukaModalSetorBank(preselectedId = null) {
            const unDeposited = (sewaRukoData || []).filter(t => {
                if (!matchesActiveYearRuko(t)) return false;
                const tarif = Number(t.tarifSewa) || 0;
                const dibayar = Number(t.dibayar) || 0;
                const maxPlafon = Math.max(tarif, dibayar);
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
                return (maxPlafon - disetor) > 0;
            });

            const totalKasTersedia = unDeposited.reduce((sum, t) => {
                const dibayar = Number(t.dibayar) || 0;
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dibayar : 0);
                return sum + Math.max(0, dibayar - disetor);
            }, 0);
            document.getElementById('bannerKasTersedia').textContent = formatRupiah(totalKasTersedia);

            const listContainer = document.getElementById('listPilihanSetorRuko');
            listContainer.innerHTML = '';

            if (unDeposited.length === 0) {
                listContainer.innerHTML = '<div class="p-4 text-center text-xs text-gray-500">Semua kas pembayaran sewa ruko sudah disetor ke bank (Kas Tunai = Rp 0).</div>';
                document.getElementById('labelTotalDipilihSetor').textContent = 'Total Setor: Rp 0';
                if (inputMainSetorBank) inputMainSetorBank.value = '';
            } else {
                unDeposited.forEach(t => {
                    const tarif = Number(t.tarifSewa) || 0;
                    const dibayar = Number(t.dibayar) || 0;
                    const maxPlafon = Math.max(tarif, dibayar);
                    const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
                    const sisaKas = Math.max(0, dibayar - disetor);
                    const sisaPlafon = Math.max(0, maxPlafon - disetor);
                    const defaultSetor = sisaKas > 0 ? sisaKas : sisaPlafon;
                    const isChecked = !preselectedId || preselectedId === t.id;

                    const itemRow = document.createElement('div');
                    itemRow.className = 'p-3 bg-white hover:bg-blue-50/20 rounded-xl border border-gray-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3';
                    itemRow.innerHTML = `
                        <div class="flex items-start sm:items-center gap-3">
                            <input type="checkbox" name="chkSetorRuko" value="${t.id}" data-id="${t.id}" ${isChecked ? 'checked' : ''} class="w-4 h-4 mt-1 sm:mt-0 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer">
                            <div>
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-sm font-extrabold text-amber-900">${t.noRuko}</span>
                                    <span class="text-xs font-bold text-gray-800">${t.namaPenyewa}</span>
                                    ${dibayar < tarif ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700">Tunggakan: ${formatRupiah(tarif - dibayar)}</span>` : ''}
                                </div>
                                <div class="text-[11px] text-gray-500 mt-0.5">
                                    Tarif: <b>${formatRupiah(tarif)}</b> | Bayar: <b>${formatRupiah(dibayar)}</b> | Disetor: <b class="text-blue-700">${formatRupiah(disetor)}</b>
                                </div>
                                <div class="text-[11px] flex items-center gap-3 mt-0.5 flex-wrap">
                                    <span class="text-amber-800 font-semibold">Kas Tunai Penyewa: <b>${formatRupiah(sisaKas)}</b></span>
                                    ${sisaPlafon > sisaKas ? `<span class="text-purple-700 font-medium">Bisa Ditalangi s/d: <b>${formatRupiah(sisaPlafon)}</b></span>` : ''}
                                </div>
                                <div id="badgeTalanganItem_${t.id}" class="text-[10px] text-purple-700 font-bold mt-1 ${defaultSetor > sisaKas ? '' : 'hidden'}">
                                    💡 Termasuk Talangan Kas Desa: <span class="nominal-talangan">${formatRupiah(Math.max(0, defaultSetor - sisaKas))}</span>
                                </div>
                            </div>
                        </div>
                        <div class="sm:text-right shrink-0">
                            <div class="flex items-center gap-1.5 justify-end mb-1">
                                <label class="block text-[10px] font-bold text-gray-500">Setor (Rp):</label>
                                ${sisaKas > 0 && sisaPlafon > sisaKas ? `
                                    <button type="button" class="btn-quick-setor px-1.5 py-0.5 text-[10px] bg-amber-100 hover:bg-amber-200 text-amber-800 rounded font-medium transition-colors" data-id="${t.id}" data-val="${sisaKas}">Uang Kas</button>
                                    <button type="button" class="btn-quick-setor px-1.5 py-0.5 text-[10px] bg-purple-100 hover:bg-purple-200 text-purple-800 rounded font-medium transition-colors" data-id="${t.id}" data-val="${sisaPlafon}">Talangi Penuh</button>
                                ` : ''}
                            </div>
                            <input type="text" id="inputNominalItem_${t.id}" data-id="${t.id}" data-max="${sisaPlafon}" data-prev="${disetor}" data-dibayar="${dibayar}" data-tarif="${tarif}" data-maxplafon="${maxPlafon}"
                                value="${new Intl.NumberFormat('id-ID').format(defaultSetor)}"
                                class="input-setor-item w-36 px-2.5 py-1.5 text-right font-bold text-blue-900 text-sm border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50/30">
                        </div>
                    `;
                    listContainer.appendChild(itemRow);
                });

                listContainer.querySelectorAll('.btn-quick-setor').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.target.dataset.id;
                        const val = parseInt(e.target.dataset.val) || 0;
                        const inp = document.getElementById(`inputNominalItem_${id}`);
                        if (inp) {
                            inp.value = val ? new Intl.NumberFormat('id-ID').format(val) : '';
                            inp.dispatchEvent(new Event('input'));
                        }
                    });
                });

                listContainer.querySelectorAll('input[type="checkbox"]').forEach(chk => {
                    chk.addEventListener('change', hitungTotalDipilihSetor);
                });

                listContainer.querySelectorAll('.input-setor-item').forEach(inp => {
                    inp.addEventListener('input', (e) => {
                        let v = e.target.value.replace(/[^0-9]/g, '');
                        const max = parseInt(e.target.dataset.max) || 0;
                        const prev = parseInt(e.target.dataset.prev) || 0;
                        const dibayar = parseInt(e.target.dataset.dibayar) || 0;
                        let num = parseInt(v) || 0;
                        if (num > max) num = max;
                        e.target.value = num ? new Intl.NumberFormat('id-ID').format(num) : '';

                        const id = e.target.dataset.id;
                        const sisaKas = Math.max(0, dibayar - prev);
                        const badge = document.getElementById(`badgeTalanganItem_${id}`);
                        if (badge) {
                            if (num > sisaKas) {
                                badge.classList.remove('hidden');
                                badge.querySelector('.nominal-talangan').textContent = formatRupiah(num - sisaKas);
                            } else {
                                badge.classList.add('hidden');
                            }
                        }
                        hitungTotalDipilihSetor();
                    });
                });

                hitungTotalDipilihSetor();
            }

            document.getElementById('tglSetorBank').value = getDefaultInputDate();
            if (!document.getElementById('bankTujuanSetor').value) {
                document.getElementById('bankTujuanSetor').value = 'Bank Jateng - Kas Desa';
            }
            document.getElementById('noBuktiSetor').value = '';

            modalSetorBank.classList.remove('hidden');
            setTimeout(() => { modalSetorBank.classList.remove('opacity-0'); modalSetorBankCont.classList.remove('scale-95'); }, 10);
        }

        document.getElementById('bukaFormSetorBankBtn')?.addEventListener('click', () => bukaModalSetorBank());
        window.setorBankSatuRuko = (id) => bukaModalSetorBank(id);

        document.getElementById('btnPilihSemuaSetor')?.addEventListener('click', () => {
            const chks = document.querySelectorAll('input[name="chkSetorRuko"]');
            const allChecked = Array.from(chks).every(c => c.checked);
            chks.forEach(c => c.checked = !allChecked);
            hitungTotalDipilihSetor();
        });

        document.getElementById('formSetorBank')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const chks = document.querySelectorAll('input[name="chkSetorRuko"]:checked');
            if (chks.length === 0) return showToast('Pilih minimal satu pembayaran ruko yang disetor', 'error');

            const ids = Array.from(chks).map(c => c.value);
            const tglSetor = document.getElementById('tglSetorBank').value;
            const bankTujuan = document.getElementById('bankTujuanSetor').value.trim();
            const noBuktiSetor = document.getElementById('noBuktiSetor').value.trim();
            if (!bankTujuan) return showToast('Isi bank atau rekening kas desa tujuan setoran', 'error');

            const itemTotals = {};
            let totalSemuaDisetor = 0, totalTalanganBaru = 0;
            ids.forEach(id => {
                const inputItem = document.getElementById(`inputNominalItem_${id}`);
                const setorSekarang = inputItem ? parseInt(inputItem.value.replace(/[^0-9]/g, '') || 0) : 0;
                const prevDisetor = inputItem ? parseInt(inputItem.dataset.prev || 0) : 0;
                const maxPlafon = inputItem ? parseInt(inputItem.dataset.maxplafon || 0) : 0;
                const dibayar = inputItem ? parseInt(inputItem.dataset.dibayar || 0) : 0;
                itemTotals[id] = Math.min(maxPlafon, prevDisetor + setorSekarang);
                totalSemuaDisetor += setorSekarang;
                const sisaKas = Math.max(0, dibayar - prevDisetor);
                if (setorSekarang > sisaKas) totalTalanganBaru += (setorSekarang - sisaKas);
            });

            if (totalSemuaDisetor <= 0) return showToast('Jumlah yang disetor harus lebih dari Rp 0', 'error');

            API.setorBankBatch({ ids, tglSetor, bankTujuan, noBuktiSetor, itemTotals, jmlSetor: totalSemuaDisetor }, () => {
                if (isGAS) {
                    sewaRukoData.forEach(t => {
                        if (itemTotals[t.id] !== undefined) {
                            const tarif = Number(t.tarifSewa) || 0;
                            const dibayar = Number(t.dibayar) || 0;
                            const maxPlafon = Math.max(tarif, dibayar);
                            const newSetor = itemTotals[t.id];
                            t.jmlSetor = newSetor;
                            t.statusSetor = newSetor >= maxPlafon ? 'Setor Bank' : (newSetor > 0 ? 'Setor Sebagian' : 'Kas Tunai');
                            t.tglSetor = tglSetor;
                            t.bankTujuan = bankTujuan;
                            t.noBuktiSetor = noBuktiSetor;
                        }
                    });
                }
                renderDenahRuko();
                updateUISewaRuko();
                updateUIRekap();
                clsModalSetor();
                if (totalTalanganBaru > 0) {
                    showToast(`Setoran sebesar ${formatRupiah(totalSemuaDisetor)} berhasil disetor ke ${bankTujuan}! (Termasuk talangan kas desa: ${formatRupiah(totalTalanganBaru)})`, 'success');
                } else {
                    showToast(`Setoran sebesar ${formatRupiah(totalSemuaDisetor)} berhasil disetor ke ${bankTujuan}!`, 'success');
                }
            });
        });

        // ==================== MODAL RIWAYAT TRANSAKSI & SETOR BANK RUKO ====================
        const modalRiwayatRuko = document.getElementById('modalRiwayatRuko');
        const modalRiwayatRukoCont = document.getElementById('modalRiwayatRukoContent');

        const clsModalRiwayat = () => {
            modalRiwayatRuko.classList.add('opacity-0');
            modalRiwayatRukoCont.classList.add('scale-95');
            setTimeout(() => {
                modalRiwayatRuko.classList.add('hidden');
                activeRiwayatRukoId = null;
            }, 300);
        };

        document.getElementById('tutupModalRiwayatRukoBtn')?.addEventListener('click', clsModalRiwayat);
        document.getElementById('tutupBawahModalRiwayatRukoBtn')?.addEventListener('click', clsModalRiwayat);
        modalRiwayatRuko?.addEventListener('click', (e) => { if (e.target === modalRiwayatRuko) clsModalRiwayat(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalRiwayatRuko && !modalRiwayatRuko.classList.contains('hidden')) {
                clsModalRiwayat();
            }
        });

        const boxCicilan = document.getElementById('boxFormTambahCicilan');
        const boxSetor = document.getElementById('boxFormTambahSetorTunggal');

        document.getElementById('btnBukaFormCicilan')?.addEventListener('click', () => {
            boxCicilan.classList.toggle('hidden');
            if (!boxCicilan.classList.contains('hidden')) {
                document.getElementById('tglBayarCicilan').value = getDefaultInputDate();
                document.getElementById('inputJmlCicilan').focus();
            }
        });
        document.getElementById('batalTambahCicilanBtn')?.addEventListener('click', () => boxCicilan.classList.add('hidden'));

        document.getElementById('btnBukaFormSetorTunggal')?.addEventListener('click', () => {
            boxSetor.classList.toggle('hidden');
            if (!boxSetor.classList.contains('hidden')) {
                document.getElementById('tglSetorTunggal').value = getDefaultInputDate();
                if (!document.getElementById('bankTujuanTunggal').value) {
                    document.getElementById('bankTujuanTunggal').value = 'Bank Jateng - Kas Desa';
                }
                document.getElementById('inputJmlSetorTunggal').focus();
            }
        });
        document.getElementById('batalTambahSetorTunggalBtn')?.addEventListener('click', () => boxSetor.classList.add('hidden'));

        ['inputJmlCicilan', 'inputJmlSetorTunggal'].forEach(id => {
            const inp = document.getElementById(id);
            if (inp) {
                inp.addEventListener('input', (e) => {
                    let v = e.target.value.replace(/[^0-9]/g, '');
                    e.target.value = v ? new Intl.NumberFormat('id-ID').format(v) : '';
                });
            }
        });

        window.bukaModalRiwayatRuko = (sewaRukoId) => {
            const t = sewaRukoData.find(x => x.id === sewaRukoId);
            if (!t) return;
            activeRiwayatRukoId = sewaRukoId;

            boxCicilan.classList.add('hidden');
            boxSetor.classList.add('hidden');
            document.getElementById('formTambahCicilan').reset();
            document.getElementById('formTambahSetorTunggal').reset();

            document.getElementById('badgeNoRukoRiwayat').textContent = t.noRuko;
            document.getElementById('judulNamaPenyewaRiwayat').textContent = t.namaPenyewa;
            document.getElementById('teksKontakRiwayat').innerHTML = `<i data-lucide="phone" class="w-3.5 h-3.5 text-green-600"></i> ${t.noKontak || '-'}`;
            document.getElementById('teksPeriodeRiwayat').innerHTML = `<i data-lucide="calendar" class="w-3.5 h-3.5 text-amber-600"></i> ${formatTanggalSingkat(t.periodeAwal)} s/d ${formatTanggalSingkat(t.periodeAkhir)}`;

            const badgeStatus = document.getElementById('badgeStatusSewaRiwayat');
            const isLunas = t.status === 'Lunas';
            badgeStatus.textContent = t.status;
            badgeStatus.className = `px-2 py-0.5 rounded-full text-xs font-bold ${isLunas ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`;

            const tarif = Number(t.tarifSewa) || 0;
            const dibayar = Number(t.dibayar) || 0;
            const sisa = Number(t.sisaTagihan) || 0;
            const maxPlafon = Math.max(tarif, dibayar);
            const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
            const saldoKas = dibayar - disetor;
            const talangan = Math.max(0, disetor - dibayar);

            document.getElementById('riwayatValTarif').textContent = formatRupiah(tarif);
            document.getElementById('riwayatValDibayar').textContent = formatRupiah(dibayar);
            document.getElementById('riwayatBadgeSisa').textContent = sisa > 0 ? `Sisa: ${formatRupiah(sisa)}` : 'Lunas';
            document.getElementById('riwayatBadgeSisa').className = sisa > 0 ? 'text-[9px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded' : 'text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded';
            document.getElementById('riwayatValDisetor').textContent = formatRupiah(disetor);

            const cardKas = document.getElementById('riwayatCardKasTunai');
            const valKas = document.getElementById('riwayatValKasTunai');
            if (saldoKas < 0) {
                cardKas.className = 'bg-purple-50/70 border border-purple-200 rounded-xl p-2.5';
                valKas.className = 'text-sm sm:text-base font-extrabold text-purple-800 mt-0.5';
                valKas.innerHTML = `${formatRupiah(saldoKas)} <span class="block text-[9px] font-bold text-purple-600">Ditalangi Kas Desa: ${formatRupiah(talangan)}</span>`;
            } else if (saldoKas === 0) {
                cardKas.className = 'bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5';
                valKas.className = 'text-sm sm:text-base font-extrabold text-emerald-700 mt-0.5';
                valKas.innerHTML = `Rp 0 <span class="block text-[9px] font-bold text-emerald-600">Kas Kosong (Disetor Semua)</span>`;
            } else {
                cardKas.className = 'bg-amber-50/70 border border-amber-200 rounded-xl p-2.5';
                valKas.className = 'text-sm sm:text-base font-extrabold text-amber-800 mt-0.5';
                valKas.innerHTML = `${formatRupiah(saldoKas)} <span class="block text-[9px] font-bold text-amber-600">Uang Kas di Tangan</span>`;
            }

            const btnIsiPelunasan = document.getElementById('btnIsiSisaPelunasan');
            if (btnIsiPelunasan) {
                btnIsiPelunasan.onclick = () => {
                    const inp = document.getElementById('inputJmlCicilan');
                    if (sisa > 0) inp.value = new Intl.NumberFormat('id-ID').format(sisa);
                };
            }

            const btnIsiSetorKas = document.getElementById('btnIsiSetorKasTersedia');
            if (btnIsiSetorKas) {
                btnIsiSetorKas.onclick = () => {
                    const inp = document.getElementById('inputJmlSetorTunggal');
                    const kasTersedia = Math.max(0, dibayar - disetor);
                    if (kasTersedia > 0) {
                        inp.value = new Intl.NumberFormat('id-ID').format(kasTersedia);
                    } else {
                        const sisaPlafon = Math.max(0, maxPlafon - disetor);
                        if (sisaPlafon > 0) inp.value = new Intl.NumberFormat('id-ID').format(sisaPlafon);
                    }
                };
            }

            renderListCicilan(sewaRukoId);
            renderListSetorBank(sewaRukoId);
            lucide.createIcons({ root: modalRiwayatRukoCont });

            modalRiwayatRuko.classList.remove('hidden');
            setTimeout(() => {
                modalRiwayatRuko.classList.remove('opacity-0');
                modalRiwayatRukoCont.classList.remove('scale-95');
            }, 10);
        };

        function renderListCicilan(sewaRukoId) {
            const tbody = document.getElementById('tbodyRiwayatCicilan');
            if (!tbody) return;
            tbody.innerHTML = '';
            const cicilans = (riwayatBayarRukoData || []).filter(b => b.sewaRukoId === sewaRukoId).sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            if (cicilans.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-gray-400 italic">Belum ada riwayat pembayaran / cicilan.</td></tr>';
            } else {
                cicilans.forEach((c) => {
                    const tr = document.createElement('tr');
                    tr.className = 'hover:bg-emerald-50/20 transition-colors';
                    tr.innerHTML = `
                        <td class="py-2 px-2.5 font-medium text-gray-700 whitespace-nowrap">${formatTanggalSingkat(c.tanggal)}</td>
                        <td class="py-2 px-2.5 text-right font-extrabold text-emerald-700 whitespace-nowrap">${formatRupiah(c.jumlah)}</td>
                        <td class="py-2 px-2.5 text-gray-600 truncate max-w-[140px]" title="${c.keterangan || '-'}">${c.keterangan || '-'}</td>
                        <td class="py-2 px-2 text-center whitespace-nowrap">
                            <div class="inline-flex items-center gap-0.5">
                                <button type="button" onclick="bukaKwitansiRuko('${sewaRukoId}', '${c.id}')" class="text-amber-600 hover:text-amber-800 p-1 rounded hover:bg-amber-50 transition-colors" title="Cetak Kwitansi Cicilan Ini">
                                    <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                                </button>
                                <button type="button" onclick="hapusCicilan('${c.id}', '${sewaRukoId}')" class="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors" title="Hapus Pembayaran Ini">
                                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                </button>
                            </div>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
            lucide.createIcons({ root: tbody });
        }

        function renderListSetorBank(sewaRukoId) {
            const tbody = document.getElementById('tbodyRiwayatSetorBank');
            if (!tbody) return;
            tbody.innerHTML = '';
            const setors = (riwayatSetorRukoData || []).filter(s => s.sewaRukoId === sewaRukoId).sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

            if (setors.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-gray-400 italic">Belum ada riwayat penyetoran ke bank.</td></tr>';
            } else {
                setors.forEach((s) => {
                    const tr = document.createElement('tr');
                    tr.className = 'hover:bg-blue-50/20 transition-colors';
                    tr.innerHTML = `
                        <td class="py-2 px-2.5 font-medium text-gray-700 whitespace-nowrap">${formatTanggalSingkat(s.tanggal)}</td>
                        <td class="py-2 px-2.5 text-gray-700 max-w-[150px]">
                            <span class="font-semibold block truncate" title="${s.bankTujuan || '-'}">${s.bankTujuan || '-'}</span>
                            ${s.noBukti ? `<span class="text-[10px] text-gray-400 block truncate" title="Slip: ${s.noBukti}">Slip: ${s.noBukti}</span>` : ''}
                        </td>
                        <td class="py-2 px-2.5 text-right font-extrabold text-blue-700 whitespace-nowrap">${formatRupiah(s.jumlah)}</td>
                        <td class="py-2 px-2 text-center">
                            <button type="button" onclick="hapusSetorTunggal('${s.id}', '${sewaRukoId}')" class="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors" title="Hapus Setoran Ini">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
            lucide.createIcons({ root: tbody });
        }

        document.getElementById('formTambahCicilan')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!activeRiwayatRukoId) return;
            const t = sewaRukoData.find(x => x.id === activeRiwayatRukoId);
            if (!t) return;

            const tgl = document.getElementById('tglBayarCicilan').value;
            const jml = parseInt(document.getElementById('inputJmlCicilan').value.replace(/[^0-9]/g, '') || 0);
            const ket = document.getElementById('inputKetCicilan').value.trim() || 'Cicilan Pembayaran Sewa';
            if (jml <= 0) return showToast('Nominal cicilan harus lebih dari Rp 0', 'error');

            const payload = {
                id: 'BR-' + generateId(),
                sewaRukoId: activeRiwayatRukoId,
                noRuko: t.noRuko,
                tanggal: tgl,
                jumlah: jml,
                keterangan: ket,
                penerima: 'Kasir / Bendahara',
                timestamp: new Date().toISOString()
            };

            API.saveBayarRukoCicilan(payload, () => {
                if (isGAS) {
                    riwayatBayarRukoData.push(payload);
                    const allPayments = riwayatBayarRukoData.filter(b => b.sewaRukoId === activeRiwayatRukoId);
                    const totalDibayar = allPayments.reduce((sum, b) => sum + (Number(b.jumlah) || 0), 0);
                    const tarif = Number(t.tarifSewa) || 0;
                    t.dibayar = totalDibayar;
                    t.sisaTagihan = Math.max(0, tarif - totalDibayar);
                    t.status = totalDibayar >= tarif ? 'Lunas' : (totalDibayar > 0 ? 'Cicilan' : 'Belum Bayar');
                }
                boxCicilan.classList.add('hidden');
                document.getElementById('formTambahCicilan').reset();
                renderDenahRuko();
                updateUISewaRuko();
                updateUIRekap();
                bukaModalRiwayatRuko(activeRiwayatRukoId);
                showToast(`Pembayaran cicilan sebesar ${formatRupiah(jml)} berhasil dicatat!`, 'success');
            });
        });

        window.hapusCicilan = (id, sewaRukoId) => {
            if (confirm('Hapus pencatatan cicilan pembayaran ini? Total terbayar ruko akan otomatis dikurangi.')) {
                API.delBayarRukoCicilan(id, sewaRukoId, () => {
                    if (isGAS) {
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
                    }
                    renderDenahRuko();
                    updateUISewaRuko();
                    updateUIRekap();
                    bukaModalRiwayatRuko(sewaRukoId);
                    showToast('Cicilan dihapus dan saldo ruko diperbarui', 'info');
                });
            }
        };

        document.getElementById('formTambahSetorTunggal')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!activeRiwayatRukoId) return;
            const t = sewaRukoData.find(x => x.id === activeRiwayatRukoId);
            if (!t) return;

            const tgl = document.getElementById('tglSetorTunggal').value;
            const jml = parseInt(document.getElementById('inputJmlSetorTunggal').value.replace(/[^0-9]/g, '') || 0);
            const bank = document.getElementById('bankTujuanTunggal').value.trim();
            const bukti = document.getElementById('noBuktiTunggal').value.trim();
            const ket = document.getElementById('ketSetorTunggal').value.trim() || 'Setoran Kas ke Bank';

            if (!bank) return showToast('Pilih atau isi bank tujuan setoran', 'error');
            if (jml <= 0) return showToast('Nominal setoran harus lebih dari Rp 0', 'error');

            const payload = {
                id: 'SB-' + generateId(),
                sewaRukoId: activeRiwayatRukoId,
                noRuko: t.noRuko,
                tanggal: tgl,
                bankTujuan: bank,
                noBukti: bukti,
                jumlah: jml,
                keterangan: ket,
                timestamp: new Date().toISOString()
            };

            API.saveSetorBankRukoTunggal(payload, () => {
                if (isGAS) {
                    riwayatSetorRukoData.push(payload);
                    const allDeposits = riwayatSetorRukoData.filter(s => s.sewaRukoId === activeRiwayatRukoId);
                    const totalDisetor = allDeposits.reduce((sum, s) => sum + (Number(s.jumlah) || 0), 0);
                    const tarif = Number(t.tarifSewa) || 0;
                    const dibayar = Number(t.dibayar) || 0;
                    const maxPlafon = Math.max(tarif, dibayar);
                    t.jmlSetor = totalDisetor;
                    t.statusSetor = totalDisetor >= maxPlafon && maxPlafon > 0 ? "Setor Bank" : (totalDisetor > 0 ? "Setor Sebagian" : "Kas Tunai");
                    t.tglSetor = tgl;
                    t.bankTujuan = bank;
                    t.noBuktiSetor = bukti;
                }
                boxSetor.classList.add('hidden');
                document.getElementById('formTambahSetorTunggal').reset();
                renderDenahRuko();
                updateUISewaRuko();
                updateUIRekap();
                bukaModalRiwayatRuko(activeRiwayatRukoId);
                showToast(`Setoran ke ${bank} sebesar ${formatRupiah(jml)} berhasil dicatat!`, 'success');
            });
        });

        window.hapusSetorTunggal = (id, sewaRukoId) => {
            if (confirm('Hapus riwayat setoran bank ini? Kas tunai di tangan akan otomatis bertambah kembali.')) {
                API.delSetorBankRukoTunggal(id, sewaRukoId, () => {
                    if (isGAS) {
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
                    }
                    renderDenahRuko();
                    updateUISewaRuko();
                    updateUIRekap();
                    bukaModalRiwayatRuko(sewaRukoId);
                    showToast('Setoran bank dihapus dan saldo kas tunai dipulihkan', 'info');
                });
            }
        };

        // Filter event listeners Sewa Ruko
        ['filterCariSewaRuko', 'filterStatusSewaRuko', 'filterPosisiDanaSewa'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', updateUISewaRuko);
        });
        document.getElementById('filterCariSewaRuko')?.addEventListener('keyup', updateUISewaRuko);
        document.getElementById('resetFilterSewaRukoBtn')?.addEventListener('click', () => {
            document.getElementById('filterCariSewaRuko').value = '';
            document.getElementById('filterStatusSewaRuko').value = 'semua';
            const fPos = document.getElementById('filterPosisiDanaSewa');
            if (fPos) fPos.value = 'semua';
            updateUISewaRuko();
        });

        // PDF Sewa Ruko
        document.getElementById('exportPdfSewaRukoBtn')?.addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('landscape');

            doc.setFontSize(16); doc.text(`Laporan Pendapatan & Kontrak Sewa Ruko Desa (${getActiveYearLabel()})`, 14, 15);
            doc.setFontSize(10);
            doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 22);

            let totalTarif = 0, totalDibayar = 0, totalSisa = 0, totalBank = 0;
            const yearList = (sewaRukoData || []).filter(t => matchesActiveYearRuko(t));
            const tableData = yearList.map((t, i) => {
                const dibayar = Number(t.dibayar) || 0;
                const tarif = Number(t.tarifSewa) || 0;
                const maxPlafon = Math.max(tarif, dibayar);
                totalTarif += tarif;
                totalDibayar += dibayar;
                totalSisa += Number(t.sisaTagihan) || 0;
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? maxPlafon : 0);
                const saldoKas = Math.max(0, dibayar - disetor);
                totalBank += disetor;

                let posisiKas = 'Kas Tunai';
                if (disetor > dibayar) {
                    posisiKas = `Talang Bank (${formatRupiah(disetor)})\n[Talangan: ${formatRupiah(disetor - dibayar)}]`;
                } else if (disetor >= maxPlafon && maxPlafon > 0) {
                    posisiKas = `Lunas Bank (${formatRupiah(disetor)})`;
                } else if (disetor > 0) {
                    posisiKas = `Setor ${formatRupiah(disetor)}\nSaldo ${formatRupiah(saldoKas)}`;
                } else {
                    posisiKas = `Kas Tunai (${formatRupiah(saldoKas)})`;
                }

                return [
                    i + 1,
                    t.noRuko,
                    `${t.namaPenyewa}\n(${t.noKontak || '-'})`,
                    `${formatTanggalSingkat(t.periodeAwal)} s/d ${formatTanggalSingkat(t.periodeAkhir)}`,
                    formatRupiah(t.tarifSewa),
                    formatRupiah(t.dibayar),
                    formatRupiah(t.sisaTagihan),
                    t.status,
                    posisiKas,
                    t.keterangan || '-'
                ];
            });

            const totalKasTunai = totalDibayar - totalBank;
            const totalTalangan = Math.max(0, totalBank - totalDibayar);

            doc.autoTable({
                startY: 28,
                head: [['No', 'Unit', 'Penyewa', 'Masa Sewa', 'Tarif Sewa', 'Dibayar', 'Sisa Tagihan', 'Status', 'Posisi Kas', 'Keterangan']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [217, 119, 6] },
                styles: { fontSize: 8 },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 10 },
                    4: { halign: 'right' },
                    5: { halign: 'right' },
                    6: { halign: 'right' },
                    7: { halign: 'center' },
                    8: { halign: 'center' }
                }
            });

            const finalY = doc.lastAutoTable.finalY || 28;
            doc.setFontSize(10);
            doc.text(`Total Penerimaan Sewa: ${formatRupiah(totalDibayar)}`, 14, finalY + 10);
            doc.text(`Total Disetor ke Bank: ${formatRupiah(totalBank)}`, 14, finalY + 16);
            if (totalKasTunai < 0) {
                doc.text(`Kas Tunai Bersih: ${formatRupiah(totalKasTunai)} (Ditalangi Kas Desa: ${formatRupiah(totalTalangan)})`, 14, finalY + 22);
            } else {
                doc.text(`Kas Tunai di Tangan: ${formatRupiah(totalKasTunai)} ${totalKasTunai === 0 ? '(Kas Kosong / Lunas Disetor)' : ''}`, 14, finalY + 22);
            }
            doc.text(`Total Sisa Tagihan (Piutang): ${formatRupiah(totalSisa)}`, 14, finalY + 28);

            doc.save(`Laporan_Sewa_Ruko_${new Date().getTime()}.pdf`);
            showToast('PDF Laporan Sewa Ruko berhasil diunduh', 'success');
        });

        function parsePeriodeToMonthVal(periodeStr) {
            if (!periodeStr) return 0;
            const cleanStr = periodeStr.toLowerCase();
            const yearMatch = cleanStr.match(/\b\d{4}\b/);
            const year = yearMatch ? parseInt(yearMatch[0]) : 2026;
            const parts = cleanStr.split('s/d');
            const targetPart = parts[parts.length - 1];
            const bulans = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
            let maxMonthIdx = 0;
            bulans.forEach((b, idx) => { if (targetPart.includes(b)) maxMonthIdx = idx + 1; });
            return year * 12 + maxMonthIdx;
        }

        // ==================== REKAPITULASI VIEW & CALC ====================
        function updateUIRekap() {
            const coAkas = getCarryOverAkas();
            const coSP = getCarryOverSPByAnggota('semua').totalNettoAwal;
            const coAmal = getCarryOverAmal();
            const coBpjs = getCarryOverBpjs();

            let mskAkas = 0, klrAkas = 0;
            (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => {
                if (t.jenis === 'masuk') mskAkas += Number(t.jumlah) || 0;
                else if (t.jenis === 'keluar') klrAkas += Number(t.jumlah) || 0;
            });
            const sldAkas = coAkas + mskAkas - klrAkas;

            document.getElementById('rekapMskAkas').textContent = formatRupiah(mskAkas);
            document.getElementById('rekapKlrAkas').textContent = formatRupiah(klrAkas);
            const elRkAkas = document.getElementById('rekapSaldoAkas');
            elRkAkas.textContent = formatRupiah(sldAkas);
            elRkAkas.title = coAkas !== 0 ? `Termasuk saldo awal pindahan: ${formatRupiah(coAkas)}` : '';
            elRkAkas.className = `py-4 px-6 text-sm text-right font-bold ${sldAkas < 0 ? 'text-red-600' : 'text-gray-900'}`;

            let mskSP = 0, klrSP = 0;
            (transaksiSPData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                if (t.jenis === 'Simpanan' || t.jenis === 'Angsuran') mskSP += Number(t.jumlah) || 0;
                else if (t.jenis === 'Tarikan' || t.jenis === 'Pinjaman') klrSP += Number(t.jumlah) || 0;
            });
            const sldSP = coSP + mskSP - klrSP;

            document.getElementById('rekapMskSP').textContent = formatRupiah(mskSP);
            document.getElementById('rekapKlrSP').textContent = formatRupiah(klrSP);
            const elRkSP = document.getElementById('rekapSaldoSP');
            elRkSP.textContent = formatRupiah(sldSP);
            elRkSP.title = coSP !== 0 ? `Termasuk saldo awal pindahan: ${formatRupiah(coSP)}` : '';
            elRkSP.className = `py-4 px-6 text-sm text-right font-bold ${sldSP < 0 ? 'text-red-600' : 'text-gray-900'}`;

            let mskAmal = 0, klrAmal = 0;
            (amalData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                if (t.jenis === 'Pemasukan') mskAmal += Number(t.jumlah) || 0;
                else if (t.jenis === 'Pengeluaran') klrAmal += Number(t.jumlah) || 0;
            });
            const sldAmal = coAmal + mskAmal - klrAmal;

            document.getElementById('rekapMskAmal').textContent = formatRupiah(mskAmal);
            document.getElementById('rekapKlrAmal').textContent = formatRupiah(klrAmal);
            const elRkAmal = document.getElementById('rekapSaldoAmal');
            elRkAmal.textContent = formatRupiah(sldAmal);
            elRkAmal.title = coAmal !== 0 ? `Termasuk saldo awal pindahan: ${formatRupiah(coAmal)}` : '';
            elRkAmal.className = `py-4 px-6 text-sm text-right font-bold ${sldAmal < 0 ? 'text-red-600' : 'text-gray-900'}`;

            let mskBpjs = 0, klrBpjs = 0;
            (bpjsData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                if (t.jenis === 'Pemasukan') mskBpjs += Number(t.jumlah) || 0;
                else if (t.jenis === 'Pengeluaran') klrBpjs += Number(t.jumlah) || 0;
            });
            const sldBpjs = coBpjs + mskBpjs - klrBpjs;

            document.getElementById('rekapMskBpjs').textContent = formatRupiah(mskBpjs);
            document.getElementById('rekapKlrBpjs').textContent = formatRupiah(klrBpjs);
            const elRkBpjs = document.getElementById('rekapSaldoBpjs');
            elRkBpjs.textContent = formatRupiah(sldBpjs);
            elRkBpjs.title = coBpjs !== 0 ? `Termasuk saldo awal pindahan: ${formatRupiah(coBpjs)}` : '';
            elRkBpjs.className = `py-4 px-6 text-sm text-right font-bold ${sldBpjs < 0 ? 'text-red-600' : 'text-gray-900'}`;

            let mskSewaRuko = 0, klrSewaRuko = 0;
            (sewaRukoData || []).filter(t => matchesActiveYearRuko(t)).forEach(t => {
                const dibayar = Number(t.dibayar) || 0;
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dibayar : 0);
                mskSewaRuko += dibayar;
                klrSewaRuko += disetor;
            });
            const sldSewaRuko = mskSewaRuko - klrSewaRuko;

            document.getElementById('rekapMskSewaRuko').textContent = formatRupiah(mskSewaRuko);
            document.getElementById('rekapKlrSewaRuko').textContent = formatRupiah(klrSewaRuko);
            document.getElementById('rekapSaldoSewaRuko').textContent = formatRupiah(sldSewaRuko);
            document.getElementById('rekapSaldoSewaRuko').className = `py-4 px-6 text-sm text-right font-bold ${sldSewaRuko < 0 ? 'text-red-600' : 'text-gray-900'}`;

            let sumTunggakan = 0;
            const iuranYr = (iuranData || []).filter(t => matchesActiveYearPeriode(t.periode));
            if (iuranYr.length > 0) {
                let latestVal = 0, latestPeriode = '';
                iuranYr.forEach(t => {
                    const val = parsePeriodeToMonthVal(t.periode);
                    if (val > latestVal) { latestVal = val; latestPeriode = t.periode; }
                });
                if (latestPeriode) {
                    iuranYr.forEach(t => { if (t.periode === latestPeriode) sumTunggakan += (Number(t.sisa) || 0); });
                }
            }
            document.getElementById('rekapTunggakanIuran').textContent = sumTunggakan > 0 ? "- " + formatRupiah(sumTunggakan) : "-";

            const totalSaldoRekap = sldAkas + sldSP + sldAmal + sldBpjs + sldSewaRuko - sumTunggakan;
            document.getElementById('rekapTotalSaldo').textContent = formatRupiah(totalSaldoRekap);

            if (typeof updateUIDashboard === 'function') {
                updateUIDashboard({
                    mskAkas, klrAkas, sldAkas,
                    mskSP, klrSP, sldSP,
                    mskAmal, klrAmal, sldAmal,
                    mskBpjs, klrBpjs, sldBpjs,
                    mskSewaRuko, klrSewaRuko, sldSewaRuko,
                    sumTunggakan, totalSaldoRekap
                });
            }
        }

        // ==================== DASHBOARD BERANDA EKSEKUTIF ====================
        function updateUIDashboard(preCalc) {
            if (!document.getElementById('viewDashboard')) return;

            const greetEl = document.getElementById('dashGreetingBadge');
            if (greetEl) {
                const h = new Date().getHours();
                const salam = h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 19 ? 'Selamat Sore' : 'Selamat Malam';
                let userName = 'Administrator Desa';
                try {
                    const uInfo = JSON.parse(sessionStorage.getItem('KASPRO_USER_INFO') || 'null');
                    if (uInfo && uInfo.nama) userName = uInfo.nama;
                } catch (_) {}
                greetEl.textContent = `${salam}, ${userName}`;
            }
            const yrBadge = document.getElementById('dashYearBadge');
            if (yrBadge) yrBadge.textContent = getActiveYearLabel();

            let m = preCalc;
            if (!m) {
                const coAkas = getCarryOverAkas();
                const coSP = getCarryOverSPByAnggota('semua').totalNettoAwal;
                const coAmal = getCarryOverAmal();
                const coBpjs = getCarryOverBpjs();
                let mskAkas = 0, klrAkas = 0;
                (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => { if (t.jenis === 'masuk') mskAkas += Number(t.jumlah) || 0; else klrAkas += Number(t.jumlah) || 0; });
                let mskSP = 0, klrSP = 0;
                (transaksiSPData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Simpanan' || t.jenis === 'Angsuran') mskSP += Number(t.jumlah) || 0; else klrSP += Number(t.jumlah) || 0; });
                let mskAmal = 0, klrAmal = 0;
                (amalData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Pemasukan') mskAmal += Number(t.jumlah) || 0; else klrAmal += Number(t.jumlah) || 0; });
                let mskBpjs = 0, klrBpjs = 0;
                (bpjsData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Pemasukan') mskBpjs += Number(t.jumlah) || 0; else klrBpjs += Number(t.jumlah) || 0; });
                let mskSewaRuko = 0, klrSewaRuko = 0;
                (sewaRukoData || []).filter(t => matchesActiveYearRuko(t)).forEach(t => {
                    const dib = Number(t.dibayar) || 0;
                    const dis = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dib : 0);
                    mskSewaRuko += dib; klrSewaRuko += dis;
                });
                let sumTunggakan = 0;
                const iuranYr = (iuranData || []).filter(t => matchesActiveYearPeriode(t.periode));
                if (iuranYr.length > 0) {
                    let latestVal = 0, latestPeriode = '';
                    iuranYr.forEach(t => { const v = parsePeriodeToMonthVal(t.periode); if (v > latestVal) { latestVal = v; latestPeriode = t.periode; } });
                    iuranYr.forEach(t => { if (t.periode === latestPeriode) sumTunggakan += Number(t.sisa) || 0; });
                }
                const sldAkas = coAkas + mskAkas - klrAkas;
                const sldSP = coSP + mskSP - klrSP;
                const sldAmal = coAmal + mskAmal - klrAmal;
                const sldBpjs = coBpjs + mskBpjs - klrBpjs;
                const sldSewaRuko = mskSewaRuko - klrSewaRuko;
                const totalSaldoRekap = sldAkas + sldSP + sldAmal + sldBpjs + sldSewaRuko - sumTunggakan;
                m = { mskAkas, klrAkas, sldAkas, mskSP, klrSP, sldSP, mskAmal, klrAmal, sldAmal, mskBpjs, klrBpjs, sldBpjs, mskSewaRuko, klrSewaRuko, sldSewaRuko, sumTunggakan, totalSaldoRekap };
            }

            const rukoYr = (sewaRukoData || []).filter(t => matchesActiveYearRuko(t));
            const piutangRuko = rukoYr.reduce((acc, t) => acc + (Number(t.sisaTagihan) || 0), 0);
            const totalTunggakanAll = (m.sumTunggakan || 0) + piutangRuko;
            let unitTerisi = 0;
            (denahRukoData || []).forEach(u => { if (getActiveRentalForUnit(u)) unitTerisi++; });
            const totalUnits = (denahRukoData || []).length;
            const akasTxCount = (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).length;

            const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setTxt('dashTotalKonsolidasi', formatRupiah(m.totalSaldoRekap));
            setTxt('dashHeroMasuk', formatRupiah(m.mskAkas + m.mskSP + m.mskAmal + m.mskBpjs + m.mskSewaRuko));
            setTxt('dashHeroKeluar', formatRupiah(m.klrAkas + m.klrSP + m.klrAmal + m.klrBpjs + m.klrSewaRuko));

            setTxt('dashKpiAkas', formatRupiah(m.sldAkas));
            setTxt('dashSubAkas', `${akasTxCount} transaksi di ${getActiveYearLabel()}`);

            setTxt('dashKpiSP', formatRupiah(m.sldSP));
            setTxt('dashSubSP', `Masuk ${formatRupiah(m.mskSP)} • Keluar ${formatRupiah(m.klrSP)}`);

            setTxt('dashKpiAmalBpjs', formatRupiah(m.sldAmal + m.sldBpjs));
            setTxt('dashSubAmalBpjs', `Amal ${formatRupiah(m.sldAmal)} • BPJS ${formatRupiah(m.sldBpjs)}`);

            setTxt('dashKpiRuko', formatRupiah(m.sldSewaRuko));
            setTxt('dashSubRuko', `${unitTerisi}/${totalUnits} terisi • Bank ${formatRupiah(m.klrSewaRuko)}`);

            setTxt('dashKpiTunggakan', formatRupiah(totalTunggakanAll));
            setTxt('dashSubTunggakan', `Iuran ${formatRupiah(m.sumTunggakan)} • Ruko ${formatRupiah(piutangRuko)}`);

            renderDashboardMonthlyChart();
            renderDashboardDonutChart(m);
            renderDashboardAlerts(rukoYr);
            renderDashboardRecentActivity();
        }

        function renderDashboardMonthlyChart() {
            const container = document.getElementById('dashMonthlyChart');
            if (!container) return;

            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            const buckets = monthNames.map((lbl, idx) => ({ idx, lbl, masuk: 0, keluar: 0 }));

            const addToBucket = (dateVal, isMasuk, amt) => {
                const n = Number(amt) || 0;
                if (!dateVal || n <= 0) return;
                const d = new Date(dateVal);
                if (isNaN(d.getTime())) return;
                const mo = d.getMonth();
                if (mo >= 0 && mo < 12) {
                    if (isMasuk) buckets[mo].masuk += n;
                    else buckets[mo].keluar += n;
                }
            };

            (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => addToBucket(t.tanggal, t.jenis === 'masuk', t.jumlah));
            (transaksiSPData || []).filter(t => matchesActiveYearItem(t)).forEach(t => addToBucket(t.tanggal, t.jenis === 'Simpanan' || t.jenis === 'Angsuran', t.jumlah));
            (amalData || []).filter(t => matchesActiveYearItem(t)).forEach(t => addToBucket(t.tanggal, t.jenis === 'Pemasukan', t.jumlah));
            (bpjsData || []).filter(t => matchesActiveYearItem(t)).forEach(t => addToBucket(t.tanggal, t.jenis === 'Pemasukan', t.jumlah));
            (sewaRukoData || []).filter(t => matchesActiveYearRuko(t)).forEach(t => {
                const dib = Number(t.dibayar) || 0;
                const dis = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dib : 0);
                if (dib > 0) addToBucket(t.tglBayar || t.periodeAwal, true, dib);
                if (dis > 0) addToBucket(t.tglSetor || t.tglBayar, false, dis);
            });

            const maxVal = Math.max(1, ...buckets.map(b => Math.max(b.masuk, b.keluar)));
            if (!buckets.some(b => b.masuk > 0 || b.keluar > 0)) {
                container.innerHTML = `<div class="py-10 text-center text-xs text-gray-400">Belum ada arus kas tercatat untuk ${getActiveYearLabel()}.</div>`;
                return;
            }

            const chartH = 164, padTop = 16, padBottom = 26, plotH = chartH - padTop - padBottom, colW = 46, svgW = 12 * colW + 24, bw = 12;
            let bars = '';
            buckets.forEach((b, i) => {
                const cx = 12 + i * colW + colW / 2;
                const hM = b.masuk > 0 ? Math.max(4, Math.round((b.masuk / maxVal) * plotH)) : 0;
                const hK = b.keluar > 0 ? Math.max(4, Math.round((b.keluar / maxVal) * plotH)) : 0;
                const yM = padTop + (plotH - hM);
                const yK = padTop + (plotH - hK);
                bars += `
                    <g class="akas-bar-group">
                        <title>${b.lbl} — Masuk: ${formatRupiah(b.masuk)} | Keluar: ${formatRupiah(b.keluar)}</title>
                        <rect class="akas-bar-rect" style="--bar-delay:${i * 40}ms" x="${cx - bw - 1.5}" y="${yM}" width="${bw}" height="${hM}" rx="4" fill="#10b981" opacity="0.9" />
                        <rect class="akas-bar-rect" style="--bar-delay:${i * 40 + 25}ms" x="${cx + 1.5}" y="${yK}" width="${bw}" height="${hK}" rx="4" fill="#fb7185" opacity="0.88" />
                        <text x="${cx}" y="${chartH - 7}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">${b.lbl}</text>
                    </g>
                `;
            });

            const gridLines = [0, 0.5, 1].map(f => {
                const y = Math.round(padTop + plotH * (1 - f));
                return `<line x1="10" y1="${y}" x2="${svgW - 10}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1" />`;
            }).join('');

            container.innerHTML = `<svg viewBox="0 0 ${svgW} ${chartH}" class="w-full h-[168px] min-w-[440px]">${gridLines}${bars}</svg>`;
        }

        function renderDashboardDonutChart(m) {
            const chartEl = document.getElementById('dashDonutChart');
            const legendEl = document.getElementById('dashDonutLegend');
            if (!chartEl || !legendEl) return;

            const slices = [
                { label: 'Arus Kas', val: Math.max(0, m.sldAkas), raw: m.sldAkas, color: '#10b981' },
                { label: 'Simpan Pinjam', val: Math.max(0, m.sldSP), raw: m.sldSP, color: '#6366f1' },
                { label: 'Kas Amal', val: Math.max(0, m.sldAmal), raw: m.sldAmal, color: '#f43f5e' },
                { label: 'BPJS TK', val: Math.max(0, m.sldBpjs), raw: m.sldBpjs, color: '#0ea5e9' },
                { label: 'Sewa Ruko', val: Math.max(0, m.sldSewaRuko), raw: m.sldSewaRuko, color: '#f59e0b' }
            ];
            const totalPos = slices.reduce((a, b) => a + b.val, 0);
            const r = 56, circ = 2 * Math.PI * r;
            let offset = 0, ringsSvg = '';

            if (totalPos > 0) {
                slices.forEach(s => {
                    if (s.val <= 0) return;
                    const segLen = (s.val / totalPos) * circ;
                    ringsSvg += `<circle cx="72" cy="72" r="${r}" fill="transparent" stroke="${s.color}" stroke-width="18"
                        stroke-dasharray="${segLen.toFixed(2)} ${circ.toFixed(2)}"
                        stroke-dashoffset="${(-offset).toFixed(2)}"
                        transform="rotate(-90 72 72)">
                        <title>${s.label}: ${formatRupiah(s.raw)} (${Math.round((s.val / totalPos) * 100)}%)</title>
                    </circle>`;
                    offset += segLen;
                });
            }

            const shortTotal = totalPos >= 1000000000
                ? (totalPos / 1000000000).toFixed(1) + ' M'
                : totalPos >= 1000000
                    ? (totalPos / 1000000).toFixed(1) + ' jt'
                    : formatRupiah(totalPos).replace('Rp', '').trim();

            chartEl.innerHTML = `
                <svg viewBox="0 0 144 144" class="w-36 h-36">
                    <circle cx="72" cy="72" r="${r}" fill="transparent" stroke="rgba(148,163,184,0.2)" stroke-width="18" />
                    ${ringsSvg}
                    <text x="72" y="68" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">TOTAL POS</text>
                    <text x="72" y="84" text-anchor="middle" font-size="13" font-weight="900" fill="currentColor" class="dash-donut-total">${shortTotal}</text>
                </svg>
            `;

            legendEl.innerHTML = slices.map(s => {
                const pct = totalPos > 0 ? Math.round((s.val / totalPos) * 100) : 0;
                return `
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${s.color}"></span>
                            <span class="font-semibold text-gray-700 truncate">${s.label}</span>
                            <span class="text-[10px] font-bold text-gray-400">${pct}%</span>
                        </div>
                        <span class="font-mono font-bold text-gray-900 text-[11px] shrink-0">${formatRupiah(s.raw)}</span>
                    </div>
                `;
            }).join('');
        }

        function renderDashboardAlerts(rukoYr) {
            const listEl = document.getElementById('dashAlertsList');
            const cntEl = document.getElementById('dashAlertCount');
            if (!listEl) return;

            const alerts = [];
            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];

            let totalKasRukoBelumSetor = 0;
            (rukoYr || []).forEach(t => {
                const sisa = Number(t.sisaTagihan) || 0;
                const dib = Number(t.dibayar) || 0;
                const dis = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dib : 0);
                if (dib - dis > 0) totalKasRukoBelumSetor += (dib - dis);

                if (t.periodeAkhir) {
                    const diffDays = Math.ceil((new Date(t.periodeAkhir) - today) / (1000 * 60 * 60 * 24));
                    if (t.periodeAkhir < todayStr) {
                        alerts.push({
                            tone: 'rose', icon: 'calendar-x',
                            title: `Ruko ${t.noRuko} (${t.namaPenyewa}) Jatuh Tempo`,
                            desc: `Berakhir ${formatTanggalSingkat(t.periodeAkhir)}`,
                            action: () => { tabSewaRukoBtn?.click(); setTimeout(() => bukaModalRiwayatRuko(t.id), 80); }
                        });
                    } else if (diffDays <= 30) {
                        alerts.push({
                            tone: 'amber', icon: 'clock-alert',
                            title: `Ruko ${t.noRuko} (${t.namaPenyewa}) ${diffDays} Hari Lagi`,
                            desc: `Masa sewa berakhir ${formatTanggalSingkat(t.periodeAkhir)}`,
                            action: () => { tabSewaRukoBtn?.click(); setTimeout(() => bukaModalRiwayatRuko(t.id), 80); }
                        });
                    }
                }
                if (sisa > 0) {
                    alerts.push({
                        tone: 'amber', icon: 'receipt',
                        title: `Kurang Bayar Ruko ${t.noRuko}`,
                        desc: `${t.namaPenyewa} • Sisa ${formatRupiah(sisa)}`,
                        action: () => { tabSewaRukoBtn?.click(); setTimeout(() => bukaModalRiwayatRuko(t.id), 80); }
                    });
                }
            });

            if (totalKasRukoBelumSetor > 0) {
                alerts.push({
                    tone: 'blue', icon: 'landmark',
                    title: 'Kas Tunai Sewa Ruko Belum Disetor',
                    desc: `${formatRupiah(totalKasRukoBelumSetor)} masih di kas tunai`,
                    action: () => tabSewaRukoBtn?.click()
                });
            }

            const iuranYr = (iuranData || []).filter(t => matchesActiveYearPeriode(t.periode));
            if (iuranYr.length > 0) {
                let latestVal = 0, latestPeriode = '';
                iuranYr.forEach(t => { const v = parsePeriodeToMonthVal(t.periode); if (v > latestVal) { latestVal = v; latestPeriode = t.periode; } });
                const tunggakanList = iuranYr.filter(t => t.periode === latestPeriode && (Number(t.sisa) || 0) > 0);
                if (tunggakanList.length > 0) {
                    const totT = tunggakanList.reduce((a, b) => a + (Number(b.sisa) || 0), 0);
                    alerts.push({
                        tone: 'rose', icon: 'users',
                        title: `${tunggakanList.length} Perangkat Belum Lunas Iuran`,
                        desc: `Periode ${latestPeriode} • Total ${formatRupiah(totT)}`,
                        action: () => tabIuranBtn?.click()
                    });
                }
            }

            if (cntEl) {
                cntEl.textContent = String(alerts.length);
                cntEl.className = alerts.length > 0
                    ? 'px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-700'
                    : 'px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-700';
            }

            if (alerts.length === 0) {
                listEl.innerHTML = `
                    <div class="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200/70 flex items-center gap-3 text-emerald-800">
                        <div class="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                            <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600"></i>
                        </div>
                        <div class="min-w-0">
                            <p class="text-xs font-bold">Semua Kondisi Aman</p>
                            <p class="text-[11px] opacity-80">Tidak ada tunggakan mendesak atau ruko jatuh tempo di ${getActiveYearLabel()}.</p>
                        </div>
                    </div>
                `;
                lucide.createIcons({ root: listEl });
                return;
            }

            listEl.innerHTML = '';
            const toneStyles = {
                rose: 'bg-rose-50/75 border-rose-200/80 text-rose-800',
                amber: 'bg-amber-50/75 border-amber-200/80 text-amber-900',
                blue: 'bg-blue-50/75 border-blue-200/80 text-blue-900'
            };
            alerts.slice(0, 8).forEach(al => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `w-full text-left p-2.5 rounded-xl border transition-all hover:shadow-sm flex items-center gap-2.5 ${toneStyles[al.tone] || toneStyles.amber}`;
                btn.innerHTML = `
                    <i data-lucide="${al.icon}" class="w-4 h-4 shrink-0"></i>
                    <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold truncate">${al.title}</p>
                        <p class="text-[11px] opacity-80 truncate">${al.desc}</p>
                    </div>
                    <i data-lucide="chevron-right" class="w-3.5 h-3.5 opacity-60 shrink-0"></i>
                `;
                btn.addEventListener('click', al.action);
                listEl.appendChild(btn);
            });
            lucide.createIcons({ root: listEl });
        }

        function renderDashboardRecentActivity() {
            const listEl = document.getElementById('dashRecentList');
            if (!listEl) return;

            const feed = [];
            const pushItem = (dateStr, ts, modul, title, sub, amount, isMasuk, badgeCls, jumpTabId) => {
                const sortTime = new Date(dateStr || ts || 0).getTime() || 0;
                feed.push({ dateStr, sortTime, modul, title, sub, amount: Number(amount) || 0, isMasuk, badgeCls, jumpTabId });
            };

            (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => {
                pushItem(t.tanggal, t.timestamp, 'Arus Kas', t.uraian || t.kegiatan || 'Transaksi Kas', t.kegiatan || t.penerima || '-', t.jumlah, t.jenis === 'masuk', 'bg-emerald-50 text-emerald-700', 'tabArusKasBtn');
            });
            (transaksiSPData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                pushItem(t.tanggal, t.timestamp, 'Simpan Pinjam', `${t.jenis} • ${t.nama || '-'}`, t.keterangan || '-', t.jumlah, t.jenis === 'Simpanan' || t.jenis === 'Angsuran', 'bg-indigo-50 text-indigo-700', 'tabSPBtn');
            });
            (iuranData || []).filter(t => matchesActiveYearPeriode(t.periode)).forEach(t => {
                pushItem(t.tglBayar, t.timestamp, 'Iuran Wajib', `${t.nama || '-'} (${t.periode || '-'})`, t.status || (Number(t.sisa) > 0 ? 'Cicilan' : 'Lunas'), t.dibayar, true, 'bg-amber-50 text-amber-700', 'tabIuranBtn');
            });
            (amalData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                pushItem(t.tanggal, t.timestamp, 'Amal', `${t.jenis} • ${t.nama || '-'}`, t.keterangan || '-', t.jumlah, t.jenis === 'Pemasukan', 'bg-rose-50 text-rose-700', 'tabAmalBtn');
            });
            (bpjsData || []).filter(t => matchesActiveYearItem(t)).forEach(t => {
                pushItem(t.tanggal, t.timestamp, 'BPJS TK', `${t.jenis} • ${t.nama || '-'}`, t.keterangan || '-', t.jumlah, t.jenis === 'Pemasukan', 'bg-sky-50 text-sky-700', 'tabBpjsBtn');
            });
            (sewaRukoData || []).filter(t => matchesActiveYearRuko(t)).forEach(t => {
                pushItem(t.tglBayar, t.timestamp, 'Sewa Ruko', `Ruko ${t.noRuko} • ${t.namaPenyewa}`, t.status || '-', t.dibayar, true, 'bg-orange-50 text-orange-700', 'tabSewaRukoBtn');
            });

            feed.sort((a, b) => b.sortTime - a.sortTime);
            const top6 = feed.slice(0, 6);

            if (top6.length === 0) {
                listEl.innerHTML = `<div class="py-10 text-center text-xs text-gray-400">Belum ada aktivitas transaksi pada ${getActiveYearLabel()}.</div>`;
                return;
            }

            listEl.innerHTML = '';
            top6.forEach(item => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = 'w-full text-left px-4 py-2.5 hover:bg-gray-50/70 transition-colors flex items-center justify-between gap-3';
                row.innerHTML = `
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 mb-0.5">
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeCls}">${item.modul}</span>
                            <span class="text-[10px] text-gray-400">${item.dateStr ? formatTanggalSingkat(item.dateStr) : '-'}</span>
                        </div>
                        <p class="text-xs font-bold text-gray-900 truncate">${item.title}</p>
                        <p class="text-[11px] text-gray-500 truncate">${item.sub}</p>
                    </div>
                    <span class="font-mono text-xs font-extrabold whitespace-nowrap shrink-0 ${item.isMasuk ? 'text-emerald-600' : 'text-rose-600'}">
                        ${item.isMasuk ? '+' : '-'} ${formatRupiah(item.amount)}
                    </span>
                `;
                row.addEventListener('click', () => document.getElementById(item.jumpTabId)?.click());
                listEl.appendChild(row);
            });
        }

        document.getElementById('dashQuickAkasBtn')?.addEventListener('click', () => { tabArusKasBtn?.click(); setTimeout(() => document.getElementById('bukaFormBtn')?.click(), 60); });
        document.getElementById('dashQuickIuranBtn')?.addEventListener('click', () => { tabIuranBtn?.click(); setTimeout(() => document.getElementById('bukaFormIuranBtn')?.click(), 60); });
        document.getElementById('dashQuickRukoBtn')?.addEventListener('click', () => { tabSewaRukoBtn?.click(); setTimeout(() => document.getElementById('bukaFormSewaRukoBtn')?.click(), 60); });
        document.getElementById('dashQuickRekapBtn')?.addEventListener('click', () => tabRekapBtn?.click());
        document.querySelectorAll('[data-dash-jump]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-dash-jump');
                if (targetId) document.getElementById(targetId)?.click();
            });
        });

        // PDF Rekapitulasi
        document.getElementById('exportPdfRekapBtn')?.addEventListener('click', () => {
            if (typeof window.jspdf === 'undefined') return showToast('Library PDF belum dimuat', 'error');
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('portrait');

            doc.setFontSize(16); doc.setFont(undefined, 'bold');
            doc.text(`Laporan Rekapitulasi Saldo Keuangan Bersih (${getActiveYearLabel()})`, 14, 15);
            doc.setFontSize(10); doc.setFont(undefined, 'normal');
            doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, 21);

            const coAkas = getCarryOverAkas();
            const coSP = getCarryOverSPByAnggota('semua').totalNettoAwal;
            const coAmal = getCarryOverAmal();
            const coBpjs = getCarryOverBpjs();

            let mskAkas = 0, klrAkas = 0; (transaksiData || []).filter(t => matchesActiveYearDate(t.tanggal)).forEach(t => { if (t.jenis === 'masuk') mskAkas += Number(t.jumlah) || 0; else klrAkas += Number(t.jumlah) || 0; });
            let mskSP = 0, klrSP = 0; (transaksiSPData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Simpanan' || t.jenis === 'Angsuran') mskSP += Number(t.jumlah) || 0; else klrSP += Number(t.jumlah) || 0; });
            let mskAmal = 0, klrAmal = 0; (amalData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Pemasukan') mskAmal += Number(t.jumlah) || 0; else klrAmal += Number(t.jumlah) || 0; });
            let mskBpjs = 0, klrBpjs = 0; (bpjsData || []).filter(t => matchesActiveYearItem(t)).forEach(t => { if (t.jenis === 'Pemasukan') mskBpjs += Number(t.jumlah) || 0; else klrBpjs += Number(t.jumlah) || 0; });
            let mskSewaRuko = 0, klrSewaRuko = 0;
            (sewaRukoData || []).filter(t => matchesActiveYearRuko(t)).forEach(t => {
                const dibayar = Number(t.dibayar) || 0;
                const disetor = (t.jmlSetor !== undefined && t.jmlSetor !== null) ? Number(t.jmlSetor) : (t.statusSetor === 'Setor Bank' ? dibayar : 0);
                mskSewaRuko += dibayar;
                klrSewaRuko += disetor;
            });

            let sumTunggakan = 0;
            const iuranYr = (iuranData || []).filter(t => matchesActiveYearPeriode(t.periode));
            if (iuranYr.length > 0) {
                let latestVal = 0, latestPeriode = '';
                iuranYr.forEach(t => { const val = parsePeriodeToMonthVal(t.periode); if (val > latestVal) { latestVal = val; latestPeriode = t.periode; } });
                if (latestPeriode) {
                    iuranYr.forEach(t => { if (t.periode === latestPeriode) sumTunggakan += (Number(t.sisa) || 0); });
                }
            }

            const sldAkas = coAkas + mskAkas - klrAkas;
            const sldSP = coSP + mskSP - klrSP;
            const sldAmal = coAmal + mskAmal - klrAmal;
            const sldBpjs = coBpjs + mskBpjs - klrBpjs;
            const sldSewaRuko = mskSewaRuko - klrSewaRuko;
            const totalSaldoRekap = sldAkas + sldSP + sldAmal + sldBpjs + sldSewaRuko - sumTunggakan;

            const tableData = [
                ['Arus Kas Kegiatan', formatRupiah(mskAkas), formatRupiah(klrAkas), formatRupiah(sldAkas)],
                ['Koperasi Simpan Pinjam', formatRupiah(mskSP), formatRupiah(klrSP), formatRupiah(sldSP)],
                ['Kas Amal', formatRupiah(mskAmal), formatRupiah(klrAmal), formatRupiah(sldAmal)],
                ['Kas BPJS TK', formatRupiah(mskBpjs), formatRupiah(klrBpjs), formatRupiah(sldBpjs)],
                ['Pendapatan Sewa Ruko', formatRupiah(mskSewaRuko), formatRupiah(klrSewaRuko), formatRupiah(sldSewaRuko)],
                ['Tunggakan Perangkat Desa', '-', '-', sumTunggakan > 0 ? "- " + formatRupiah(sumTunggakan) : '-'],
                ['TOTAL KONSOLIDASI SALDO KAS BERSIH', '', '', formatRupiah(totalSaldoRekap)]
            ];

            doc.autoTable({
                startY: 28,
                head: [['Modul Keuangan', 'Pemasukan / Setoran (+)', 'Pengeluaran / Penarikan (-)', 'Saldo Bersih']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: [67, 56, 202], textColor: 255 },
                columnStyles: {
                    1: { halign: 'right' },
                    2: { halign: 'right' },
                    3: { halign: 'right', fontStyle: 'bold' }
                },
                didParseCell: function (data) {
                    if (data.row.index === tableData.length - 1) {
                        data.cell.styles.fontStyle = 'bold';
                        data.cell.styles.fillColor = [224, 231, 255];
                    } else if (data.row.index === tableData.length - 2) {
                        data.cell.styles.textColor = [220, 38, 38];
                    }
                }
            });

            doc.save(`Laporan_Rekap_Saldo_${new Date().getTime()}.pdf`);
            showToast('PDF Laporan Rekap berhasil diunduh', 'success');
        });
