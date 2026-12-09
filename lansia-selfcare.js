(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  const HABITS = [
    { key: 'air', icon: '💧', title: 'Minum Air Putih 6–8 Gelas', desc: 'Supaya badan tidak lemas, tidak sembelit, dan ginjal tetap sehat.' },
    { key: 'obat', icon: '💊', title: 'Minum Obat Sesuai Jamnya', desc: 'Jangan lupa minum obat rutin sesuai anjuran dokter atau petugas.' },
    { key: 'gerak', icon: '🚶', title: 'Gerak Badan / Jalan Santai 20 Menit', desc: 'Jalan pelan di halaman atau gerakkan tangan dan kaki agar tidak kaku.' },
    { key: 'sayur', icon: '🥬', title: 'Makan Sayur dan Buah Hari Ini', desc: 'Membantu pencernaan lancar dan menjaga gula darah tetap aman.' },
    { key: 'tidur', icon: '😴', title: 'Istirahat &amp; Tidur Cukup (6–8 Jam)', desc: 'Tidur cukup membuat badan segar dan tensi darah lebih tenang.' },
    { key: 'rendahGaramGula', icon: '🧂', title: 'Kurangi Asin, Manis &amp; Gorengan', desc: 'Melindungi jantung dan mencegah darah tinggi atau gula naik.' }
  ];

  async function render(container, ctx, params = {}) {
    let activeTab = params.initialTab || 'maintenance';
    const lid = ctx.session.userId;

    const draw = async () => {
      const today = NS.utils.todayISO();
      const [lansiaProfile, scLogs, meds, exams, tlList, foodLogs] = await Promise.all([
        NS.db.getById('lansia_profiles', lid),
        NS.db.getByIndex('self_care_logs', 'lansiaId', lid),
        NS.db.getByIndex('medications', 'lansiaId', lid),
        NS.db.getByIndex('pemeriksaan', 'lansiaId', lid),
        NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid),
        NS.db.getByIndex('food_logs', 'lansiaId', lid)
      ]);

      const todayId = `sc_${lid}_${today}`;
      const todayLog = scLogs.find((s) => s.id === todayId) || {
        id: todayId,
        lansiaId: lid,
        tanggal: today,
        checklist: { air: false, obat: false, gerak: false, sayur: false, tidur: false, rendahGaramGula: false },
        monitoring: { tdSistolik: '', tdDiastolik: '', bb: '', keluhan: '', skalaNyeri: 1, kualitasTidur: 'Pulas / Nyenyak' }
      };

      const todayFoodId = `food_${lid}_${today}`;
      const todayFood = foodLogs.find((f) => f.id === todayFoodId) || {
        id: todayFoodId,
        lansiaId: lid,
        tanggal: today,
        items: []
      };
      const dietEval = NS.clinical.evaluateDailyDiet(todayFood.items || [], lansiaProfile?.riwayatPenyakit || []);

      const sortedLogs = [...scLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
      const latestExam = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];

      const doneCount = HABITS.filter((h) => todayLog.checklist?.[h.key]).length;
      const pct = Math.round((doneCount / HABITS.length) * 100);

      container.innerHTML = `
        <div class="stack-lg">
          <div>
            <h1 style="margin:0;font-size:var(--text-2xl);">Perawatan Kesehatan Sehari-hari</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);">
              Catat kebiasaan sehat setiap hari, pantau keadaan badan, jadwal minum obat, dan makanan Anda hari ini.
            </p>
          </div>

          <div class="tab-bar" style="width:100%;">
            <button type="button" class="tab-btn ${activeTab === 'maintenance' ? 'active' : ''}" data-sc-tab="maintenance" style="flex:1;">
              1. Kebiasaan Sehat
            </button>
            <button type="button" class="tab-btn ${activeTab === 'monitoring' ? 'active' : ''}" data-sc-tab="monitoring" style="flex:1;">
              2. Cek Kondisi Badan
            </button>
            <button type="button" class="tab-btn ${activeTab === 'manajemen' ? 'active' : ''}" data-sc-tab="manajemen" style="flex:1;">
              3. Jadwal Minum Obat
            </button>
            <button type="button" class="tab-btn ${activeTab === 'polamakan' ? 'active' : ''}" data-sc-tab="polamakan" style="flex:1;">
              4. Catatan Makan (${dietEval.status === 'sehat' ? 'Sudah Sehat' : dietEval.status === 'cukup' ? 'Cukup Baik' : 'Perlu Cek'})
            </button>
          </div>

          ${activeTab === 'maintenance' ? `
            <div class="card stack-md">
              <div class="row-between">
                <div>
                  <h2 class="card-title">Kebiasaan Sehat Hari Ini (${NS.utils.formatDateID(today)})</h2>
                  <p style="margin:4px 0 0;color:var(--color-text-muted);">Sentuh kotak di bawah kalau sudah Bapak/Ibu lakukan hari ini.</p>
                </div>
                <span class="badge ${pct >= 80 ? 'badge-hijau' : pct >= 50 ? 'badge-kuning' : 'badge-info'}" style="font-size:var(--text-sm);padding:8px 14px;">
                  ${doneCount} dari ${HABITS.length} Selesai (${pct}%)
                </span>
              </div>

              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;"></div>
              </div>

              <div class="grid-2">
                ${HABITS.map((h) => {
                  const checked = Boolean(todayLog.checklist?.[h.key]);
                  return `
                    <label class="checklist-item ${checked ? 'checked' : ''}">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <span style="font-size:1.8rem;">${h.icon}</span>
                        <div>
                          <div style="font-weight:700;">${h.title}</div>
                          <div style="font-size:var(--text-xs);color:var(--color-text-secondary);">${h.desc}</div>
                        </div>
                      </div>
                      <input type="checkbox" data-habit="${h.key}" ${checked ? 'checked' : ''} style="width:26px;height:26px;accent-color:var(--color-primary);cursor:pointer;" />
                    </label>
                  `;
                }).join('')}
              </div>

              <div style="border-top:1px solid var(--color-border);padding-top:14px;">
                <h3 style="margin:0 0 10px;font-size:var(--text-base);">Catatan Kebiasaan 7 Hari Terakhir</h3>
                <div class="row-wrap">
                  ${sortedLogs.slice(0, 7).map((l) => {
                    const cnt = HABITS.filter((h) => l.checklist?.[h.key]).length;
                    return `<span class="badge ${cnt >= 5 ? 'badge-hijau' : cnt >= 3 ? 'badge-kuning' : 'badge-neutral'}">${NS.utils.formatDateID(l.tanggal)}: ${cnt}/6</span>`;
                  }).join('') || '<span style="color:var(--color-text-muted);">Belum ada catatan sebelumnya.</span>'}
                </div>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'monitoring' ? `
            <div class="grid-2" style="align-items:start;">
              <form id="form-monitoring" class="card stack-md">
                <h2 class="card-title">Catat Keadaan Badan Hari Ini</h2>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-muted);">
                  Isi yang Anda tahu saja (misal kalau baru cek tensi di rumah atau menimbang badan). Kalau tidak ada alatnya, boleh langsung isi perasaan badan hari ini.
                </p>
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">Tensi Darah Atas (jika ada alat)</label>
                    <input class="form-input" name="tdSistolik" type="number" placeholder="Contoh: 130" value="${todayLog.monitoring?.tdSistolik || ''}" />
                    <span class="form-hint">Angka besar/atas pada layar alat tensi.</span>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Tensi Darah Bawah (jika ada alat)</label>
                    <input class="form-input" name="tdDiastolik" type="number" placeholder="Contoh: 80" value="${todayLog.monitoring?.tdDiastolik || ''}" />
                    <span class="form-hint">Angka kecil/bawah pada layar alat tensi.</span>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Berat Badan (kg)</label>
                    <input class="form-input" name="bb" type="number" step="0.1" placeholder="Contoh: 60" value="${todayLog.monitoring?.bb || ''}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Tidur Tadi Malam</label>
                    <select class="form-select" name="kualitasTidur">
                      ${['Pulas / Nyenyak', 'Cukup Nyenyak', 'Kurang Nyenyak', 'Susah Tidur'].map((q) => `
                        <option value="${q}" ${todayLog.monitoring?.kualitasTidur === q ? 'selected' : ''}>${q}</option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Rasa Nyeri, Pegal, atau Pusing Hari Ini</label>
                    <select class="form-select" name="skalaNyeri">
                      <option value="1" ${Number(todayLog.monitoring?.skalaNyeri) === 1 ? 'selected' : ''}>1 - Badan Enak, Tidak Ada Nyeri</option>
                      <option value="2" ${Number(todayLog.monitoring?.skalaNyeri) === 2 ? 'selected' : ''}>2 - Pegal Ringan Saja</option>
                      <option value="3" ${Number(todayLog.monitoring?.skalaNyeri) === 3 ? 'selected' : ''}>3 - Lumayan Nyeri / Kurang Enak Badan</option>
                      <option value="4" ${Number(todayLog.monitoring?.skalaNyeri) === 4 ? 'selected' : ''}>4 - Nyeri Cukup Mengganggu</option>
                      <option value="5" ${Number(todayLog.monitoring?.skalaNyeri) === 5 ? 'selected' : ''}>5 - Sakit Berat (Segera Beri Tahu Keluarga / Petugas)</option>
                    </select>
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Keluhan atau Cerita Keadaan Badan Hari Ini</label>
                    <textarea class="form-textarea" name="keluhan" placeholder="Contoh: Lutut agak pegal waktu bangun pagi, tapi makan masih enak...">${NS.utils.escapeHtml(todayLog.monitoring?.keluhan || '')}</textarea>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary btn-lg">Simpan Catatan Hari Ini</button>
              </form>

              <div class="card stack-md">
                <h2 class="card-title">Catatan Keadaan Badan Sebelumnya</h2>
                ${sortedLogs.length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada catatan sebelumnya.</p>` : `
                  <div class="stack-sm">
                    ${sortedLogs.slice(0, 6).map((l) => {
                      const m = l.monitoring || {};
                      return `
                        <div style="padding:12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface-muted);">
                          <div class="row-between">
                            <strong>${NS.utils.formatDateID(l.tanggal)}</strong>
                            <span class="badge ${Number(m.skalaNyeri) >= 4 ? 'badge-merah' : 'badge-hijau'}">Rasa Nyeri: ${m.skalaNyeri || 1}/5</span>
                          </div>
                          <div style="font-size:var(--text-sm);margin-top:4px;">
                            Tensi di Rumah: <strong>${m.tdSistolik || '-'}/${m.tdDiastolik || '-'} mmHg</strong> • Berat: <strong>${m.bb || '-'} kg</strong> • Tidur: ${NS.utils.escapeHtml(m.kualitasTidur || '-')}
                          </div>
                          ${m.keluhan ? `<div style="font-size:var(--text-xs);color:var(--color-text-secondary);margin-top:4px;">"${NS.utils.escapeHtml(m.keluhan)}"</div>` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>
            </div>
          ` : ''}

          ${activeTab === 'manajemen' ? `
            <div class="grid-2" style="align-items:start;">
              <div class="card stack-md">
                <div class="row-between">
                  <div>
                    <h2 class="card-title">Daftar Obat yang Diminum Hari Ini</h2>
                    <p style="margin:2px 0 0;font-size:var(--text-xs);color:var(--color-text-muted);">Ketuk tombol jam minum obat kalau obat sudah diminum.</p>
                  </div>
                  <button type="button" class="btn btn-soft btn-sm" id="btn-add-med">+ Tambah Obat</button>
                </div>
                ${meds.length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada obat yang dicatat. Tekan tombol + Tambah Obat bila Anda punya obat rutin.</p>` : `
                  <div class="stack-sm">
                    ${meds.map((m) => {
                      const takenToday = (m.logKepatuhan && m.logKepatuhan[today]) || [];
                      return `
                        <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                          <div class="row-between">
                            <strong style="font-size:var(--text-lg);">💊 ${NS.utils.escapeHtml(m.namaObat)}</strong>
                            <span class="badge badge-info">${NS.utils.escapeHtml(m.dosis)}</span>
                          </div>
                          <div style="font-size:var(--text-sm);color:var(--color-text-secondary);margin:4px 0 10px;">
                            Aturan: ${NS.utils.escapeHtml(m.aturanMinum || 'Sesuai petunjuk dokter')}
                          </div>
                          <div class="row-wrap">
                            ${(m.jadwalWaktu || ['pagi']).map((w) => {
                              const isTaken = takenToday.includes(w);
                              const labelWaktu = w.charAt(0).toUpperCase() + w.slice(1);
                              return `
                                <button type="button" class="btn ${isTaken ? 'btn-primary' : 'btn-secondary'}" data-med-id="${m.id}" data-med-time="${w}">
                                  ${isTaken ? '✅ Sudah Diminum' : '⬜ Belum Diminum'} (${labelWaktu})
                                </button>
                              `;
                            }).join('')}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>

              <div class="stack-md">
                <div class="card stack-sm">
                  <h2 class="card-title">Saran Makanan &amp; Kebiasaan untuk Anda</h2>
                  ${latestExam && Array.isArray(latestExam.klasifikasi?.anjuranDiet) ? `
                    <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-muted);">
                      Berdasarkan hasil periksa terakhir (${NS.utils.formatDateID(latestExam.tanggal)}):
                    </p>
                    <ul style="margin:6px 0 0;padding-left:20px;display:grid;gap:8px;">
                      ${latestExam.klasifikasi.anjuranDiet.map((a) => `<li>${NS.utils.escapeHtml(a)}</li>`).join('')}
                    </ul>
                  ` : `<p style="color:var(--color-text-muted);">Makan teratur, perbanyak sayur dan buah, kurangi makanan terlalu asin atau manis, dan cukup minum air putih.</p>`}
                </div>

                <div class="card stack-sm">
                  <h2 class="card-title">Pesan &amp; Rencana dari Petugas Kesehatan</h2>
                  ${tlList.length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada pesan khusus dari petugas saat ini.</p>` : `
                    <div class="stack-sm">
                      ${tlList.map((t) => `
                        <div class="alert-box ${t.status === 'selesai' ? 'hijau' : 'kuning'}">
                          <strong>${NS.utils.escapeHtml(t.judul)}</strong>
                          <div>${NS.utils.escapeHtml(t.deskripsi)}</div>
                          <small>Jadwal: ${NS.utils.formatDateID(t.targetTanggal)} • Keadaan: ${t.status === 'selesai' ? 'Sudah Selesai' : 'Masih Dipantau'}</small>
                        </div>
                      `).join('')}
                    </div>
                  `}
                </div>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'polamakan' ? `
            <div class="grid-2" style="align-items:start;">
              <div class="card stack-md">
                <h2 class="card-title">🍽️ Catat Makanan yang Dimakan Hari Ini</h2>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  Pilih makanan dari daftar di bawah atau tulis sendiri untuk melihat apakah makanan hari ini sudah <strong>Sehat</strong> atau perlu dikurangi.
                </p>

                <div class="form-group">
                  <label class="form-label" for="food-waktu">Waktu Makan</label>
                  <select class="form-select" id="food-waktu">
                    <option value="Pagi">Sarapan Pagi</option>
                    <option value="Siang">Makan Siang</option>
                    <option value="Malam">Makan Malam</option>
                    <option value="Camilan">Camilan / Minuman</option>
                  </select>
                </div>

                <div>
                  <div class="form-label" style="margin-bottom:8px;">Pilih Cepat Makanan (Sentuh untuk Menambahkan):</div>
                  <div class="row-wrap">
                    ${NS.clinical.FOOD_CATALOG.map((item) => `
                      <button type="button" class="btn btn-sm ${item.tag === 'sehat' ? 'btn-soft' : 'btn-secondary'}" data-quick-food="${item.id}" style="border-color:${item.tag === 'sehat' ? '#86efac' : item.tag === 'kurang' ? '#fca5a5' : '#cbd5e1'};">
                        ${item.tag === 'sehat' ? '🥗' : item.tag === 'kurang' ? '⚠️' : '🍚'} ${NS.utils.escapeHtml(item.nama)}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <form id="form-custom-food" class="stack-sm" style="border-top:1px solid var(--color-border);padding-top:12px;">
                  <div class="form-label">Atau Tulis Makanan Lainnya:</div>
                  <div class="form-grid">
                    <input class="form-input" name="nama" placeholder="Contoh: Tumis kangkung / Kue manis..." required />
                    <select class="form-select" name="tag">
                      <option value="sehat">Sayur / Buah / Lauk Sehat</option>
                      <option value="netral">Nasi / Roti / Kentang</option>
                      <option value="kurang">Manis / Asin / Gorengan / Santan</option>
                    </select>
                  </div>
                  <button type="submit" class="btn btn-primary">+ Tambah ke Catatan Makan</button>
                </form>
              </div>

              <div class="stack-md">
                <div class="card stack-md">
                  <div class="row-between">
                    <h2 class="card-title">Penilaian Makanan Hari Ini</h2>
                    ${NS.ui.statusBadge(dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah', dietEval.label)}
                  </div>

                  <div class="alert-box ${dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah'}">
                    <strong>${NS.utils.escapeHtml(dietEval.ringkasan)}</strong>
                    ${dietEval.saran.length > 0 ? `
                      <ul style="margin:8px 0 0;padding-left:20px;display:grid;gap:4px;">
                        ${dietEval.saran.map((s) => `<li>${NS.utils.escapeHtml(s)}</li>`).join('')}
                      </ul>
                    ` : ''}
                  </div>

                  <button type="button" class="btn btn-soft" id="btn-speak-diet">🔊 Bacakan Saran Makanan</button>

                  <div>
                    <h3 style="margin:0 0 8px;font-size:var(--text-base);">Daftar Makanan Hari Ini (${(todayFood.items || []).length})</h3>
                    ${(todayFood.items || []).length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada makanan yang dicatat hari ini.</p>` : `
                      <div class="stack-sm">
                        ${(todayFood.items || []).map((it) => `
                          <div class="row-between" style="padding:10px 12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface-muted);">
                            <div>
                              <span class="badge badge-info">${NS.utils.escapeHtml(it.waktu)}</span>
                              <strong style="margin-left:6px;">${NS.utils.escapeHtml(it.nama)}</strong>
                              <span class="badge ${it.tag === 'sehat' ? 'badge-hijau' : it.tag === 'kurang' ? 'badge-merah' : 'badge-neutral'}" style="margin-left:6px;">
                                ${it.tag === 'sehat' ? 'Bagus' : it.tag === 'kurang' ? 'Kurangi' : 'Cukup'}
                              </span>
                            </div>
                            <button type="button" class="btn btn-danger btn-sm" data-del-food="${it.id}">Hapus</button>
                          </div>
                        `).join('')}
                      </div>
                    `}
                  </div>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      container.querySelectorAll('[data-sc-tab]').forEach((b) => {
        b.onclick = () => {
          activeTab = b.getAttribute('data-sc-tab');
          draw();
        };
      });

      if (activeTab === 'maintenance') {
        container.querySelectorAll('[data-habit]').forEach((chk) => {
          chk.onchange = async () => {
            const key = chk.getAttribute('data-habit');
            const updated = {
              ...todayLog,
              checklist: { ...(todayLog.checklist || {}), [key]: chk.checked }
            };
            await NS.db.put('self_care_logs', updated);
            NS.ui.toast('Catatan kebiasaan sehat disimpan!', 'success');
            draw();
          };
        });
      }

      if (activeTab === 'monitoring') {
        const form = container.querySelector('#form-monitoring');
        form.onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const updated = {
            ...todayLog,
            monitoring: {
              tdSistolik: NS.utils.toNum(fd.get('tdSistolik')),
              tdDiastolik: NS.utils.toNum(fd.get('tdDiastolik')),
              bb: NS.utils.toNum(fd.get('bb')),
              kualitasTidur: String(fd.get('kualitasTidur') || 'Cukup Nyenyak'),
              skalaNyeri: Number(fd.get('skalaNyeri') || 1),
              keluhan: String(fd.get('keluhan') || '').trim()
            }
          };
          await NS.db.put('self_care_logs', updated);
          NS.ui.toast('Catatan keadaan badan hari ini sudah disimpan.', 'success');
          draw();
        };
      }

      if (activeTab === 'manajemen') {
        container.querySelectorAll('[data-med-id]').forEach((btn) => {
          btn.onclick = async () => {
            const medId = btn.getAttribute('data-med-id');
            const timeSlot = btn.getAttribute('data-med-time');
            const med = meds.find((x) => x.id === medId);
            if (!med) return;
            const logs = { ...(med.logKepatuhan || {}) };
            const dayList = new Set(logs[today] || []);
            if (dayList.has(timeSlot)) dayList.delete(timeSlot);
            else dayList.add(timeSlot);
            logs[today] = Array.from(dayList);
            await NS.db.put('medications', { ...med, logKepatuhan: logs });
            NS.ui.toast(`Catatan minum obat ${med.namaObat} (${timeSlot}) diperbarui.`, 'success');
            draw();
          };
        });

        container.querySelector('#btn-add-med').onclick = () => {
          NS.ui.openModal({
            title: 'Tambah Jadwal Obat Rutin',
            bodyHtml: `
              <form id="form-med" class="stack-md">
                <div class="form-group">
                  <label class="form-label">Nama Obat *</label>
                  <input class="form-input" name="namaObat" required placeholder="Contoh: Amlodipine 5 mg" />
                </div>
                <div class="form-group">
                  <label class="form-label">Takaran Sekali Minum *</label>
                  <input class="form-input" name="dosis" required placeholder="Contoh: 1 tablet" />
                </div>
                <div class="form-group">
                  <label class="form-label">Jam Minum Obat</label>
                  <div class="row-wrap">
                    <label><input type="checkbox" name="waktu" value="pagi" checked /> Pagi</label>
                    <label><input type="checkbox" name="waktu" value="siang" /> Siang</label>
                    <label><input type="checkbox" name="waktu" value="malam" /> Malam</label>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Aturan Minum</label>
                  <input class="form-input" name="aturanMinum" placeholder="Contoh: Sesudah makan" />
                </div>
                <button type="submit" class="btn btn-primary btn-lg">Simpan Obat</button>
              </form>
            `,
            onMount: (bodyEl) => {
              bodyEl.querySelector('#form-med').onsubmit = async (ev) => {
                ev.preventDefault();
                const fd = new FormData(ev.target);
                const waktus = fd.getAll('waktu');
                await NS.db.put('medications', {
                  id: NS.utils.uid('med'),
                  lansiaId: lid,
                  namaObat: String(fd.get('namaObat')).trim(),
                  dosis: String(fd.get('dosis')).trim(),
                  jadwalWaktu: waktus.length > 0 ? waktus : ['pagi'],
                  aturanMinum: String(fd.get('aturanMinum') || '').trim(),
                  aktif: true,
                  logKepatuhan: {}
                });
                NS.ui.closeModal();
                NS.ui.toast('Obat baru berhasil ditambahkan.', 'success');
                draw();
              };
            }
          });
        };
      }

      if (activeTab === 'polamakan') {
        const addFoodItem = async (entry) => {
          const items = [...(todayFood.items || []), { id: NS.utils.uid('fi'), ...entry }];
          await NS.db.put('food_logs', { ...todayFood, items });
          NS.ui.toast(`Ditambahkan: ${entry.nama}`, 'success');
          draw();
        };

        container.querySelectorAll('[data-quick-food]').forEach((btn) => {
          btn.onclick = () => {
            const catItem = NS.clinical.FOOD_CATALOG.find((c) => c.id === btn.getAttribute('data-quick-food'));
            if (!catItem) return;
            const waktu = container.querySelector('#food-waktu').value || 'Siang';
            addFoodItem({
              waktu,
              catalogId: catItem.id,
              nama: catItem.nama,
              kategori: catItem.kategori,
              tag: catItem.tag
            });
          };
        });

        container.querySelector('#form-custom-food').onsubmit = (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          const waktu = container.querySelector('#food-waktu').value || 'Siang';
          const tag = String(fd.get('tag') || 'netral');
          addFoodItem({
            waktu,
            catalogId: '',
            nama: String(fd.get('nama') || '').trim(),
            kategori: tag === 'sehat' ? 'sayur' : 'lainnya',
            tag
          });
        };

        container.querySelectorAll('[data-del-food]').forEach((btn) => {
          btn.onclick = async () => {
            const fid = btn.getAttribute('data-del-food');
            const items = (todayFood.items || []).filter((i) => i.id !== fid);
            await NS.db.put('food_logs', { ...todayFood, items });
            NS.ui.toast('Catatan makanan dihapus.', 'info');
            draw();
          };
        });

        container.querySelector('#btn-speak-diet').onclick = () => {
          const text = `${dietEval.label}. ${dietEval.ringkasan} ${dietEval.saran.join(' ')}`;
          NS.audio.speak(text);
        };
      }
    };

    await draw();
  }

  NS.views = NS.views || {};
  NS.views.lansiaSelfCare = { render };
})();
