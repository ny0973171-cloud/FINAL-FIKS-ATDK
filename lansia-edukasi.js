(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  function toYouTubeEmbed(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) {
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
      }
      if (u.hostname.includes('youtube.com')) {
        const v = u.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
        if (u.pathname.startsWith('/embed/')) return url;
      }
    } catch (_e) {}
    return null;
  }

  function getVideoSteps(video) {
    if (!video) return [];
    if (Array.isArray(video.langkahDetail) && video.langkahDetail.length > 0) {
      return video.langkahDetail;
    }
    const raw = video.panduanTeks || [];
    return raw.map((t, i) => {
      const clean = String(t || '').replace(/^\d+\.\s*/, '');
      return {
        animKey: video.urlOrPreset || 'rom_leher',
        judulLangkah: `Langkah ${i + 1}`,
        hitungan: 'Ikuti Pelan-Pelan',
        layarTeks: clean,
        narasi: clean,
        jedaDetik: 5
      };
    });
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function easeInOutSine(x) {
    return -(Math.cos(Math.PI * Math.max(0, Math.min(1, x))) - 1) / 2;
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 5) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const head = 13;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCurvedGuide(ctx, cx, cy, r, startA, endA, color = '#ea580c') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, endA);
    ctx.stroke();
    ctx.setLineDash([]);
    const ex = cx + Math.cos(endA) * r;
    const ey = cy + Math.sin(endA) * r;
    const tangent = endA + Math.PI / 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 11 * Math.cos(tangent - 0.5), ey - 11 * Math.sin(tangent - 0.5));
    ctx.lineTo(ex - 11 * Math.cos(tangent + 0.5), ey - 11 * Math.sin(tangent + 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBadgePill(ctx, x, y, text, bg = '#fef3c7', fg = '#92400e', align = 'center') {
    ctx.save();
    ctx.font = 'bold 15.5px "Segoe UI", sans-serif';
    const padX = 16;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 32;
    const left = align === 'center' ? x - w / 2 : x;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(left, y, w, h, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(text, left + w / 2, y + 21.5);
    ctx.restore();
  }

  function drawCrossMark(ctx, x, y, r, color = '#dc2626') {
    ctx.save();
    ctx.fillStyle = 'rgba(254, 226, 226, 0.9)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    const d = r * 0.52;
    ctx.beginPath();
    ctx.moveTo(x - d, y - d);
    ctx.lineTo(x + d, y + d);
    ctx.moveTo(x + d, y - d);
    ctx.lineTo(x - d, y + d);
    ctx.stroke();
    ctx.restore();
  }

  function drawCheckBadge(ctx, x, y, r = 17) {
    ctx.save();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.42, y + 1);
    ctx.lineTo(x - r * 0.1, y + r * 0.36);
    ctx.lineTo(x + r * 0.46, y - r * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  function drawRoomBackdrop(ctx, tSec, floorY) {
    // Dinding ruang tamu hangat dengan cahaya pagi
    const wallGrad = ctx.createLinearGradient(24, 82, 24, floorY);
    wallGrad.addColorStop(0, '#f8fafc');
    wallGrad.addColorStop(1, '#ecfeff');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(24, 82, 404, floorY - 82);

    // Jendela lembut dengan cahaya matahari pagi
    ctx.save();
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(42, 128, 86, 118, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(85, 128);
    ctx.lineTo(85, 246);
    ctx.moveTo(42, 187);
    ctx.lineTo(128, 187);
    ctx.stroke();

    // Berkas cahaya halus
    const sunGrad = ctx.createLinearGradient(42, 130, 195, 360);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.38)');
    sunGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.moveTo(42, 128);
    ctx.lineTo(128, 128);
    ctx.lineTo(220, floorY);
    ctx.lineTo(75, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tanaman hias di pojok kanan untuk kesan ruang nyata
    ctx.save();
    const sway = Math.sin(tSec * 1.1) * 2.5;
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(372, floorY - 36);
    ctx.lineTo(404, floorY - 36);
    ctx.lineTo(398, floorY);
    ctx.lineTo(378, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#15803d';
    [
      [-14, -26, -0.45],
      [0, -34, 0],
      [14, -24, 0.45]
    ].forEach(([dx, dy, rot]) => {
      ctx.save();
      ctx.translate(388, floorY - 36);
      ctx.rotate(rot + sway * 0.02);
      ctx.beginPath();
      ctx.ellipse(dx * 0.4, dy * 0.7, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Lantai kayu hangat
    const floorGrad = ctx.createLinearGradient(24, floorY, 24, 452);
    floorGrad.addColorStop(0, '#e2cdb0');
    floorGrad.addColorStop(1, '#cbb08c');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(24, floorY, 404, 452 - floorY);
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(24, floorY);
    ctx.lineTo(428, floorY);
    ctx.moveTo(24, floorY + 18);
    ctx.lineTo(428, floorY + 18);
    ctx.stroke();
  }

  function drawChair(ctx, cx, floorY) {
    ctx.save();
    // Bayangan lantai di bawah kursi
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    ctx.beginPath();
    ctx.ellipse(cx, floorY + 4, 68, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kaki kursi kayu kokoh
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(cx - 52, floorY - 62, 12, 62, 4);
    ctx.roundRect(cx + 36, floorY - 62, 12, 62, 4);
    ctx.fill();

    // Sandaran empuk & dudukan
    const cushGrad = ctx.createLinearGradient(cx - 58, floorY - 145, cx + 48, floorY - 64);
    cushGrad.addColorStop(0, '#94a3b8');
    cushGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = cushGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 58, floorY - 146, 22, 86, 10);
    ctx.roundRect(cx - 54, floorY - 76, 104, 20, 10);
    ctx.fill();
    ctx.restore();
  }

  function drawAnatomicalLimb(ctx, x1, y1, x2, y2, w1, w2, fillColor, strokeColor) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * (w1 / 2), y1 + ny * (w1 / 2));
    ctx.lineTo(x2 + nx * (w2 / 2), y2 + ny * (w2 / 2));
    ctx.arc(x2, y2, w2 / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * (w1 / 2), y1 - ny * (w1 / 2));
    ctx.arc(x1, y1, w1 / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFriendlyPerson(ctx, cx, opts = {}) {
    const {
      seated = false,
      showChair = true,
      tSec = 0,
      headShiftX = 0,
      headTilt = 0,
      headYaw = 0,
      shoulderY = 0,
      leftArm = null,
      rightArm = null,
      leftLeg = null,
      rightLeg = null,
      happy = true
    } = opts;

    const floorY = 412;
    const breath = Math.sin(tSec * 1.45) * 1.6;

    if (seated && showChair) {
      drawChair(ctx, cx, floorY);
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, floorY + 4, 52, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const hipY = seated ? floorY - 78 : floorY - 118;
    const shoulderBaseY = (seated ? hipY - 82 : hipY - 88) + shoulderY + breath * 0.4;
    const headX = cx + headShiftX;
    const headY = shoulderBaseY - 49;

    ctx.save();
    // 1. Kaki dengan bentuk paha & betis anatomis + sepatu nyaman
    const drawLeg = (sx, sy, kx, ky, fx, fy) => {
      drawAnatomicalLimb(ctx, sx, sy, kx, ky, 24, 18, '#1e3a5f', '#172554');
      drawAnatomicalLimb(ctx, kx, ky, fx, fy, 17, 13, '#1e3a5f', '#172554');
      // Sepatu nyaman lansia
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(fx + 7, fy + 4, 16, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(fx - 7, fy + 8, 28, 3.5);
      ctx.restore();
    };

    const lLeg = leftLeg || (seated
      ? [cx - 17, hipY, cx - 22, hipY + 38, cx - 22, floorY - 6]
      : [cx - 17, hipY, cx - 21, hipY + 58, cx - 22, floorY - 6]);
    const rLeg = rightLeg || (seated
      ? [cx + 17, hipY, cx + 22, hipY + 38, cx + 22, floorY - 6]
      : [cx + 17, hipY, cx + 21, hipY + 58, cx + 22, floorY - 6]);

    drawLeg(...lLeg);
    drawLeg(...rLeg);

    // 2. Badan / Baju olahraga Posbindu berkerah rapi dengan gradasi alami
    const shirtGrad = ctx.createLinearGradient(cx - 38, shoulderBaseY, cx + 38, hipY + 14);
    shirtGrad.addColorStop(0, '#14b8a6');
    shirtGrad.addColorStop(1, '#0f766e');
    ctx.fillStyle = shirtGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 36, shoulderBaseY + 6);
    ctx.quadraticCurveTo(cx, shoulderBaseY - 10, cx + 36, shoulderBaseY + 6);
    ctx.lineTo(cx + 32, hipY + 14);
    ctx.quadraticCurveTo(cx, hipY + 22, cx - 32, hipY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0d5e58';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Kerah baju putih bersih
    ctx.fillStyle = '#f0fdfa';
    ctx.beginPath();
    ctx.moveTo(cx - 14, shoulderBaseY - 2);
    ctx.lineTo(cx, shoulderBaseY + 14);
    ctx.lineTo(cx + 14, shoulderBaseY - 2);
    ctx.closePath();
    ctx.fill();

    // 3. Lengan (lengan atas berbaju, lengan bawah kulit alami, telapak tangan)
    const drawArm = (sx, sy, ex, ey, hx, hy) => {
      // Lengan atas (lengan baju)
      drawAnatomicalLimb(ctx, sx, sy, ex, ey, 18, 14, '#0d9488', '#0f766e');
      // Lengan bawah (kulit hangat)
      drawAnatomicalLimb(ctx, ex, ey, hx, hy, 13, 10, '#f6c79e', '#d99b6c');
      // Telapak tangan & ibu jari halus
      ctx.save();
      ctx.fillStyle = '#f6c79e';
      ctx.strokeStyle = '#d99b6c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 9.5, 8, Math.atan2(hy - ey, hx - ex), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const lArm = leftArm || [cx - 34, shoulderBaseY + 10, cx - 50, shoulderBaseY + 46, cx - 44, shoulderBaseY + 84];
    const rArm = rightArm || [cx + 34, shoulderBaseY + 10, cx + 50, shoulderBaseY + 46, cx + 44, shoulderBaseY + 84];
    drawArm(...lArm);
    drawArm(...rArm);

    // 4. Leher dengan bayangan dagu
    ctx.fillStyle = '#f6c79e';
    ctx.fillRect(cx - 10, headY + 23, 20, 23);
    ctx.fillStyle = 'rgba(180, 83, 9, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, headY + 31, 10, 5, 0, 0, Math.PI);
    ctx.fill();

    // 5. Kepala dengan proporsi anatomis, mata berkedip, & sudut tengok 3D
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headTilt);

    const yawOffset = Math.max(-1, Math.min(1, headYaw)) * 12;

    // Telinga kiri & kanan sesuai putaran kepala
    ctx.fillStyle = '#eec096';
    ctx.strokeStyle = '#d99b6c';
    ctx.lineWidth = 1.5;
    if (yawOffset > -10) {
      ctx.beginPath();
      ctx.ellipse(-32 + yawOffset * 0.25, 2, 5.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (yawOffset < 10) {
      ctx.beginPath();
      ctx.ellipse(32 + yawOffset * 0.25, 2, 5.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Sanggul / Rambut perak lembut di belakang
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-yawOffset * 0.4, -22, 16, 0, Math.PI * 2);
    ctx.fill();

    // Wajah dengan gradasi kulit hangat alami
    const faceGrad = ctx.createRadialGradient(-6 + yawOffset, -8, 6, 0, 0, 36);
    faceGrad.addColorStop(0, '#fde2c8');
    faceGrad.addColorStop(1, '#f3be91');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(0, 1, 31, 35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d99b6c';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Rambut depan beruban rapi
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, -6, 33, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(yawOffset, -16, -32, -6);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Rona pipi sehat
    ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-16 + yawOffset, 8, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(16 + yawOffset, 8, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kedipan mata alami setiap ~3.6 detik
    const blinkCycle = (tSec % 3.6);
    const isBlinking = blinkCycle > 3.44;

    // Alis ramah
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17 + yawOffset, -13);
    ctx.quadraticCurveTo(-11 + yawOffset, -16, -5 + yawOffset, -13);
    ctx.moveTo(5 + yawOffset, -13);
    ctx.quadraticCurveTo(11 + yawOffset, -16, 17 + yawOffset, -13);
    ctx.stroke();

    // Mata (sklera + iris + pupil + pantulan cahaya)
    [-11, 11].forEach((ex) => {
      const mx = ex + yawOffset;
      if (isBlinking) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(mx - 4.5, -5);
        ctx.lineTo(mx + 4.5, -5);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(mx, -5, 5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(mx + yawOffset * 0.08, -5, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx + 1, -6.2, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Kacamata tipis ramah
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-11 + yawOffset, -5, 8.2, 0, Math.PI * 2);
    ctx.moveTo(-2.8 + yawOffset, -5);
    ctx.lineTo(2.8 + yawOffset, -5);
    ctx.arc(11 + yawOffset, -5, 8.2, 0, Math.PI * 2);
    ctx.stroke();

    // Hidung halus
    ctx.strokeStyle = '#c28052';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(yawOffset, -4);
    ctx.quadraticCurveTo(yawOffset + 3.5, 4, yawOffset, 6);
    ctx.stroke();

    // Senyum hangat alami
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (happy) {
      ctx.arc(yawOffset, 9, 10.5, 0.14 * Math.PI, 0.86 * Math.PI);
    } else {
      ctx.ellipse(yawOffset, 14, 4.5, 5.5, 0, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawSceneIllustration(ctx, animKey, tSec, isPlaying) {
    const smoothOsc = isPlaying ? Math.sin(tSec * 1.9) : 0.45;
    const oscSlow = isPlaying ? Math.sin(tSec * 1.15) : 0.4;
    const cx = 225;
    const floorY = 412;

    const isDarkNightScene = animKey === 'aman_lampu';
    if (!isDarkNightScene) {
      drawRoomBackdrop(ctx, tSec, floorY);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(24, 82, 404, 370);
    }

    switch (animKey) {
      case 'rom_leher': {
        const yaw = smoothOsc;
        drawFriendlyPerson(ctx, cx, {
          seated: true,
          tSec,
          headShiftX: yaw * 7,
          headTilt: yaw * 0.11,
          headYaw: yaw
        });
        drawCurvedGuide(ctx, cx, 200, 62, Math.PI * 1.18, Math.PI * 1.82, '#d97706');
        drawArrow(ctx, cx - 56, 204, cx - 102, 204, '#ea580c', 4.5);
        drawArrow(ctx, cx + 56, 204, cx + 102, 204, '#ea580c', 4.5);
        drawBadgePill(ctx, cx, 98, yaw >= 0 ? 'Tengok Kanan Pelan (1–4)' : 'Tengok Kiri Pelan (1–4)');
        break;
      }

      case 'rom_bahu': {
        const ang = isPlaying ? tSec * 2.2 : 0.8;
        const lift = -Math.sin(ang) * 11 - 6;
        const fwd = Math.cos(ang) * 7;
        drawFriendlyPerson(ctx, cx, {
          seated: true,
          tSec,
          shoulderY: lift,
          leftArm: [cx - 34 + fwd, 258 + lift, cx - 52 + fwd, 294 + lift, cx - 44, 326],
          rightArm: [cx + 34 + fwd, 258 + lift, cx + 52 + fwd, 294 + lift, cx + 44, 326]
        });
        drawCurvedGuide(ctx, cx - 50, 255 + lift, 24, 0.25, Math.PI * 1.75, '#ea580c');
        drawCurvedGuide(ctx, cx + 50, 255 + lift, 24, 0.25, Math.PI * 1.75, '#ea580c');
        drawBadgePill(ctx, cx, 98, 'Putar Kedua Bahu Pelan-Pelan');
        break;
      }

      case 'rom_siku': {
        const bend = easeInOutSine((Math.sin(tSec * 1.8) + 1) / 2);
        const elbowX_L = cx - 48;
        const elbowX_R = cx + 48;
        const elbowY = 296;
        const handX_L = elbowX_L - (1 - bend) * 46;
        const handY_L = elbowY - bend * 46;
        const handX_R = elbowX_R + (1 - bend) * 46;
        const handY_R = elbowY - bend * 46;
        drawFriendlyPerson(ctx, cx, {
          seated: true,
          tSec,
          leftArm: [cx - 34, 260, elbowX_L, elbowY, handX_L, handY_L],
          rightArm: [cx + 34, 260, elbowX_R, elbowY, handX_R, handY_R]
        });
        drawCurvedGuide(ctx, elbowX_L, elbowY, 44, Math.PI, Math.PI * 1.48, '#0284c7');
        drawCurvedGuide(ctx, elbowX_R, elbowY, 44, -Math.PI * 0.48, 0, '#0284c7');
        drawBadgePill(ctx, cx, 98, bend > 0.5 ? 'Tekuk Siku Menyentuh Bahu' : 'Luruskan Kembali Perlahan');
        break;
      }

      case 'rom_jari': {
        const openAmt = isPlaying ? easeInOutSine((Math.sin(tSec * 2.0) + 1) / 2) : 0.85;
        drawBadgePill(ctx, cx, 98, openAmt > 0.45 ? 'Buka Lebar Jari Tangan' : 'Kepalkan Lembut Tanpa Mengejan');

        [-86, 86].forEach((dx, hIdx) => {
          const hx = cx + dx;
          const hy = 278;
          ctx.save();
          ctx.translate(hx, hy);
          if (openAmt < 0.25) {
            ctx.rotate(oscSlow * 0.35);
          }
          // Pergelangan & lengan bawah
          drawAnatomicalLimb(ctx, 0, 32, 0, 96, 28, 34, '#f6c79e', '#d99b6c');

          // Telapak tangan realistis
          const palmGrad = ctx.createRadialGradient(-6, 0, 4, 0, 10, 42);
          palmGrad.addColorStop(0, '#fde2c8');
          palmGrad.addColorStop(1, '#f3be91');
          ctx.fillStyle = palmGrad;
          ctx.strokeStyle = '#d99b6c';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-27, -20, 54, 58, 20);
          ctx.fill();
          ctx.stroke();

          // 5 Jari dengan sendi
          const fSpecs = [
            { x: -22, len: 30, w: 10, ang: -0.45 },
            { x: -11, len: 42, w: 9.5, ang: -0.14 },
            { x: 0, len: 46, w: 9.5, ang: 0 },
            { x: 11, len: 41, w: 9.5, ang: 0.14 },
            { x: 22, len: 33, w: 9, ang: 0.3 }
          ];
          fSpecs.forEach((fs) => {
            const curLen = 11 + openAmt * fs.len;
            ctx.save();
            ctx.translate(fs.x, -16);
            ctx.rotate(fs.ang * openAmt * (hIdx === 0 ? 1 : -1));
            ctx.fillStyle = '#f6c79e';
            ctx.strokeStyle = '#d99b6c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-fs.w / 2, -curLen, fs.w, curLen + 5, fs.w / 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });
          ctx.restore();
        });

        drawCurvedGuide(ctx, cx, 355, 24, 0, Math.PI * 1.65, '#0284c7');
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Putar Pergelangan Lembut', cx, 398);
        break;
      }

      case 'rom_lutut': {
        const rightActive = isPlaying ? Math.sin(tSec * 0.85) >= 0 : true;
        const ext = isPlaying ? easeInOutSine(Math.abs(Math.sin(tSec * 0.85))) : 1;
        const kickL = !rightActive ? ext : 0;
        const kickR = rightActive ? ext : 0;

        drawFriendlyPerson(ctx, cx - 20, {
          seated: true,
          tSec,
          leftLeg: [cx - 37, floorY - 78, cx - 28 + kickL * 42, floorY - 40 - kickL * 24, cx - 28 + kickL * 84, floorY - 6 - kickL * 52],
          rightLeg: [cx - 3, floorY - 78, cx + 12 + kickR * 50, floorY - 40 - kickR * 28, cx + 12 + kickR * 100, floorY - 6 - kickR * 60]
        });
        drawArrow(ctx, cx + 36, 372, cx + 114, 326, '#0284c7', 5);
        drawBadgePill(ctx, cx, 98, rightActive ? 'Luruskan Kaki Kanan • Tahan 3 Detik' : 'Ganti Kaki Kiri • Tahan 3 Detik');
        break;
      }

      case 'rom_telapak': {
        const angle = smoothOsc * 0.42;
        drawBadgePill(ctx, cx, 98, angle < 0 ? 'Arahkan Jari Kaki Ke Atas ↑' : 'Arahkan Jari Kaki Ke Bawah ↓');
        ctx.save();
        drawAnatomicalLimb(ctx, cx - 44, 175, cx - 44, 328, 42, 28, '#1e3a5f', '#172554');

        // Pergelangan & telapak kaki dengan kaos kaki nyaman
        ctx.translate(cx - 44, 332);
        ctx.rotate(angle);
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-20, -18, 134, 38, 19);
        ctx.fill();
        ctx.stroke();

        // Garis aksen jari kaki
        ctx.strokeStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(92, 1, 14, -0.7, 0.7);
        ctx.stroke();
        ctx.restore();

        drawArrow(ctx, cx + 106, 318, cx + 106, 258, '#ea580c', 5);
        drawArrow(ctx, cx + 106, 344, cx + 106, 396, '#0284c7', 5);
        break;
      }

      case 'senam_napas': {
        const inhale = isPlaying ? Math.sin(tSec * 1.1) : 0.7;
        const r = 64 + (inhale + 1) * 19;
        ctx.save();
        const aura = ctx.createRadialGradient(cx, 250, 20, cx, 250, r + 10);
        aura.addColorStop(0, 'rgba(20, 184, 166, 0.25)');
        aura.addColorStop(1, 'rgba(20, 184, 166, 0.02)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, 250, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        drawFriendlyPerson(ctx, cx, { seated: false, tSec });
        drawBadgePill(
          ctx,
          cx,
          98,
          inhale >= 0 ? 'Tarik Napas Dalam... (1 - 4)' : 'Hembuskan Pelan... (1 - 4)',
          inhale >= 0 ? '#ccfbf1' : '#fef3c7',
          inhale >= 0 ? '#0f766e' : '#92400e'
        );
        break;
      }

      case 'senam_jalan': {
        const stepL = Math.max(0, smoothOsc) * 32;
        const stepR = Math.max(0, -smoothOsc) * 32;
        drawFriendlyPerson(ctx, cx, {
          tSec,
          shoulderY: -Math.abs(smoothOsc) * 4,
          leftArm: [cx - 34, 224, cx - 54, 260 - stepR * 0.4, cx - 44, 290 - stepR * 0.8],
          rightArm: [cx + 34, 224, cx + 54, 260 - stepL * 0.4, cx + 44, 290 - stepL * 0.8],
          leftLeg: [cx - 17, 298, cx - 28, 348 - stepL * 0.7, cx - 22, floorY - 6 - stepL],
          rightLeg: [cx + 17, 298, cx + 28, 348 - stepR * 0.7, cx + 22, floorY - 6 - stepR]
        });
        drawBadgePill(ctx, cx, 98, 'Jalan di Tempat Pelan-Pelan');
        break;
      }

      case 'senam_angkat': {
        const up = easeInOutSine((Math.sin(tSec * 1.45) + 1) / 2);
        const hx = 56 - up * 26;
        const hy = 300 - up * 162;
        drawFriendlyPerson(ctx, cx, {
          tSec,
          leftArm: [cx - 34, 224, cx - 58, 232 - up * 48, cx - hx, hy],
          rightArm: [cx + 34, 224, cx + 58, 232 - up * 48, cx + hx, hy]
        });
        drawArrow(ctx, cx - 86, 280, cx - 86, 174, '#ea580c', 5);
        drawArrow(ctx, cx + 86, 280, cx + 86, 174, '#ea580c', 5);
        drawBadgePill(ctx, cx, 98, up > 0.5 ? 'Angkat Tangan & Tarik Napas ↑' : 'Turunkan Pelan & Buang Napas ↓');
        break;
      }

      case 'senam_tepuk': {
        const clapPhase = easeInOutSine((Math.sin(tSec * 2.3) + 1) / 2);
        const spread = 14 + clapPhase * 74;
        drawFriendlyPerson(ctx, cx, {
          tSec,
          leftArm: [cx - 34, 224, cx - 44 - clapPhase * 22, 248, cx - spread, 250],
          rightArm: [cx + 34, 224, cx + 44 + clapPhase * 22, 248, cx + spread, 250]
        });
        if (clapPhase < 0.16) {
          ctx.save();
          ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
          ctx.beginPath();
          ctx.arc(cx, 250, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawBadgePill(ctx, cx, 98, clapPhase < 0.25 ? '👏 Tepuk Tangan Gembira!' : '↔ Rentangkan Kedua Tangan');
        break;
      }

      case 'senam_pendinginan': {
        const sway = oscSlow * 5;
        drawFriendlyPerson(ctx, cx - 12, { tSec, headShiftX: sway, shoulderY: 3 });
        // Meja kecil + gelas air putih segar
        ctx.save();
        ctx.fillStyle = '#92400e';
        ctx.fillRect(cx + 80, 348, 56, 8);
        ctx.fillRect(cx + 104, 356, 8, 56);
        const gGrad = ctx.createLinearGradient(cx + 88, 294, cx + 128, 348);
        gGrad.addColorStop(0, '#e0f2fe');
        gGrad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = gGrad;
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cx + 90, 294, 36, 54, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Minum Air', cx + 108, 284);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Selesai! Lemaskan Badan & Tersenyum', '#dcfce7', '#166534');
        break;
      }

      case 'ht_periksa': {
        ctx.save();
        // Tensimeter digital realistis + layar LCD + gelombang detak jantung
        ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(62, 152, 174, 212, 18);
        ctx.fill();
        ctx.stroke();
        ctx.shadowColor = 'transparent';

        ctx.fillStyle = '#ecfdf5';
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(78, 170, 142, 96, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 31px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('120 / 80', 149, 216);
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.fillStyle = '#15803d';
        ctx.fillText('TENSI NORMAL', 149, 240);

        // Gelombang jantung hidup
        const pulseR = 11 + Math.abs(Math.sin(tSec * 3.2)) * 4;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(106, 304, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('76 x/mnt', 128, 309);

        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Cek Tensi Rutin', 149, 344);

        // Strip obat harian (Pagi & Malam)
        ctx.fillStyle = '#eff6ff';
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(256, 180, 140, 172, 16);
        ctx.fill();
        ctx.stroke();

        // Tablet kapsul realistis
        [232, 276].forEach((py, idx) => {
          ctx.fillStyle = idx === 0 ? '#f59e0b' : '#3b82f6';
          ctx.beginPath();
          ctx.roundRect(284, py, 38, 20, 10);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.roundRect(303, py, 19, 20, [0, 10, 10, 0]);
          ctx.fill();
          ctx.fillStyle = '#1e3a8a';
          ctx.font = 'bold 13px "Segoe UI", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(idx === 0 ? 'Pagi' : 'Malam', 332, py + 15);
        });
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Minum Obat Teratur', 326, 330);
        ctx.restore();
        drawCheckBadge(ctx, 384, 186);
        drawBadgePill(ctx, cx, 98, 'Periksa Tensi & Patuhi Jadwal Obat');
        break;
      }

      case 'ht_garam': {
        ctx.save();
        ctx.fillStyle = '#f0fdf4';
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(56, 160, 158, 196, 16);
        ctx.fill();
        ctx.stroke();

        // Sendok teh realistis + butiran garam
        const spoonGrad = ctx.createLinearGradient(88, 200, 186, 240);
        spoonGrad.addColorStop(0, '#cbd5e1');
        spoonGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = spoonGrad;
        ctx.beginPath();
        ctx.ellipse(116, 224, 30, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(142, 220, 52, 8, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(116, 220, 13, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Garam Maksimal', 135, 286);
        ctx.font = 'bold 20px "Segoe UI", sans-serif';
        ctx.fillText('1 Sendok Teh', 135, 316);
        drawCheckBadge(ctx, 198, 170);

        ctx.fillStyle = '#fef2f2';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(232, 160, 166, 196, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.fillText('KURANGI:', 315, 206);
        ctx.font = '600 16px "Segoe UI", sans-serif';
        ctx.fillText('• Ikan Asin', 315, 244);
        ctx.fillText('• Mi Instan', 315, 276);
        ctx.fillText('• Acar / Kerupuk', 315, 308);
        drawCrossMark(ctx, 378, 178, 18);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Batasi Garam agar Tensi Terkendali');
        break;
      }

      case 'ht_buah': {
        const bob = smoothOsc * 5;
        ctx.save();
        // Potongan Pepaya realistis dengan biji hitam
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(122, 254 + bob, 42, 58, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.ellipse(122, 254 + bob, 20, 34, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        [[-5, -10], [6, -4], [-3, 8], [4, 16], [0, 0]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.arc(122 + bx, 254 + bob + by, 3, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#7c2d12';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pepaya', 122, 344);

        // Pisang kuning matang
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(226, 224 - bob, 44, 0.25 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(226, 224 - bob, 44, 0.25 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = '#713f12';
        ctx.fillText('Pisang', 226, 344);

        // Daun Sayur Hijau Segar
        [0, -18, 18].forEach((ox, idx) => {
          ctx.fillStyle = idx === 1 ? '#16a34a' : '#22c55e';
          ctx.beginPath();
          ctx.ellipse(326 + ox * 0.5, 254 + bob + (idx === 0 ? -8 : 6), 24, 36, ox * 0.02, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#14532d';
        ctx.fillText('Sayur Hijau', 326, 344);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Buah & Sayur Segar Setiap Hari', '#dcfce7', '#166534');
        break;
      }

      case 'ht_tenang': {
        const ring = 60 + Math.abs(oscSlow) * 26;
        ctx.save();
        const calmGrad = ctx.createRadialGradient(cx, 258, 12, cx, 258, ring);
        calmGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
        calmGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
        ctx.fillStyle = calmGrad;
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, 258, ring, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawFriendlyPerson(ctx, cx, { seated: true, tSec });
        drawBadgePill(ctx, cx, 98, 'Duduk Tenang 15 Menit & Tidur Cukup', '#e0f2fe', '#0369a1');
        break;
      }

      case 'gizi_sayur_buah':
      case 'gizi_karbo':
      case 'gizi_lauk': {
        const focusIdx = animKey === 'gizi_sayur_buah' ? [0, 1] : animKey === 'gizi_karbo' ? [2] : [3];
        ctx.save();
        ctx.translate(cx, 266);
        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, 124, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#0f766e';
        ctx.stroke();

        const slices = [
          { start: -Math.PI / 2, end: 0, color: '#86efac', label: 'Sayur', lx: 46, ly: -38, tc: '#14532d' },
          { start: 0, end: Math.PI / 2, color: '#fca5a5', label: 'Buah', lx: 46, ly: 48, tc: '#7f1d1d' },
          { start: Math.PI / 2, end: Math.PI, color: '#fde68a', label: 'Nasi / Ubi', lx: -48, ly: 48, tc: '#78350f' },
          { start: Math.PI, end: Math.PI * 1.5, color: '#93c5fd', label: 'Lauk Sehat', lx: -48, ly: -38, tc: '#1e3a8a' }
        ];

        slices.forEach((s, idx) => {
          const active = focusIdx.includes(idx);
          const r = active ? 112 + smoothOsc * 4 : 98;
          ctx.save();
          ctx.globalAlpha = active ? 1 : 0.45;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, s.start, s.end);
          ctx.closePath();
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.strokeStyle = active ? '#0f766e' : '#ffffff';
          ctx.lineWidth = active ? 4 : 2;
          ctx.stroke();

          ctx.fillStyle = s.tc;
          ctx.font = active ? 'bold 17px "Segoe UI", sans-serif' : 'bold 14px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.label, s.lx, s.ly);
          ctx.restore();
        });
        ctx.restore();

        const pillMsg = animKey === 'gizi_sayur_buah'
          ? '1/2 Piring: Sayur & Buah Segar'
          : animKey === 'gizi_karbo'
            ? '1/4 Piring: Nasi Merah / Ubi'
            : '1/4 Piring: Ikan, Tahu, Tempe, Telur';
        drawBadgePill(ctx, cx, 98, pillMsg);
        break;
      }

      case 'gizi_air': {
        ctx.save();
        for (let i = 0; i < 6; i += 1) {
          const gx = 68 + (i % 3) * 58;
          const gy = i < 3 ? 168 : 254;
          const wave = Math.sin(tSec * 2.5 + i) * 2;
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(gx, gy, 42, 62, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.roundRect(gx + 3, gy + 18 + wave, 36, 40 - wave, 4);
          ctx.fill();
        }
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('6–8 Gelas Air Putih', 147, 348);

        ctx.fillStyle = '#fef2f2';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(252, 174, 150, 170, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.fillText('KURANGI:', 327, 214);
        ctx.font = '600 15px "Segoe UI", sans-serif';
        ctx.fillText('• Gorengan', 327, 246);
        ctx.fillText('• Santan Kental', 327, 276);
        ctx.fillText('• Teh Manis', 327, 306);
        drawCrossMark(ctx, 382, 190, 17);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Cukup Air Putih & Kurangi Minyak/Gula');
        break;
      }

      case 'aman_mandi': {
        ctx.save();
        // Dinding keramik kamar mandi
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(62, 154, 326, 228, 16);
        ctx.fill();
        ctx.stroke();

        // Garis keramik halus
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        for (let tx = 120; tx < 380; tx += 55) {
          ctx.beginPath();
          ctx.moveTo(tx, 154);
          ctx.lineTo(tx, 382);
          ctx.stroke();
        }

        // Pegangan tangan stainless steel dengan dudukan baut
        ctx.fillStyle = '#475569';
        ctx.fillRect(94, 216, 14, 20);
        ctx.fillRect(202, 216, 14, 20);
        const barGrad = ctx.createLinearGradient(100, 218, 100, 232);
        barGrad.addColorStop(0, '#e2e8f0');
        barGrad.addColorStop(0.5, '#94a3b8');
        barGrad.addColorStop(1, '#475569');
        ctx.fillStyle = barGrad;
        ctx.beginPath();
        ctx.roundRect(100, 219, 110, 14, 7);
        ctx.fill();

        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pegangan Dinding', 155, 260);

        // Keset karet bergerigi anti-licin
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.roundRect(220, 304, 134, 46, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('Keset Anti-Licin', 287, 333);
        drawCheckBadge(ctx, 358, 182);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Kamar Mandi Aman dengan Pegangan');
        break;
      }

      case 'aman_lampu': {
        const glow = 34 + Math.abs(smoothOsc) * 10;
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(62, 154, 326, 228, 16);
        ctx.fill();

        const grad = ctx.createRadialGradient(225, 208, 10, 225, 250, 155);
        grad.addColorStop(0, 'rgba(253, 224, 71, 0.94)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(62, 154, 326, 228);

        // Lampu gantung hangat
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(225, 154);
        ctx.lineTo(225, 192);
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(225, 212, glow * 0.62, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Lampu Terang di Malam Hari', 225, 345);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Nyalakan Lampu Saat Malam Hari');
        break;
      }

      case 'aman_lantai': {
        ctx.save();
        ctx.fillStyle = '#f0fdf4';
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(62, 158, 326, 220, 16);
        ctx.fill();
        ctx.stroke();

        drawArrow(ctx, 130, 336, 130, 198, '#16a34a', 7);
        drawArrow(ctx, 220, 336, 220, 198, '#16a34a', 7);
        drawCheckBadge(ctx, 175, 266, 25);

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(282, 275);
        ctx.bezierCurveTo(318, 240, 318, 320, 355, 285);
        ctx.stroke();
        drawCrossMark(ctx, 320, 280, 26);

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Jalur Jalan Bersih Tanpa Kabel', 225, 358);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Singkirkan Kabel & Barang di Lantai');
        break;
      }

      case 'aman_berdiri':
      default: {
        ctx.save();
        // Kasur & bantal rapi
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(52, 330, 162, 78, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(62, 314, 52, 22, 8);
        ctx.fill();
        ctx.restore();

        drawFriendlyPerson(ctx, 165, { seated: true, showChair: false, tSec });

        ctx.save();
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(245, 178, 152, 164, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1. Duduk Dulu', 321, 220);
        ctx.fillText('30 Detik', 321, 246);
        ctx.fillText('2. Baru Berdiri', 321, 284);
        ctx.fillText('3. Sandal Kesat', 321, 318);
        ctx.restore();
        drawBadgePill(ctx, cx, 98, 'Bangun Pelan & Pakai Sandal Kesat');
        break;
      }
    }
  }

  function formatMinSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function buildTimeline(steps) {
    let cursor = 0;
    const segments = steps.map((s, idx) => {
      const audioDur = Number(s.audioDur) || Math.max(8, Math.round(String(s.narasi || s.layarTeks || '').length * 0.08));
      const jedaDetik = Number(s.jedaDetik) || 5;
      const duration = audioDur + jedaDetik;
      const startSec = cursor;
      const endSec = cursor + duration;
      cursor = endSec;
      return {
        idx,
        step: s,
        audioDur,
        jedaDetik,
        duration,
        startSec,
        endSec
      };
    });
    return { segments, totalDuration: Math.max(1, cursor) };
  }

  function resolveTimeState(timeline, timeSec) {
    const t = Math.max(0, Math.min(timeline.totalDuration, Number(timeSec) || 0));
    const segs = timeline.segments;
    if (segs.length === 0) {
      return { stepIdx: 0, phase: 'narrate', audioOffset: 0, practiceLeftSec: 0, seg: null };
    }
    let seg = segs[segs.length - 1];
    for (let i = 0; i < segs.length; i += 1) {
      if (t < segs[i].endSec - 0.01 || i === segs.length - 1) {
        seg = segs[i];
        break;
      }
    }
    const offsetInStep = Math.max(0, t - seg.startSec);
    if (offsetInStep < seg.audioDur) {
      return {
        stepIdx: seg.idx,
        phase: 'narrate',
        audioOffset: offsetInStep,
        practiceLeftSec: 0,
        seg
      };
    }
    return {
      stepIdx: seg.idx,
      phase: 'practice',
      audioOffset: seg.audioDur,
      practiceLeftSec: Math.max(0, seg.endSec - t),
      seg
    };
  }

  function drawAnimatedFrame(ctx, w, h, video, stepIdx, steps, tSec, state) {
    const step = steps[stepIdx] || {};
    const totalSteps = Math.max(1, steps.length);
    const { isPlaying, phase, practiceLeftSec, currentTimeSec = 0, totalDuration = 1, playbackRate = 1.0, segments = [] } = state;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#f0fdfa');
    bgGrad.addColorStop(1, '#dcfce7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${video?.kategori || 'Panduan Sehat'}`, 24, 39);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    const rateLabel = playbackRate !== 1 ? ` • ${playbackRate}x` : '';
    ctx.fillText(`Langkah ${stepIdx + 1} dari ${totalSteps}${rateLabel}`, w - 24, 39);
    ctx.textAlign = 'left';

    // Kartu Animasi Kiri
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, 82, 404, 370, 18);
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    drawSceneIllustration(ctx, step.animKey || video?.urlOrPreset || 'rom_lansia', tSec, isPlaying);
    ctx.restore();

    // Kartu Penjelasan Kanan
    const boxX = 450;
    const boxY = 82;
    const boxW = w - boxX - 24;
    const boxH = 370;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    drawBadgePill(
      ctx,
      boxX + 22,
      boxY + 20,
      `LANGKAH ${stepIdx + 1} • ${step.hitungan || 'Ikuti Pelan'}`,
      '#ccfbf1',
      '#0f766e',
      'left'
    );

    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    const titleLines = wrapCanvasText(ctx, step.judulLangkah || `Langkah ${stepIdx + 1}`, boxW - 44);
    titleLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, boxX + 22, boxY + 88 + idx * 30);
    });

    const bodyStartY = boxY + 94 + Math.min(2, titleLines.length) * 30;
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 22px "Segoe UI", sans-serif';
    const bodyLines = wrapCanvasText(ctx, step.layarTeks || '', boxW - 44);
    bodyLines.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, boxX + 22, bodyStartY + idx * 32);
    });

    const statusY = boxY + boxH - 68;
    const statusBg = !isPlaying ? '#f1f5f9' : phase === 'practice' ? '#fef3c7' : '#dcfce7';
    const statusFg = !isPlaying ? '#334155' : phase === 'practice' ? '#92400e' : '#166534';
    ctx.fillStyle = statusBg;
    ctx.beginPath();
    ctx.roundRect(boxX + 20, statusY, boxW - 40, 46, 12);
    ctx.fill();
    ctx.fillStyle = statusFg;
    ctx.font = 'bold 17px "Segoe UI", sans-serif';
    const statusMsg = !isPlaying
      ? '⏸ Dijeda — Tekan Putar atau geser waktu di bawah'
      : phase === 'practice'
        ? `⏱️ Silakan Ikuti Gerakan... (${Math.max(1, Math.ceil(practiceLeftSec))} detik lagi)`
        : '🔊 Dengarkan Penjelasan...';
    ctx.fillText(statusMsg, boxX + 36, statusY + 29);
    ctx.restore();

    ctx.fillStyle = '#042f2e';
    ctx.fillRect(0, h - 70, w, 70);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    const footerStatus = isPlaying
      ? `▶ ${step.judulLangkah || video?.judul || ''}`
      : `⏸ ${step.judulLangkah || 'Siap Diputar'}`;
    ctx.fillText(footerStatus, 24, h - 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px "Segoe UI", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${formatMinSec(currentTimeSec)} / ${formatMinSec(totalDuration)}`, w - 24, h - 36);
    ctx.textAlign = 'left';

    const barX = 24;
    const barY = h - 20;
    const barW = w - 48;
    const pct = Math.max(0, Math.min(1, currentTimeSec / Math.max(1, totalDuration)));
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 9, 4.5);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(10, barW * pct), 9, 4.5);
    ctx.fill();

    ctx.fillStyle = '#042f2e';
    segments.slice(1).forEach((seg) => {
      const mx = barX + (seg.startSec / Math.max(1, totalDuration)) * barW;
      ctx.fillRect(mx - 1.5, barY - 1, 3, 11);
    });
  }

  async function render(container, ctx, params = {}) {
    const lid = ctx?.session?.userId;
    let activeTab = 'video';
    let selectedVideoId = params.selectedVideoId || null;
    let activeMusicId = null;
    let localMediaUrl = null;
    let uploadedBlobUrl = null;
    let sleepTimerHandle = null;

    let currentTimeSec = 0;
    let stepIdx = 0;
    let videoPlaying = false;
    let audioNarrate = true;
    let playbackRate = 1.0;
    let skipSeconds = 10;
    let playPhase = 'narrate';
    let practiceLeftSec = 0;
    let rafId = null;
    let lastFrameMs = null;
    let playToken = 0;
    let activeAudioStepIdx = -1;

    const mediaList = await NS.db.getAll('edukasi_media');
    const videos = mediaList.filter(
      (m) => m.tipe === 'video' && (!m.targetLansiaId || m.targetLansiaId === 'all' || m.targetLansiaId === lid)
    );
    const musics = mediaList.filter((m) => m.tipe === 'musik');
    if (!selectedVideoId || !videos.some((v) => v.id === selectedVideoId)) {
      if (videos[0]) selectedVideoId = videos[0].id;
    }

    const getActiveVideo = () => videos.find((v) => v.id === selectedVideoId) || videos[0];

    const revokeUploadedUrl = () => {
      if (uploadedBlobUrl) {
        try { URL.revokeObjectURL(uploadedBlobUrl); } catch (_e) {}
        uploadedBlobUrl = null;
      }
    };

    const stopVideoPlayer = ({ resetTime = false } = {}) => {
      videoPlaying = false;
      playToken += 1;
      activeAudioStepIdx = -1;
      lastFrameMs = null;
      NS.audio.stopSpeech();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resetTime) {
        currentTimeSec = 0;
        stepIdx = 0;
        playPhase = 'narrate';
        practiceLeftSec = 0;
      }
    };

    const pauseVideoPlayer = () => {
      videoPlaying = false;
      playToken += 1;
      lastFrameMs = null;
      NS.audio.pauseVoiceClip();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_e) {}
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updateTimelineDom = (video) => {
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      const seekEl = container.querySelector('#edu-seek-slider');
      const timeLabelEl = container.querySelector('#edu-time-label');
      if (seekEl && document.activeElement !== seekEl) {
        seekEl.max = String(timeline.totalDuration.toFixed(2));
        seekEl.value = String(currentTimeSec.toFixed(2));
      }
      if (timeLabelEl) {
        timeLabelEl.textContent = `${formatMinSec(currentTimeSec)} / ${formatMinSec(timeline.totalDuration)}`;
      }
      container.querySelectorAll('[data-jump-step]').forEach((li) => {
        const idx = Number(li.getAttribute('data-jump-step'));
        if (idx === stepIdx) {
          li.style.fontWeight = '800';
          li.style.color = '#fef08a';
          li.style.opacity = '1';
        } else {
          li.style.fontWeight = '500';
          li.style.color = '#ffffff';
          li.style.opacity = '0.9';
        }
      });
    };

    const syncAudioForCurrentTime = (video, forceStart = false) => {
      if (!video) return;
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      const resolved = resolveTimeState(timeline, currentTimeSec);
      const prevStepIdx = stepIdx;

      stepIdx = resolved.stepIdx;
      playPhase = resolved.phase;
      practiceLeftSec = resolved.practiceLeftSec;

      if (!videoPlaying) return;

      const myToken = playToken;
      const step = steps[stepIdx];
      if (!step) return;

      const clipSource = step.audioBlob || step.audioUrl;

      if (playPhase === 'narrate') {
        if (forceStart || activeAudioStepIdx !== stepIdx) {
          activeAudioStepIdx = stepIdx;
          if (prevStepIdx !== stepIdx) {
            NS.audio.playExerciseBeat(stepIdx);
          }
          if (clipSource) {
            NS.audio.playVoiceClip(clipSource, {
              offsetSec: resolved.audioOffset,
              rate: playbackRate,
              muted: !audioNarrate,
              onLoadedDuration: (realDur) => {
                if (realDur > 0 && Math.abs((step.audioDur || 0) - realDur) > 0.4) {
                  step.audioDur = Number(realDur.toFixed(2));
                }
              },
              onEnded: () => {
                if (!videoPlaying || myToken !== playToken) return;
                const latestTl = buildTimeline(getVideoSteps(video));
                const seg = latestTl.segments[stepIdx];
                if (seg) {
                  currentTimeSec = seg.startSec + seg.audioDur;
                  playPhase = 'practice';
                  practiceLeftSec = seg.jedaDetik;
                  activeAudioStepIdx = -1;
                }
              },
              onError: () => {
                if (!videoPlaying || myToken !== playToken) return;
                const st = NS.audio.getVoiceStatus();
                if (audioNarrate && st.hasIndonesian) {
                  NS.audio.speak(step.narasi || step.layarTeks, {
                    rate: Math.max(0.85, Math.min(1.25, playbackRate * 0.97)),
                    silentIfUnavailable: true
                  });
                }
              }
            });
          } else {
            const st = NS.audio.getVoiceStatus();
            if (audioNarrate && st.hasIndonesian) {
              NS.audio.speak(step.narasi || step.layarTeks, {
                rate: Math.max(0.85, Math.min(1.25, playbackRate * 0.97)),
                silentIfUnavailable: true
              });
            }
          }
        }
      } else if (activeAudioStepIdx !== -1) {
        activeAudioStepIdx = -1;
        NS.audio.pauseVoiceClip();
      }
    };

    const finishVideoPlayback = (video) => {
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      stopVideoPlayer({ resetTime: false });
      currentTimeSec = timeline.totalDuration;
      stepIdx = Math.max(0, steps.length - 1);
      playPhase = 'practice';
      practiceLeftSec = 0;

      NS.audio.playFinishCue();
      if (audioNarrate && video?.audioSelesaiUrl) {
        NS.audio.playVoiceClip(video.audioSelesaiUrl, { rate: playbackRate, muted: false });
      }
      NS.ui.toast('Semua gerakan selesai! Bagus sekali Bapak dan Ibu.', 'success');
      draw();
    };

    const seekTo = (targetSec, { autoResume = false } = {}) => {
      const video = getActiveVideo();
      if (!video) return;
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      currentTimeSec = Math.max(0, Math.min(timeline.totalDuration - 0.05, Number(targetSec) || 0));
      const resolved = resolveTimeState(timeline, currentTimeSec);
      stepIdx = resolved.stepIdx;
      playPhase = resolved.phase;
      practiceLeftSec = resolved.practiceLeftSec;

      if (autoResume && !videoPlaying) {
        videoPlaying = true;
      }
      playToken += 1;
      activeAudioStepIdx = -1;
      lastFrameMs = null;

      if (videoPlaying) {
        syncAudioForCurrentTime(video, true);
        startCanvasLoop(video);
      } else {
        NS.audio.pauseVoiceClip();
        startCanvasLoop(video);
      }
      updateTimelineDom(video);
    };

    const startCanvasLoop = (video) => {
      if (rafId) cancelAnimationFrame(rafId);
      const canvas = container.querySelector('#edu-video-canvas');
      if (!canvas) return;
      const c2d = canvas.getContext('2d');
      const steps = getVideoSteps(video);

      const renderFrame = (animSec) => {
        const tl = buildTimeline(steps);
        const resolved = resolveTimeState(tl, currentTimeSec);
        stepIdx = resolved.stepIdx;
        playPhase = resolved.phase;
        practiceLeftSec = resolved.practiceLeftSec;

        drawAnimatedFrame(c2d, canvas.width, canvas.height, video, stepIdx, steps, animSec, {
          isPlaying: videoPlaying,
          phase: playPhase,
          practiceLeftSec,
          currentTimeSec,
          totalDuration: tl.totalDuration,
          playbackRate,
          segments: tl.segments
        });
      };

      const loop = (ts) => {
        if (!document.body.contains(canvas)) {
          stopVideoPlayer();
          revokeUploadedUrl();
          return;
        }
        if (videoPlaying) {
          const dt = lastFrameMs === null ? 0 : Math.min(0.25, (ts - lastFrameMs) / 1000);
          lastFrameMs = ts;

          const tl = buildTimeline(steps);
          const curSeg = tl.segments[stepIdx];
          const clipTime = NS.audio.getVoiceClipTime();
          const hasClip = Boolean(curSeg && (curSeg.step.audioBlob || curSeg.step.audioUrl));

          if (playPhase === 'narrate' && hasClip && clipTime && !clipTime.paused && clipTime.duration > 0) {
            currentTimeSec = Math.min(curSeg.startSec + curSeg.audioDur, curSeg.startSec + clipTime.currentTime);
          } else {
            currentTimeSec += dt * playbackRate;
          }

          if (currentTimeSec >= tl.totalDuration) {
            finishVideoPlayback(video);
            return;
          }

          const beforeStep = stepIdx;
          const beforePhase = playPhase;
          const resolved = resolveTimeState(tl, currentTimeSec);
          if (resolved.stepIdx !== beforeStep || resolved.phase !== beforePhase) {
            syncAudioForCurrentTime(video, resolved.stepIdx !== beforeStep);
          }
          updateTimelineDom(video);
        }

        renderFrame(ts / 1000);
        if (videoPlaying) {
          rafId = requestAnimationFrame(loop);
        }
      };

      renderFrame(0.6 + currentTimeSec);
      if (videoPlaying) {
        lastFrameMs = null;
        rafId = requestAnimationFrame(loop);
      }
    };

    const draw = () => {
      const selectedVideo = getActiveVideo();
      revokeUploadedUrl();
      if (selectedVideo && selectedVideo.sumber === 'upload' && selectedVideo.videoBlob instanceof Blob) {
        uploadedBlobUrl = URL.createObjectURL(selectedVideo.videoBlob);
      }

      const steps = getVideoSteps(selectedVideo);
      const timeline = buildTimeline(steps);
      if (stepIdx >= steps.length) stepIdx = 0;
      const audioState = NS.audio.getState();

      container.innerHTML = `
        <div class="stack-lg">
          <div>
            <h1 style="margin:0;font-size:var(--text-2xl);">Video Latihan &amp; Edukasi Kesehatan</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);">
              Panduan gerak sendi, senam ringan, dan hasil penyuluhan dari petugas kesehatan dengan penjelasan Bahasa Indonesia yang jelas.
            </p>
          </div>

          <div class="tab-bar" style="width:100%;">
            <button type="button" class="tab-btn ${activeTab === 'video' ? 'active' : ''}" data-ed-tab="video" style="flex:1;">
              🎬 Video Latihan &amp; Edukasi (${videos.length})
            </button>
            <button type="button" class="tab-btn ${activeTab === 'musik' ? 'active' : ''}" data-ed-tab="musik" style="flex:1;">
              🎵 Musik &amp; Suara Tenang (${musics.length})
            </button>
          </div>

          ${activeTab === 'video' ? `
            <div class="grid-2" style="grid-template-columns:1.58fr 1fr;align-items:start;">
              <div class="card stack-md">
                ${selectedVideo ? `
                  <div class="row-between">
                    <div class="row-wrap">
                      <span class="badge badge-info">${NS.utils.escapeHtml(selectedVideo.kategori)}</span>
                      ${selectedVideo.sumber !== 'builtin' ? `<span class="badge badge-hijau">Dari Petugas: ${NS.utils.escapeHtml(selectedVideo.petugasNama || 'Posbindu')}</span>` : ''}
                    </div>
                    <span class="badge badge-hijau">Durasi: ${selectedVideo.sumber === 'builtin' || selectedVideo.sumber === 'petugas_animasi' ? formatMinSec(timeline.totalDuration) : NS.utils.escapeHtml(selectedVideo.durasi || '-')}</span>
                  </div>
                  <h2 style="margin:0;font-size:var(--text-xl);">${NS.utils.escapeHtml(selectedVideo.judul)}</h2>

                  ${(selectedVideo.hasilEdukasi || selectedVideo.sumber !== 'builtin') ? `
                    <div class="alert-box hijau">
                      <strong>📋 Hasil Edukasi &amp; Pesan dari Petugas:</strong>
                      <div style="margin-top:4px;">${NS.utils.escapeHtml(selectedVideo.hasilEdukasi || selectedVideo.deskripsi || '-')}</div>
                      ${selectedVideo.tanggalEdukasi ? `<div style="font-size:var(--text-xs);margin-top:6px;opacity:0.85;">Tanggal: ${NS.utils.formatDateID(selectedVideo.tanggalEdukasi)}</div>` : ''}
                    </div>
                  ` : ''}

                  ${localMediaUrl ? `
                    <video class="video-frame" controls src="${localMediaUrl}"></video>
                  ` : selectedVideo.sumber === 'upload' && uploadedBlobUrl ? `
                    <video class="video-frame" controls src="${uploadedBlobUrl}"></video>
                  ` : selectedVideo.sumber === 'url' ? (() => {
                    const yt = toYouTubeEmbed(selectedVideo.urlOrPreset);
                    return yt
                      ? `<iframe class="video-frame" src="${NS.utils.escapeHtml(yt)}" allowfullscreen title="Video Edukasi"></iframe>`
                      : `<video class="video-frame" controls src="${NS.utils.escapeHtml(selectedVideo.urlOrPreset)}"></video>`;
                  })() : `
                    <div class="edu-video-stage" id="edu-video-stage">
                      <canvas id="edu-video-canvas" width="960" height="540" style="width:100%;height:auto;border-radius:var(--radius-md);background:#f0fdfa;display:block;"></canvas>

                      <div class="edu-timeline-bar">
                        <div class="row-between" style="margin-bottom:6px;">
                          <span style="font-size:var(--text-sm);font-weight:700;color:#ccfbf1;">⏱️ Geser Waktu Video (Menit : Detik)</span>
                          <span id="edu-time-label" class="edu-time-badge">${formatMinSec(currentTimeSec)} / ${formatMinSec(timeline.totalDuration)}</span>
                        </div>
                        <input
                          type="range"
                          id="edu-seek-slider"
                          class="edu-seek-slider"
                          min="0"
                          max="${timeline.totalDuration.toFixed(2)}"
                          step="0.1"
                          value="${currentTimeSec.toFixed(2)}"
                          aria-label="Geser menit dan detik video"
                        />
                      </div>

                      <div class="row-wrap">
                        <button type="button" class="btn btn-secondary" id="btn-vid-rewind" title="Putar mundur ${skipSeconds} detik">
                          ⏪ -${skipSeconds} Detik
                        </button>
                        <button type="button" class="btn btn-lg" style="background:#facc15;color:#0f172a;flex:2;min-width:200px;" id="btn-vid-toggle">
                          ${videoPlaying ? '⏸ Jeda Video' : (currentTimeSec > 0.5 && currentTimeSec < timeline.totalDuration - 0.5 ? '▶ Lanjutkan Video' : '▶ Putar Video + Suara')}
                        </button>
                        <button type="button" class="btn btn-secondary" id="btn-vid-forward" title="Maju cepat ${skipSeconds} detik">
                          ⏩ +${skipSeconds} Detik
                        </button>
                      </div>

                      <div class="row-wrap">
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-prev">⏮ Langkah Sebelumnya</button>
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-repeat">🔁 Ulangi Langkah Ini</button>
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-next">⏭ Langkah Berikutnya</button>
                        <button type="button" class="btn btn-secondary btn-sm" id="btn-vid-restart">↺ Dari Awal (00:00)</button>
                      </div>

                      <div class="edu-settings-panel stack-sm">
                        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                          <div class="row-wrap" style="align-items:center;">
                            <span style="font-size:var(--text-xs);color:#ccfbf1;font-weight:700;">Kecepatan Video:</span>
                            ${[
                              { r: 0.75, lbl: '0.75x Pelan' },
                              { r: 1.0, lbl: '1.0x Normal' },
                              { r: 1.25, lbl: '1.25x Cepat' },
                              { r: 1.5, lbl: '1.5x Lebih Cepat' },
                              { r: 2.0, lbl: '2.0x' }
                            ].map((opt) => `
                              <button type="button" class="btn btn-sm ${Math.abs(playbackRate - opt.r) < 0.01 ? 'btn-accent' : 'btn-secondary'}" data-speed="${opt.r}">
                                ${opt.lbl}
                              </button>
                            `).join('')}
                          </div>
                        </div>

                        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                          <div class="row-wrap" style="align-items:center;">
                            <span style="font-size:var(--text-xs);color:#ccfbf1;font-weight:700;">Atur Lompatan Mundur/Maju:</span>
                            ${[5, 10, 15, 30].map((sec) => `
                              <button type="button" class="btn btn-sm ${skipSeconds === sec ? 'btn-accent' : 'btn-secondary'}" data-skip="${sec}">
                                ${sec} Dtk
                              </button>
                            `).join('')}
                          </div>
                          <div class="row-wrap">
                            <button type="button" class="btn btn-sm btn-soft" id="btn-vid-voice">
                              ${audioNarrate ? '🔊 Suara Aktif' : '🔇 Suara Bisu'}
                            </button>
                            <button type="button" class="btn btn-sm btn-secondary" id="btn-vid-fullscreen">⛶ Layar Penuh</button>
                          </div>
                        </div>
                      </div>

                      <div style="background:rgba(255,255,255,0.12);border-radius:var(--radius-sm);padding:12px 16px;">
                        <strong>Daftar Langkah &amp; Waktu (Ketuk untuk melompat):</strong>
                        <ol style="margin:8px 0 0;padding-left:22px;display:grid;gap:8px;font-size:var(--text-sm);">
                          ${timeline.segments.map((seg, idx) => `
                            <li data-jump-step="${idx}" style="cursor:pointer;${idx === stepIdx ? 'font-weight:800;color:#fef08a;' : 'opacity:0.92;'}">
                              <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;margin-right:6px;">${formatMinSec(seg.startSec)}</span>
                              <strong>${NS.utils.escapeHtml(seg.step.judulLangkah)}</strong> — ${NS.utils.escapeHtml(seg.step.layarTeks)}
                            </li>
                          `).join('')}
                        </ol>
                      </div>
                    </div>
                  `}

                  <div class="row-between" style="padding-top:6px;">
                    <label class="btn btn-secondary" style="cursor:pointer;">
                      📁 Atau Putar Video MP4 dari Perangkat
                      <input type="file" id="inp-local-video" accept="video/*" style="display:none;" />
                    </label>
                    ${localMediaUrl ? `<button type="button" class="btn btn-soft" id="btn-clear-local-vid">Kembali ke Video Edukasi</button>` : ''}
                  </div>
                ` : '<p>Belum ada materi video.</p>'}
              </div>

              <div class="card stack-sm">
                <h3 class="card-title">Pilih Video Edukasi</h3>
                ${videos.map((v) => `
                  <button type="button" class="checklist-item ${selectedVideo && selectedVideo.id === v.id ? 'checked' : ''}" data-pick-vid="${v.id}" style="width:100%;text-align:left;">
                    <div>
                      <div style="font-weight:700;">
                        ${v.sumber !== 'builtin' ? '📌 ' : ''}${NS.utils.escapeHtml(v.judul)}
                      </div>
                      <div style="font-size:var(--text-xs);color:var(--color-text-muted);">
                        ${NS.utils.escapeHtml(v.kategori)} • ${NS.utils.escapeHtml(v.durasi || '-')}
                        ${v.sumber !== 'builtin' ? ' • Kiriman Petugas' : ''}
                      </div>
                    </div>
                    <span>▶</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="grid-2" style="align-items:start;">
              <div class="audio-player-box stack-md">
                <div class="row-between">
                  <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;">
                    ${audioState.isPlaying ? '🔊 Sedang Diputar' : '⏸ Siap Diputar'}
                  </span>
                  <span style="font-size:var(--text-sm);opacity:0.85;">Musik Penenang</span>
                </div>

                <div>
                  <h2 style="margin:0 0 6px;font-size:var(--text-xl);color:#fff;">
                    ${NS.utils.escapeHtml((musics.find((m) => m.id === activeMusicId) || musics[0])?.judul || 'Pilih Musik Penenang')}
                  </h2>
                  <p style="margin:0;opacity:0.85;font-size:var(--text-sm);">
                    ${NS.utils.escapeHtml((musics.find((m) => m.id === activeMusicId) || musics[0])?.deskripsi || '')}
                  </p>
                </div>

                <div class="row-wrap">
                  <button type="button" class="btn btn-lg" style="background:#14b8a6;color:#042f2e;flex:1;" id="btn-audio-play">
                    ▶ Putar Musik
                  </button>
                  <button type="button" class="btn btn-lg" style="background:rgba(255,255,255,0.16);color:#fff;flex:1;" id="btn-audio-stop">
                    ⏹ Hentikan
                  </button>
                </div>

                <div class="form-group">
                  <label style="font-size:var(--text-sm);color:#ccfbf1;">Atur Volume Suara</label>
                  <input type="range" id="rng-volume" min="0" max="1" step="0.05" value="${audioState.currentVolume}" style="width:100%;" />
                </div>

                <div class="row-between">
                  <span style="font-size:var(--text-sm);color:#ccfbf1;">Berhenti Otomatis Dalam:</span>
                  <div class="row-wrap">
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="5">5 Mnt</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="15">15 Mnt</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="30">30 Mnt</button>
                  </div>
                </div>

                <div style="border-top:1px solid rgba(255,255,255,0.18);padding-top:12px;">
                  <label class="btn btn-secondary" style="width:100%;cursor:pointer;">
                    🎶 Atau Putar File Musik MP3 dari Perangkat Anda
                    <input type="file" id="inp-local-audio" accept="audio/*" style="display:none;" />
                  </label>
                  <audio id="local-audio-el" controls class="hidden" style="width:100%;margin-top:10px;"></audio>
                </div>
              </div>

              <div class="card stack-sm">
                <h3 class="card-title">Pilih Musik &amp; Suara Alam</h3>
                ${musics.map((m) => {
                  const isActive = (activeMusicId || musics[0]?.id) === m.id;
                  return `
                    <button type="button" class="checklist-item ${isActive ? 'checked' : ''}" data-pick-music="${m.id}" style="width:100%;text-align:left;">
                      <div>
                        <div style="font-weight:700;">🎵 ${NS.utils.escapeHtml(m.judul)}</div>
                        <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${NS.utils.escapeHtml(m.kategori)}</div>
                      </div>
                      <span class="badge badge-info">Putar</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-ed-tab]').forEach((b) => {
        b.onclick = () => {
          stopVideoPlayer();
          activeTab = b.getAttribute('data-ed-tab');
          draw();
        };
      });

      if (activeTab === 'video') {
        startCanvasLoop(selectedVideo);

        container.querySelectorAll('[data-pick-vid]').forEach((b) => {
          b.onclick = () => {
            stopVideoPlayer({ resetTime: true });
            selectedVideoId = b.getAttribute('data-pick-vid');
            localMediaUrl = null;
            draw();
          };
        });

        const seekEl = container.querySelector('#edu-seek-slider');
        if (seekEl && selectedVideo) {
          seekEl.oninput = (e) => {
            seekTo(Number(e.target.value));
          };
        }

        const rewindBtn = container.querySelector('#btn-vid-rewind');
        if (rewindBtn && selectedVideo) {
          rewindBtn.onclick = () => {
            seekTo(currentTimeSec - skipSeconds);
          };
        }

        const forwardBtn = container.querySelector('#btn-vid-forward');
        if (forwardBtn && selectedVideo) {
          forwardBtn.onclick = () => {
            seekTo(currentTimeSec + skipSeconds);
          };
        }

        container.querySelectorAll('[data-jump-step]').forEach((li) => {
          li.onclick = () => {
            const targetIdx = Number(li.getAttribute('data-jump-step'));
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: true });
              draw();
            }
          };
        });

        const toggleBtn = container.querySelector('#btn-vid-toggle');
        if (toggleBtn && selectedVideo) {
          toggleBtn.onclick = () => {
            if (videoPlaying) {
              pauseVideoPlayer();
              draw();
              return;
            }
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            if (currentTimeSec >= tl.totalDuration - 0.3) {
              currentTimeSec = 0;
            }
            videoPlaying = true;
            draw();
            syncAudioForCurrentTime(selectedVideo, true);
          };
        }

        const prevBtn = container.querySelector('#btn-vid-prev');
        if (prevBtn && selectedVideo) {
          prevBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const totalSteps = Math.max(1, tl.segments.length);
            const targetIdx = (stepIdx - 1 + totalSteps) % totalSteps;
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: videoPlaying });
              draw();
            }
          };
        }

        const repeatBtn = container.querySelector('#btn-vid-repeat');
        if (repeatBtn && selectedVideo) {
          repeatBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const seg = tl.segments[stepIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: true });
              draw();
            }
          };
        }

        const nextBtn = container.querySelector('#btn-vid-next');
        if (nextBtn && selectedVideo) {
          nextBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const totalSteps = Math.max(1, tl.segments.length);
            const targetIdx = (stepIdx + 1) % totalSteps;
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: videoPlaying });
              draw();
            }
          };
        }

        const restartBtn = container.querySelector('#btn-vid-restart');
        if (restartBtn && selectedVideo) {
          restartBtn.onclick = () => {
            seekTo(0, { autoResume: true });
            draw();
          };
        }

        const voiceBtn = container.querySelector('#btn-vid-voice');
        if (voiceBtn) {
          voiceBtn.onclick = () => {
            audioNarrate = !audioNarrate;
            NS.audio.setVoiceMuted(!audioNarrate);
            if (!audioNarrate && typeof window !== 'undefined' && 'speechSynthesis' in window) {
              try { window.speechSynthesis.cancel(); } catch (_e) {}
            }
            draw();
          };
        }

        const fsBtn = container.querySelector('#btn-vid-fullscreen');
        const canvasEl = container.querySelector('#edu-video-canvas');
        if (fsBtn && canvasEl) {
          fsBtn.onclick = () => {
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            } else if (canvasEl.requestFullscreen) {
              canvasEl.requestFullscreen().catch(() => {});
            }
          };
        }

        container.querySelectorAll('[data-speed]').forEach((sb) => {
          sb.onclick = () => {
            playbackRate = Number(sb.getAttribute('data-speed'));
            NS.audio.setVoicePlaybackRate(playbackRate);
            NS.ui.toast(`Kecepatan video diatur ke ${playbackRate}x`, 'info');
            draw();
          };
        });

        container.querySelectorAll('[data-skip]').forEach((kb) => {
          kb.onclick = () => {
            skipSeconds = Number(kb.getAttribute('data-skip'));
            NS.ui.toast(`Lompatan mundur/maju diatur ke ${skipSeconds} detik`, 'info');
            draw();
          };
        });

        const inpVid = container.querySelector('#inp-local-video');
        if (inpVid) {
          inpVid.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            stopVideoPlayer({ resetTime: true });
            localMediaUrl = URL.createObjectURL(file);
            draw();
          };
        }
        const clrBtn = container.querySelector('#btn-clear-local-vid');
        if (clrBtn) {
          clrBtn.onclick = () => {
            localMediaUrl = null;
            draw();
          };
        }
      }

      if (activeTab === 'musik') {
        const playTrack = (m) => {
          if (!m) return;
          activeMusicId = m.id;
          if (m.sumber === 'builtin') {
            NS.audio.playPreset(m.urlOrPreset);
            NS.ui.toast(`Memutar: ${m.judul}`, 'success');
          } else {
            NS.audio.stop();
            const audioEl = container.querySelector('#local-audio-el');
            audioEl.src = m.urlOrPreset;
            audioEl.classList.remove('hidden');
            audioEl.play().catch(() => {});
          }
          draw();
        };

        container.querySelectorAll('[data-pick-music]').forEach((b) => {
          b.onclick = () => {
            const m = musics.find((x) => x.id === b.getAttribute('data-pick-music'));
            playTrack(m);
          };
        });

        container.querySelector('#btn-audio-play').onclick = () => {
          const m = musics.find((x) => x.id === activeMusicId) || musics[0];
          playTrack(m);
        };
        container.querySelector('#btn-audio-stop').onclick = () => {
          NS.audio.stop();
          const audioEl = container.querySelector('#local-audio-el');
          if (audioEl) audioEl.pause();
          NS.ui.toast('Musik dihentikan.', 'info');
          draw();
        };
        container.querySelector('#rng-volume').oninput = (e) => {
          NS.audio.setVolume(e.target.value);
        };
        container.querySelectorAll('[data-sleep]').forEach((b) => {
          b.onclick = () => {
            const mins = Number(b.getAttribute('data-sleep'));
            if (sleepTimerHandle) clearTimeout(sleepTimerHandle);
            sleepTimerHandle = setTimeout(() => {
              NS.audio.stop();
              NS.ui.toast('Timer tidur selesai, musik dimatikan.', 'info');
            }, mins * 60 * 1000);
            NS.ui.toast(`Timer diset: musik akan berhenti dalam ${mins} menit.`, 'success');
          };
        });
        container.querySelector('#inp-local-audio').onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          NS.audio.stop();
          const audioEl = container.querySelector('#local-audio-el');
          audioEl.src = URL.createObjectURL(file);
          audioEl.classList.remove('hidden');
          audioEl.play().catch(() => {});
          NS.ui.toast(`Memutar audio: ${file.name}`, 'success');
        };
      }
    };

    draw();
  }

  NS.views = NS.views || {};
  NS.views.lansiaEdukasi = { render };
})();
