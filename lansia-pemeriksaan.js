(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function render(container, ctx) {
    const lid = ctx.session.userId;
    const [lansia, exams, tlList, foodLogs, safetyLogs] = await Promise.all([
      NS.db.getById('lansia_profiles', lid),
      NS.db.getByIndex('pemeriksaan', 'lansiaId', lid),
      NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid),
      NS.db.getByIndex('food_logs', 'lansiaId', lid),
      NS.db.getByIndex('home_safety', 'lansiaId', lid)
    ]);

    const sorted = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const latest = sorted[0];

    const todayFood = foodLogs.find((f) => f.tanggal === NS.utils.todayISO());
    const dietEval = NS.clinical.evaluateDailyDiet(todayFood?.items || [], lansia?.riwayatPenyakit || []);
    const latestSafety = [...safetyLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
    const safetyEval = NS.clinical.evaluateHomeSafety(latestSafety?.checklist || {});
    const extraInfo = {
      dietSummary: `${dietEval.label} (${dietEval.skor}/100)`,
      safetySummary: latestSafety ? `${safetyEval.skor}% - ${safetyEval.label}` : 'Belum diisi'
    };

    container.innerHTML = `
      <div class="stack-lg">
        <div class="row-between">
          <div>
            <h1 style="margin:0;font-size:var(--text-2xl);">Hasil Pemeriksaan dari Petugas Posbindu</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);">
              Catatan tekanan darah, gula darah, asam urat, kolesterol, dan skrining Kemenkes yang telah diperiksa oleh petugas kesehatan Anda.
            </p>
          </div>
          ${sorted.length > 0 ? `
            <div class="row-wrap">
              <button type="button" class="btn btn-primary btn-lg" id="lns-dl-pdf">⬇ Unduh Rekapan PDF</button>
              <button type="button" class="btn btn-accent btn-lg" id="lns-dl-xlsx">⬇ Unduh Excel (.xlsx)</button>
            </div>
          ` : ''}
        </div>

        ${!latest ? `
          <div class="card">
            <p style="margin:0;color:var(--color-text-muted);">Belum ada hasil pemeriksaan yang diinput oleh petugas Posbindu.</p>
          </div>
        ` : `
          <div class="card stack-md">
            <div class="row-between">
              <div>
                <div style="font-size:var(--text-sm);color:var(--color-text-muted);">Pemeriksaan Terakhir: ${NS.utils.formatDateID(latest.tanggal)}</div>
                <h2 style="margin:2px 0 0;font-size:var(--text-xl);">Pemeriksa: ${NS.utils.escapeHtml(latest.petugasNama || 'Petugas Posbindu')}</h2>
              </div>
              <div>${NS.ui.statusBadge(latest.statusRisiko, latest.klasifikasi?.overallLabel)}</div>
            </div>

            <div class="alert-box ${latest.statusRisiko}">
              <strong>Kesimpulan:</strong> ${NS.utils.escapeHtml(latest.klasifikasi?.ringkasanKlinis || '')}
              ${latest.catatanPetugas ? `<div style="margin-top:6px;"><strong>Pesan Petugas:</strong> ${NS.utils.escapeHtml(latest.catatanPetugas)}</div>` : ''}
            </div>

            <div class="grid-2">
              <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                <div class="row-between">
                  <strong>❤️ Tekanan Darah</strong>
                  ${NS.ui.statusBadge(latest.klasifikasi?.statusPerParam?.tekananDarah?.status, latest.klasifikasi?.statusPerParam?.tekananDarah?.label)}
                </div>
                <div style="font-size:var(--text-2xl);font-weight:800;margin:6px 0;">${latest.ttv?.sistolik || '-'}/${latest.ttv?.diastolik || '-'} mmHg</div>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  ${NS.utils.escapeHtml(latest.klasifikasi?.statusPerParam?.tekananDarah?.elderlyText || '')}
                </p>
              </div>

              <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                <div class="row-between">
                  <strong>🩸 Gula Darah (${latest.lab?.jenisGula || 'GDS'})</strong>
                  ${NS.ui.statusBadge(latest.klasifikasi?.statusPerParam?.gulaDarah?.status, latest.klasifikasi?.statusPerParam?.gulaDarah?.label)}
                </div>
                <div style="font-size:var(--text-2xl);font-weight:800;margin:6px 0;">${latest.lab?.gulaDarah || '-'} mg/dL</div>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  ${NS.utils.escapeHtml(latest.klasifikasi?.statusPerParam?.gulaDarah?.elderlyText || '')}
                </p>
              </div>

              <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                <div class="row-between">
                  <strong>🦴 Asam Urat</strong>
                  ${NS.ui.statusBadge(latest.klasifikasi?.statusPerParam?.asamUrat?.status, latest.klasifikasi?.statusPerParam?.asamUrat?.label)}
                </div>
                <div style="font-size:var(--text-2xl);font-weight:800;margin:6px 0;">${latest.lab?.asamUrat || '-'} mg/dL</div>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  ${NS.utils.escapeHtml(latest.klasifikasi?.statusPerParam?.asamUrat?.elderlyText || '')}
                </p>
              </div>

              <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                <div class="row-between">
                  <strong>🫀 Kolesterol Total</strong>
                  ${NS.ui.statusBadge(latest.klasifikasi?.statusPerParam?.kolesterol?.status, latest.klasifikasi?.statusPerParam?.kolesterol?.label)}
                </div>
                <div style="font-size:var(--text-2xl);font-weight:800;margin:6px 0;">${latest.lab?.kolesterol || '-'} mg/dL</div>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  ${NS.utils.escapeHtml(latest.klasifikasi?.statusPerParam?.kolesterol?.elderlyText || '')}
                </p>
              </div>
            </div>

            <div style="padding:14px;background:var(--color-surface-muted);border-radius:var(--radius-sm);font-size:var(--text-sm);">
              <strong>Tanda Vital &amp; Tubuh Lainnya:</strong>
              Nadi ${latest.ttv?.nadi || '-'} x/menit • Suhu ${latest.ttv?.suhu || '-'} °C • SpO2 ${latest.ttv?.spo2 || '-'}% •
              Berat ${latest.antropometri?.bb || '-'} kg • Tinggi ${latest.antropometri?.tb || '-'} cm • IMT ${latest.antropometri?.imt || '-'} •
              Lingkar Perut ${latest.antropometri?.lingkarPerut || '-'} cm
            </div>

            ${latest.klasifikasi?.kemenkes ? `
              <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                <div class="row-between">
                  <strong>📋 Skrining Paripurna Kemenkes (SKILAS &amp; AKS)</strong>
                  ${NS.ui.statusBadge(latest.klasifikasi.kemenkes.status, latest.klasifikasi.kemenkes.aks?.label || latest.klasifikasi.kemenkes.label)}
                </div>
                <p style="margin:6px 0 0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  ${latest.klasifikasi.kemenkes.positifCount > 0
                    ? `Perhatian SKILAS: ${NS.utils.escapeHtml(latest.klasifikasi.kemenkes.positifDomains.join(', '))}.`
                    : 'Seluruh 6 domain skrining SKILAS dalam kondisi baik.'}
                </p>
              </div>
            ` : ''}
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom:12px;">Riwayat Seluruh Pemeriksaan</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Tekanan Darah</th>
                    <th>Gula Darah</th>
                    <th>Asam Urat</th>
                    <th>Kolesterol</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${sorted.map((ex) => `
                    <tr>
                      <td>${NS.utils.formatDateID(ex.tanggal)}</td>
                      <td>${ex.ttv?.sistolik || '-'}/${ex.ttv?.diastolik || '-'} mmHg</td>
                      <td>${ex.lab?.gulaDarah || '-'} (${ex.lab?.jenisGula || 'GDS'})</td>
                      <td>${ex.lab?.asamUrat || '-'} mg/dL</td>
                      <td>${ex.lab?.kolesterol || '-'} mg/dL</td>
                      <td>${NS.ui.statusBadge(ex.statusRisiko)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>
    `;

    const pdfBtn = container.querySelector('#lns-dl-pdf');
    if (pdfBtn && lansia) {
      pdfBtn.onclick = () => {
        NS.exportPdf.downloadIndividuPdf(lansia, sorted, tlList, extraInfo);
        NS.ui.toast('Rekapan Hasil Pemeriksaan (PDF) berhasil diunduh.', 'success');
      };
    }
    const xlsxBtn = container.querySelector('#lns-dl-xlsx');
    if (xlsxBtn && lansia) {
      xlsxBtn.onclick = () => {
        NS.exportExcel.downloadIndividuExcel(lansia, sorted, tlList, extraInfo);
        NS.ui.toast('Rekapan Hasil Pemeriksaan (Excel .xlsx) berhasil diunduh.', 'success');
      };
    }
  }

  NS.views = NS.views || {};
  NS.views.lansiaPemeriksaan = { render };
})();
