(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  function sanitizePdfText(text) {
    return String(text === null || text === undefined ? '' : text)
      .replace(/≥/g, '>=')
      .replace(/≤/g, '<=')
      .replace(/°/g, ' deg ')
      .replace(/[–—]/g, '-')
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7E]/g, ' ');
  }

  function pdfLiteral(text) {
    return sanitizePdfText(text)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function wrapLines(text, maxChars) {
    const clean = sanitizePdfText(text).replace(/\s+/g, ' ').trim();
    if (!clean) return [''];
    const words = clean.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      if (!current) {
        current = w;
      } else if (current.length + 1 + w.length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function createDoc({ landscape = false } = {}) {
    const pageW = landscape ? 841.89 : 595.28;
    const pageH = landscape ? 595.28 : 841.89;
    const margin = 40;
    const pages = [];
    let ops = [];
    let y = pageH - margin;

    function newPage() {
      if (ops.length > 0) pages.push(ops.join('\n'));
      ops = [];
      y = pageH - margin;
      // Top thin bar
      ops.push('0.059 0.463 0.431 rg');
      ops.push(`0 ${(pageH - 10).toFixed(2)} ${pageW.toFixed(2)} 10 re f`);
    }

    function ensureSpace(heightNeeded) {
      if (y - heightNeeded < margin + 24) {
        newPage();
        return true;
      }
      return false;
    }

    function rect(x, bottomY, w, h, fillRgb, strokeRgb) {
      if (fillRgb) {
        ops.push(`${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg`);
      }
      if (strokeRgb) {
        ops.push(`${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG`);
      }
      const mode = fillRgb && strokeRgb ? 'B' : fillRgb ? 'f' : 'S';
      ops.push(`${x.toFixed(2)} ${bottomY.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${mode}`);
    }

    function text(str, x, baselineY, { size = 10, bold = false, color = [0.06, 0.09, 0.16] } = {}) {
      const font = bold ? '/F2' : '/F1';
      ops.push(`${color[0]} ${color[1]} ${color[2]} rg`);
      ops.push(`BT ${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${baselineY.toFixed(2)} Tm (${pdfLiteral(str)}) Tj ET`);
    }

    function line(x1, y1, x2, y2, rgb = [0.85, 0.89, 0.92], width = 0.7) {
      ops.push(`${width} w ${rgb[0]} ${rgb[1]} ${rgb[2]} RG`);
      ops.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    }

    function drawHeader(title, subtitle) {
      ensureSpace(70);
      rect(margin, y - 54, pageW - margin * 2, 54, [0.059, 0.463, 0.431], null);
      text('SILANSIA - Sistem Informasi Lansia & Posbindu Terpadu', margin + 14, y - 20, {
        size: 13,
        bold: true,
        color: [1, 1, 1]
      });
      text(title, margin + 14, y - 36, { size: 10.5, bold: true, color: [0.85, 0.98, 0.96] });
      text(subtitle, margin + 14, y - 48, { size: 8.5, bold: false, color: [0.9, 0.98, 0.97] });
      y -= 68;
    }

    function drawSectionTitle(title) {
      ensureSpace(26);
      text(title, margin, y - 12, { size: 11, bold: true, color: [0.059, 0.463, 0.431] });
      line(margin, y - 16, pageW - margin, y - 16, [0.059, 0.463, 0.431], 1);
      y -= 24;
    }

    function drawParagraph(str, { size = 9.5, bold = false, indent = 0, color = [0.15, 0.2, 0.28] } = {}) {
      const maxChars = Math.floor((pageW - margin * 2 - indent) / (size * 0.52));
      const lines = wrapLines(str, maxChars);
      const lineH = size + 4;
      ensureSpace(lines.length * lineH + 4);
      for (const ln of lines) {
        text(ln, margin + indent, y - size, { size, bold, color });
        y -= lineH;
      }
      y -= 2;
    }

    function drawTable(columns, rows) {
      const totalW = pageW - margin * 2;
      const sumFrac = columns.reduce((s, c) => s + c.w, 0);
      const widths = columns.map((c) => (c.w / sumFrac) * totalW);

      const renderTableHeader = () => {
        rect(margin, y - 22, totalW, 22, [0.91, 0.95, 0.96], [0.78, 0.84, 0.88]);
        let cx = margin;
        columns.forEach((col, i) => {
          text(col.label, cx + 5, y - 15, { size: 8.5, bold: true, color: [0.06, 0.25, 0.24] });
          cx += widths[i];
        });
        y -= 22;
      };

      ensureSpace(44);
      renderTableHeader();

      for (const row of rows) {
        const cellLines = columns.map((col, idx) => {
          const val = row[col.key] === undefined || row[col.key] === null ? '-' : String(row[col.key]);
          const maxCh = Math.max(6, Math.floor((widths[idx] - 10) / 4.5));
          return wrapLines(val, maxCh);
        });
        const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
        const rowH = Math.max(20, maxLines * 11 + 8);

        if (y - rowH < margin + 24) {
          newPage();
          renderTableHeader();
        }

        const fill = row._highlight === 'merah'
          ? [1, 0.93, 0.93]
          : row._highlight === 'kuning'
            ? [1, 0.97, 0.88]
            : [1, 1, 1];

        rect(margin, y - rowH, totalW, rowH, fill, [0.85, 0.89, 0.92]);
        let cx = margin;
        columns.forEach((col, idx) => {
          const lines = cellLines[idx];
          lines.forEach((ln, li) => {
            text(ln, cx + 5, y - 12 - li * 11, {
              size: 8.2,
              bold: Boolean(col.bold),
              color: [0.1, 0.14, 0.2]
            });
          });
          cx += widths[idx];
        });
        y -= rowH;
      }
      y -= 10;
    }

    function buildBytes() {
      if (ops.length > 0) pages.push(ops.join('\n'));
      const encoder = new TextEncoder();

      // Add page numbers in footer
      const finalizedPages = pages.map((content, idx) => {
        const footer = `\n0.45 0.5 0.58 rg\nBT /F1 8 Tf 1 0 0 1 ${margin} 20 Tm (Dicetak otomatis oleh SILANSIA - Halaman ${idx + 1} dari ${pages.length}) Tj ET`;
        return content + footer;
      });

      const objects = [];
      // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
      objects.push('<< /Type /Catalog /Pages 2 0 R >>');
      const pageObjIds = [];
      const contentObjIds = [];
      let nextId = 5;
      finalizedPages.forEach(() => {
        pageObjIds.push(nextId++);
        contentObjIds.push(nextId++);
      });

      objects.push(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`);
      objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
      objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

      for (let i = 0; i < finalizedPages.length; i += 1) {
        const stream = finalizedPages[i];
        const streamBytes = encoder.encode(stream);
        objects.push(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjIds[i]} 0 R >>`
        );
        objects.push(`<< /Length ${streamBytes.length} >>\nstream\n${stream}\nendstream`);
      }

      const chunks = [];
      const offsets = [0];
      let byteLen = 0;

      const pushStr = (s) => {
        const b = encoder.encode(s);
        chunks.push(b);
        byteLen += b.length;
      };

      pushStr('%PDF-1.4\n');
      objects.forEach((body, idx) => {
        offsets.push(byteLen);
        pushStr(`${idx + 1} 0 obj\n${body}\nendobj\n`);
      });

      const xrefStart = byteLen;
      pushStr(`xref\n0 ${objects.length + 1}\n`);
      pushStr('0000000000 65535 f \n');
      for (let i = 1; i <= objects.length; i += 1) {
        pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
      }
      pushStr(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

      const out = new Uint8Array(byteLen);
      let pos = 0;
      for (const c of chunks) {
        out.set(c, pos);
        pos += c.length;
      }
      return out;
    }

    newPage();

    return {
      get y() { return y; },
      set y(v) { y = v; },
      pageW,
      margin,
      rect,
      text,
      line,
      ensureSpace,
      drawHeader,
      drawSectionTitle,
      drawParagraph,
      drawTable,
      buildBytes
    };
  }

  function buildIndividuPdfBytes(lansia, exams, tindakLanjutList = [], extraInfo = {}) {
    const doc = createDoc({ landscape: false });
    const { formatDateID, calcAge } = NS.utils;
    const usia = lansia.usia || calcAge(lansia.tanggalLahir);
    const sortedExams = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const latest = sortedExams[0];

    doc.drawHeader(
      'KARTU HASIL SKRINING KESEHATAN LANSIA',
      `Tanggal Cetak: ${formatDateID(NS.utils.todayISO())} | Posbindu: ${lansia.posbindu || '-'}`
    );

    doc.drawSectionTitle('Identitas Lansia');
    doc.drawParagraph(`Nama Lengkap   : ${lansia.nama} (${usia} Tahun)`, { bold: true });
    doc.drawParagraph(`Tanggal Lahir  : ${formatDateID(lansia.tanggalLahir)}`);
    doc.drawParagraph(`Alamat         : ${lansia.alamat || '-'}`);
    doc.drawParagraph(`Riwayat Penyakit: ${(lansia.riwayatPenyakit && lansia.riwayatPenyakit.length) ? lansia.riwayatPenyakit.join(', ') : 'Tidak ada catatan khusus'} | Alergi: ${lansia.alergi || 'Tidak ada'}`);
    doc.y -= 6;

    if (latest) {
      const k = latest.klasifikasi || {};
      const badgeColor = latest.statusRisiko === 'merah'
        ? [0.72, 0.11, 0.11]
        : latest.statusRisiko === 'kuning'
          ? [0.71, 0.33, 0.04]
          : [0.08, 0.5, 0.24];

      doc.drawSectionTitle(`Pemeriksaan Terbaru (${formatDateID(latest.tanggal)})`);
      doc.drawParagraph(`Status Skrining: ${k.overallLabel || latest.statusRisiko}`, { bold: true, color: badgeColor });
      doc.drawParagraph(`Petugas Pemeriksa: ${latest.petugasNama || '-'}`);
      doc.drawParagraph(
        `TTV: TD ${latest.ttv?.sistolik || '-'}/${latest.ttv?.diastolik || '-'} mmHg | Nadi ${latest.ttv?.nadi || '-'} x/mnt | Suhu ${latest.ttv?.suhu || '-'} C | RR ${latest.ttv?.rr || '-'} x/mnt | SpO2 ${latest.ttv?.spo2 || '-'}%`
      );
      doc.drawParagraph(
        `Antropometri: BB ${latest.antropometri?.bb || '-'} kg | TB ${latest.antropometri?.tb || '-'} cm | IMT ${latest.antropometri?.imt || '-'} | Lingkar Perut ${latest.antropometri?.lingkarPerut || '-'} cm`
      );
      doc.drawParagraph(
        `Lab Sederhana: Gula Darah (${latest.lab?.jenisGula || 'GDS'}) ${latest.lab?.gulaDarah || '-'} mg/dL | Asam Urat ${latest.lab?.asamUrat || '-'} mg/dL | Kolesterol ${latest.lab?.kolesterol || '-'} mg/dL`
      );
      if (k.kemenkes) {
        doc.drawParagraph(
          `Skrining Kemenkes: ${k.kemenkes.aks?.label || '-'} | SKILAS: ${k.kemenkes.positifCount > 0 ? k.kemenkes.positifDomains.join(', ') : 'Tidak ada temuan gangguan'}`
        );
      }
      doc.drawParagraph(`Ringkasan Klinis: ${k.ringkasanKlinis || '-'}`);
      doc.drawParagraph(`Catatan Petugas: ${latest.catatanPetugas || '-'}`);
      if (Array.isArray(k.anjuranDiet) && k.anjuranDiet.length > 0) {
        doc.drawParagraph('Anjuran Pola Hidup & Diet:', { bold: true });
        k.anjuranDiet.forEach((a) => doc.drawParagraph(`- ${a}`, { indent: 10 }));
      }
      doc.y -= 6;
    }

    if (extraInfo.dietSummary || extraInfo.safetySummary) {
      doc.drawSectionTitle('Pemantauan Mandiri (Pola Makan & Keamanan Rumah)');
      if (extraInfo.dietSummary) {
        doc.drawParagraph(`Pola Makan Hari Ini : ${extraInfo.dietSummary}`);
      }
      if (extraInfo.safetySummary) {
        doc.drawParagraph(`Keamanan Rumah     : ${extraInfo.safetySummary}`);
      }
      doc.y -= 6;
    }

    doc.drawSectionTitle('Riwayat Pemeriksaan Skrining');
    if (sortedExams.length === 0) {
      doc.drawParagraph('Belum ada catatan pemeriksaan.');
    } else {
      doc.drawTable(
        [
          { key: 'tgl', label: 'Tanggal', w: 14 },
          { key: 'td', label: 'TD (mmHg)', w: 14 },
          { key: 'imt', label: 'IMT', w: 9 },
          { key: 'gula', label: 'Gula Darah', w: 16 },
          { key: 'au', label: 'Asam Urat', w: 12 },
          { key: 'kol', label: 'Kolesterol', w: 12 },
          { key: 'status', label: 'Status', w: 23, bold: true }
        ],
        sortedExams.map((ex) => ({
          tgl: formatDateID(ex.tanggal),
          td: `${ex.ttv?.sistolik || '-'}/${ex.ttv?.diastolik || '-'}`,
          imt: ex.antropometri?.imt ?? '-',
          gula: `${ex.lab?.gulaDarah || '-'} (${ex.lab?.jenisGula || 'GDS'})`,
          au: `${ex.lab?.asamUrat || '-'} mg/dL`,
          kol: `${ex.lab?.kolesterol || '-'} mg/dL`,
          status: ex.klasifikasi?.overallLabel || ex.statusRisiko,
          _highlight: ex.statusRisiko
        }))
      );
    }

    if (tindakLanjutList.length > 0) {
      doc.drawSectionTitle('Catatan Tindak Lanjut');
      tindakLanjutList.forEach((tl) => {
        doc.drawParagraph(`[${String(tl.status || '').toUpperCase()}] ${tl.judul} (Target: ${formatDateID(tl.targetTanggal)})`, { bold: true });
        doc.drawParagraph(tl.deskripsi || '-', { indent: 10 });
      });
    }

    return doc.buildBytes();
  }

  function buildRekapPdfBytes(rows, filterLabel = 'Semua Periode', stats = {}) {
    const doc = createDoc({ landscape: true });
    const { formatDateID } = NS.utils;

    doc.drawHeader(
      'LAPORAN REKAPITULASI SKRINING LANSIA POSBINDU',
      `Filter: ${filterLabel} | Dicetak: ${formatDateID(NS.utils.todayISO())}`
    );

    doc.drawSectionTitle('Ringkasan Statistik');
    doc.drawParagraph(
      `Total Pemeriksaan: ${stats.total ?? rows.length} | Normal (Hijau): ${stats.hijau ?? 0} | Waspada (Kuning): ${stats.kuning ?? 0} | Risiko Tinggi (Merah): ${stats.merah ?? 0}`,
      { bold: true }
    );
    doc.y -= 4;

    doc.drawSectionTitle('Tabel Hasil Skrining Lansia');
    doc.drawTable(
      [
        { key: 'tgl', label: 'Tanggal', w: 11 },
        { key: 'nama', label: 'Nama Lansia', w: 17, bold: true },
        { key: 'usia', label: 'Usia/JK', w: 9 },
        { key: 'pos', label: 'Posbindu', w: 13 },
        { key: 'td', label: 'TD (mmHg)', w: 10 },
        { key: 'imt', label: 'IMT', w: 7 },
        { key: 'gula', label: 'Gula Darah', w: 11 },
        { key: 'au', label: 'Asam Urat', w: 9 },
        { key: 'kol', label: 'Kolesterol', w: 9 },
        { key: 'status', label: 'Status', w: 14, bold: true }
      ],
      rows.map((r) => ({
        tgl: formatDateID(r.tanggal),
        nama: r.lansiaNama,
        usia: `${r.usia}th/${r.jenisKelamin}`,
        pos: r.posbindu,
        td: `${r.sistolik}/${r.diastolik}`,
        imt: r.imt ?? '-',
        gula: `${r.gulaDarah} (${r.jenisGula})`,
        au: r.asamUrat,
        kol: r.kolesterol,
        status: r.overallLabel,
        _highlight: r.statusRisiko
      }))
    );

    return doc.buildBytes();
  }

  function downloadIndividuPdf(lansia, exams, tindakLanjutList, extraInfo) {
    const bytes = buildIndividuPdfBytes(lansia, exams, tindakLanjutList, extraInfo);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const safeName = (lansia.nama || 'lansia').replace(/[^a-zA-Z0-9]+/g, '_');
    NS.utils.downloadBlob(blob, `SILANSIA_Kartu_${safeName}.pdf`);
  }

  function downloadRekapPdf(rows, filterLabel, stats) {
    const bytes = buildRekapPdfBytes(rows, filterLabel, stats);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    NS.utils.downloadBlob(blob, `SILANSIA_Rekap_Skrining_${NS.utils.todayISO()}.pdf`);
  }

  NS.exportPdf = {
    buildIndividuPdfBytes,
    buildRekapPdfBytes,
    downloadIndividuPdf,
    downloadRekapPdf
  };
})();
