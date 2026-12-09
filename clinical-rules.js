(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  const STATUS_RANK = { hijau: 0, kuning: 1, merah: 2 };
  const STATUS_LABEL = {
    hijau: 'Normal / Baik',
    kuning: 'Waspada',
    merah: 'Risiko Tinggi'
  };

  function calcImt(bb, tbCm) {
    const w = Number(bb);
    const h = Number(tbCm);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    const hm = h / 100;
    return Number((w / (hm * hm)).toFixed(1));
  }

  function classifyBP(sistolik, diastolik) {
    const s = Number(sistolik);
    const d = Number(diastolik);
    if (!Number.isFinite(s) || !Number.isFinite(d) || s <= 0 || d <= 0) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Belum diperiksa.' };
    }
    if (s >= 140 || d >= 90) {
      return {
        status: 'merah',
        label: 'Hipertensi',
        elderlyText: `Tekanan darah ${s}/${d} mmHg tergolong tinggi. Perlu istirahat, kurangi garam, dan konsultasi ke petugas/Puskesmas.`
      };
    }
    if ((s >= 130 && s <= 139) || (d >= 80 && d <= 89)) {
      return {
        status: 'kuning',
        label: 'Pra-Hipertensi',
        elderlyText: `Tekanan darah ${s}/${d} mmHg agak meningkat. Jaga pola makan rendah garam dan rutin cek ulang.`
      };
    }
    if (s < 90 || d < 60) {
      return {
        status: 'kuning',
        label: 'Tekanan Rendah',
        elderlyText: `Tekanan darah ${s}/${d} mmHg agak rendah. Perbanyak minum air putih dan jangan berdiri terburu-buru.`
      };
    }
    return {
      status: 'hijau',
      label: 'Normal',
      elderlyText: `Tekanan darah ${s}/${d} mmHg berada pada kondisi baik dan normal.`
    };
  }

  function classifyIMT(imt) {
    if (imt === null || !Number.isFinite(imt)) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Berat dan tinggi badan belum lengkap.' };
    }
    if (imt >= 27.0) {
      return {
        status: 'merah',
        label: 'Obesitas',
        elderlyText: `IMT ${imt} menunjukkan berat badan berlebih (obesitas). Perbanyak sayur dan aktivitas fisik ringan.`
      };
    }
    if (imt >= 25.0) {
      return {
        status: 'kuning',
        label: 'Gemuk Ringan',
        elderlyText: `IMT ${imt} sedikit di atas ideal. Jaga porsi makan dan lakukan jalan santai rutin.`
      };
    }
    if (imt < 18.5) {
      return {
        status: 'kuning',
        label: 'Berat Kurang',
        elderlyText: `IMT ${imt} tergolong kurus. Pastikan asupan gizi dan protein harian tercukupi.`
      };
    }
    return {
      status: 'hijau',
      label: 'Ideal',
      elderlyText: `IMT ${imt} berada di rentang berat badan ideal.`
    };
  }

  function classifyGula(val, jenis = 'GDS') {
    const g = Number(val);
    if (!Number.isFinite(g) || g <= 0) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Gula darah belum diperiksa.' };
    }
    if (jenis === 'GDP') {
      if (g >= 126) {
        return {
          status: 'merah',
          label: 'Diabetes / Tinggi (GDP)',
          elderlyText: `Gula darah puasa ${g} mg/dL tergolong tinggi. Perlu kontrol makanan manis/nasi berlebih dan pemeriksaan lanjutan.`
        };
      }
      if (g >= 100) {
        return {
          status: 'kuning',
          label: 'Pra-Diabetes (GDP)',
          elderlyText: `Gula darah puasa ${g} mg/dL perlu diwaspadai. Kurangi minuman manis dan perbanyak serat.`
        };
      }
      return {
        status: 'hijau',
        label: 'Normal (GDP)',
        elderlyText: `Gula darah puasa ${g} mg/dL dalam batas normal.`
      };
    }

    // GDS (Sewaktu)
    if (g >= 200) {
      return {
        status: 'merah',
        label: 'Tinggi (GDS)',
        elderlyText: `Gula darah sewaktu ${g} mg/dL tergolong tinggi. Segera konsultasi petugas dan hindari makanan/minuman manis.`
      };
    }
    if (g >= 140) {
      return {
        status: 'kuning',
        label: 'Waspada (GDS)',
        elderlyText: `Gula darah sewaktu ${g} mg/dL agak tinggi. Jaga pola makan dan cek ulang bulan depan.`
      };
    }
    return {
      status: 'hijau',
      label: 'Normal (GDS)',
      elderlyText: `Gula darah sewaktu ${g} mg/dL dalam batas aman.`
    };
  }

  function classifyAsamUrat(val, jenisKelamin = 'L') {
    const au = Number(val);
    if (!Number.isFinite(au) || au <= 0) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Asam urat belum diperiksa.' };
    }
    const maxNormal = jenisKelamin === 'P' ? 6.0 : 7.0;
    const warnLimit = jenisKelamin === 'P' ? 7.0 : 8.0;
    const minNormal = jenisKelamin === 'P' ? 2.6 : 3.5;

    if (au > warnLimit) {
      return {
        status: 'merah',
        label: 'Asam Urat Tinggi',
        elderlyText: `Asam urat ${au} mg/dL tinggi. Hindari jeroan, emping/melinjo, kacang berlebih, dan perbanyak air putih.`
      };
    }
    if (au > maxNormal || au < minNormal) {
      return {
        status: 'kuning',
        label: 'Waspada Asam Urat',
        elderlyText: `Asam urat ${au} mg/dL sedikit di luar batas nyaman. Batasi makanan tinggi purin dan cukup minum air.`
      };
    }
    return {
      status: 'hijau',
      label: 'Normal',
      elderlyText: `Asam urat ${au} mg/dL dalam batas normal.`
    };
  }

  function classifyKolesterol(val) {
    const k = Number(val);
    if (!Number.isFinite(k) || k <= 0) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Kolesterol belum diperiksa.' };
    }
    if (k >= 240) {
      return {
        status: 'merah',
        label: 'Kolesterol Tinggi',
        elderlyText: `Kolesterol ${k} mg/dL tinggi. Hindari gorengan, santan kental, dan daging berlemak serta periksa lanjutan.`
      };
    }
    if (k >= 200) {
      return {
        status: 'kuning',
        label: 'Batas Tinggi',
        elderlyText: `Kolesterol ${k} mg/dL mendekati tinggi. Pilih makanan rebus/kukus dan jalan kaki teratur.`
      };
    }
    return {
      status: 'hijau',
      label: 'Normal',
      elderlyText: `Kolesterol total ${k} mg/dL dalam kondisi baik.`
    };
  }

  function classifySpO2(val) {
    const o = Number(val);
    if (!Number.isFinite(o) || o <= 0) return { status: 'hijau', label: 'Belum Diisi' };
    if (o < 92) return { status: 'merah', label: 'Hipoksemia' };
    if (o < 95) return { status: 'kuning', label: 'Perlu Observasi' };
    return { status: 'hijau', label: 'Normal' };
  }

  function classifyLingkarPerut(val, jenisKelamin = 'L') {
    const lp = Number(val);
    if (!Number.isFinite(lp) || lp <= 0) {
      return { status: 'hijau', label: 'Belum Diisi', elderlyText: 'Lingkar perut belum diukur.' };
    }
    const limit = jenisKelamin === 'P' ? 80 : 90;
    if (lp >= limit) {
      return {
        status: 'kuning',
        label: 'Obesitas Sentral',
        elderlyText: `Lingkar perut ${lp} cm melebihi batas anjuran Kemenkes (< ${limit} cm). Perbanyak sayur, kurangi gorengan/manis, dan lakukan senam rutin.`
      };
    }
    return {
      status: 'hijau',
      label: 'Normal',
      elderlyText: `Lingkar perut ${lp} cm berada dalam batas aman (< ${limit} cm).`
    };
  }

  const SKILAS_DOMAINS = [
    { key: 'kognitif', label: 'Penurunan Kognitif (Orientasi & 3 Kata)' },
    { key: 'mobilisasi', label: 'Keterbatasan Mobilisasi (Tes Bangkit Kursi)' },
    { key: 'malnutrisi', label: 'Risiko Malnutrisi / Nafsu Makan Turun' },
    { key: 'penglihatan', label: 'Gangguan Penglihatan' },
    { key: 'pendengaran', label: 'Gangguan Pendengaran' },
    { key: 'depresi', label: 'Gejala Depresi / Sedih Berkepanjangan (GDS-4)' }
  ];

  function classifyAKS(aksLevel) {
    const map = {
      mandiri: { status: 'hijau', label: 'Mandiri (AKS A)', kategori: 'A', desc: 'Mampu melakukan aktivitas harian secara mandiri.' },
      ringan: { status: 'kuning', label: 'Ketergantungan Ringan (AKS B)', kategori: 'B', desc: 'Memerlukan sedikit bantuan pada aktivitas tertentu.' },
      sedang: { status: 'kuning', label: 'Ketergantungan Sedang (AKS B)', kategori: 'B', desc: 'Memerlukan pendampingan keluarga secara rutin.' },
      berat: { status: 'merah', label: 'Ketergantungan Berat (AKS C)', kategori: 'C', desc: 'Perlu pendampingan intensif & kunjungan rumah petugas.' },
      total: { status: 'merah', label: 'Ketergantungan Total (AKS C)', kategori: 'C', desc: 'Memerlukan perawatan jangka panjang & rujukan Puskesmas.' }
    };
    return map[aksLevel] || map.mandiri;
  }

  function evaluateKemenkesScreening(skrining = {}) {
    const skil = skrining.skilas || {};
    const positifList = SKILAS_DOMAINS.filter((d) => Boolean(skil[d.key]));
    const aksRes = classifyAKS(skrining.aksLevel || 'mandiri');

    let status = aksRes.status;
    if (positifList.length >= 2 && STATUS_RANK[status] < STATUS_RANK.merah) {
      status = 'merah';
    } else if (positifList.length === 1 && STATUS_RANK[status] < STATUS_RANK.kuning) {
      status = 'kuning';
    }

    const label = positifList.length === 0 && aksRes.kategori === 'A'
      ? 'Skrining Kemenkes Baik'
      : positifList.length >= 2 || aksRes.kategori === 'C'
        ? `Perlu Rujukan P3G (${positifList.length} Temuan SKILAS)`
        : `Pemantauan SKILAS (${positifList.length} Temuan)`;

    return {
      status,
      label,
      positifCount: positifList.length,
      positifDomains: positifList.map((d) => d.label),
      aks: aksRes
    };
  }

  function evaluateExam(examInput, jenisKelamin = 'L') {
    const ttv = examInput.ttv || {};
    const antro = examInput.antropometri || {};
    const lab = examInput.lab || {};

    const imt = antro.imt !== undefined && antro.imt !== null
      ? Number(antro.imt)
      : calcImt(antro.bb, antro.tb);

    const bp = classifyBP(ttv.sistolik, ttv.diastolik);
    const imtRes = classifyIMT(imt);
    const lingkarPerutRes = classifyLingkarPerut(antro.lingkarPerut, jenisKelamin);
    const gula = classifyGula(lab.gulaDarah, lab.jenisGula || 'GDS');
    const asamUrat = classifyAsamUrat(lab.asamUrat, jenisKelamin);
    const kolesterol = classifyKolesterol(lab.kolesterol);
    const spo2 = classifySpO2(ttv.spo2);
    const kemenkes = examInput.skriningKemenkes
      ? evaluateKemenkesScreening(examInput.skriningKemenkes)
      : null;

    const statusList = [
      bp.status, imtRes.status, lingkarPerutRes.status,
      gula.status, asamUrat.status, kolesterol.status, spo2.status,
      kemenkes ? kemenkes.status : 'hijau'
    ];
    let overallStatus = 'hijau';
    for (const s of statusList) {
      if (STATUS_RANK[s] > STATUS_RANK[overallStatus]) {
        overallStatus = s;
      }
    }

    const temuan = [];
    const anjuranDiet = [];

    if (bp.status !== 'hijau') {
      temuan.push(`Tekanan Darah (${bp.label})`);
      anjuranDiet.push('Kurangi garam/makanan asin (< 1 sdt per hari) dan kelola stres.');
    }
    if (gula.status !== 'hijau') {
      temuan.push(`Gula Darah (${gula.label})`);
      anjuranDiet.push('Batasi gula pasir, kue manis, dan atur porsi karbohidrat.');
    }
    if (asamUrat.status !== 'hijau') {
      temuan.push(`Asam Urat (${asamUrat.label})`);
      anjuranDiet.push('Hindari jeroan, emping, kaldu daging pekat; minum 7-8 gelas air/hari.');
    }
    if (kolesterol.status !== 'hijau') {
      temuan.push(`Kolesterol (${kolesterol.label})`);
      anjuranDiet.push('Kurangi gorengan, kulit ayam, dan santan kental; konsumsi buah & sayur.');
    }
    if (imtRes.status !== 'hijau' || lingkarPerutRes.status !== 'hijau') {
      if (imtRes.status !== 'hijau') temuan.push(`IMT (${imtRes.label})`);
      if (lingkarPerutRes.status !== 'hijau') temuan.push('Lingkar Perut (Obesitas Sentral)');
      anjuranDiet.push('Lakukan latihan ROM / senam lansia ringan teratur 20-30 menit setiap hari.');
    }
    if (kemenkes && kemenkes.status !== 'hijau') {
      temuan.push(`SKILAS/AKS (${kemenkes.label})`);
      anjuranDiet.push('Lakukan stimulasi kognitif, latihan keseimbangan, dan pendampingan keluarga sesuai arahan Puskesmas.');
    }
    if (anjuranDiet.length === 0) {
      anjuranDiet.push('Pertahankan pola makan gizi seimbang Isi Piringku, minum air cukup, dan rutin hadir di Posbindu.');
    }

    const ringkasanKlinis = temuan.length > 0
      ? `Terdeteksi perhatian pada: ${temuan.join(', ')}.`
      : 'Seluruh parameter TTV, metabolik, dan skrining Kemenkes berada pada batas normal.';

    const rekomendasiTindakLanjut = overallStatus === 'merah'
      ? {
          perluTindakLanjut: true,
          prioritas: 'tinggi',
          jenis: 'rujukan',
          judul: `Tindak Lanjut Risiko Tinggi: ${temuan.join(', ')}`,
          deskripsi: `${ringkasanKlinis} Disarankan rujukan/konsultasi ke Puskesmas atau kunjungan rumah oleh kader.`
        }
      : overallStatus === 'kuning'
        ? {
            perluTindakLanjut: true,
            prioritas: 'sedang',
            jenis: 'edukasi',
            judul: `Pemantauan & Edukasi: ${temuan.join(', ')}`,
            deskripsi: `${ringkasanKlinis} Berikan edukasi diet sehat dan jadwalkan evaluasi ulang bulan berikutnya.`
          }
        : {
            perluTindakLanjut: false,
            prioritas: 'sedang',
            jenis: 'kontrol_ulang',
            judul: 'Kontrol Rutin Posbindu',
            deskripsi: 'Pertahankan gaya hidup sehat dan lakukan skrining rutin bulan depan.'
          };

    return {
      imt,
      overallStatus,
      overallLabel: STATUS_LABEL[overallStatus],
      statusPerParam: {
        tekananDarah: bp,
        imt: imtRes,
        lingkarPerut: lingkarPerutRes,
        gulaDarah: gula,
        asamUrat,
        kolesterol,
        spo2
      },
      kemenkes,
      ringkasanKlinis,
      anjuranDiet,
      rekomendasiTindakLanjut
    };
  }

  const FOOD_CATALOG = [
    { id: 'nasi_merah', nama: 'Nasi Merah / Ubi / Oatmeal', kategori: 'karbo', tag: 'sehat', skor: 14, info: 'Karbohidrat berserat baik untuk gula darah.' },
    { id: 'nasi_putih', nama: 'Nasi Putih Porsi Sedang', kategori: 'karbo', tag: 'netral', skor: 8, info: 'Cukup energi, padukan dengan sayur.' },
    { id: 'sayur_hijau', nama: 'Sayur Bayam / Brokoli / Sop Sayur', kategori: 'sayur', tag: 'sehat', skor: 20, info: 'Kaya serat, vitamin & mineral sesuai Isi Piringku.' },
    { id: 'buah_segar', nama: 'Buah Pepaya / Pisang / Apel', kategori: 'buah', tag: 'sehat', skor: 18, info: 'Sumber serat & kalium alami.' },
    { id: 'lauk_sehat', nama: 'Ikan Kukus / Tempe / Tahu / Telur Rebus', kategori: 'protein', tag: 'sehat', skor: 20, info: 'Protein rendah lemak jenuh untuk massa otot lansia.' },
    { id: 'air_putih', nama: 'Air Putih / Teh Tawar Hangat', kategori: 'minum', tag: 'sehat', skor: 12, info: 'Membantu hidrasi dan fungsi ginjal.' },
    { id: 'gorengan', nama: 'Gorengan / Kerupuk / Kulit Ayam', kategori: 'lemak', tag: 'kurang', skor: -18, warnKey: 'kolesterol', info: 'Tinggi lemak jenuh, dapat menaikkan kolesterol.' },
    { id: 'santan_kental', nama: 'Gulai / Rendang / Santan Kental', kategori: 'lemak', tag: 'kurang', skor: -16, warnKey: 'kolesterol', info: 'Perlu dibatasi untuk menjaga jantung & kolesterol.' },
    { id: 'makanan_asin', nama: 'Ikan Asin / Acar Asin / Mi Instan', kategori: 'natrium', tag: 'kurang', skor: -20, warnKey: 'hipertensi', info: 'Tinggi natrium/garam, berisiko menaikkan tekanan darah.' },
    { id: 'minuman_manis', nama: 'Teh Manis / Sirup / Kue Manis', kategori: 'gula', tag: 'kurang', skor: -18, warnKey: 'gula', info: 'Gula tambahan cepat menaikkan gula darah.' },
    { id: 'tinggi_purin', nama: 'Jeroan / Emping Melinjo / Kaldu Pekat', kategori: 'purin', tag: 'kurang', skor: -20, warnKey: 'asamUrat', info: 'Tinggi purin, memicu nyeri sendi & asam urat.' }
  ];

  function evaluateDailyDiet(items = [], riwayatPenyakit = []) {
    if (!Array.isArray(items) || items.length === 0) {
      return {
        status: 'kurang',
        label: 'Belum Ada Catatan Makanan',
        skor: 0,
        ringkasan: 'Silakan masukkan makanan dan minuman yang Anda konsumsi hari ini.',
        saran: ['Isi piring dengan sayur, lauk sehat (ikan/tempe/tahu), buah segar, dan air putih.']
      };
    }

    let skor = 45;
    let sehatCount = 0;
    let kurangCount = 0;
    const hasSayur = items.some((i) => i.kategori === 'sayur');
    const hasProtein = items.some((i) => i.kategori === 'protein');
    const hasBuah = items.some((i) => i.kategori === 'buah');
    const saranSet = new Set();
    const riwayatLower = (riwayatPenyakit || []).join(' ').toLowerCase();

    items.forEach((item) => {
      const ref = FOOD_CATALOG.find((c) => c.id === item.catalogId);
      const tag = item.tag || ref?.tag || 'netral';
      const delta = ref ? ref.skor : (tag === 'sehat' ? 14 : tag === 'kurang' ? -16 : 6);
      skor += delta;
      if (tag === 'sehat') sehatCount += 1;
      if (tag === 'kurang') {
        kurangCount += 1;
        if (ref?.info) saranSet.add(ref.info);
        if (ref?.warnKey === 'hipertensi' && riwayatLower.includes('hipertensi')) {
          skor -= 6;
          saranSet.add('Anda memiliki riwayat Hipertensi: hindari makanan asin dan mi instan.');
        }
        if (ref?.warnKey === 'gula' && riwayatLower.includes('diabetes')) {
          skor -= 6;
          saranSet.add('Anda memiliki riwayat Diabetes: ganti minuman manis dengan air putih.');
        }
        if (ref?.warnKey === 'asamUrat' && riwayatLower.includes('asam urat')) {
          skor -= 6;
          saranSet.add('Anda memiliki riwayat Asam Urat: hindari jeroan dan emping.');
        }
      }
    });

    if (hasSayur && hasProtein) skor += 10;
    if (hasBuah) skor += 5;
    if (!hasSayur) saranSet.add('Tambahkan minimal 1 porsi sayur hijau/rebus hari ini (pedoman Isi Piringku Kemenkes).');
    if (!hasProtein) saranSet.add('Lengkapi protein sehat seperti ikan, tahu, tempe, atau telur rebus.');
    if (!hasBuah) saranSet.add('Konsumsi buah segar seperti pepaya atau pisang sebagai selingan sehat.');

    skor = Math.max(0, Math.min(100, skor));

    let status = 'sehat';
    let label = 'Pola Makan Sehat';
    if (kurangCount >= 2 || skor < 55) {
      status = 'kurang';
      label = 'Kurang Sehat';
    } else if (kurangCount === 1 || skor < 75 || !hasSayur) {
      status = 'cukup';
      label = 'Cukup / Perlu Perbaikan';
    }

    const ringkasan = `Tercatat ${items.length} asupan (${sehatCount} pilihan sehat, ${kurangCount} perlu dibatasi) dengan skor gizi ${skor}/100.`;
    return {
      status,
      label,
      skor,
      sehatCount,
      kurangCount,
      ringkasan,
      saran: Array.from(saranSet)
    };
  }

  const HOME_SAFETY_ITEMS = [
    { key: 'km_keset', area: 'Kamar Mandi', title: 'Ada keset karet anti-slip di kamar mandi', tip: 'Pasang keset anti-selip agar lantai basah tidak membuat terpeleset.' },
    { key: 'km_pegangan', area: 'Kamar Mandi', title: 'Tersedia pegangan tangan (handrail) di dinding toilet/mandi', tip: 'Tambahkan pegangan kokoh untuk membantu berdiri dan duduk dengan aman.' },
    { key: 'km_kering', area: 'Kamar Mandi', title: 'Lantai kamar mandi bersih, tidak berlumut & cepat kering', tip: 'Bersihkan lantai secara rutin agar tidak licin.' },
    { key: 'kt_jalur', area: 'Kamar & Ruang Jalan', title: 'Jalur jalan bebas kabel, barang berserakan, atau karpet terlipat', tip: 'Rapikan kabel dan singkirkan benda kecil dari jalur jalan harian.' },
    { key: 'kt_kasur', area: 'Kamar & Ruang Jalan', title: 'Tinggi tempat tidur nyaman (kaki menapak lantai saat duduk)', tip: 'Sesuaikan tinggi kasur agar mudah bangun tanpa pusing atau tergelincir.' },
    { key: 'kt_alas', area: 'Kamar & Ruang Jalan', title: 'Menggunakan sandal rumah dengan sol tidak licin', tip: 'Hindari sandal berbahan licin atau kaus kaki saja di lantai keramik.' },
    { key: 'pc_terang', area: 'Pencahayaan & Tangga', title: 'Lampu ruangan & lorong menuju kamar mandi cukup terang', tip: 'Gunakan lampu LED terang di area jalan utama lansia.' },
    { key: 'pc_malam', area: 'Pencahayaan & Tangga', title: 'Ada lampu tidur / saklar mudah dijangkau dari tempat tidur', tip: 'Pasang lampu tidur redup agar tidak berjalan dalam gelap di malam hari.' },
    { key: 'pc_tangga', area: 'Pencahayaan & Tangga', title: 'Tangga/undakan memiliki pegangan kokoh & penanda tepi', tip: 'Beri selotip warna kontras di tepi undakan agar mudah terlihat.' },
    { key: 'dp_kompor', area: 'Dapur & Obat', title: 'Area kompor & selang gas diperiksa aman tanpa benda mudah terbakar', tip: 'Pastikan sirkulasi dapur baik dan matikan kompor segera setelah memasak.' },
    { key: 'dp_obat', area: 'Dapur & Obat', title: 'Obat-obatan tersusun rapi dengan label nama & jadwal jelas', tip: 'Pisahkan obat luar dan obat minum dengan tulisan ukuran besar.' },
    { key: 'dp_darurat', area: 'Dapur & Obat', title: 'Nomor telepon keluarga, kader & Puskesmas tertempel mudah dilihat', tip: 'Tempel daftar nomor darurat di dekat telepon atau pintu kamar.' }
  ];

  function evaluateHomeSafety(checklist = {}) {
    const total = HOME_SAFETY_ITEMS.length;
    const safeItems = HOME_SAFETY_ITEMS.filter((item) => Boolean(checklist[item.key]));
    const unsafeItems = HOME_SAFETY_ITEMS.filter((item) => !checklist[item.key]);
    const skor = Math.round((safeItems.length / total) * 100);

    let status = 'hijau';
    let label = 'Rumah Aman Lansia';
    if (skor < 60) {
      status = 'merah';
      label = 'Rawan Jatuh — Segera Perbaiki';
    } else if (skor < 85) {
      status = 'kuning';
      label = 'Cukup Aman — Perlu Perbaikan';
    }

    return {
      status,
      label,
      skor,
      amanCount: safeItems.length,
      total,
      perluPerbaikan: unsafeItems
    };
  }

  NS.clinical = {
    STATUS_LABEL,
    SKILAS_DOMAINS,
    FOOD_CATALOG,
    HOME_SAFETY_ITEMS,
    calcImt,
    classifyBP,
    classifyIMT,
    classifyLingkarPerut,
    classifyGula,
    classifyAsamUrat,
    classifyKolesterol,
    classifyAKS,
    evaluateKemenkesScreening,
    evaluateExam,
    evaluateDailyDiet,
    evaluateHomeSafety
  };
})();
