(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  function render(container, onAuthenticated) {
    let activeMode = 'masuk'; // 'masuk' | 'daftar'
    let activeRole = 'lansia'; // 'lansia' | 'petugas'

    const draw = () => {
      const isMasuk = activeMode === 'masuk';
      container.innerHTML = `
        <div class="login-shell">
          <section class="login-hero">
            <div>
              <div class="login-brand">
                <div class="brand-mark">SL</div>
                <div>
                  <div style="font-weight:800;font-size:1.2rem;letter-spacing:0.03em;">SILANSIA</div>
                  <div style="font-size:0.85rem;opacity:0.85;">Layanan Posbindu &amp; Pendamping Sehat Lansia</div>
                </div>
              </div>
              <div style="margin-top:38px;">
                <h1>Teman Sehat Lansia &amp; Catatan Posbindu</h1>
                <p class="hero-sub">
                  Membantu petugas Posbindu mencatat pemeriksaan dan memberi video edukasi,
                  sekaligus memudahkan lansia memantau kesehatan harian di rumah.
                </p>
              </div>
              <div class="hero-highlights">
                <div class="hero-item">
                  <span style="font-size:1.3rem;">🩺</span>
                  <div>
                    <strong>Halaman Petugas Posbindu</strong>
                    <span>Catat hasil periksa tensi, gula darah, asam urat, kolesterol, jadwal Posbindu, dan kirim video atau hasil edukasi ke lansia.</span>
                  </div>
                </div>
                <div class="hero-item">
                  <span style="font-size:1.3rem;">💚</span>
                  <div>
                    <strong>Halaman Lansia Mudah Dipakai</strong>
                    <span>Belum punya akun? Bisa langsung daftar di sini. Sudah punya akun? Tinggal masuk pakai Nama, Tanggal Lahir, dan Alamat.</span>
                  </div>
                </div>
              </div>
            </div>
            <div style="font-size:0.82rem;opacity:0.8;margin-top:24px;">
              Berjalan mandiri di perangkat Anda sesuai panduan Posbindu &amp; SKILAS Kemenkes RI.
            </div>
          </section>

          <section class="login-panel">
            <div class="login-card">
              <div style="margin-bottom:16px;">
                <h2 style="margin:0 0 6px;font-size:1.5rem;">
                  ${isMasuk ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
                </h2>
                <p style="margin:0;color:var(--color-text-muted);font-size:0.95rem;">
                  ${isMasuk
                    ? 'Sudah punya akun? Silakan masuk sesuai peran Anda.'
                    : 'Belum punya akun? Isi data singkat di bawah untuk mendaftar.'}
                </p>
              </div>

              <!-- Pilihan Utama: Masuk vs Daftar -->
              <div class="tab-bar" style="width:100%;margin-bottom:14px;background:#e2e8f0;">
                <button type="button" class="tab-btn ${isMasuk ? 'active' : ''}" data-mode="masuk" style="flex:1;">
                  🔑 Masuk (Sudah Daftar)
                </button>
                <button type="button" class="tab-btn ${!isMasuk ? 'active' : ''}" data-mode="daftar" style="flex:1;">
                  📝 Daftar (Belum Punya Akun)
                </button>
              </div>

              <!-- Pilihan Peran: Lansia vs Petugas -->
              <div class="tab-bar" style="width:100%;margin-bottom:20px;">
                <button type="button" class="tab-btn ${activeRole === 'lansia' ? 'active' : ''}" data-role="lansia" style="flex:1;">
                  👵 ${isMasuk ? 'Masuk Lansia' : 'Daftar Lansia'}
                </button>
                <button type="button" class="tab-btn ${activeRole === 'petugas' ? 'active' : ''}" data-role="petugas" style="flex:1;">
                  🩺 ${isMasuk ? 'Masuk Petugas' : 'Daftar Petugas'}
                </button>
              </div>

              ${isMasuk && activeRole === 'lansia' ? `
                <form id="form-login-lansia" class="stack-md">
                  <div class="alert-box info">
                    Cukup masukkan <strong>Nama, Tanggal Lahir, dan Alamat</strong> Anda yang sudah terdaftar.
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-nama">Nama Lengkap</label>
                    <input class="form-input" id="lns-nama" type="text" placeholder="Contoh: Siti Aminah" required autocomplete="name" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-tgl-lahir">Tanggal Lahir</label>
                    <input class="form-input" id="lns-tgl-lahir" type="date" required autocomplete="bday" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-alamat">Alamat Rumah</label>
                    <input class="form-input" id="lns-alamat" type="text" placeholder="Contoh: Jl. Melati No. 12" required />
                    <span class="form-hint">Bisa ketik nama jalan atau gang sesuai data Posbindu Anda.</span>
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Masuk ke Akun Lansia
                  </button>
                  <div class="row-between" style="padding-top:4px;">
                    <span class="form-hint">Belum punya akun?</span>
                    <button type="button" class="btn btn-soft btn-sm" id="switch-to-daftar">Daftar Akun Baru →</button>
                  </div>
                  <div class="row-wrap" style="justify-content:space-between;padding-top:4px;border-top:1px solid var(--color-border);">
                    <span class="form-hint">Akun contoh:</span>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-lansia-1">Siti Aminah</button>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-lansia-2">Slamet Raharjo</button>
                  </div>
                </form>
              ` : ''}

              ${isMasuk && activeRole === 'petugas' ? `
                <form id="form-login-petugas" class="stack-md">
                  <div class="form-group">
                    <label class="form-label" for="ptg-user">Username Petugas</label>
                    <input class="form-input" id="ptg-user" type="text" placeholder="Masukkan username" required autocomplete="username" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="ptg-pass">Kata Sandi</label>
                    <input class="form-input" id="ptg-pass" type="password" placeholder="Masukkan kata sandi" required autocomplete="current-password" />
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Masuk ke Halaman Petugas
                  </button>
                  <div class="row-between" style="padding-top:4px;">
                    <span class="form-hint">Belum terdaftar sebagai petugas?</span>
                    <button type="button" class="btn btn-soft btn-sm" id="switch-to-daftar">Daftar Petugas Baru →</button>
                  </div>
                  <div class="row-wrap" style="justify-content:space-between;padding-top:4px;border-top:1px solid var(--color-border);">
                    <span class="form-hint">Contoh: <code>petugas1</code> / <code>silansia</code></span>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-petugas">Isi Akun Contoh</button>
                  </div>
                </form>
              ` : ''}

              ${!isMasuk && activeRole === 'lansia' ? `
                <form id="form-daftar-lansia" class="stack-md">
                  <div class="alert-box info">
                    Isi data diri singkat Anda. Setelah daftar, Anda bisa langsung masuk tanpa perlu kata sandi.
                  </div>
                  <div class="form-grid">
                    <div class="form-group full">
                      <label class="form-label" for="reg-lns-nama">Nama Lengkap *</label>
                      <input class="form-input" id="reg-lns-nama" type="text" placeholder="Contoh: Ibu Murniati" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-lns-dob">Tanggal Lahir *</label>
                      <input class="form-input" id="reg-lns-dob" type="date" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-lns-jk">Jenis Kelamin</label>
                      <select class="form-select" id="reg-lns-jk">
                        <option value="P">Perempuan</option>
                        <option value="L">Laki-laki</option>
                      </select>
                    </div>
                    <div class="form-group full">
                      <label class="form-label" for="reg-lns-alamat">Alamat Rumah *</label>
                      <input class="form-input" id="reg-lns-alamat" type="text" placeholder="Contoh: Jl. Dahlia No. 7, RT 02 RW 01" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-lns-posbindu">Wilayah / Posbindu</label>
                      <input class="form-input" id="reg-lns-posbindu" type="text" value="Posbindu Melati 1" />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-lns-riwayat">Riwayat Penyakit (jika ada)</label>
                      <input class="form-input" id="reg-lns-riwayat" type="text" placeholder="Misal: Darah Tinggi, Kolesterol" />
                    </div>
                    <div class="form-group full">
                      <label class="form-label" for="reg-lns-alergi">Alergi Obat / Makanan</label>
                      <input class="form-input" id="reg-lns-alergi" type="text" placeholder="Contoh: Tidak ada" />
                    </div>
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Daftar &amp; Langsung Masuk
                  </button>
                  <div class="row-between" style="padding-top:4px;">
                    <span class="form-hint">Sudah pernah mendaftar?</span>
                    <button type="button" class="btn btn-soft btn-sm" id="switch-to-masuk">← Kembali ke Masuk</button>
                  </div>
                </form>
              ` : ''}

              ${!isMasuk && activeRole === 'petugas' ? `
                <form id="form-daftar-petugas" class="stack-md">
                  <div class="form-grid">
                    <div class="form-group full">
                      <label class="form-label" for="reg-ptg-nama">Nama Lengkap Petugas *</label>
                      <input class="form-input" id="reg-ptg-nama" type="text" placeholder="Contoh: Ns. Dewi Lestari, S.Kep" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-ptg-jabatan">Jabatan / Peran *</label>
                      <input class="form-input" id="reg-ptg-jabatan" type="text" placeholder="Perawat / Kader Posbindu" value="Petugas Posbindu" required />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-ptg-puskesmas">Puskesmas / Posbindu *</label>
                      <input class="form-input" id="reg-ptg-puskesmas" type="text" placeholder="Puskesmas Melati Sehat" value="Puskesmas Melati Sehat" required />
                    </div>
                    <div class="form-group full">
                      <label class="form-label" for="reg-ptg-user">Buat Username *</label>
                      <input class="form-input" id="reg-ptg-user" type="text" placeholder="Minimal 3 huruf/angka tanpa spasi" required autocomplete="username" />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-ptg-pass">Buat Kata Sandi *</label>
                      <input class="form-input" id="reg-ptg-pass" type="password" placeholder="Minimal 5 karakter" required autocomplete="new-password" />
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="reg-ptg-pass2">Ulangi Kata Sandi *</label>
                      <input class="form-input" id="reg-ptg-pass2" type="password" placeholder="Ketik ulang sandi" required autocomplete="new-password" />
                    </div>
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Daftar Akun Petugas &amp; Masuk
                  </button>
                  <div class="row-between" style="padding-top:4px;">
                    <span class="form-hint">Sudah punya akun petugas?</span>
                    <button type="button" class="btn btn-soft btn-sm" id="switch-to-masuk">← Kembali ke Masuk</button>
                  </div>
                </form>
              ` : ''}
            </div>
          </section>
        </div>
      `;

      container.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.onclick = () => {
          activeMode = btn.getAttribute('data-mode');
          draw();
        };
      });

      container.querySelectorAll('[data-role]').forEach((btn) => {
        btn.onclick = () => {
          activeRole = btn.getAttribute('data-role');
          draw();
        };
      });

      const swDaftar = container.querySelector('#switch-to-daftar');
      if (swDaftar) {
        swDaftar.onclick = () => {
          activeMode = 'daftar';
          draw();
        };
      }
      const swMasuk = container.querySelector('#switch-to-masuk');
      if (swMasuk) {
        swMasuk.onclick = () => {
          activeMode = 'masuk';
          draw();
        };
      }

      const showErr = (msg) => {
        const box = container.querySelector('#login-error');
        if (box) {
          box.textContent = msg;
          box.classList.remove('hidden');
        }
      };

      if (isMasuk && activeRole === 'lansia') {
        const form = container.querySelector('#form-login-lansia');
        container.querySelector('#demo-lansia-1').onclick = () => {
          container.querySelector('#lns-nama').value = 'Siti Aminah';
          container.querySelector('#lns-tgl-lahir').value = '1958-04-12';
          container.querySelector('#lns-alamat').value = 'Jl. Melati No. 12';
        };
        container.querySelector('#demo-lansia-2').onclick = () => {
          container.querySelector('#lns-nama').value = 'Slamet Raharjo';
          container.querySelector('#lns-tgl-lahir').value = '1956-08-05';
          container.querySelector('#lns-alamat').value = 'Jl. Kenanga No. 05';
        };
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.loginLansia({
              nama: container.querySelector('#lns-nama').value,
              tanggalLahir: container.querySelector('#lns-tgl-lahir').value,
              alamat: container.querySelector('#lns-alamat').value
            });
            NS.ui.toast(`Selamat datang, ${session.nama}!`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      } else if (isMasuk && activeRole === 'petugas') {
        const form = container.querySelector('#form-login-petugas');
        container.querySelector('#demo-petugas').onclick = () => {
          container.querySelector('#ptg-user').value = 'petugas1';
          container.querySelector('#ptg-pass').value = 'silansia';
        };
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.loginPetugas(
              container.querySelector('#ptg-user').value,
              container.querySelector('#ptg-pass').value
            );
            NS.ui.toast(`Berhasil masuk sebagai ${session.nama}`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      } else if (!isMasuk && activeRole === 'lansia') {
        const form = container.querySelector('#form-daftar-lansia');
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.registerLansia({
              nama: container.querySelector('#reg-lns-nama').value,
              tanggalLahir: container.querySelector('#reg-lns-dob').value,
              jenisKelamin: container.querySelector('#reg-lns-jk').value,
              alamat: container.querySelector('#reg-lns-alamat').value,
              posbindu: container.querySelector('#reg-lns-posbindu').value,
              riwayatPenyakit: container.querySelector('#reg-lns-riwayat').value,
              alergi: container.querySelector('#reg-lns-alergi').value
            });
            NS.ui.toast(`Pendaftaran berhasil! Selamat datang, ${session.nama}.`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      } else {
        const form = container.querySelector('#form-daftar-petugas');
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.registerPetugas({
              nama: container.querySelector('#reg-ptg-nama').value,
              jabatan: container.querySelector('#reg-ptg-jabatan').value,
              puskesmas: container.querySelector('#reg-ptg-puskesmas').value,
              username: container.querySelector('#reg-ptg-user').value,
              password: container.querySelector('#reg-ptg-pass').value,
              confirmPassword: container.querySelector('#reg-ptg-pass2').value
            });
            NS.ui.toast(`Akun petugas berhasil dibuat! Selamat bertugas, ${session.nama}.`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      }
    };

    draw();
  }

  NS.views = NS.views || {};
  NS.views.login = { render };
})();
