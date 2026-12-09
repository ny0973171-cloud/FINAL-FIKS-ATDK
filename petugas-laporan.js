(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function render(container) {
    let filterFrom = '';
    let filterTo = '';
    let filterPos = 'ALL';
    let filterRisk = 'ALL';

    const draw = async () => {
      const [lansiaList, exams, tindakLanjut, edukasiList, foodLogs, safetyLogs] = await Promise.all([
        NS.db.getAll('lansia_profiles'),
        NS.db.getAll('pemeriksaan'),
        NS.db.getAll('tindak_lanjut'),
        NS.db.getAll('edukasi_media'),
        NS.db.getAll('food_logs'),
        NS.db.getAll('home_safety')
      ]);

      const getExtraInfo = (lid) => {
        const l = lansiaMap[lid] || {};
        const lFood = foodLogs.filter((f) => f.lansiaId === lid).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
        const lSafety = safetyLogs.filter((s) => s.lansiaId === lid).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
        const dietEval = lFood ? NS.clinical.evaluateDailyDiet(lFood.items || [], l.riwayatPenyakit || []) : null;
        const safetyEval = lSafety ? NS.clinical.evaluateHomeSafety(lSafety.checklist || {}) : null;
        return {
          dietSummary: dietEval ? `${dietEval.label} (${dietEval.skor}/100)` : 'Belum diisi',
          safetySummary: safetyEval ? `${safetyEval.skor}% - ${safetyEval.label}` : 'Belum diisi'
        };
      };

      const lansiaMap = Object.fromEntries(lansiaList.map((l) => [l.id, l]));
      const posList = Array.from(new Set(lansiaList.map((l) => l.posbindu).filter(Boolean)));

      const rows = [...exams]
        .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
        .map((ex) => {
          const l = lansiaMap[ex.lansiaId] || {};
          return {
            id: ex.id,
            lansiaId: ex.lansiaId,
            tanggal: ex.tanggal,
            lansiaNama: l.nama || '-',
            usia: l.usia || NS.utils.calcAge(l.tanggalLahir),
            tanggalLahir: l.tanggalLahir || '-',
            posbindu: l.posbindu || '-',
            sistolik: ex.ttv?.sistolik ?? '-',
            diastolik: ex.ttv?.diastolik ?? '-',
            nadi: ex.ttv?.nadi ?? '-',
            suhu: ex.ttv?.suhu ?? '-',
            rr: ex.ttv?.rr ?? '-',
            spo2: ex.ttv?.spo2 ?? '-',
            bb: ex.antropometri?.bb ?? '-',
            tb: ex.antropometri?.tb ?? '-',
            imt: ex.antropometri?.imt ?? '-',
            lingkarPerut: ex.antropometri?.lingkarPerut ?? '-',
            jenisGula: ex.lab?.jenisGula || 'GDS',
            gulaDarah: ex.lab?.gulaDarah ?? '-',
            asamUrat: ex.lab?.asamUrat ?? '-',
            kolesterol: ex.lab?.kolesterol ?? '-',
            skilasLabel: ex.klasifikasi?.kemenkes ? `${ex.klasifikasi.kemenkes.aks?.label || '-'} / ${ex.klasifikasi.kemenkes.label}` : '-',
            statusRisiko: ex.statusRisiko || 'hijau',
            overallLabel: ex.klasifikasi?.overallLabel || ex.statusRisiko,
            ringkasanKlinis: ex.klasifikasi?.ringkasanKlinis || '-',
            catatanPetugas: ex.catatanPetugas || '-'
          };
        })
        .filter((r) => {
          if (filterFrom && r.tanggal < filterFrom) return false;
          if (filterTo && r.tanggal > filterTo) return false;
          if (filterPos !== 'ALL' && r.posbindu !== filterPos) return false;
          if (filterRisk !== 'ALL' && r.statusRisiko !== filterRisk) return false;
          return true;
        });

      const stats = {
        total: rows.length,
        hijau: rows.filter((r) => r.statusRisiko === 'hijau').length,
        kuning: rows.filter((r) => r.statusRisiko === 'kuning').length,
        merah: rows.filter((r) => r.statusRisiko === 'merah').length
      };

      const filterDesc = `${filterFrom || 'Awal'} s/d ${filterTo || 'Sekarang'} | ${filterPos === 'ALL' ? 'Semua Posbindu' : filterPos}`;

      container.innerHTML = `
        <div class="stack-lg">
          <div class="row-between">
            <div>
              <h1 style="margin:0;font-size:1.55rem;">Ekspor Laporan Skrining (PDF &amp; Excel) &amp; Pengaturan</h1>
              <p style="margin:4px 0 0;color:var(--color-text-muted);">
                Unduh laporan rekap seluruh lansia atau kartu skrining individu otomatis tanpa koneksi internet.
              </p>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="btn-dl-rekap-pdf">⬇ Download Rekap PDF</button>
              <button type="button" class="btn btn-accent" id="btn-dl-rekap-xlsx">⬇ Download Rekap Excel (.xlsx)</button>
            </div>
          </div>

          <div class="card stack-md">
            <h3 class="card-title">Filter Laporan Skrining</h3>
            <div class="form-grid" style="grid-template-columns:repeat(4,minmax(0,1fr));">
              <div class="form-group">
                <label class="form-label">Dari Tanggal</label>
                <input class="form-input" type="date" id="rep-from" value="${filterFrom}" />
              </div>
              <div class="form-group">
                <label class="form-label">Sampai Tanggal</label>
                <input class="form-input" type="date" id="rep-to" value="${filterTo}" />
              </div>
              <div class="form-group">
                <label class="form-label">Posbindu</label>
                <select class="form-select" id="rep-pos">
                  <option value="ALL">Semua Posbindu</option>
                  ${posList.map((p) => `<option value="${NS.utils.escapeHtml(p)}" ${filterPos === p ? 'selected' : ''}>${NS.utils.escapeHtml(p)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Status Risiko</label>
                <select class="form-select" id="rep-risk">
                  <option value="ALL" ${filterRisk === 'ALL' ? 'selected' : ''}>Semua Status</option>
                  <option value="hijau" ${filterRisk === 'hijau' ? 'selected' : ''}>Normal (Hijau)</option>
                  <option value="kuning" ${filterRisk === 'kuning' ? 'selected' : ''}>Waspada (Kuning)</option>
                  <option value="merah" ${filterRisk === 'merah' ? 'selected' : ''}>Risiko Tinggi (Merah)</option>
                </select>
              </div>
            </div>

            <div class="row-wrap">
              <span class="badge badge-info">Total: ${stats.total}</span>
              <span class="badge badge-hijau">Normal: ${stats.hijau}</span>
              <span class="badge badge-kuning">Waspada: ${stats.kuning}</span>
              <span class="badge badge-merah">Risiko Tinggi: ${stats.merah}</span>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Nama Lansia</th>
                    <th>Posbindu</th>
                    <th>TD</th>
                    <th>IMT</th>
                    <th>Gula</th>
                    <th>Asam Urat</th>
                    <th>Kolesterol</th>
                    <th>Status</th>
                    <th>Unduh Individu</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.length === 0 ? `
                    <tr><td colspan="10" style="text-align:center;padding:24px;color:var(--color-text-muted);">Tidak ada data pada filter yang dipilih.</td></tr>
                  ` : rows.map((r) => `
                    <tr>
                      <td>${NS.utils.formatDateID(r.tanggal)}</td>
                      <td><strong>${NS.utils.escapeHtml(r.lansiaNama)}</strong></td>
                      <td>${NS.utils.escapeHtml(r.posbindu)}</td>
                      <td>${r.sistolik}/${r.diastolik}</td>
                      <td>${r.imt}</td>
                      <td>${r.gulaDarah} (${r.jenisGula})</td>
                      <td>${r.asamUrat}</td>
                      <td>${r.kolesterol}</td>
                      <td>${NS.ui.statusBadge(r.statusRisiko)}</td>
                      <td>
                        <div class="row-wrap" style="gap:6px;">
                          <button type="button" class="btn btn-secondary btn-sm" data-ind-pdf="${r.lansiaId}">PDF</button>
                          <button type="button" class="btn btn-secondary btn-sm" data-ind-xlsx="${r.lansiaId}">Excel</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid-2">
            <div class="card stack-md">
              <div class="row-between">
                <h3 class="card-title">Kelola Konten Edukasi Lansia</h3>
                <button type="button" class="btn btn-soft btn-sm" id="btn-add-edu">+ Tambah Video / Musik</button>
              </div>
              <div class="stack-sm">
                ${edukasiList.map((e) => `
                  <div class="row-between" style="padding:10px;border:1px solid var(--color-border);border-radius:var(--radius-sm);">
                    <div>
                      <span class="badge ${e.tipe === 'video' ? 'badge-info' : 'badge-hijau'}">${e.tipe.toUpperCase()}</span>
                      <strong style="margin-left:6px;">${NS.utils.escapeHtml(e.judul)}</strong>
                      <div style="font-size:0.8rem;color:var(--color-text-muted);">${NS.utils.escapeHtml(e.kategori)} • ${NS.utils.escapeHtml(e.sumber)}</div>
                    </div>
                    ${e.sumber !== 'builtin' ? `<button type="button" class="btn btn-danger btn-sm" data-del-edu="${e.id}">Hapus</button>` : `<span class="badge badge-neutral">Bawaan</span>`}
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="card stack-md">
              <h3 class="card-title">Cadangkan &amp; Pulihkan Database</h3>
              <p style="margin:0;font-size:0.9rem;color:var(--color-text-secondary);">
                Ekspor seluruh data SILANSIA ke file JSON sebagai cadangan antar perangkat atau pulihkan data yang sudah ada.
              </p>
              <div class="row-wrap">
                <button type="button" class="btn btn-secondary" id="btn-backup-json">Ekspor Cadangan (.json)</button>
                <label class="btn btn-secondary" style="cursor:pointer;">
                  Impor Cadangan (.json)
                  <input type="file" id="inp-restore-json" accept="application/json" style="display:none;" />
                </label>
                <button type="button" class="btn btn-danger" id="btn-reset-demo">Reset ke Data Demo</button>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#rep-from').onchange = (e) => { filterFrom = e.target.value; draw(); };
      container.querySelector('#rep-to').onchange = (e) => { filterTo = e.target.value; draw(); };
      container.querySelector('#rep-pos').onchange = (e) => { filterPos = e.target.value; draw(); };
      container.querySelector('#rep-risk').onchange = (e) => { filterRisk = e.target.value; draw(); };

      container.querySelector('#btn-dl-rekap-pdf').onclick = () => {
        NS.exportPdf.downloadRekapPdf(rows, filterDesc, stats);
        NS.ui.toast('Laporan Rekap PDF berhasil diunduh.', 'success');
      };

      container.querySelector('#btn-dl-rekap-xlsx').onclick = () => {
        NS.exportExcel.downloadRekapExcel(rows, stats, tindakLanjut, lansiaMap);
        NS.ui.toast('Laporan Rekap Excel (.xlsx) berhasil diunduh.', 'success');
      };

      container.querySelectorAll('[data-ind-pdf]').forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute('data-ind-pdf');
          const l = lansiaMap[lid];
          if (!l) return;
          NS.exportPdf.downloadIndividuPdf(l, exams.filter((x) => x.lansiaId === lid), tindakLanjut.filter((t) => t.lansiaId === lid), getExtraInfo(lid));
          NS.ui.toast(`Kartu PDF ${l.nama} diunduh.`, 'success');
        };
      });

      container.querySelectorAll('[data-ind-xlsx]').forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute('data-ind-xlsx');
          const l = lansiaMap[lid];
          if (!l) return;
          NS.exportExcel.downloadIndividuExcel(l, exams.filter((x) => x.lansiaId === lid), tindakLanjut.filter((t) => t.lansiaId === lid), getExtraInfo(lid));
          NS.ui.toast(`Excel riwayat ${l.nama} diunduh.`, 'success');
        };
      });

      container.querySelector('#btn-add-edu').onclick = () => {
        NS.ui.openModal({
          title: 'Tambah Materi Edukasi Video / Musik',
          bodyHtml: `
            <form id="form-edu" class="form-grid">
              <div class="form-group">
                <label class="form-label">Jenis Media</label>
                <select class="form-select" name="tipe">
                  <option value="video">Video Edukasi</option>
                  <option value="musik">Musik / Audio Relaksasi</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Kategori</label>
                <input class="form-input" name="kategori" value="Edukasi Kesehatan" required />
              </div>
              <div class="form-group full">
                <label class="form-label">Judul Materi *</label>
                <input class="form-input" name="judul" required placeholder="Mis. Senam Jantung Sehat Lansia" />
              </div>
              <div class="form-group full">
                <label class="form-label">URL YouTube / File MP4 / MP3 *</label>
                <input class="form-input" name="urlOrPreset" required placeholder="https://www.youtube.com/watch?v=... atau tautan mp4/mp3" />
              </div>
              <div class="form-group full">
                <label class="form-label">Deskripsi Singkat</label>
                <textarea class="form-textarea" name="deskripsi"></textarea>
              </div>
              <div class="form-group full">
                <button type="submit" class="btn btn-primary">Simpan Konten Edukasi</button>
              </div>
            </form>
          `,
          onMount: (bodyEl) => {
            bodyEl.querySelector('#form-edu').onsubmit = async (ev) => {
              ev.preventDefault();
              const fd = new FormData(ev.target);
              await NS.db.put('edukasi_media', {
                id: NS.utils.uid('edu'),
                tipe: String(fd.get('tipe')),
                judul: String(fd.get('judul')).trim(),
                kategori: String(fd.get('kategori')).trim(),
                durasi: 'Media Eksternal',
                deskripsi: String(fd.get('deskripsi') || '').trim(),
                sumber: 'url',
                urlOrPreset: String(fd.get('urlOrPreset')).trim(),
                panduanTeks: []
              });
              NS.ui.closeModal();
              NS.ui.toast('Konten edukasi ditambahkan ke Portal Lansia.', 'success');
              draw();
            };
          }
        });
      };

      container.querySelectorAll('[data-del-edu]').forEach((b) => {
        b.onclick = async () => {
          await NS.db.remove('edukasi_media', b.getAttribute('data-del-edu'));
          NS.ui.toast('Konten edukasi dihapus.', 'info');
          draw();
        };
      });

      container.querySelector('#btn-backup-json').onclick = async () => {
        const data = await NS.db.exportAllJson();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        NS.utils.downloadBlob(blob, `SILANSIA_Backup_${NS.utils.todayISO()}.json`);
        NS.ui.toast('Cadangan JSON berhasil diekspor.', 'success');
      };

      container.querySelector('#inp-restore-json').onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          await NS.db.importAllJson(parsed);
          NS.ui.toast('Data berhasil dipulihkan dari cadangan!', 'success');
          draw();
        } catch (err) {
          NS.ui.toast(`Gagal memulihkan: ${err.message}`, 'error');
        }
      };

      container.querySelector('#btn-reset-demo').onclick = () => {
        NS.ui.confirmDialog('Reset Data Demo', 'Seluruh perubahan saat ini akan dikembalikan ke data demo awal. Lanjutkan?', async () => {
          await NS.seed.resetDemoData();
          NS.ui.toast('Database dikembalikan ke data demo.', 'success');
          draw();
        });
      };
    };

    await draw();
  }

  NS.views = NS.views || {};
  NS.views.petugasLaporan = { render };
})();
