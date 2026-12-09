(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function buildSeedData() {
    const { addDaysISO, todayISO } = NS.utils;
    const { evaluateExam } = NS.clinical;
    const hashPetugas1 = await NS.auth.hashText('silansia');
    const hashAdmin = await NS.auth.hashText('admin123');

    const petugas = [
      {
        id: 'ptg_1',
        username: 'petugas1',
        nama: 'Ns. Rina Kartika, S.Kep',
        jabatan: 'Perawat Penanggung Jawab Lansia',
        puskesmas: 'Puskesmas Melati Sehat',
        passwordHash: hashPetugas1,
        createdAt: new Date().toISOString()
      },
      {
        id: 'ptg_2',
        username: 'admin',
        nama: 'Budi Santoso, SKM',
        jabatan: 'Kader Koordinator Posbindu',
        puskesmas: 'Puskesmas Melati Sehat',
        passwordHash: hashAdmin,
        createdAt: new Date().toISOString()
      }
    ];

    const lansia = [
      {
        id: 'lns_1',
        nama: 'Siti Aminah',
        usia: 68,
        tanggalLahir: '1958-04-12',
        jenisKelamin: 'P',
        alamat: 'Jl. Melati No. 12, RT 02 RW 01',
        posbindu: 'Posbindu Melati 1',
        riwayatPenyakit: ['Hipertensi', 'Kolesterol'],
        alergi: 'Tidak ada',
        statusAktif: true
      },
      {
        id: 'lns_2',
        nama: 'Slamet Raharjo',
        usia: 70,
        tanggalLahir: '1956-08-05',
        jenisKelamin: 'L',
        alamat: 'Jl. Kenanga No. 05, RT 01 RW 03',
        posbindu: 'Posbindu Melati 1',
        riwayatPenyakit: ['Diabetes Melitus'],
        alergi: 'Obat Sulfa',
        statusAktif: true
      },
      {
        id: 'lns_3',
        nama: 'Marwiyah',
        usia: 64,
        tanggalLahir: '1962-02-14',
        jenisKelamin: 'P',
        alamat: 'Jl. Mawar No. 08, RT 04 RW 02',
        posbindu: 'Posbindu Anggrek 2',
        riwayatPenyakit: ['Asam Urat'],
        alergi: 'Udang/Seafood',
        statusAktif: true
      },
      {
        id: 'lns_4',
        nama: 'Hendra Wijaya',
        usia: 62,
        tanggalLahir: '1964-11-22',
        jenisKelamin: 'L',
        alamat: 'Jl. Anggrek Blok C3, RT 03 RW 02',
        posbindu: 'Posbindu Anggrek 2',
        riwayatPenyakit: [],
        alergi: 'Tidak ada',
        statusAktif: true
      },
      {
        id: 'lns_5',
        nama: 'Suharti',
        usia: 72,
        tanggalLahir: '1954-06-10',
        jenisKelamin: 'P',
        alamat: 'Jl. Flamboyan No. 21, RT 05 RW 01',
        posbindu: 'Posbindu Melati 1',
        riwayatPenyakit: ['Hipertensi', 'Nyeri Sendi'],
        alergi: 'Tidak ada',
        statusAktif: true
      },
      {
        id: 'lns_6',
        nama: 'Mulyono',
        usia: 65,
        tanggalLahir: '1961-09-03',
        jenisKelamin: 'L',
        alamat: 'Jl. Cempaka No. 17, RT 02 RW 04',
        posbindu: 'Posbindu Anggrek 2',
        riwayatPenyakit: [],
        alergi: 'Tidak ada',
        statusAktif: true
      }
    ];

    const jadwal = [
      {
        id: 'jdw_1',
        judul: 'Posbindu Lansia Rutin Desember - Melati 1',
        tanggal: addDaysISO(3),
        waktuMulai: '08:00',
        waktuSelesai: '11:30',
        lokasi: 'Balai RW 01, Jl. Melati',
        petugasPj: 'Ns. Rina Kartika, S.Kep',
        layanan: ['Cek TTV & Berat Badan', 'Gula Darah', 'Kolesterol', 'Asam Urat', 'Senam Lansia'],
        catatanPersiapan: 'Membawa kartu identitas/buku lansia. Jika cek Gula Darah Puasa, puasa 8-10 jam sebelumnya (boleh minum air putih).',
        status: 'terjadwal'
      },
      {
        id: 'jdw_2',
        judul: 'Posbindu Lansia & Edukasi Gizi - Anggrek 2',
        tanggal: addDaysISO(10),
        waktuMulai: '08:30',
        waktuSelesai: '12:00',
        lokasi: 'Posyandu Anggrek Blok C',
        petugasPj: 'Budi Santoso, SKM',
        layanan: ['Skrining PTM Lengkap', 'Konseling Gizi Hipertensi', 'Pembagian Vitamin'],
        catatanPersiapan: 'Gunakan pakaian longgar yang nyaman untuk senam pagi bersama.',
        status: 'terjadwal'
      },
      {
        id: 'jdw_3',
        judul: 'Posbindu Bulan Lalu - Melati 1',
        tanggal: addDaysISO(-25),
        waktuMulai: '08:00',
        waktuSelesai: '11:00',
        lokasi: 'Balai RW 01, Jl. Melati',
        petugasPj: 'Ns. Rina Kartika, S.Kep',
        layanan: ['Cek TTV', 'Gula Darah', 'Asam Urat', 'Kolesterol'],
        catatanPersiapan: 'Kegiatan telah terlaksana dengan 24 peserta.',
        status: 'selesai'
      }
    ];

    const rawExams = [
      {
        id: 'exm_1',
        lansiaId: 'lns_1',
        gender: 'P',
        petugasId: 'ptg_1',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        jadwalId: 'jdw_3',
        tanggal: addDaysISO(-25),
        ttv: { sistolik: 146, diastolik: 92, nadi: 84, suhu: 36.6, rr: 20, spo2: 97 },
        antropometri: { bb: 62, tb: 155, lingkarPerut: 86 },
        lab: { jenisGula: 'GDS', gulaDarah: 132, asamUrat: 5.4, kolesterol: 226 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: false, malnutrisi: false, penglihatan: false, pendengaran: false, depresi: false },
          aksLevel: 'mandiri'
        },
        catatanPetugas: 'Tekanan darah masih tinggi dan kolesterol batas tinggi. Diingatkan minum Amlodipine rutin.'
      },
      {
        id: 'exm_2',
        lansiaId: 'lns_1',
        gender: 'P',
        petugasId: 'ptg_1',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        jadwalId: 'jdw_1',
        tanggal: addDaysISO(-2),
        ttv: { sistolik: 134, diastolik: 84, nadi: 78, suhu: 36.5, rr: 19, spo2: 98 },
        antropometri: { bb: 60.5, tb: 155, lingkarPerut: 84 },
        lab: { jenisGula: 'GDS', gulaDarah: 124, asamUrat: 5.2, kolesterol: 208 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: false, malnutrisi: false, penglihatan: false, pendengaran: false, depresi: false },
          aksLevel: 'mandiri'
        },
        catatanPetugas: 'Perbaikan tekanan darah dan berat badan. Pertahankan diet rendah garam.'
      },
      {
        id: 'exm_3',
        lansiaId: 'lns_2',
        gender: 'L',
        petugasId: 'ptg_1',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        jadwalId: 'jdw_3',
        tanggal: addDaysISO(-4),
        ttv: { sistolik: 138, diastolik: 86, nadi: 82, suhu: 36.7, rr: 20, spo2: 97 },
        antropometri: { bb: 71, tb: 165, lingkarPerut: 94 },
        lab: { jenisGula: 'GDP', gulaDarah: 148, asamUrat: 6.4, kolesterol: 215 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: false, malnutrisi: false, penglihatan: true, pendengaran: false, depresi: false },
          aksLevel: 'mandiri'
        },
        catatanPetugas: 'Gula darah puasa meningkat (148 mg/dL) dan penglihatan agak kabur. Rujuk kontrol poli DM Puskesmas.'
      },
      {
        id: 'exm_4',
        lansiaId: 'lns_3',
        gender: 'P',
        petugasId: 'ptg_2',
        petugasNama: 'Budi Santoso, SKM',
        jadwalId: 'jdw_2',
        tanggal: addDaysISO(-6),
        ttv: { sistolik: 122, diastolik: 78, nadi: 76, suhu: 36.4, rr: 18, spo2: 99 },
        antropometri: { bb: 56, tb: 154, lingkarPerut: 79 },
        lab: { jenisGula: 'GDS', gulaDarah: 118, asamUrat: 7.4, kolesterol: 188 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: true, malnutrisi: false, penglihatan: false, pendengaran: false, depresi: false },
          aksLevel: 'ringan'
        },
        catatanPetugas: 'Mengeluh nyeri lutut kanan, asam urat tinggi (7.4 mg/dL). Edukasi pantangan purin & latihan ROM lutut.'
      },
      {
        id: 'exm_5',
        lansiaId: 'lns_4',
        gender: 'L',
        petugasId: 'ptg_2',
        petugasNama: 'Budi Santoso, SKM',
        jadwalId: 'jdw_2',
        tanggal: addDaysISO(-5),
        ttv: { sistolik: 118, diastolik: 76, nadi: 72, suhu: 36.5, rr: 18, spo2: 99 },
        antropometri: { bb: 64, tb: 168, lingkarPerut: 83 },
        lab: { jenisGula: 'GDS', gulaDarah: 108, asamUrat: 5.8, kolesterol: 178 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: false, malnutrisi: false, penglihatan: false, pendengaran: false, depresi: false },
          aksLevel: 'mandiri'
        },
        catatanPetugas: 'Kondisi sangat baik, aktif bersepeda santai setiap pagi.'
      },
      {
        id: 'exm_6',
        lansiaId: 'lns_5',
        gender: 'P',
        petugasId: 'ptg_1',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        jadwalId: 'jdw_1',
        tanggal: addDaysISO(-1),
        ttv: { sistolik: 154, diastolik: 94, nadi: 88, suhu: 36.8, rr: 21, spo2: 96 },
        antropometri: { bb: 66, tb: 152, lingkarPerut: 91 },
        lab: { jenisGula: 'GDS', gulaDarah: 165, asamUrat: 6.3, kolesterol: 248 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: true, malnutrisi: false, penglihatan: true, pendengaran: false, depresi: false },
          aksLevel: 'ringan'
        },
        catatanPetugas: 'Hipertensi grade 1-2, kolesterol tinggi, dan risiko jatuh SKILAS (+). Perlu kunjungan rumah & rujukan Puskesmas.'
      },
      {
        id: 'exm_7',
        lansiaId: 'lns_6',
        gender: 'L',
        petugasId: 'ptg_2',
        petugasNama: 'Budi Santoso, SKM',
        jadwalId: 'jdw_3',
        tanggal: addDaysISO(-8),
        ttv: { sistolik: 124, diastolik: 78, nadi: 74, suhu: 36.6, rr: 18, spo2: 98 },
        antropometri: { bb: 65, tb: 166, lingkarPerut: 85 },
        lab: { jenisGula: 'GDS', gulaDarah: 114, asamUrat: 6.1, kolesterol: 192 },
        skriningKemenkes: {
          skilas: { kognitif: false, mobilisasi: false, malnutrisi: false, penglihatan: false, pendengaran: false, depresi: false },
          aksLevel: 'mandiri'
        },
        catatanPetugas: 'Semua hasil dalam rentang normal. Pertahankan pola makan sehat.'
      }
    ];

    const pemeriksaan = rawExams.map((ex) => {
      const evalRes = evaluateExam(ex, ex.gender);
      return {
        id: ex.id,
        lansiaId: ex.lansiaId,
        petugasId: ex.petugasId,
        petugasNama: ex.petugasNama,
        jadwalId: ex.jadwalId,
        tanggal: ex.tanggal,
        ttv: ex.ttv,
        antropometri: { ...ex.antropometri, imt: evalRes.imt },
        lab: ex.lab,
        skriningKemenkes: ex.skriningKemenkes,
        klasifikasi: evalRes,
        statusRisiko: evalRes.overallStatus,
        catatanPetugas: ex.catatanPetugas,
        createdAt: new Date().toISOString()
      };
    });

    const tindakLanjut = [
      {
        id: 'tl_1',
        lansiaId: 'lns_2',
        pemeriksaanId: 'exm_3',
        prioritas: 'tinggi',
        jenis: 'rujukan',
        judul: 'Rujukan Kontrol Gula Darah Puasa (148 mg/dL)',
        deskripsi: 'Bapak Slamet perlu evaluasi dosis obat diabetes di Poli Lansia Puskesmas Melati Sehat.',
        targetTanggal: addDaysISO(4),
        status: 'proses',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        riwayatIntervensi: [
          { tanggal: addDaysISO(-3), catatan: 'Surat pengantar rujukan telah diberikan kepada keluarga (Ibu Dewi).' }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: 'tl_2',
        lansiaId: 'lns_5',
        pemeriksaanId: 'exm_6',
        prioritas: 'tinggi',
        jenis: 'home_visit',
        judul: 'Kunjungan Rumah: Hipertensi 154/94 & Kolesterol 248',
        deskripsi: 'Pantau kepatuhan minum obat hipertensi dan cek ulang tekanan darah di rumah.',
        targetTanggal: addDaysISO(2),
        status: 'pending',
        petugasNama: 'Ns. Rina Kartika, S.Kep',
        riwayatIntervensi: [],
        createdAt: new Date().toISOString()
      },
      {
        id: 'tl_3',
        lansiaId: 'lns_3',
        pemeriksaanId: 'exm_4',
        prioritas: 'tinggi',
        jenis: 'edukasi',
        judul: 'Edukasi Diet Rendah Purin (Asam Urat 7.4 mg/dL)',
        deskripsi: 'Pantau keluhan nyeri sendi lutut dan kepatuhan hidrasi harian.',
        targetTanggal: addDaysISO(7),
        status: 'pending',
        petugasNama: 'Budi Santoso, SKM',
        riwayatIntervensi: [],
        createdAt: new Date().toISOString()
      }
    ];

    const medications = [
      {
        id: 'med_1',
        lansiaId: 'lns_1',
        namaObat: 'Amlodipine 5 mg',
        dosis: '1 tablet',
        jadwalWaktu: ['pagi'],
        aturanMinum: 'Sesudah sarapan pagi',
        aktif: true,
        logKepatuhan: { [todayISO()]: ['pagi'] }
      },
      {
        id: 'med_2',
        lansiaId: 'lns_1',
        namaObat: 'Simvastatin 10 mg',
        dosis: '1 tablet',
        jadwalWaktu: ['malam'],
        aturanMinum: 'Sebelum tidur malam',
        aktif: true,
        logKepatuhan: {}
      },
      {
        id: 'med_3',
        lansiaId: 'lns_2',
        namaObat: 'Metformin 500 mg',
        dosis: '1 tablet',
        jadwalWaktu: ['pagi', 'malam'],
        aturanMinum: 'Bersama atau sesudah makan',
        aktif: true,
        logKepatuhan: { [todayISO()]: ['pagi'] }
      }
    ];

    const selfCareLogs = [
      {
        id: `sc_lns_1_${addDaysISO(-1)}`,
        lansiaId: 'lns_1',
        tanggal: addDaysISO(-1),
        checklist: { air: true, obat: true, gerak: true, sayur: true, tidur: true, rendahGaramGula: true },
        monitoring: { tdSistolik: 132, tdDiastolik: 82, bb: 60.5, keluhan: 'Tidak ada keluhan berarti', skalaNyeri: 1, kualitasTidur: 'Nyenyak' }
      },
      {
        id: `sc_lns_1_${todayISO()}`,
        lansiaId: 'lns_1',
        tanggal: todayISO(),
        checklist: { air: true, obat: true, gerak: false, sayur: true, tidur: true, rendahGaramGula: false },
        monitoring: { tdSistolik: 130, tdDiastolik: 80, bb: 60.3, keluhan: 'Badan terasa lebih segar', skalaNyeri: 1, kualitasTidur: 'Cukup' }
      }
    ];

    const edukasiMedia = [
      {
        id: 'edu_v0',
        tipe: 'video',
        judul: 'Latihan Gerak Sendi Lansia (ROM) — Kemenkes RI',
        kategori: 'Latihan Gerak Sendi',
        durasi: '02:43',
        deskripsi: 'Video gambar gerak dan suara orang Indonesia yang jelas untuk melemaskan sendi leher, bahu, siku, tangan, lutut, dan kaki.',
        sumber: 'builtin',
        urlOrPreset: 'rom_lansia',
        audioSelesaiUrl: 'assets/audio/edu/selesai.mp3',
        panduanTeks: [
          '1. Duduk tegak dengan santai. Tengokkan kepala pelan-pelan ke kanan lalu ke kiri, masing-masing empat hitungan.',
          '2. Putar kedua bahu pelan ke depan delapan kali, lalu putar ke belakang delapan kali supaya pundak tidak kaku.',
          '3. Luruskan tangan ke depan, lalu tekuk siku menyentuh bahu pelan-pelan. Ulangi delapan kali.',
          '4. Buka lebar jari-jari tangan lalu kepalkan pelan, kemudian putar pergelangan tangan dengan lembut.',
          '5. Sambil duduk, luruskan kaki kanan ke depan dan tahan tiga detik, lalu ganti kaki kiri.',
          '6. Gerakkan ujung telapak kaki ke atas dan ke bawah pelan-pelan agar peredaran darah kaki lancar.'
        ],
        langkahDetail: [
          {
            animKey: 'rom_leher',
            judulLangkah: 'Lemaskan Leher Pelan-Pelan',
            hitungan: '4 Hitungan • Kanan & Kiri',
            layarTeks: 'Duduk tegak dengan santai. Tengokkan kepala pelan ke kanan lalu ke kiri.',
            narasi: 'Halo Bapak dan Ibu. Mari kita mulai latihan gerak sendi bersama dengan santai. Langkah pertama, lemaskan leher. Duduk tegak dengan nyaman. Tengokkan kepala pelan-pelan ke kanan... satu, dua, tiga, empat. Sekarang tengok ke kiri... satu, dua, tiga, empat. Pelan saja ya, jangan terburu-buru.',
            audioUrl: 'assets/audio/edu/edu_v0_0.mp3',
            audioDur: 28.54,
            jedaDetik: 5
          },
          {
            animKey: 'rom_bahu',
            judulLangkah: 'Putar Kedua Bahu Lembut',
            hitungan: '8 Kali Depan • 8 Kali Belakang',
            layarTeks: 'Putar kedua bahu pelan ke depan, lalu putar ke belakang agar pundak tidak kaku.',
            narasi: 'Langkah kedua, putar kedua bahu. Angkat sedikit pundak Bapak dan Ibu, lalu putar pelan ke arah depan sebanyak delapan kali... Bagus sekali. Sekarang putar balik ke arah belakang secara perlahan... agar otot pundak terasa ringan dan nyaman.',
            audioUrl: 'assets/audio/edu/edu_v0_1.mp3',
            audioDur: 20.28,
            jedaDetik: 5
          },
          {
            animKey: 'rom_siku',
            judulLangkah: 'Tekuk dan Luruskan Siku',
            hitungan: 'Ulangi 8 Kali Pelan',
            layarTeks: 'Luruskan kedua lengan ke depan, lalu tekuk siku menyentuh bahu secara perlahan.',
            narasi: 'Langkah ketiga, latihan sendi siku. Luruskan kedua tangan ke depan sejajar dada. Kemudian tekuk siku pelan-pelan hingga ujung jari menyentuh bahu. Luruskan kembali... lalu tekuk lagi. Lakukan pelan delapan kali ya.',
            audioUrl: 'assets/audio/edu/edu_v0_2.mp3',
            audioDur: 18.46,
            jedaDetik: 5
          },
          {
            animKey: 'rom_jari',
            judulLangkah: 'Buka Jari & Putar Pergelangan',
            hitungan: '8 Kali Buka-Kepal',
            layarTeks: 'Buka lebar jari-jari tangan, kepalkan lembut, lalu putar pergelangan tangan.',
            narasi: 'Langkah keempat, melatih jari dan pergelangan tangan. Buka lebar semua jari tangan... lalu kepalkan dengan lembut tanpa mengejan. Setelah itu, putar kedua pergelangan tangan searah jarum jam dan sebaliknya. Ini bagus untuk mengurangi kaku pada jari.',
            audioUrl: 'assets/audio/edu/edu_v0_3.mp3',
            audioDur: 21.14,
            jedaDetik: 5
          },
          {
            animKey: 'rom_lutut',
            judulLangkah: 'Luruskan Kaki Bergantian',
            hitungan: 'Tahan 3 Detik • Kanan & Kiri',
            layarTeks: 'Sambil duduk di kursi, luruskan kaki kanan ke depan tahan 3 detik, lalu ganti kaki kiri.',
            narasi: 'Langkah kelima, menguatkan sendi lutut. Sambil duduk bersandar di kursi, angkat dan luruskan kaki kanan ke depan... tahan satu, dua, tiga... lalu turunkan pelan. Sekarang giliran kaki kiri, luruskan ke depan... satu, dua, tiga... turunkan pelan.',
            audioUrl: 'assets/audio/edu/edu_v0_4.mp3',
            audioDur: 23.71,
            jedaDetik: 6
          },
          {
            animKey: 'rom_telapak',
            judulLangkah: 'Gerakkan Ujung Telapak Kaki',
            hitungan: '8 Kali Atas & Bawah',
            layarTeks: 'Gerakkan ujung telapak kaki ke atas dan ke bawah agar peredaran darah kaki lancar.',
            narasi: 'Langkah keenam, gerakan terakhir. Arahkan ujung jari kaki ke atas menghadap badan... lalu arahkan ke bawah seperti menjejak pelan. Ulangi delapan kali dengan santai agar peredaran darah di kaki tetap lancar dan tidak mudah kesemutan.',
            audioUrl: 'assets/audio/edu/edu_v0_5.mp3',
            audioDur: 19.39,
            jedaDetik: 5
          }
        ]
      },
      {
        id: 'edu_v1',
        tipe: 'video',
        judul: 'Senam Bugar Lansia Sederhana (Gambar & Suara)',
        kategori: 'Senam Lansia',
        durasi: '02:10',
        deskripsi: 'Gerakan senam ringan yang aman dilakukan di rumah dengan panduan suara orang Indonesia yang tenang dan mudah diikuti.',
        sumber: 'builtin',
        urlOrPreset: 'senam_lansia',
        audioSelesaiUrl: 'assets/audio/edu/selesai.mp3',
        panduanTeks: [
          '1. Pemanasan: Berdiri atau duduk tegak. Tarik napas dalam lewat hidung empat detik, lalu hembuskan pelan lewat mulut.',
          '2. Jalan di tempat pelan-pelan sambil mengayun kedua tangan dengan santai delapan hitungan.',
          '3. Angkat kedua tangan pelan ke atas kepala sambil tarik napas, lalu turunkan perlahan sambil buang napas.',
          '4. Rentangkan tangan ke samping kanan dan kiri, lalu tepuk tangan di depan dada delapan kali dengan gembira.',
          '5. Pendinginan: Lemaskan bahu, goyangkan kaki pelan, dan akhiri dengan senyum sehat.'
        ],
        langkahDetail: [
          {
            animKey: 'senam_napas',
            judulLangkah: 'Pemanasan: Tarik Napas Dalam',
            hitungan: '4 Detik Tarik • 4 Detik Hembus',
            layarTeks: 'Duduk atau berdiri tegak. Tarik napas dalam lewat hidung, lalu hembuskan pelan lewat mulut.',
            narasi: 'Selamat datang di Senam Bugar Lansia. Bapak dan Ibu boleh berdiri atau duduk tegak di kursi yang kokoh. Kita mulai pemanasan. Tarik napas dalam lewat hidung... satu, dua, tiga, empat. Hembuskan pelan lewat mulut... satu, dua, tiga, empat. Rasakan badan lebih tenang.',
            audioUrl: 'assets/audio/edu/edu_v1_0.mp3',
            audioDur: 26.23,
            jedaDetik: 5
          },
          {
            animKey: 'senam_jalan',
            judulLangkah: 'Jalan di Tempat Pelan-Pelan',
            hitungan: '8 Hitungan Santai',
            layarTeks: 'Jalan di tempat dengan langkah ringan sambil mengayunkan kedua tangan pelan-pelan.',
            narasi: 'Langkah kedua, jalan di tempat pelan-pelan. Angkat kaki kanan dan kiri bergantian secara ringan saja, sambil mengayunkan kedua tangan mengikuti irama. Satu, dua, tiga, empat, lima, enam, tujuh, delapan. Jika terasa lelah, Bapak dan Ibu boleh duduk.',
            audioUrl: 'assets/audio/edu/edu_v1_1.mp3',
            audioDur: 24.72,
            jedaDetik: 5
          },
          {
            animKey: 'senam_angkat',
            judulLangkah: 'Angkat Tangan ke Atas Kepala',
            hitungan: 'Ulangi 4 Kali Pelan',
            layarTeks: 'Angkat kedua tangan ke atas sambil tarik napas, lalu turunkan perlahan sambil buang napas.',
            narasi: 'Langkah ketiga, peregangan dada dan lengan. Angkat kedua tangan pelan-pelan ke atas sambil menarik napas... lalu turunkan perlahan ke samping badan sambil membuang napas. Gerakan ini membantu paru-paru lebih lega dan bahu tidak kaku.',
            audioUrl: 'assets/audio/edu/edu_v1_2.mp3',
            audioDur: 18.50,
            jedaDetik: 5
          },
          {
            animKey: 'senam_tepuk',
            judulLangkah: 'Rentang & Tepuk Tangan Gembira',
            hitungan: '8 Kali Tepuk Tangan',
            layarTeks: 'Rentangkan tangan ke samping kanan dan kiri, lalu tepuk tangan di depan dada dengan gembira.',
            narasi: 'Langkah keempat, rentang dan tepuk tangan. Buka kedua tangan lebar ke samping... lalu bawa ke depan dada dan tepuk tangan dengan semangat. Buka... tepuk! Buka... tepuk! Lakukan delapan kali sambil tersenyum gembira.',
            audioUrl: 'assets/audio/edu/edu_v1_3.mp3',
            audioDur: 18.65,
            jedaDetik: 5
          },
          {
            animKey: 'senam_pendinginan',
            judulLangkah: 'Pendinginan & Senyum Sehat',
            hitungan: 'Istirahat & Minum Air Putih',
            layarTeks: 'Lemaskan kedua bahu, goyangkan kaki pelan, dan akhiri latihan dengan senyum sehat.',
            narasi: 'Langkah kelima, pendinginan. Lemaskan kedua bahu, goyangkan kaki kanan dan kiri pelan-pelan, lalu tarik napas lembut sekali lagi. Hebat sekali Bapak dan Ibu! Jangan lupa minum segelas air putih setelah senam ya.',
            audioUrl: 'assets/audio/edu/edu_v1_4.mp3',
            audioDur: 18.22,
            jedaDetik: 4
          }
        ]
      },
      {
        id: 'edu_v2',
        tipe: 'video',
        judul: 'Menjaga Tekanan Darah Tetap Normal (Kemenkes RI)',
        kategori: 'Tekanan Darah',
        durasi: '01:37',
        deskripsi: 'Panduan mudah dan jelas untuk mengontrol darah tinggi dengan mengurangi garam, rutin minum obat, dan menjaga ketenangan.',
        sumber: 'builtin',
        urlOrPreset: 'edukasi_hipertensi',
        audioSelesaiUrl: 'assets/audio/edu/selesai.mp3',
        panduanTeks: [
          '1. Periksa tekanan darah secara rutin di Posbindu dan minum obat sesuai anjuran petugas kesehatan.',
          '2. Kurangi makanan asin seperti ikan asin, acar, dan mi instan. Garam cukup satu sendok teh per hari.',
          '3. Perbanyak makan buah pisang, pepaya, dan sayur hijau segar setiap hari.',
          '4. Luangkan waktu lima belas menit setiap hari untuk duduk santai, tarik napas pelan, dan beristirahat cukup.'
        ],
        langkahDetail: [
          {
            animKey: 'ht_periksa',
            judulLangkah: 'Rutin Cek Tensi & Minum Obat',
            hitungan: 'Patuhi Jadwal Obat',
            layarTeks: 'Periksa tekanan darah secara rutin dan minum obat setiap hari sesuai anjuran petugas.',
            narasi: 'Bapak dan Ibu, mari kita jaga tekanan darah agar tetap normal dan jantung tetap sehat. Pertama, periksakan tekanan darah secara rutin di Posbindu atau Puskesmas. Bila mendapat obat darah tinggi dari dokter, minumlah teratur setiap hari meskipun badan sudah terasa enak.',
            audioUrl: 'assets/audio/edu/edu_v2_0.mp3',
            audioDur: 22.32,
            jedaDetik: 5
          },
          {
            animKey: 'ht_garam',
            judulLangkah: 'Batasi Garam Maksimal 1 Sendok Teh',
            hitungan: 'Maksimal 1 Sdt / Hari',
            layarTeks: 'Garam cukup 1 sendok teh sehari. Kurangi ikan asin, kerupuk asin, acar, dan mi instan.',
            narasi: 'Kedua, kurangi rasa asin pada makanan. Dalam satu hari, batas garam cukup satu sendok teh kecil saja. Sebaiknya hindari makanan yang terlalu asin seperti ikan asin, mi instan, acar, dan camilan gurih kemasan agar tensi tidak cepat naik.',
            audioUrl: 'assets/audio/edu/edu_v2_1.mp3',
            audioDur: 21.26,
            jedaDetik: 5
          },
          {
            animKey: 'ht_buah',
            judulLangkah: 'Perbanyak Buah & Sayur Segar',
            hitungan: 'Setiap Hari',
            layarTeks: 'Makan buah pisang, pepaya, semangka, dan sayur hijau segar untuk membantu menjaga tensi.',
            narasi: 'Ketiga, perbanyak makan sayur hijau segar dan buah-buahan seperti pisang dan pepaya setiap hari. Sayur dan buah membantu pembuluh darah tetap lentur dan menjaga tekanan darah tetap stabil.',
            audioUrl: 'assets/audio/edu/edu_v2_2.mp3',
            audioDur: 15.53,
            jedaDetik: 5
          },
          {
            animKey: 'ht_tenang',
            judulLangkah: 'Hati Tenang & Tidur Cukup',
            hitungan: '15 Menit Santai / Hari',
            layarTeks: 'Luangkan 15 menit sehari untuk duduk santai, tarik napas pelan, dan tidur malam yang cukup.',
            narasi: 'Keempat, jaga ketenangan pikiran. Luangkan waktu lima belas menit setiap hari untuk duduk santai, menarik napas pelan, beribadah, atau mendengarkan musik tenang. Tidur malam yang cukup juga membuat tekanan darah lebih terkendali.',
            audioUrl: 'assets/audio/edu/edu_v2_3.mp3',
            audioDur: 18.70,
            jedaDetik: 4
          }
        ]
      },
      {
        id: 'edu_v3',
        tipe: 'video',
        judul: 'Pola Makan Sehat Isi Piringku Lansia (Kemenkes RI)',
        kategori: 'Makan Sehat',
        durasi: '01:35',
        deskripsi: 'Panduan mengatur isi piring makan setiap hari agar gula darah, kolesterol, dan asam urat tetap aman.',
        sumber: 'builtin',
        urlOrPreset: 'gizi_lansia',
        audioSelesaiUrl: 'assets/audio/edu/selesai.mp3',
        panduanTeks: [
          '1. Isi setengah piring dengan sayur hijau atau sayur bening serta buah segar yang tidak terlalu manis.',
          '2. Isi seperempat piring dengan nasi secukupnya, nasi merah, atau ubi rebus.',
          '3. Isi seperempat piring dengan lauk sehat seperti ikan kukus, tahu, tempe, atau telur rebus.',
          '4. Kurangi gorengan, santan kental, jeroan, dan teh manis; minum air putih enam sampai delapan gelas sehari.'
        ],
        langkahDetail: [
          {
            animKey: 'gizi_sayur_buah',
            judulLangkah: 'Setengah Piring: Sayur & Buah',
            hitungan: '1/2 Bagian Piring',
            layarTeks: 'Isi setengah piring dengan sayur bening, sayur hijau, dan buah segar yang tidak terlalu manis.',
            narasi: 'Bapak dan Ibu, mari mengenal panduan Isi Piringku agar gula darah, kolesterol, dan asam urat tetap terjaga. Pertama, isi setengah bagian piring makan kita dengan sayuran segar seperti bayam atau capcay, ditambah potongan buah segar seperti pepaya atau apel.',
            audioUrl: 'assets/audio/edu/edu_v3_0.mp3',
            audioDur: 22.20,
            jedaDetik: 5
          },
          {
            animKey: 'gizi_karbo',
            judulLangkah: 'Seperempat Piring: Makanan Pokok',
            hitungan: '1/4 Bagian Piring',
            layarTeks: 'Isi seperempat piring dengan nasi secukupnya, nasi merah, jagung, atau ubi rebus.',
            narasi: 'Kedua, isi seperempat piring dengan makanan pokok sumber tenaga. Cukup satu porsi kecil nasi putih, atau lebih baik lagi nasi merah, kentang rebus, dan ubi rebus agar gula darah tidak melonjak.',
            audioUrl: 'assets/audio/edu/edu_v3_1.mp3',
            audioDur: 15.74,
            jedaDetik: 5
          },
          {
            animKey: 'gizi_lauk',
            judulLangkah: 'Seperempat Piring: Lauk Sehat',
            hitungan: '1/4 Bagian Piring',
            layarTeks: 'Isi seperempat piring dengan ikan kukus, tahu, tempe, atau telur rebus tanpa banyak minyak.',
            narasi: 'Ketiga, isi seperempat piring sisanya dengan lauk sehat pembangun otot, seperti ikan kukus atau pepes, tahu, tempe, dan putih telur rebus. Hindari jeroan seperti hati, ampela, dan usus agar asam urat dan kolesterol tetap aman.',
            audioUrl: 'assets/audio/edu/edu_v3_2.mp3',
            audioDur: 20.74,
            jedaDetik: 5
          },
          {
            animKey: 'gizi_air',
            judulLangkah: 'Air Putih 6–8 Gelas & Kurangi Gorengan',
            hitungan: '6–8 Gelas Air / Hari',
            layarTeks: 'Minum air putih 6 sampai 8 gelas sehari. Kurangi gorengan, santan kental, dan minuman manis.',
            narasi: 'Keempat, biasakan minum air putih enam sampai delapan gelas sehari sedikit demi sedikit. Kurangi gorengan, santan kental, dan teh manis agar tubuh selalu segar, pencernaan lancar, dan jantung tetap sehat.',
            audioUrl: 'assets/audio/edu/edu_v3_3.mp3',
            audioDur: 17.62,
            jedaDetik: 4
          }
        ]
      },
      {
        id: 'edu_v4',
        tipe: 'video',
        judul: 'Cara Aman di Rumah Agar Tidak Mudah Jatuh',
        kategori: 'Keamanan Rumah',
        durasi: '01:26',
        deskripsi: 'Langkah praktis menjaga kamar mandi, lampu, dan lantai rumah tetap aman untuk lansia.',
        sumber: 'builtin',
        urlOrPreset: 'cegah_jatuh',
        audioSelesaiUrl: 'assets/audio/edu/selesai.mp3',
        panduanTeks: [
          '1. Pasang keset karet yang tidak licin dan pasang pegangan tangan di dinding kamar mandi.',
          '2. Nyalakan lampu yang terang di kamar tidur dan lorong menuju kamar mandi saat malam hari.',
          '3. Rapikan kabel atau barang di lantai agar jalan selalu lapang dan tidak tersandung.',
          '4. Pakai sandal rumah yang alasnya kesat, dan saat bangun tidur duduk sebentar sebelum berdiri.'
        ],
        langkahDetail: [
          {
            animKey: 'aman_mandi',
            judulLangkah: 'Kamar Mandi Aman & Anti-Licin',
            hitungan: 'Cegah Terpeleset',
            layarTeks: 'Pasang keset karet anti-licin dan pegangan tangan yang kuat di dinding kamar mandi.',
            narasi: 'Bapak dan Ibu, menjaga keselamatan di rumah sangat penting supaya tidak mudah terpeleset atau jatuh. Pertama, di kamar mandi, gunakan keset karet yang tidak licin dan pasang pegangan tangan di dinding agar mudah berpegangan saat berdiri.',
            audioUrl: 'assets/audio/edu/edu_v4_0.mp3',
            audioDur: 18.74,
            jedaDetik: 5
          },
          {
            animKey: 'aman_lampu',
            judulLangkah: 'Lampu Terang di Malam Hari',
            hitungan: 'Penerangan Cukup',
            layarTeks: 'Nyalakan lampu terang di kamar tidur dan lorong menuju kamar mandi saat malam hari.',
            narasi: 'Kedua, pastikan penerangan rumah selalu terang. Nyalakan lampu kamar atau lampu lorong menuju kamar mandi saat malam hari, sehingga jalan terlihat jelas dan aman ketika bangun di malam hari.',
            audioUrl: 'assets/audio/edu/edu_v4_1.mp3',
            audioDur: 14.98,
            jedaDetik: 5
          },
          {
            animKey: 'aman_lantai',
            judulLangkah: 'Lantai Rapi Tanpa Kabel & Barang',
            hitungan: 'Jalur Jalan Lapang',
            layarTeks: 'Singkirkan kabel listrik, karpet terlipat, atau barang di lantai agar tidak tersandung.',
            narasi: 'Ketiga, perhatikan jalur berjalan di dalam rumah. Rapikan kabel listrik, mainan, atau ujung karpet yang terlipat agar tidak membuat kaki tersandung saat berjalan.',
            audioUrl: 'assets/audio/edu/edu_v4_2.mp3',
            audioDur: 13.58,
            jedaDetik: 5
          },
          {
            animKey: 'aman_berdiri',
            judulLangkah: 'Sandal Kesat & Bangun Pelan',
            hitungan: 'Duduk Dulu 30 Detik',
            layarTeks: 'Pakai sandal beralas kesat. Saat bangun tidur, duduklah sebentar di tepi ranjang sebelum berdiri.',
            narasi: 'Keempat, gunakan sandal rumah yang alasnya kesat dan pas di kaki. Dan yang paling penting, saat bangun dari tidur atau dari duduk lama, duduklah sebentar sekitar setengah menit sebelum berdiri, supaya kepala tidak terasa pusing atau berkunang-kunang.',
            audioUrl: 'assets/audio/edu/edu_v4_3.mp3',
            audioDur: 19.78,
            jedaDetik: 4
          }
        ]
      },
      {
        id: 'edu_m1',
        tipe: 'musik',
        judul: 'Alunan Pentatonik Nusantara Tenang',
        kategori: 'Musik Relaksasi',
        durasi: 'Kontinu',
        deskripsi: 'Melodi pentatonik lembut yang membantu menurunkan ketegangan dan menenangkan detak jantung.',
        sumber: 'builtin',
        urlOrPreset: 'pentatonik',
        panduanTeks: ['Duduk bersandar nyaman, pejamkan mata sejenak, dan nikmati alunan nada lembut.']
      },
      {
        id: 'edu_m2',
        tipe: 'musik',
        judul: 'Suara Ombak & Angin Pantai Sore',
        kategori: 'Terapi Alam',
        durasi: 'Kontinu',
        deskripsi: 'Suara alam menenangkan untuk membantu mengatasi sulit tidur dan rasa cemas.',
        sumber: 'builtin',
        urlOrPreset: 'ombak',
        panduanTeks: ['Cocok diputar menjelang istirahat siang atau sebelum tidur malam.']
      },
      {
        id: 'edu_m3',
        tipe: 'musik',
        judul: 'Harmoni Piano & Pad Tidur Nyenyak',
        kategori: 'Relaksasi Tidur',
        durasi: 'Kontinu',
        deskripsi: 'Akord hangat berfrekuensi rendah yang mendukung kualitas tidur lebih nyenyak.',
        sumber: 'builtin',
        urlOrPreset: 'harmoni',
        panduanTeks: ['Atur volume secukupnya dan atur pengatur waktu tidur bila diperlukan.']
      },
      {
        id: 'edu_m4',
        tipe: 'musik',
        judul: 'Panduan Irama Napas Relaksasi 4-7-8',
        kategori: 'Terapi Pernapasan',
        durasi: 'Kontinu',
        deskripsi: 'Nada penuntun lembut untuk latihan pernapasan perlahan guna menstabilkan tekanan darah.',
        sumber: 'builtin',
        urlOrPreset: 'napas',
        panduanTeks: ['Tarik napas saat nada naik, tahan sebentar, lalu hembuskan perlahan saat nada turun.']
      }
    ];

    const cognitiveScores = [
      { id: 'cog_1', lansiaId: 'lns_1', gameType: 'memory', level: 'Santai', skor: 90, akurasi: 88, durasiDetik: 42, tanggal: addDaysISO(-2) },
      { id: 'cog_2', lansiaId: 'lns_1', gameType: 'math', level: 'Santai', skor: 100, akurasi: 100, durasiDetik: 35, tanggal: addDaysISO(-1) },
      { id: 'cog_3', lansiaId: 'lns_2', gameType: 'picture', level: 'Santai', skor: 80, akurasi: 80, durasiDetik: 48, tanggal: addDaysISO(-1) }
    ];

    const foodLogs = [
      {
        id: `food_lns_1_${todayISO()}`,
        lansiaId: 'lns_1',
        tanggal: todayISO(),
        items: [
          { id: 'fi_1', waktu: 'Pagi', catalogId: 'nasi_merah', nama: 'Nasi Merah / Ubi / Oatmeal', kategori: 'karbo', tag: 'sehat' },
          { id: 'fi_2', waktu: 'Pagi', catalogId: 'lauk_sehat', nama: 'Telur Rebus & Tempe Kukus', kategori: 'protein', tag: 'sehat' },
          { id: 'fi_3', waktu: 'Siang', catalogId: 'sayur_hijau', nama: 'Sayur Bayam Bening', kategori: 'sayur', tag: 'sehat' },
          { id: 'fi_4', waktu: 'Siang', catalogId: 'buah_segar', nama: 'Pepaya Potong', kategori: 'buah', tag: 'sehat' }
        ]
      }
    ];

    const homeSafety = [
      {
        id: 'hs_lns_1',
        lansiaId: 'lns_1',
        tanggal: addDaysISO(-1),
        checklist: {
          km_keset: true,
          km_pegangan: false,
          km_kering: true,
          kt_jalur: true,
          kt_kasur: true,
          kt_alas: true,
          pc_terang: true,
          pc_malam: true,
          pc_tangga: false,
          dp_kompor: true,
          dp_obat: true,
          dp_darurat: true
        }
      }
    ];

    return {
      users_petugas: petugas,
      lansia_profiles: lansia,
      pemeriksaan,
      jadwal_posbindu: jadwal,
      tindak_lanjut: tindakLanjut,
      medications,
      self_care_logs: selfCareLogs,
      edukasi_media: edukasiMedia,
      cognitive_scores: cognitiveScores,
      food_logs: foodLogs,
      home_safety: homeSafety
    };
  }

  async function ensureSupplementalSeed() {
    const data = await buildSeedData();
    const builtinEdu = data.edukasi_media.filter((e) => e.sumber === 'builtin');
    if (builtinEdu.length > 0) {
      await NS.db.putMany('edukasi_media', builtinEdu);
    }
    const existingFood = await NS.db.getAll('food_logs');
    if (existingFood.length === 0 && data.food_logs.length > 0) {
      await NS.db.putMany('food_logs', data.food_logs);
    }
    const existingSafety = await NS.db.getAll('home_safety');
    if (existingSafety.length === 0 && data.home_safety.length > 0) {
      await NS.db.putMany('home_safety', data.home_safety);
    }
  }

  async function ensureSeeded() {
    const existingPetugas = await NS.db.getAll('users_petugas');
    if (existingPetugas.length > 0) {
      await ensureSupplementalSeed();
      return false;
    }
    const data = await buildSeedData();
    for (const [store, rows] of Object.entries(data)) {
      if (rows.length > 0) {
        await NS.db.putMany(store, rows);
      }
    }
    return true;
  }

  async function resetDemoData() {
    await NS.db.clearAll();
    const data = await buildSeedData();
    for (const [store, rows] of Object.entries(data)) {
      if (rows.length > 0) {
        await NS.db.putMany(store, rows);
      }
    }
  }

  NS.seed = {
    ensureSeeded,
    resetDemoData
  };
})();
