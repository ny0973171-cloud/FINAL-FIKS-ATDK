(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function renderSideSummary(sideContainer, ctx) {
    if (!sideContainer) return;
    const lid = ctx.session.userId;
    const [lansia, exams, jadwals, scLogs, meds, tlList, cogScores, foodLogs, safetyLogs] = await Promise.all([
      NS.db.getById('lansia_profiles', lid),
      NS.db.getByIndex('pemeriksaan', 'lansiaId', lid),
      NS.db.getAll('jadwal_posbindu'),
      NS.db.getByIndex('self_care_logs', 'lansiaId', lid),
      NS.db.getByIndex('medications', 'lansiaId', lid),
      NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid),
      NS.db.getByIndex('cognitive_scores', 'lansiaId', lid),
      NS.db.getByIndex('food_logs', 'lansiaId', lid),
      NS.db.getByIndex('home_safety', 'lansiaId', lid)
    ]);

    const sortedExams = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const latestExam = sortedExams[0];

    const today = NS.utils.todayISO();
    const todaySc = scLogs.find((s) => s.tanggal === today);
    const checklist = todaySc?.checklist || {};
    const doneCount = Object.values(checklist).filter(Boolean).length;
    const scPct = Math.round((doneCount / 6) * 100);

    const todayFood = foodLogs.find((f) => f.tanggal === today);
    const dietEval = NS.clinical.evaluateDailyDiet(todayFood?.items || [], lansia?.riwayatPenyakit || []);
    const latestSafety = [...safetyLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
    const safetyEval = NS.clinical.evaluateHomeSafety(latestSafety?.checklist || {});

    const upcomingJadwal = jadwals
      .filter((j) => j.status !== 'selesai')
      .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''))[0];

    const pendingTl = tlList.filter((t) => t.status !== 'selesai');

    sideContainer.innerHTML = `
      <div class="row-between">
        <strong style="font-size:var(--text-base);color:var(--color-primary);">📊 Ringkasan Saya</strong>
        <span class="badge badge-info">Asah Otak ${cogScores.length}x</span>
      </div>

      <div class="side-stat-card stack-sm">
        <div class="kpi-label">Hasil Periksa Terakhir</div>
        ${latestExam ? `
          <div>${NS.ui.statusBadge(latestExam.statusRisiko, latestExam.klasifikasi?.overallLabel)}</div>
          <div style="font-size:var(--text-xs);color:var(--color-text-secondary);">
            ${NS.utils.formatDateID(latestExam.tanggal)}<br>
            Tensi: <strong>${latestExam.ttv?.sistolik || '-'}/${latestExam.ttv?.diastolik || '-'}</strong> •
            Gula: <strong>${latestExam.lab?.gulaDarah || '-'}</strong>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="side-btn-exam">Lihat Detail Hasil</button>
        ` : `
          <div style="font-size:var(--text-xs);color:var(--color-text-muted);">Belum ada hasil periksa dari petugas.</div>
        `}
      </div>

      <div class="side-stat-card stack-sm">
        <div class="kpi-label">Kebiasaan Sehat Hari Ini</div>
        <div style="font-weight:700;font-size:var(--text-sm);">${doneCount} dari 6 Selesai (${scPct}%)</div>
        <div class="progress-track" style="height:10px;">
          <div class="progress-fill" style="width:${scPct}%;"></div>
        </div>
        <div style="font-size:var(--text-xs);color:var(--color-text-secondary);">
          Obat rutin: <strong>${meds.filter((m) => m.aktif !== false).length} obat</strong>
        </div>
        <button type="button" class="btn btn-soft btn-sm" id="side-btn-sc">Isi Perawatan Harian</button>
      </div>

      <div class="side-stat-card stack-sm">
        <div class="kpi-label">Makan &amp; Keamanan Rumah</div>
        <div style="font-size:var(--text-xs);">
          Makanan: ${NS.ui.statusBadge(dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah', dietEval.label)}
        </div>
        <div style="font-size:var(--text-xs);">
          Rumah: ${latestSafety
            ? NS.ui.statusBadge(safetyEval.status, `${safetyEval.skor}% Aman`)
            : `<span class="badge badge-neutral">Belum Dicek</span>`}
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-soft btn-sm" id="side-btn-diet">Makan</button>
          <button type="button" class="btn btn-soft btn-sm" id="side-btn-safety">Cek Rumah</button>
        </div>
      </div>

      ${upcomingJadwal ? `
        <div class="side-stat-card" style="border-left:4px solid var(--color-primary);">
          <div class="kpi-label">Jadwal Posbindu</div>
          <strong style="font-size:var(--text-xs);">${NS.utils.escapeHtml(upcomingJadwal.judul)}</strong>
          <div style="font-size:var(--text-xs);color:var(--color-text-secondary);margin-top:4px;">
            📅 ${NS.utils.formatDateID(upcomingJadwal.tanggal)} (${upcomingJadwal.waktuMulai})<br>
            📍 ${NS.utils.escapeHtml(upcomingJadwal.lokasi)}
          </div>
        </div>
      ` : ''}

      ${pendingTl.length > 0 ? `
        <div class="alert-box kuning" style="padding:10px 12px;font-size:var(--text-xs);">
          <strong>📌 Pesan Petugas:</strong>
          <ul style="margin:4px 0 0;padding-left:16px;">
            ${pendingTl.slice(0, 2).map((t) => `<li>${NS.utils.escapeHtml(t.judul)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    `;

    const bExam = sideContainer.querySelector('#side-btn-exam');
    if (bExam) bExam.onclick = () => ctx.navigate('pemeriksaan');
    sideContainer.querySelector('#side-btn-sc').onclick = () => ctx.navigate('selfcare');
    sideContainer.querySelector('#side-btn-diet').onclick = () => ctx.navigate('selfcare', { initialTab: 'polamakan' });
    sideContainer.querySelector('#side-btn-safety').onclick = () => ctx.navigate('keamanan');
  }

  async function render(container, ctx) {
    const lid = ctx.session.userId;
    const [lansia, mediaList, tlList] = await Promise.all([
      NS.db.getById('lansia_profiles', lid),
      NS.db.getAll('edukasi_media'),
      NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid)
    ]);

    const usia = lansia?.usia || NS.utils.calcAge(lansia?.tanggalLahir, ctx.session.usia);
    const petugasEdu = mediaList.filter(
      (m) => m.tipe === 'video' && m.sumber !== 'builtin' && (!m.targetLansiaId || m.targetLansiaId === 'all' || m.targetLansiaId === lid)
    );
    const pendingTl = tlList.filter((t) => t.status !== 'selesai');

    container.innerHTML = `
      <div class="stack-lg">
        <div class="elderly-banner">
          <div>
            <div style="font-size:0.95rem;opacity:0.9;">Selamat Datang</div>
            <h1 style="margin:4px 0 6px;font-size:var(--text-2xl);">Halo, ${NS.utils.escapeHtml(lansia?.nama || ctx.session.nama)} 👋</h1>
            <div style="font-size:var(--text-base);opacity:0.95;">
              Usia ${usia} Tahun • ${NS.utils.escapeHtml(lansia?.alamat || ctx.session.alamat)}
            </div>
          </div>
          <button type="button" class="btn btn-lg" style="background:#ffffff;color:#0f766e;" id="lns-go-edukasi">
            🎬 Putar Video &amp; Senam
          </button>
        </div>

        ${petugasEdu.length > 0 ? `
          <div class="card stack-md" style="border-left:6px solid var(--color-hijau);">
            <div class="row-between">
              <div>
                <h2 class="card-title">📋 Video &amp; Hasil Edukasi dari Petugas untuk Anda</h2>
                <p style="margin:2px 0 0;font-size:var(--text-sm);color:var(--color-text-muted);">
                  Petugas Posbindu telah menambahkan panduan kesehatan berikut agar bisa Anda tonton dan baca di rumah.
                </p>
              </div>
              <span class="badge badge-hijau">${petugasEdu.length} Materi Baru</span>
            </div>
            <div class="stack-sm">
              ${petugasEdu.map((v) => `
                <div class="row-between" style="padding:14px;border:1.5px solid var(--color-hijau-border);border-radius:var(--radius-md);background:var(--color-hijau-bg);">
                  <div style="flex:1;">
                    <div class="row-wrap">
                      <strong style="font-size:var(--text-base);">${NS.utils.escapeHtml(v.judul)}</strong>
                      <span class="badge badge-info">${NS.utils.escapeHtml(v.petugasNama || 'Petugas')}</span>
                    </div>
                    <div style="font-size:var(--text-sm);color:var(--color-text-secondary);margin-top:4px;">
                      ${NS.utils.escapeHtml(v.hasilEdukasi || v.deskripsi || '')}
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary" data-open-edu="${v.id}">▶ Tonton Sekarang</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${pendingTl.length > 0 ? `
          <div class="alert-box kuning">
            <strong>📌 Pesan dari Petugas Posbindu:</strong>
            <ul style="margin:6px 0 0;padding-left:20px;">
              ${pendingTl.map((t) => `<li><strong>${NS.utils.escapeHtml(t.judul)}</strong> — ${NS.utils.escapeHtml(t.deskripsi)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="card">
          <h2 class="card-title" style="margin-bottom:6px;">Mau Melakukan Apa Hari Ini?</h2>
          <p style="margin:0 0 16px;font-size:var(--text-sm);color:var(--color-text-muted);">
            Pilih salah satu kegiatan di bawah. Ringkasan kesehatan Anda bisa dilihat kapan saja di panel sebelah kanan.
          </p>
          <div class="grid-2">
            <button type="button" class="btn btn-accent btn-lg" style="flex-direction:column;height:auto;padding:22px;" data-nav="edukasi">
              <span style="font-size:2rem;">🎬</span>
              <span>Video Senam &amp; Edukasi</span>
              <small style="font-weight:400;opacity:0.92;">Gerak sendi, senam, dan pesan dari petugas</small>
            </button>
            <button type="button" class="btn btn-primary btn-lg" style="flex-direction:column;height:auto;padding:22px;" data-nav="selfcare">
              <span style="font-size:2rem;">💚</span>
              <span>Perawatan Harian</span>
              <small style="font-weight:400;opacity:0.92;">Kebiasaan sehat, kondisi badan, obat &amp; makan</small>
            </button>
            <button type="button" class="btn btn-secondary btn-lg" style="flex-direction:column;height:auto;padding:22px;" data-nav="pemeriksaan">
              <span style="font-size:2rem;">🩺</span>
              <span>Lihat Hasil Periksa</span>
              <small style="font-weight:400;color:var(--color-text-muted);">Tensi, gula darah, asam urat &amp; kolesterol</small>
            </button>
            <button type="button" class="btn btn-lg" style="background:#7c3aed;color:#fff;flex-direction:column;height:auto;padding:22px;" data-nav="games">
              <span style="font-size:2rem;">🧠</span>
              <span>Asah Otak &amp; Ingatan</span>
              <small style="font-weight:400;opacity:0.92;">Tebak gambar, berhitung, dan rekam suara</small>
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#lns-go-edukasi').onclick = () => ctx.navigate('edukasi');
    container.querySelectorAll('[data-open-edu]').forEach((b) => {
      b.onclick = () => ctx.navigate('edukasi', { selectedVideoId: b.getAttribute('data-open-edu') });
    });
    container.querySelectorAll('[data-nav]').forEach((b) => {
      b.onclick = () => ctx.navigate(b.getAttribute('data-nav'));
    });
  }

  NS.views = NS.views || {};
  NS.views.lansiaDashboard = { render, renderSideSummary };
})();
