(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function render(container, ctx) {
    let searchTerm = '';

    const loadAndDraw = async () => {
      const [lansiaList, exams, tindakLanjut] = await Promise.all([
        NS.db.getAll('lansia_profiles'),
        NS.db.getAll('pemeriksaan'),
        NS.db.getAll('tindak_lanjut')
      ]);

      const latestMap = {};
      [...exams]
        .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
        .forEach((ex) => {
          if (!latestMap[ex.lansiaId]) latestMap[ex.lansiaId] = ex;
        });

      const filtered = lansiaList.filter((l) => {
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          const hay = `${l.nama} ${l.alamat} ${(l.riwayatPenyakit || []).join(' ')} ${l.alergi || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      container.innerHTML = `
        <div class="stack-lg">
          <div class="row-between">
            <div>
              <h1 style="margin:0;font-size:1.55rem;">Data Lansia Terdaftar</h1>
              <p style="margin:4px 0 0;color:var(--color-text-muted);">
                Data peserta memuat Nama, Usia, Tanggal Lahir, Alamat, Hasil Pemeriksaan, Riwayat Penyakit, dan Alergi (tanpa NIK).
              </p>
            </div>
            <button type="button" class="btn btn-primary" id="btn-add-lansia">+ Tambah Lansia Baru</button>
          </div>

          <div class="card">
            <div class="row-wrap" style="margin-bottom:16px;">
              <input type="search" class="form-input" id="search-lansia" placeholder="Cari nama, alamat, atau riwayat penyakit..." value="${NS.utils.escapeHtml(searchTerm)}" style="flex:1;min-width:220px;" />
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama Lengkap</th>
                    <th>Usia &amp; Tanggal Lahir</th>
                    <th>Alamat</th>
                    <th>Hasil Pemeriksaan Terakhir</th>
                    <th>Riwayat Penyakit &amp; Alergi</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.length === 0 ? `
                    <tr><td colspan="6" style="text-align:center;color:var(--color-text-muted);padding:24px;">Tidak ada data lansia yang cocok.</td></tr>
                  ` : filtered.map((l) => {
                    const usia = l.usia || NS.utils.calcAge(l.tanggalLahir);
                    const latest = latestMap[l.id];
                    return `
                      <tr>
                        <td><strong>${NS.utils.escapeHtml(l.nama)}</strong></td>
                        <td>
                          <div><strong>${usia} Tahun</strong></div>
                          <div style="font-size:0.78rem;color:var(--color-text-muted);">Lahir: ${NS.utils.formatDateID(l.tanggalLahir)}</div>
                        </td>
                        <td>${NS.utils.escapeHtml(l.alamat)}</td>
                        <td>
                          ${latest
                            ? `${NS.ui.statusBadge(latest.statusRisiko)}
                               <div style="font-size:0.78rem;color:var(--color-text-secondary);margin-top:4px;">
                                 TD ${latest.ttv?.sistolik || '-'}/${latest.ttv?.diastolik || '-'} • Gula ${latest.lab?.gulaDarah || '-'} • AU ${latest.lab?.asamUrat || '-'} • Kol ${latest.lab?.kolesterol || '-'}
                               </div>
                               <div style="font-size:0.74rem;color:var(--color-text-muted);">${NS.utils.formatDateID(latest.tanggal)}</div>`
                            : `<span class="badge badge-neutral">Belum Diperiksa</span>`}
                        </td>
                        <td>
                          <div>${NS.utils.escapeHtml((l.riwayatPenyakit || []).join(', ') || 'Tidak ada')}</div>
                          <div style="font-size:0.78rem;color:var(--color-text-muted);">Alergi: ${NS.utils.escapeHtml(l.alergi || 'Tidak ada')}</div>
                        </td>
                        <td>
                          <div class="row-wrap" style="gap:6px;">
                            <button type="button" class="btn btn-soft btn-sm" data-exam-id="${l.id}">Periksa</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-edit-id="${l.id}">Edit</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-pdf-id="${l.id}">PDF</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-xlsx-id="${l.id}">Excel</button>
                            <button type="button" class="btn btn-danger btn-sm" data-del-id="${l.id}">Hapus</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      const searchEl = container.querySelector('#search-lansia');
      searchEl.oninput = (e) => {
        searchTerm = e.target.value;
        loadAndDraw();
      };

      const openFormModal = (existing = null) => {
        const isEdit = Boolean(existing);
        const l = existing || {
          id: NS.utils.uid('lns'),
          nama: '',
          usia: 65,
          tanggalLahir: '',
          alamat: '',
          riwayatPenyakit: [],
          alergi: 'Tidak ada',
          statusAktif: true
        };

        const latestForUser = latestMap[l.id];

        NS.ui.openModal({
          title: isEdit ? `Edit Data Lansia: ${l.nama}` : 'Tambah Data Lansia Baru',
          bodyHtml: `
            <form id="form-lansia" class="form-grid">
              <div class="form-group full">
                <label class="form-label">Nama Lengkap *</label>
                <input class="form-input" name="nama" value="${NS.utils.escapeHtml(l.nama)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Tanggal Lahir *</label>
                <input class="form-input" name="tanggalLahir" type="date" value="${NS.utils.escapeHtml(l.tanggalLahir)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Usia (Tahun) *</label>
                <input class="form-input" name="usia" type="number" min="45" max="120" value="${l.usia || NS.utils.calcAge(l.tanggalLahir, 60)}" required />
              </div>
              <div class="form-group full">
                <label class="form-label">Alamat Lengkap *</label>
                <input class="form-input" name="alamat" value="${NS.utils.escapeHtml(l.alamat)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Riwayat Penyakit (pisahkan koma)</label>
                <input class="form-input" name="riwayatPenyakit" value="${NS.utils.escapeHtml((l.riwayatPenyakit || []).join(', '))}" placeholder="Hipertensi, Diabetes" />
              </div>
              <div class="form-group">
                <label class="form-label">Alergi</label>
                <input class="form-input" name="alergi" value="${NS.utils.escapeHtml(l.alergi || 'Tidak ada')}" placeholder="Contoh: Tidak ada / Obat Sulfa" />
              </div>
              ${isEdit ? `
                <div class="form-group full">
                  <div class="alert-box info">
                    <strong>Hasil Pemeriksaan Terakhir:</strong>
                    ${latestForUser
                      ? `${NS.utils.formatDateID(latestForUser.tanggal)} — TD ${latestForUser.ttv?.sistolik || '-'}/${latestForUser.ttv?.diastolik || '-'} mmHg, Gula ${latestForUser.lab?.gulaDarah || '-'} mg/dL, Asam Urat ${latestForUser.lab?.asamUrat || '-'} mg/dL, Kolesterol ${latestForUser.lab?.kolesterol || '-'} mg/dL (${latestForUser.klasifikasi?.overallLabel || latestForUser.statusRisiko}).`
                      : 'Belum ada hasil pemeriksaan.'}
                  </div>
                </div>
              ` : ''}
              <div class="form-group full" style="margin-top:6px;">
                <button type="submit" class="btn btn-primary">Simpan Data Lansia</button>
              </div>
            </form>
          `,
          onMount: (bodyEl) => {
            const form = bodyEl.querySelector('#form-lansia');
            const dobInput = form.querySelector('[name="tanggalLahir"]');
            const usiaInput = form.querySelector('[name="usia"]');
            dobInput.onchange = () => {
              if (dobInput.value) {
                usiaInput.value = NS.utils.calcAge(dobInput.value);
              }
            };

            form.onsubmit = async (ev) => {
              ev.preventDefault();
              const fd = new FormData(form);
              const record = {
                ...l,
                nama: String(fd.get('nama') || '').trim(),
                usia: Number(fd.get('usia')),
                tanggalLahir: String(fd.get('tanggalLahir') || ''),
                alamat: String(fd.get('alamat') || '').trim(),
                riwayatPenyakit: String(fd.get('riwayatPenyakit') || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                alergi: String(fd.get('alergi') || 'Tidak ada').trim(),
                statusAktif: true
              };
              delete record.nik;
              await NS.db.put('lansia_profiles', record);
              NS.ui.closeModal();
              NS.ui.toast(`Data ${record.nama} berhasil disimpan.`, 'success');
              loadAndDraw();
            };
          }
        });
      };

      container.querySelector('#btn-add-lansia').onclick = () => openFormModal(null);

      container.querySelectorAll('[data-edit-id]').forEach((btn) => {
        btn.onclick = () => {
          const item = lansiaList.find((x) => x.id === btn.getAttribute('data-edit-id'));
          if (item) openFormModal(item);
        };
      });

      container.querySelectorAll('[data-exam-id]').forEach((btn) => {
        btn.onclick = () => {
          ctx.navigate('pemeriksaan', { preselectLansiaId: btn.getAttribute('data-exam-id') });
        };
      });

      container.querySelectorAll('[data-pdf-id]').forEach((btn) => {
        btn.onclick = () => {
          const lid = btn.getAttribute('data-pdf-id');
          const l = lansiaList.find((x) => x.id === lid);
          if (!l) return;
          NS.exportPdf.downloadIndividuPdf(
            l,
            exams.filter((e) => e.lansiaId === lid),
            tindakLanjut.filter((t) => t.lansiaId === lid)
          );
          NS.ui.toast(`Kartu PDF ${l.nama} diunduh.`, 'success');
        };
      });

      container.querySelectorAll('[data-xlsx-id]').forEach((btn) => {
        btn.onclick = () => {
          const lid = btn.getAttribute('data-xlsx-id');
          const l = lansiaList.find((x) => x.id === lid);
          if (!l) return;
          NS.exportExcel.downloadIndividuExcel(
            l,
            exams.filter((e) => e.lansiaId === lid),
            tindakLanjut.filter((t) => t.lansiaId === lid)
          );
          NS.ui.toast(`File Excel riwayat ${l.nama} diunduh.`, 'success');
        };
      });

      container.querySelectorAll('[data-del-id]').forEach((btn) => {
        btn.onclick = () => {
          const lid = btn.getAttribute('data-del-id');
          const l = lansiaList.find((x) => x.id === lid);
          if (!l) return;
          NS.ui.confirmDialog('Hapus Data Lansia', `Yakin ingin menghapus data ${l.nama}?`, async () => {
            await NS.db.remove('lansia_profiles', lid);
            NS.ui.toast(`Data ${l.nama} dihapus.`, 'info');
            loadAndDraw();
          });
        };
      });
    };

    await loadAndDraw();
  }

  NS.views = NS.views || {};
  NS.views.petugasLansia = { render };
})();