(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function render(container, ctx, params = {}) {
    const [lansiaList, jadwals, exams] = await Promise.all([
      NS.db.getAll('lansia_profiles'),
      NS.db.getAll('jadwal_posbindu'),
      NS.db.getAll('pemeriksaan')
    ]);

    const activeLansia = lansiaList.filter((l) => l.statusAktif !== false);
    const lansiaMap = Object.fromEntries(activeLansia.map((l) => [l.id, l]));
    const preselect = params.preselectLansiaId || (activeLansia[0] ? activeLansia[0].id : '');

    container.innerHTML = `
      <div class="stack-lg">
        <div>
          <h1 style="margin:0;font-size:1.55rem;">Input Pemeriksaan Klinis (TTV &amp; Lab Sederhana)</h1>
          <p style="margin:4px 0 0;color:var(--color-text-muted);">
            Hasil pemeriksaan otomatis diklasifikasikan berdasarkan standar Posbindu PTM Kemenkes RI dan langsung tampil di akun Lansia.
          </p>
        </div>

        <div class="grid-2" style="grid-template-columns:1.35fr 1fr;align-items:start;">
          <form id="form-pemeriksaan" class="card stack-md">
            <h3 class="card-title">Formulir Pemeriksaan</h3>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="ex-lansia">Pilih Lansia *</label>
                <select class="form-select" id="ex-lansia" name="lansiaId" required>
                  ${activeLansia.map((l) => `
                    <option value="${l.id}" ${l.id === preselect ? 'selected' : ''}>
                      ${NS.utils.escapeHtml(l.nama)} (${l.usia || NS.utils.calcAge(l.tanggalLahir)} th — ${NS.utils.escapeHtml(l.posbindu)})
                    </option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ex-tanggal">Tanggal Pemeriksaan *</label>
                <input class="form-input" id="ex-tanggal" name="tanggal" type="date" value="${NS.utils.todayISO()}" required />
              </div>
              <div class="form-group full">
                <label class="form-label" for="ex-jadwal">Terkait Jadwal Posbindu</label>
                <select class="form-select" id="ex-jadwal" name="jadwalId">
                  <option value="">-- Pemeriksaan Mandiri / Di Luar Jadwal --</option>
                  ${jadwals.map((j) => `<option value="${j.id}">${NS.utils.escapeHtml(j.judul)} (${NS.utils.formatDateID(j.tanggal)})</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border);padding-top:12px;">
              <h4 style="margin:0 0 10px;color:var(--color-primary);">1. Tanda-Tanda Vital (TTV)</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Tekanan Darah Sistolik *</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="sistolik" type="number" min="60" max="260" placeholder="120" required />
                    <span class="input-unit">mmHg</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Tekanan Darah Diastolik *</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="diastolik" type="number" min="40" max="160" placeholder="80" required />
                    <span class="input-unit">mmHg</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Denyut Nadi</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="nadi" type="number" min="30" max="200" value="78" />
                    <span class="input-unit">x/mnt</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Suhu Tubuh</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="suhu" type="number" step="0.1" min="34" max="42" value="36.5" />
                    <span class="input-unit">°C</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Pernapasan (RR)</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="rr" type="number" min="10" max="45" value="18" />
                    <span class="input-unit">x/mnt</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Saturasi Oksigen (SpO2)</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="spo2" type="number" min="70" max="100" value="98" />
                    <span class="input-unit">%</span>
                  </div>
                </div>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border);padding-top:12px;">
              <h4 style="margin:0 0 10px;color:var(--color-primary);">2. Antropometri</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Berat Badan</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="bb" type="number" step="0.1" min="25" max="180" placeholder="60" />
                    <span class="input-unit">kg</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Tinggi Badan</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="tb" type="number" step="0.5" min="100" max="210" placeholder="160" />
                    <span class="input-unit">cm</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Lingkar Perut</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="lingkarPerut" type="number" step="0.5" min="45" max="160" placeholder="85" />
                    <span class="input-unit">cm</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">IMT (Otomatis)</label>
                  <input class="form-input" id="ex-imt-readonly" type="text" readonly placeholder="-" style="background:var(--color-surface-muted);" />
                </div>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border);padding-top:12px;">
              <h4 style="margin:0 0 10px;color:var(--color-primary);">3. Pemeriksaan Gula Darah, Asam Urat &amp; Kolesterol</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Jenis Pemeriksaan Gula</label>
                  <select class="form-select live-eval" name="jenisGula">
                    <option value="GDS">Gula Darah Sewaktu (GDS)</option>
                    <option value="GDP">Gula Darah Puasa (GDP)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Hasil Gula Darah</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="gulaDarah" type="number" min="30" max="600" placeholder="120" />
                    <span class="input-unit">mg/dL</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Asam Urat</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="asamUrat" type="number" step="0.1" min="1" max="20" placeholder="5.5" />
                    <span class="input-unit">mg/dL</span>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Kolesterol Total</label>
                  <div class="input-with-unit">
                    <input class="form-input live-eval" name="kolesterol" type="number" min="60" max="500" placeholder="180" />
                    <span class="input-unit">mg/dL</span>
                  </div>
                </div>
                <div class="form-group full">
                  <label class="form-label">Catatan Klinis &amp; Edukasi Petugas</label>
                  <textarea class="form-textarea" name="catatanPetugas" placeholder="Tuliskan keluhan lansia, obat yang sedang dikonsumsi, atau saran khusus..."></textarea>
                </div>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border);padding-top:12px;">
              <h4 style="margin:0 0 8px;color:var(--color-primary);">4. Skrining Lansia Standar Kemenkes (SKILAS &amp; Kemandirian AKS)</h4>
              <p style="margin:0 0 10px;font-size:0.84rem;color:var(--color-text-muted);">
                Centang jika ditemukan gangguan/risiko pada skrining paripurna geriatri (P3G / SKILAS Kemenkes RI).
              </p>
              <div class="form-grid">
                ${NS.clinical.SKILAS_DOMAINS.map((d) => `
                  <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--color-border);border-radius:var(--radius-sm);cursor:pointer;font-size:0.88rem;">
                    <input type="checkbox" class="live-eval" name="skilas_${d.key}" />
                    <span>${NS.utils.escapeHtml(d.label)}</span>
                  </label>
                `).join('')}
                <div class="form-group full" style="margin-top:4px;">
                  <label class="form-label">Tingkat Kemandirian Aktivitas Sehari-hari (AKS / Barthel Index)</label>
                  <select class="form-select live-eval" name="aksLevel">
                    <option value="mandiri">Mandiri (Kategori A — Skor 20)</option>
                    <option value="ringan">Ketergantungan Ringan (Kategori B — Skor 12–19)</option>
                    <option value="sedang">Ketergantungan Sedang (Kategori B — Skor 9–11)</option>
                    <option value="berat">Ketergantungan Berat (Kategori C — Skor 5–8)</option>
                    <option value="total">Ketergantungan Total (Kategori C — Skor 0–4)</option>
                  </select>
                </div>
              </div>
            </div>

            <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--radius-sm);background:var(--color-surface-muted);border:1px solid var(--color-border);cursor:pointer;">
              <input type="checkbox" id="ex-auto-tl" checked />
              <span style="font-size:0.9rem;"><strong>Otomatis buat agenda Tindak Lanjut</strong> jika hasil berstatus Waspada (Kuning) atau Risiko Tinggi (Merah).</span>
            </label>

            <div class="row-wrap">
              <button type="submit" class="btn btn-primary btn-lg" style="flex:1;">Simpan Hasil Pemeriksaan</button>
            </div>
          </form>

          <div class="card stack-md" id="live-preview-card">
            <h3 class="card-title">Pratinjau Klasifikasi Otomatis</h3>
            <div id="live-preview-body" class="stack-sm">
              <p style="color:var(--color-text-muted);">Masukkan angka TTV atau hasil lab untuk melihat klasifikasi risiko secara langsung.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Riwayat Input Pemeriksaan Terbaru</h3>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Lansia</th>
                  <th>TTV</th>
                  <th>Gula Darah</th>
                  <th>Asam Urat</th>
                  <th>Kolesterol</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${[...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '')).slice(0, 6).map((ex) => {
                  const l = lansiaMap[ex.lansiaId] || {};
                  return `
                    <tr>
                      <td>${NS.utils.formatDateID(ex.tanggal)}</td>
                      <td><strong>${NS.utils.escapeHtml(l.nama || '-')}</strong></td>
                      <td>${ex.ttv?.sistolik || '-'}/${ex.ttv?.diastolik || '-'} mmHg, Nadi ${ex.ttv?.nadi || '-'}</td>
                      <td>${ex.lab?.gulaDarah || '-'} (${ex.lab?.jenisGula || 'GDS'})</td>
                      <td>${ex.lab?.asamUrat || '-'} mg/dL</td>
                      <td>${ex.lab?.kolesterol || '-'} mg/dL</td>
                      <td>${NS.ui.statusBadge(ex.statusRisiko)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const form = container.querySelector('#form-pemeriksaan');
    const previewBody = container.querySelector('#live-preview-body');
    const imtBox = container.querySelector('#ex-imt-readonly');

    const gatherInput = () => {
      const fd = new FormData(form);
      const lansiaId = fd.get('lansiaId');
      const lansia = lansiaMap[lansiaId] || { jenisKelamin: 'L' };
      const bb = NS.utils.toNum(fd.get('bb'));
      const tb = NS.utils.toNum(fd.get('tb'));
      const imt = NS.clinical.calcImt(bb, tb);
      return {
        lansia,
        payload: {
          lansiaId,
          jadwalId: String(fd.get('jadwalId') || ''),
          tanggal: String(fd.get('tanggal') || NS.utils.todayISO()),
          ttv: {
            sistolik: NS.utils.toNum(fd.get('sistolik')),
            diastolik: NS.utils.toNum(fd.get('diastolik')),
            nadi: NS.utils.toNum(fd.get('nadi')),
            suhu: NS.utils.toNum(fd.get('suhu')),
            rr: NS.utils.toNum(fd.get('rr')),
            spo2: NS.utils.toNum(fd.get('spo2'))
          },
          antropometri: {
            bb,
            tb,
            lingkarPerut: NS.utils.toNum(fd.get('lingkarPerut')),
            imt
          },
          lab: {
            jenisGula: String(fd.get('jenisGula') || 'GDS'),
            gulaDarah: NS.utils.toNum(fd.get('gulaDarah')),
            asamUrat: NS.utils.toNum(fd.get('asamUrat')),
            kolesterol: NS.utils.toNum(fd.get('kolesterol'))
          },
          skriningKemenkes: {
            skilas: Object.fromEntries(
              NS.clinical.SKILAS_DOMAINS.map((d) => [d.key, fd.get(`skilas_${d.key}`) === 'on'])
            ),
            aksLevel: String(fd.get('aksLevel') || 'mandiri')
          },
          catatanPetugas: String(fd.get('catatanPetugas') || '').trim()
        }
      };
    };

    const updatePreview = () => {
      const { lansia, payload } = gatherInput();
      imtBox.value = payload.antropometri.imt !== null ? `${payload.antropometri.imt} kg/m²` : '-';
      const evalRes = NS.clinical.evaluateExam(payload, lansia.jenisKelamin);
      const sp = evalRes.statusPerParam;
      previewBody.innerHTML = `
        <div class="alert-box ${evalRes.overallStatus}">
          <strong>Status Keseluruhan: ${NS.utils.escapeHtml(evalRes.overallLabel)}</strong>
          <div style="margin-top:4px;">${NS.utils.escapeHtml(evalRes.ringkasanKlinis)}</div>
        </div>
        <div class="stack-sm">
          <div class="row-between"><span>Tekanan Darah</span>${NS.ui.statusBadge(sp.tekananDarah.status, sp.tekananDarah.label)}</div>
          <div class="row-between"><span>Indeks Massa Tubuh</span>${NS.ui.statusBadge(sp.imt.status, sp.imt.label)}</div>
          <div class="row-between"><span>Lingkar Perut</span>${NS.ui.statusBadge(sp.lingkarPerut.status, sp.lingkarPerut.label)}</div>
          <div class="row-between"><span>Gula Darah</span>${NS.ui.statusBadge(sp.gulaDarah.status, sp.gulaDarah.label)}</div>
          <div class="row-between"><span>Asam Urat (${lansia.jenisKelamin === 'P' ? 'P' : 'L'})</span>${NS.ui.statusBadge(sp.asamUrat.status, sp.asamUrat.label)}</div>
          <div class="row-between"><span>Kolesterol Total</span>${NS.ui.statusBadge(sp.kolesterol.status, sp.kolesterol.label)}</div>
          ${evalRes.kemenkes ? `
            <div class="row-between"><span>SKILAS / AKS Kemenkes</span>${NS.ui.statusBadge(evalRes.kemenkes.status, evalRes.kemenkes.aks.label)}</div>
          ` : ''}
        </div>
        <div style="border-top:1px solid var(--color-border);padding-top:10px;">
          <strong style="font-size:0.88rem;">Rekomendasi Sistem:</strong>
          <p style="margin:4px 0 0;font-size:0.86rem;color:var(--color-text-secondary);">
            ${NS.utils.escapeHtml(evalRes.rekomendasiTindakLanjut.deskripsi)}
          </p>
        </div>
      `;
    };

    form.querySelectorAll('.live-eval, #ex-lansia').forEach((el) => {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    });
    updatePreview();

    form.onsubmit = async (e) => {
      e.preventDefault();
      const { lansia, payload } = gatherInput();
      if (!payload.lansiaId) {
        NS.ui.toast('Pilih lansia terlebih dahulu.', 'error');
        return;
      }
      const evalRes = NS.clinical.evaluateExam(payload, lansia.jenisKelamin);
      const examRecord = {
        id: NS.utils.uid('exm'),
        ...payload,
        petugasId: ctx.session.userId,
        petugasNama: ctx.session.nama,
        klasifikasi: evalRes,
        statusRisiko: evalRes.overallStatus,
        createdAt: new Date().toISOString()
      };

      await NS.db.put('pemeriksaan', examRecord);

      const autoTl = container.querySelector('#ex-auto-tl').checked;
      if (autoTl && evalRes.rekomendasiTindakLanjut.perluTindakLanjut) {
        const tl = {
          id: NS.utils.uid('tl'),
          lansiaId: payload.lansiaId,
          pemeriksaanId: examRecord.id,
          prioritas: evalRes.rekomendasiTindakLanjut.prioritas,
          jenis: evalRes.rekomendasiTindakLanjut.jenis,
          judul: evalRes.rekomendasiTindakLanjut.judul,
          deskripsi: evalRes.rekomendasiTindakLanjut.deskripsi,
          targetTanggal: NS.utils.addDaysISO(evalRes.overallStatus === 'merah' ? 3 : 7),
          status: 'pending',
          petugasNama: ctx.session.nama,
          riwayatIntervensi: [],
          createdAt: new Date().toISOString()
        };
        await NS.db.put('tindak_lanjut', tl);
        NS.ui.toast(`Pemeriksaan disimpan & Tindak Lanjut dibuat untuk ${lansia.nama}!`, 'warn');
      } else {
        NS.ui.toast(`Pemeriksaan ${lansia.nama} berhasil disimpan.`, 'success');
      }

      render(container, ctx, { preselectLansiaId: payload.lansiaId });
    };
  }

  NS.views = NS.views || {};
  NS.views.petugasPemeriksaan = { render };
})();
