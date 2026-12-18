/* Sadguru Whispers Studio
 * Whisper + images × templates/layouts → auto-styled ideas → approve → ZIP.
 */
(() => {
  'use strict';

  // Text styles (font + colours)
  // ---------------------------------------------------------------------------
  const STYLES = [
    { id: 'classic', name: 'Classic Brown', family: 'IM Fell English', weight: 400, onLight: '#96643a', onDark: '#f6ead8', panel: '#efe7dc', on: true },
    { id: 'elegant', name: 'Elegant Serif', family: 'Cormorant Garamond', weight: 600, onLight: '#4a3423', onDark: '#ffffff', panel: '#f6f1ea', on: true },
    { id: 'saffron', name: 'Saffron', family: 'Playfair Display', weight: 500, onLight: '#b5541c', onDark: '#ffd9a8', panel: '#fbf3e6', on: false },
    { id: 'clean', name: 'Clean Sans', family: 'Lato', weight: 300, onLight: '#2f2a26', onDark: '#ffffff', panel: '#ffffff', on: false },
    { id: 'ink', name: 'Soft Ink', family: 'Lora', weight: 500, onLight: '#2f2a26', onDark: '#ffffff', panel: '#ffffff', on: false },
  ];

  // ---------------------------------------------------------------------------
  // Layouts. Each draws background + image + overlays and returns where the
  // text, header and logo go. Boxes are fractions of width/height.
  // ---------------------------------------------------------------------------
  const LAYOUTS = [
    {
      id: 'text-left', name: 'Text left (classic)', on: true,
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, 1, 0.5);
        hGradient(ctx, W, H, s.panel, 'left');
        return { text: { x: .065, y: .16, w: .46, h: .55, align: 'left', valign: 'top' }, dark: false, brand: 'top-right', logo: 'bottom-left' };
      },
    },
    {
      id: 'text-right', name: 'Text right', on: true,
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, 0, 0.5);
        hGradient(ctx, W, H, s.panel, 'right');
        return { text: { x: .475, y: .16, w: .46, h: .55, align: 'right', valign: 'top' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
    {
      id: 'text-top', name: 'Text top', on: false,
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, 0.5, 1);
        vGradient(ctx, W, H, s.panel, 'top');
        return { text: { x: .08, y: .1, w: .84, h: .32, align: 'center', valign: 'top' }, dark: false, brand: 'bottom-right', logo: 'bottom-left' };
      },
    },
    {
      id: 'text-bottom', name: 'Text bottom (dark)', on: true,
      draw(ctx, W, H, img) {
        drawCover(ctx, img, 0, 0, W, H, 0.5, 0.2);
        vGradient(ctx, W, H, '#140c05', 'bottom', .88);
        return { text: { x: .08, y: .6, w: .84, h: .28, align: 'center', valign: 'bottom' }, dark: true, brand: 'top-right', logo: 'top-left' };
      },
    },
    {
      id: 'center', name: 'Center overlay', on: false,
      draw(ctx, W, H, img) {
        drawCover(ctx, img, 0, 0, W, H, 0.5, 0.5);
        ctx.fillStyle = 'rgba(20,12,5,0.55)';
        ctx.fillRect(0, 0, W, H);
        return { text: { x: .1, y: .22, w: .8, h: .56, align: 'center', valign: 'middle' }, dark: true, brand: 'top-center', logo: 'bottom-center' };
      },
    },
    {
      id: 'split', name: 'Split panel', on: false,
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel;
        ctx.fillRect(0, 0, W, H);
        drawCover(ctx, img, W * .5, 0, W * .5, H, 0.5, 0.5);
        return { text: { x: .06, y: .14, w: .39, h: .7, align: 'left', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-left' };
      },
    },
    {
      id: 'framed', name: 'Photo + caption', on: false,
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel;
        ctx.fillRect(0, 0, W, H);
        drawCover(ctx, img, 0, 0, W, H * .6, 0.5, 0.3);
        return { text: { x: .08, y: .64, w: .84, h: .25, align: 'center', valign: 'middle' }, dark: false, brand: 'top-right-on-photo', logo: 'bottom-center' };
      },
    },
    {
      id: 'circle', name: 'Circle portrait',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const r = Math.min(W, H) * .23, cx = W / 2, cy = H * .1 + r + W * .03;
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, .5, .3); ctx.restore();
        ctx.strokeStyle = rgba(s.onLight, .35); ctx.lineWidth = W * .004;
        ctx.beginPath(); ctx.arc(cx, cy, r + W * .02, 0, Math.PI * 2); ctx.stroke();
        const top = (cy + r) / H + .06;
        return { text: { x: .1, y: top, w: .8, h: .9 - top, align: 'center', valign: 'top' }, dark: false, brand: 'top-right', logo: 'bottom-center' };
      },
    },
    {
      id: 'arch', name: 'Arch window',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const x = W * .07, y = H * .1, w = W * .42, h = H * .8, r = w / 2;
        ctx.save(); ctx.beginPath();
        ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
        ctx.clip(); drawCover(ctx, img, x, y, w, h, .5, .3); ctx.restore();
        return { text: { x: .55, y: .18, w: .38, h: .64, align: 'left', valign: 'middle' }, dark: false, brand: 'top-right', logo: 'bottom-right' };
      },
    },
    {
      id: 'polaroid', name: 'Polaroid',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const fw = W * .58, fh = Math.min(H * .58, fw * 1.12), fx = (W - fw) / 2, fy = H * .08, pad = fw * .05;
        ctx.save();
        ctx.translate(fx + fw / 2, fy + fh / 2); ctx.rotate(-.035); ctx.translate(-fw / 2, -fh / 2);
        ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = W * .03; ctx.shadowOffsetY = W * .01;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, fw, fh);
        ctx.shadowColor = 'transparent';
        drawCover(ctx, img, pad, pad, fw - pad * 2, fh - pad * 3.2, .5, .3);
        ctx.restore();
        const top = (fy + fh) / H + .06;
        return { text: { x: .14, y: top, w: .72, h: .93 - top, align: 'center', valign: 'top' }, dark: false, brand: 'top-left', logo: 'bottom-left' };
      },
    },
    {
      id: 'inset-frame', name: 'Framed photo',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const m = W * .06;
        drawCover(ctx, img, m, m, W - m * 2, H - m * 2, .5, .3);
        const g = ctx.createLinearGradient(0, H - m, 0, H * .4);
        g.addColorStop(0, 'rgba(15,10,5,.85)'); g.addColorStop(1, 'rgba(15,10,5,0)');
        ctx.fillStyle = g; ctx.fillRect(m, H * .4, W - m * 2, H * .6 - m);
        return { text: { x: .12, y: .6, w: .76, h: .27, align: 'center', valign: 'bottom' }, dark: true, brand: 'top-center', logo: 'bottom-left', brandColor: rgba(s.onLight, .75) };
      },
    },
    {
      id: 'diagonal', name: 'Diagonal cut',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.beginPath();
        ctx.moveTo(W * .5, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * .72, H); ctx.closePath();
        ctx.clip(); drawCover(ctx, img, W * .5, 0, W * .5, H, .5, .3); ctx.restore();
        ctx.strokeStyle = rgba(s.onLight, .8); ctx.lineWidth = W * .006;
        ctx.beginPath(); ctx.moveTo(W * .47, 0); ctx.lineTo(W * .69, H); ctx.stroke();
        return { text: { x: .065, y: .18, w: .4, h: .62, align: 'left', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-left' };
      },
    },
    {
      id: 'quote-mark', name: 'Big quote mark',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = rgba(s.onLight, .16);
        ctx.font = `700 ${Math.round(W * .42)}px Georgia, serif`; ctx.textBaseline = 'top';
        ctx.fillText('\u201C', W * .06, -W * .02);
        if (!img._plain) { // small round photo at the bottom
          const r = Math.min(W, H) * .075, cx = W / 2, cy = H * .83;
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
          drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, .5, .3); ctx.restore();
          ctx.strokeStyle = rgba(s.onLight, .5); ctx.lineWidth = W * .004;
          ctx.beginPath(); ctx.arc(cx, cy, r + W * .012, 0, Math.PI * 2); ctx.stroke();
        }
        return { text: { x: .12, y: .22, w: .76, h: img._plain ? .6 : .46, align: 'center', valign: 'middle' }, dark: false, brand: 'top-right', logo: 'bottom-left' };
      },
    },
    {
      id: 'editorial', name: 'Editorial',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        drawCover(ctx, img, 0, 0, W, H * .55, .5, .3);
        ctx.fillStyle = s.onLight; ctx.fillRect(W * .08, H * .615, W * .09, W * .007);
        return { text: { x: .08, y: .65, w: .84, h: .27, align: 'left', valign: 'top' }, dark: false, brand: 'top-left', logo: 'bottom-right', brandColor: 'rgba(255,255,255,.9)' };
      },
    },
    {
      id: 'frosted', name: 'Frosted card',
      draw(ctx, W, H, img, s) {
        // soft blurred photo: draw tiny, then scale up
        const t = document.createElement('canvas');
        t.width = 40; t.height = Math.max(1, Math.round(40 * H / W));
        drawCover(t.getContext('2d'), img, 0, 0, t.width, t.height, .5, .4);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(t, 0, 0, W, H);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, W, H);
        const cx = W * .1, cy = H * .27, cw = W * .8, ch = H * .46;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = W * .04; ctx.shadowOffsetY = W * .01;
        ctx.fillStyle = rgba(s.panel, .86); roundRect(ctx, cx, cy, cw, ch, W * .03); ctx.fill(); ctx.restore();
        return { text: { x: .16, y: .32, w: .68, h: .36, align: 'center', valign: 'middle' }, dark: false, brand: 'top-center', logo: 'bottom-center', brandColor: 'rgba(255,255,255,.9)' };
      },
    },
    {
      id: 'duotone', name: 'Duotone',
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, .5, .35);
        ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = toHex(mix(hexRgb(s.onLight), [0, 0, 0], .25)); ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H);
        return { text: { x: .12, y: .28, w: .76, h: .44, align: 'center', valign: 'middle' }, dark: true, brand: 'top-center', logo: 'bottom-center' };
      },
    },
    {
      id: 'card-on-photo', name: 'Card on photo',
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, .5, .3);
        const cx = W * .06, cy = H * .58, cw = W * .64, ch = H * .35;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = W * .03; ctx.shadowOffsetY = W * .008;
        ctx.fillStyle = rgba(s.panel, .96); roundRect(ctx, cx, cy, cw, ch, W * .018); ctx.fill(); ctx.restore();
        ctx.fillStyle = s.onLight; ctx.fillRect(cx, cy + ch * .15, W * .008, ch * .7);
        return { text: { x: .1, y: .62, w: .56, h: .27, align: 'left', valign: 'middle' }, dark: false, brand: 'top-right', logo: 'top-left', brandColor: 'rgba(255,255,255,.9)' };
      },
    },
    // ----- Graphic layouts -----
    {
      id: 'mandala', name: 'Mandala',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const m = Math.min(W, H), r = m * .15, cx = W / 2, cy = H * .3;
        petalRing(ctx, cx, cy, r * 1.15, 36, r * .55, r * .12, rgba(s.onLight, .1), Math.PI / 36);
        petalRing(ctx, cx, cy, r * 1.08, 24, r * .48, r * .17, rgba(s.onLight, .18));
        dotRing(ctx, cx, cy, r * 1.85, 72, m * .004, rgba(s.onLight, .35));
        dotRing(ctx, cx, cy, r * 1.97, 36, m * .0065, rgba(s.onLight, .25));
        photoCircle(ctx, img, cx, cy, r, s.panel, m * .012);
        const top = (cy + r * 2) / H + .03;
        return { text: { x: .1, y: top, w: .8, h: .93 - top, align: 'center', valign: 'top' }, dark: false, brand: 'top-right', logo: 'bottom-left' };
      },
    },
    {
      id: 'lotus', name: 'Lotus',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        roundRect(ctx, W * .12, H * .07, W * .76, H * .45, W * .04);
        ctx.save(); ctx.clip(); drawCover(ctx, img, W * .12, H * .07, W * .76, H * .45, .5, .3); ctx.restore();
        drawLotus(ctx, W / 2, H * .985, W * .36, s.onLight, .22);
        return { text: { x: .1, y: .56, w: .8, h: .25, align: 'center', valign: 'middle' }, dark: false, brand: 'top-right-on-photo', logo: 'bottom-left' };
      },
    },
    {
      id: 'sunburst', name: 'Sunburst',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const m = Math.min(W, H), cx = W / 2, cy = H * .32, R = Math.hypot(W, H);
        ctx.fillStyle = rgba(s.onLight, .07);
        for (let i = 0; i < 36; i += 2) {
          const a0 = i * Math.PI / 18, a1 = (i + 1) * Math.PI / 18;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.fill();
        }
        photoCircle(ctx, img, cx, cy, m * .19, s.panel, m * .02);
        return { text: { x: .1, y: (cy + m * .19) / H + .07, w: .8, h: .9 - ((cy + m * .19) / H + .07), align: 'center', valign: 'top' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
    {
      id: 'ornate', name: 'Ornate border',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const acc = s.onLight, m1 = W * .04, m2 = W * .056;
        ctx.strokeStyle = acc; ctx.lineWidth = W * .004; ctx.strokeRect(m1, m1, W - m1 * 2, H - m1 * 2);
        ctx.lineWidth = W * .0015; ctx.strokeRect(m2, m2, W - m2 * 2, H - m2 * 2);
        for (const [x, y] of [[m1, m1], [W - m1, m1], [m1, H - m1], [W - m1, H - m1]]) diamond(ctx, x, y, W * .018, acc);
        ctx.save(); ctx.beginPath(); ctx.ellipse(W / 2, H * .28, W * .16, H * .18, 0, 0, Math.PI * 2); ctx.clip();
        drawCover(ctx, img, W * .34, H * .1, W * .32, H * .36, .5, .3); ctx.restore();
        ctx.strokeStyle = acc; ctx.lineWidth = W * .003;
        ctx.beginPath(); ctx.ellipse(W / 2, H * .28, W * .172, H * .192, 0, 0, Math.PI * 2); ctx.stroke();
        // divider:  ——— ◆ ———
        ctx.lineWidth = W * .002; ctx.beginPath();
        ctx.moveTo(W * .36, H * .515); ctx.lineTo(W * .48, H * .515); ctx.moveTo(W * .52, H * .515); ctx.lineTo(W * .64, H * .515); ctx.stroke();
        diamond(ctx, W / 2, H * .515, W * .01, acc);
        return { text: { x: .14, y: .55, w: .72, h: .33, align: 'center', valign: 'middle' }, dark: false, brand: 'none', logo: 'none' };
      },
    },
    {
      id: 'hexagon', name: 'Hexagon',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const m = Math.min(W, H), r = m * .27, cx = W * .31, cy = H * .5;
        ctx.strokeStyle = rgba(s.onLight, .22); ctx.lineWidth = m * .003;
        for (const [dx, dy] of [[1.75, -1.05], [1.75, 1.05], [0, -2.1], [0, 2.1], [-1.75, -1.05], [-1.75, 1.05]]) {
          polyPath(ctx, cx + dx * r * .58, cy + dy * r * .58, r * .32, 6, Math.PI / 6); ctx.stroke();
        }
        polyPath(ctx, cx, cy, r, 6, Math.PI / 6);
        ctx.save(); ctx.clip(); drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, .5, .3); ctx.restore();
        polyPath(ctx, cx, cy, r * 1.06, 6, Math.PI / 6); ctx.strokeStyle = s.onLight; ctx.lineWidth = m * .005; ctx.stroke();
        return { text: { x: .6, y: .2, w: .34, h: .6, align: 'left', valign: 'middle' }, dark: false, brand: 'top-right', logo: 'bottom-right' };
      },
    },
    {
      id: 'waves', name: 'Waves',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        const wave = (y0, amp, join = false) => {
          ctx[join ? 'lineTo' : 'moveTo'](W, y0);
          for (let i = 4; i >= 0; i--) ctx.quadraticCurveTo(W * (i + .5) / 4, y0 + (i % 2 ? amp : -amp), W * i / 4, y0);
        };
        ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); wave(H * .52, H * .025, true); ctx.closePath(); ctx.clip();
        drawCover(ctx, img, 0, 0, W, H * .56, .5, .3); ctx.restore();
        ctx.strokeStyle = rgba(s.onLight, .6); ctx.lineWidth = W * .004; ctx.beginPath(); wave(H * .56, H * .022); ctx.stroke();
        ctx.strokeStyle = rgba(s.onLight, .25); ctx.beginPath(); wave(H * .59, H * .02); ctx.stroke();
        return { text: { x: .1, y: .63, w: .8, h: .29, align: 'center', valign: 'middle' }, dark: false, brand: 'top-right-on-photo', logo: 'bottom-left' };
      },
    },
    {
      id: 'offset-block', name: 'Offset block',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        dotGrid(ctx, W * .62, H * .06, W * .33, H * .22, W * .028, W * .004, rgba(s.onLight, .35));
        dotGrid(ctx, W * .04, H * .74, W * .22, H * .2, W * .028, W * .004, rgba(s.onLight, .35));
        ctx.fillStyle = s.onLight; ctx.fillRect(W * .13, H * .14, W * .42, H * .56);
        drawCover(ctx, img, W * .09, H * .1, W * .42, H * .56, .5, .3);
        return { text: { x: .6, y: .32, w: .34, h: .56, align: 'left', valign: 'top' }, dark: false, brand: 'none', logo: 'bottom-right' };
      },
    },
    {
      id: 'blob', name: 'Organic shape',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const m = Math.min(W, H), cx = W * .64, cy = H * .36;
        blobPath(ctx, cx + m * .035, cy + m * .03, m * .29, 1); ctx.fillStyle = rgba(s.onLight, .22); ctx.fill();
        blobPath(ctx, cx, cy, m * .26, 2);
        ctx.save(); ctx.clip(); drawCover(ctx, img, cx - m * .3, cy - m * .3, m * .6, m * .6, .5, .3); ctx.restore();
        return { text: { x: .07, y: .64, w: .62, h: .29, align: 'left', valign: 'bottom' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
    {
      id: 'glow', name: 'Glowing orbs',
      draw(ctx, W, H, img, s) {
        const acc = hexRgb(s.onLight);
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, toHex(mix(acc, [0, 0, 0], .72))); g.addColorStop(1, toHex(mix(acc, [0, 0, 10], .9)));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const [x, y, r, a] of [[.15, .2, .35, .35], [.88, .75, .45, .25], [.8, .12, .2, .3], [.1, .9, .25, .2]]) {
          const rg = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r);
          rg.addColorStop(0, rgba(toHex(mix(acc, [255, 220, 150], .5)), a)); rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
        }
        const m = Math.min(W, H), cx = W / 2, cy = H * .3, r = m * .16;
        ctx.save(); ctx.shadowColor = 'rgba(255,210,140,.7)'; ctx.shadowBlur = m * .08;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
        photoCircle(ctx, img, cx, cy, r, 'rgba(255,230,190,.9)', m * .006);
        return { text: { x: .1, y: .54, w: .8, h: .36, align: 'center', valign: 'middle' }, dark: true, brand: 'top-center', logo: 'bottom-center' };
      },
    },
    {
      id: 'stripes', name: 'Stripes',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = s.panel; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * .45, 0); ctx.lineTo(0, H * .45); ctx.closePath(); ctx.clip();
        ctx.strokeStyle = rgba(s.onLight, .25); ctx.lineWidth = W * .012;
        for (let i = -H; i < W; i += W * .04) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = s.onLight; ctx.lineWidth = W * .008;
        ctx.strokeRect(W * .5, H * .1, W * .44, H * .48);
        drawCover(ctx, img, W * .46, H * .06, W * .44, H * .48, .5, .3);
        return { text: { x: .07, y: .64, w: .86, h: .28, align: 'left', valign: 'top' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
    {
      id: 'diya', name: 'Diya glow',
      draw(ctx, W, H, img, s) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#1a1410'); g.addColorStop(1, '#3a2414');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const m = Math.min(W, H);
        drawDiya(ctx, W / 2, H * .86, m * .2);
        let top = .14;
        if (!img._plain) {
          const r = m * .11;
          photoCircle(ctx, img, W / 2, H * .08 + r + m * .03, r, 'rgba(255,214,150,.85)', m * .005);
          top = (H * .08 + r * 2 + m * .03) / H + .06;
        }
        return { text: { x: .1, y: top, w: .8, h: .6 - top, align: 'center', valign: 'middle' }, dark: true, brand: 'none', logo: 'bottom-left' };
      },
    },
    {
      id: 'dotted-arch', name: 'Dotted arch',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const x = W * .27, y = H * .07, w = W * .46, h = H * .5, r = w / 2;
        const arch = (o) => { ctx.beginPath(); ctx.moveTo(x - o, y + h + o); ctx.lineTo(x - o, y + r); ctx.arc(x + r, y + r, r + o, Math.PI, 0); ctx.lineTo(x + w + o, y + h + o); };
        ctx.setLineDash([W * .004, W * .012]); ctx.lineCap = 'round';
        ctx.strokeStyle = rgba(s.onLight, .6); ctx.lineWidth = W * .005; arch(W * .025); ctx.stroke();
        ctx.setLineDash([]); ctx.lineCap = 'butt';
        arch(0); ctx.closePath(); ctx.save(); ctx.clip(); drawCover(ctx, img, x, y, w, h, .5, .3); ctx.restore();
        return { text: { x: .1, y: .62, w: .8, h: .3, align: 'center', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },

    // ----- More photo layouts -----
    {
      id: 'triptych', name: 'Triptych',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const x0 = W * .06, y = H * .07, w = W * .88, h = H * .5, gap = W * .02, pw = (w - gap * 2) / 3;
        ctx.save(); ctx.beginPath();
        for (let i = 0; i < 3; i++) ctx.rect(x0 + i * (pw + gap), y, pw, h);
        ctx.clip(); drawCover(ctx, img, x0, y, w, h, .5, .3); ctx.restore();
        return { text: { x: .1, y: .63, w: .8, h: .29, align: 'center', valign: 'middle' }, dark: false, brand: 'top-right', logo: 'bottom-left' };
      },
    },
    {
      id: 'circle-side', name: 'Half circle',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const m = Math.min(W, H), r = m * .44, cx = W * .88, cy = H * .5;
        ctx.strokeStyle = rgba(s.onLight, .45); ctx.lineWidth = W * .004;
        ctx.beginPath(); ctx.arc(cx, cy, r + W * .025, 0, Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, .5, .3); ctx.restore();
        return { text: { x: .06, y: .2, w: .36, h: .6, align: 'left', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-left' };
      },
    },
    {
      id: 'window-grid', name: 'Window panes',
      draw(ctx, W, H, img, s) {
        drawCover(ctx, img, 0, 0, W, H, .5, .3);
        ctx.fillStyle = s.panel; const b = W * .03, l = W * .014;
        ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); ctx.fillRect(0, 0, b, H); ctx.fillRect(W - b, 0, b, H);
        ctx.fillRect(W / 2 - l / 2, 0, l, H * .58); ctx.fillRect(0, H * .3 - l / 2, W, l);
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = W * .03;
        ctx.fillStyle = rgba(s.panel, .96); roundRect(ctx, W * .08, H * .58, W * .84, H * .33, W * .02); ctx.fill(); ctx.restore();
        return { text: { x: .13, y: .62, w: .74, h: .25, align: 'center', valign: 'middle' }, dark: false, brand: 'none', logo: 'none' };
      },
    },
    {
      id: 'tilted-stack', name: 'Photo stack',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const cx = W / 2, cy = H * .32, w = W * .56, h = H * .44;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(.07);
        ctx.fillStyle = rgba(s.onLight, .28); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.03);
        ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = W * .03; ctx.shadowOffsetY = W * .01;
        ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
        drawCover(ctx, img, -w / 2 + W * .018, -h / 2 + W * .018, w - W * .036, h - W * .036, .5, .3); ctx.restore();
        return { text: { x: .1, y: .62, w: .8, h: .3, align: 'center', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
    {
      id: 'spotlight', name: 'Spotlight',
      draw(ctx, W, H, img, s) {
        ctx.fillStyle = toHex(mix(hexRgb(s.onLight), [0, 0, 0], .85)); ctx.fillRect(0, 0, W, H);
        const t = document.createElement('canvas'); t.width = W; t.height = H;
        const tc = t.getContext('2d'); drawCover(tc, img, 0, 0, W, H, .5, .25);
        const m = Math.min(W, H), g = tc.createRadialGradient(W / 2, H * .34, m * .12, W / 2, H * .34, m * .46);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        tc.globalCompositeOperation = 'destination-in'; tc.fillStyle = g; tc.fillRect(0, 0, W, H);
        ctx.drawImage(t, 0, 0);
        return { text: { x: .1, y: .64, w: .8, h: .28, align: 'center', valign: 'middle' }, dark: true, brand: 'top-center', logo: 'bottom-center' };
      },
    },
    {
      id: 'film-strip', name: 'Film strip',
      draw(ctx, W, H, img, s) {
        softBg(ctx, W, H, s.panel);
        const y = H * .08, h = H * .5, hole = W * .022;
        ctx.fillStyle = '#1d1b19'; ctx.fillRect(0, y, W, h);
        drawCover(ctx, img, W * .03, y + hole * 2.2, W * .94, h - hole * 4.4, .5, .3);
        ctx.fillStyle = rgba(s.panel, .9);
        for (let x = W * .02; x < W; x += hole * 2.2) for (const yy of [y + hole * .55, y + h - hole * 1.55]) { roundRect(ctx, x, yy, hole, hole, hole * .25); ctx.fill(); }
        return { text: { x: .1, y: .63, w: .8, h: .29, align: 'center', valign: 'middle' }, dark: false, brand: 'top-left', logo: 'bottom-right' };
      },
    },
  ];

  // ----- Graphic helpers -----
  function softBg(ctx, W, H, panel) {
    const g = ctx.createRadialGradient(W * .5, H * .35, 0, W * .5, H * .5, Math.hypot(W, H) * .6);
    g.addColorStop(0, toHex(mix(hexRgb(panel), [255, 255, 255], .5))); g.addColorStop(1, panel);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function photoCircle(ctx, img, cx, cy, r, ringColor, ringW) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, .5, .3); ctx.restore();
    if (ringW) { ctx.strokeStyle = ringColor; ctx.lineWidth = ringW; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
  }
  function petalRing(ctx, cx, cy, r, n, len, wid, color, rot = 0) {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = rot + i * Math.PI * 2 / n;
      ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(len / 2, 0, len / 2, wid / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  function dotRing(ctx, cx, cy, r, n, dot, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, dot, 0, Math.PI * 2); ctx.fill(); }
  }
  function dotGrid(ctx, x, y, w, h, gap, dot, color) {
    ctx.fillStyle = color;
    for (let yy = y; yy <= y + h; yy += gap) for (let xx = x; xx <= x + w; xx += gap) { ctx.beginPath(); ctx.arc(xx, yy, dot, 0, Math.PI * 2); ctx.fill(); }
  }
  function polyPath(ctx, cx, cy, r, n, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    ctx.closePath();
  }
  function diamond(ctx, x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill();
  }
  function blobPath(ctx, cx, cy, r, seed) {
    const k = seed === 1 ? [1, .9, 1.08, .94, 1.04, .88, 1.1, .95] : [.96, 1.06, .9, 1.05, .93, 1.08, .92, 1.02];
    const pts = k.map((f, i) => { const a = i * Math.PI / 4; return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f]; });
    ctx.beginPath();
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = mid(pts[7], pts[0]); ctx.moveTo(start[0], start[1]);
    for (let i = 0; i < 8; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % 8]); ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    ctx.closePath();
  }
  function drawLotus(ctx, cx, base, size, color, alpha) {
    for (let k = -3; k <= 3; k++) {
      const a = k * .34, len = size * (1 - Math.abs(k) * .12), wid = size * .22;
      ctx.save(); ctx.translate(cx, base); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(wid, -len * .35, wid * .6, -len * .8, 0, -len);
      ctx.bezierCurveTo(-wid * .6, -len * .8, -wid, -len * .35, 0, 0);
      ctx.fillStyle = rgba(color, alpha * (1 - Math.abs(k) * .12)); ctx.fill(); ctx.restore();
    }
  }
  function drawDiya(ctx, cx, cy, size) {
    const glow = ctx.createRadialGradient(cx, cy - size * .55, 0, cx, cy - size * .55, size * 2.2);
    glow.addColorStop(0, 'rgba(255,190,90,.55)'); glow.addColorStop(.35, 'rgba(255,150,50,.18)'); glow.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = glow; ctx.fillRect(cx - size * 2.5, cy - size * 2.8, size * 5, size * 5);
    const fl = ctx.createLinearGradient(0, cy - size * 1.05, 0, cy - size * .25);
    fl.addColorStop(0, '#fff3c4'); fl.addColorStop(1, '#f59e0b');
    ctx.fillStyle = fl; ctx.beginPath();
    ctx.moveTo(cx, cy - size * 1.05);
    ctx.bezierCurveTo(cx + size * .22, cy - size * .7, cx + size * .2, cy - size * .3, cx, cy - size * .25);
    ctx.bezierCurveTo(cx - size * .2, cy - size * .3, cx - size * .22, cy - size * .7, cx, cy - size * 1.05); ctx.fill();
    const bowl = ctx.createLinearGradient(0, cy - size * .2, 0, cy + size * .35);
    bowl.addColorStop(0, '#e0a060'); bowl.addColorStop(1, '#8a4a1c');
    ctx.fillStyle = bowl; ctx.beginPath();
    ctx.moveTo(cx - size * .75, cy - size * .2); ctx.quadraticCurveTo(cx, cy + size * .75, cx + size * .75, cy - size * .2);
    ctx.quadraticCurveTo(cx + size * .95, cy - size * .3, cx + size * 1.05, cy - size * .4);
    ctx.quadraticCurveTo(cx, cy - size * .05, cx - size * .75, cy - size * .2); ctx.fill();
  }


  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ---------------------------------------------------------------------------
  // Drawing helpers
  // ---------------------------------------------------------------------------
  // Plain bands some stock photos carry (a white or grey frame, letterbox bars): found once per photo and
  // cropped away, so a background never shows a strip along an edge.
  const trims = new WeakMap();
  function photoTrim(img) {
    if (trims.has(img)) return trims.get(img);
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    let t = { x: 0, y: 0, w: iw, h: ih };
    try {
      const n = 96, c = document.createElement('canvas'); c.width = c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data, px = (i, j) => { const k = (j * n + i) * 4; return [d[k], d[k + 1], d[k + 2]]; };
      const line = (get) => { // mean, spread and greyness of one row/column
        const v = Array.from({ length: n }, (_, k) => get(k)), L = v.map((p) => .299 * p[0] + .587 * p[1] + .114 * p[2]);
        const m = L.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / n);
        const sat = v.reduce((a, p) => a + (Math.max(...p) - Math.min(...p)), 0) / n;
        return { m, sd, sat };
      };
      const band = (get) => { // how many lines from this edge are one flat, grey/white/black band
        let k = 0;
        while (k < n * .25) { const l = line((i) => get(i, k)); if (l.sd > 4 || l.sat > 14) break; k++; }
        if (!k || k >= n * .25) return 0;
        const edge = line((i) => get(i, k - 1)), next = line((i) => get(i, k)), jump = Math.abs(edge.m - next.m);
        return jump > 8 || next.sd > 10 ? k + 1 : 0; // a real frame ends in a step into the picture
      };
      const top = band((i, k) => px(i, k)), bottom = band((i, k) => px(i, n - 1 - k)), left = band((i, k) => px(k, i)), right = band((i, k) => px(n - 1 - k, i));
      if (top || bottom || left || right) t = { x: left / n * iw, y: top / n * ih, w: iw * (1 - (left + right) / n), h: ih * (1 - (top + bottom) / n) };
    } catch {}
    trims.set(img, t);
    return t;
  }
  function drawCover(ctx, img, x, y, w, h, ax = 0.5, ay = 0.5) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const t = (typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement) || (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) ? photoTrim(img) : { x: 0, y: 0, w: iw, h: ih };
    const scale = Math.max(w / t.w, h / t.h);
    const sw = w / scale, sh = h / scale;
    const sx = t.x + (t.w - sw) * ax, sy = t.y + (t.h - sh) * ay;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function hGradient(ctx, W, H, color, side) {
    const g = side === 'left' ? ctx.createLinearGradient(0, 0, W, 0) : ctx.createLinearGradient(W, 0, 0, 0);
    g.addColorStop(0, rgba(color, .96));
    g.addColorStop(.38, rgba(color, .85));
    g.addColorStop(.62, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function vGradient(ctx, W, H, color, side, strength = .96) {
    const g = side === 'top' ? ctx.createLinearGradient(0, 0, 0, H) : ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, rgba(color, strength));
    g.addColorStop(.32, rgba(color, strength * .85));
    g.addColorStop(.58, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Wrap + shrink text until it fits the box.
  function fitText(ctx, text, style, box, maxSize, minSize, lh) {
    const paras = text.replace(/\*/g, '').split('\n');
    let result = null;
    for (let size = maxSize; size >= minSize; size -= 2) {
      ctx.font = `${style.weight} ${size}px "${style.family}"`;
      const lines = [];
      let fits = true;
      for (const p of paras) {
        const words = p.trim().split(/\s+/).filter(Boolean);
        if (!words.length) { lines.push(''); continue; }
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width <= box.w) line = test;
          else {
            if (line) lines.push(line);
            line = w;
            if (ctx.measureText(w).width > box.w) fits = false;
          }
        }
        lines.push(line);
      }
      result = { size, lines };
      if (fits && lines.length * size * lh <= box.h) return result;
    }
    return result;
  }

  function drawWhisper(ctx, W, H, text, style, spec, dark, colorOverride) {
    const box = { x: spec.x * W, y: spec.y * H, w: spec.w * W, h: spec.h * H };
    const lh = 1.18;
    const { size, lines } = fitText(ctx, text, style, box, spec.maxSize || Math.round(W * .068), Math.max(12, Math.round(W * .015)), lh);
    const blockH = lines.length * size * lh;
    let y = box.y;
    if (spec.valign === 'middle') y = box.y + (box.h - blockH) / 2;
    if (spec.valign === 'bottom') y = box.y + box.h - blockH;

    ctx.font = `${style.weight} ${size}px "${style.family}"`;
    ctx.textBaseline = 'top';
    ctx.textAlign = spec.align;
    ctx.fillStyle = colorOverride || (dark ? style.onDark : style.onLight);
    if (dark) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = W * .012; }
    const x = spec.align === 'left' ? box.x : spec.align === 'right' ? box.x + box.w : box.x + box.w / 2;
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * size * lh));
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }

  // Letter-spaced header ("S A D G U R U  W H I S P E R S")
  function drawBrand(ctx, W, H, text, pos, color) {
    if (!text.trim()) return;
    const size = Math.round(W * .0165);
    const spacing = size * .55;
    ctx.font = `500 ${size}px Inter`;
    ctx.textBaseline = 'top';
    const chars = [...text.toUpperCase()];
    const width = chars.reduce((s, c) => s + ctx.measureText(c).width + spacing, -spacing);
    const m = W * .035;
    let x = m;
    if (pos.includes('right')) x = W - m - width;
    if (pos.includes('center')) x = (W - width) / 2;
    const y = pos.startsWith('bottom') ? H - m - size : m;
    color = readableInk(color, regionLum(ctx.canvas, { x, y, w: width, h: size * 1.4 }));
    ctx.fillStyle = color;
    for (const c of chars) { ctx.fillText(c, x, y); x += ctx.measureText(c).width + spacing; }
  }

  function drawLogo(ctx, W, H, logo, pos) {
    if (!logo) return;
    const h = W * .055;
    const w = h * (logo.naturalWidth / logo.naturalHeight);
    const m = W * .035;
    let x = m;
    if (pos.includes('right')) x = W - m - w;
    if (pos.includes('center')) x = (W - w) / 2;
    const y = pos.startsWith('top') ? m : H - m - h;
    ctx.drawImage(logo, x, y, w, h);
  }

  // Fixed header on EVERY idea: logo centred at the top, "S A D G U R U  W H I S P E R S"
  // under it in Poppins. Same place and size on every image (fractions of the width).
  const HEADER = { top: .04, logoH: .075, logoMaxW: .34, gap: .024, size: .021, spacing: .62, font: 'Poppins, "Open Sans", sans-serif', weight: 400 };
  // ---------------------------------------------------------------------------
  // Reference branding. Each idea keeps the logo (with "Shrimad Rajchandra Mission
  // Dharampur") and the header text of the reference it was made from — both cut out of
  // that reference exactly as they are, and put in the same place (top, bottom, left,
  // right — wherever the reference has them). public/logo.png only helps find the logo.
  // ---------------------------------------------------------------------------

  // Cut the marks (letters, logo) out of one area of an image, without its old background.
  function cutMarks(img, box) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.min(1, 1600 / iw);
    const m = .04, rx = clamp01(box.x - m), ry = clamp01(box.y - m);
    const rw = clamp01(box.x + box.w + m) - rx, rh = clamp01(box.y + box.h + m) - ry;
    const w = Math.max(8, Math.round(rw * iw * s)), h = Math.max(8, Math.round(rh * ih * s));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, rx * iw, ry * ih, rw * iw, rh * ih, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data;
    const bc = document.createElement('canvas'); bc.width = w; bc.height = h;
    const bx = bc.getContext('2d', { willReadFrequently: true });
    bx.drawImage(c, 0, 0); bx.filter = `blur(${Math.max(4, Math.round(iw * s / 45))}px)`; bx.drawImage(c, 0, 0);
    const bp = bx.getImageData(0, 0, w, h).data;
    const diff = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) diff[i] = Math.hypot(px[i * 4] - bp[i * 4], px[i * 4 + 1] - bp[i * 4 + 1], px[i * 4 + 2] - bp[i * 4 + 2]);
    const X0 = Math.max(0, Math.round((box.x - rx) * iw * s)), Y0 = Math.max(0, Math.round((box.y - ry) * ih * s));
    const X1 = Math.min(w - 1, Math.round((box.x + box.w - rx) * iw * s)), Y1 = Math.min(h - 1, Math.round((box.y + box.h - ry) * ih * s));
    const OW = X1 - X0 + 1, OH = Y1 - Y0 + 1;
    if (OW < 4 || OH < 4) return null;
    const o = document.createElement('canvas'); o.width = OW; o.height = OH;
    const ox = o.getContext('2d');
    const od = ox.createImageData(OW, OH);
    // marks are lighter than what is behind them (or darker, or clearly more colourful)
    const lumAt = (d, i) => .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    const satAt = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], bb = d[i * 4 + 2], mx = Math.max(r, g, bb); return mx ? (mx - Math.min(r, g, bb)) / mx : 0; };
    let pos = 0, neg = 0;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = y * w + x, dl = lumAt(px, i) - lumAt(bp, i); if (dl > 40) pos++; else if (dl < -40) neg++; }
    const sign = pos >= neg ? 1 : -1;
    const dL = new Float32Array(OW * OH);
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      const i = (y + Y0) * w + x + X0;
      const colourful = satAt(px, i) - satAt(bp, i) > .22 ? diff[i] * .9 : 0;
      dL[y * OW + x] = Math.max(sign * (lumAt(px, i) - lumAt(bp, i)), colourful);
    }
    const T = 14, keep = new Uint8Array(OW * OH), seen = new Uint8Array(OW * OH);
    for (let i0 = 0; i0 < OW * OH; i0++) { // whole marks only: soft cloud/leaf texture is dropped
      if (seen[i0] || dL[i0] <= T) continue;
      const comp = [i0]; seen[i0] = 1;
      let peak = 0;
      for (let k = 0; k < comp.length; k++) {
        const i = comp[k], x = i % OW, y = (i / OW) | 0;
        peak = Math.max(peak, dL[i]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = x + dx, ny = y + dy, j = ny * OW + nx;
          if (nx >= 0 && ny >= 0 && nx < OW && ny < OH && !seen[j] && dL[j] > T) { seen[j] = 1; comp.push(j); }
        }
      }
      if (peak > 45) for (const i of comp) keep[i] = 1;
    }
    const R = 3;
    let wsum = 0;
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      const k = y * OW + x, j = k * 4;
      if (!keep[k]) continue;
      let mx = 0, mi = k;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * OW + nx;
        if (nx >= 0 && ny >= 0 && nx < OW && ny < OH && keep[n] && dL[n] > mx) { mx = dL[n]; mi = n; }
      }
      const al = Math.min(1, Math.max(0, (dL[k] - T) / (Math.max(45, mx * .9) - T)));
      const src = al > .75 ? k : mi, si = ((src / OW | 0) + Y0) * w + (src % OW) + X0;
      od.data[j] = px[si * 4]; od.data[j + 1] = px[si * 4 + 1]; od.data[j + 2] = px[si * 4 + 2]; od.data[j + 3] = Math.round(al * 255);
      wsum += al;
    }
    if (wsum < 20) return null;
    ox.putImageData(od, 0, 0);
    return { canvas: o, light: sign > 0 }; // light = lighter than what was behind it
  }

  // Where the logo and the header text are in a reference (cached per reference).
  function brandLayout(tpl, logoImg) {
    const key = `${logoImg ? logoImg.src || 'logo' : '-'}|${tpl.family ? 'ai' : ''}|${(tpl.erase || []).length}`;
    if (tpl._brand && tpl._brand.key === key) return tpl._brand;
    const img = tpl.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.min(1, 800 / iw), w = Math.round(iw * s), h = Math.round(ih * s);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data;
    cx.filter = `blur(${Math.max(3, Math.round(w / 60))}px)`; cx.drawImage(c, 0, 0); cx.filter = 'none';
    const bp = cx.getImageData(0, 0, w, h).data;
    const diff = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) diff[i] = Math.hypot(px[i * 4] - bp[i * 4], px[i * 4 + 1] - bp[i * 4 + 1], px[i * 4 + 2] - bp[i * 4 + 2]);
    // fine grid of cells that hold crisp marks
    const cs = Math.max(2, Math.round(w / 200)), gw = Math.ceil(w / cs), gh = Math.ceil(h / cs);
    const cell = new Uint8Array(gw * gh);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (diff[y * w + x] > 45) cell[((y / cs) | 0) * gw + ((x / cs) | 0)]++;
    for (let i = 0; i < cell.length; i++) cell[i] = cell[i] >= 2 ? 1 : 0;
    const groups = (dx, dy) => { // marks close together → one box (word, line, logo)
      const seen = new Uint8Array(gw * gh), out = [];
      for (let i0 = 0; i0 < gw * gh; i0++) {
        if (!cell[i0] || seen[i0]) continue;
        const q = [i0]; seen[i0] = 1;
        let x0 = gw, y0 = gh, x1 = 0, y1 = 0;
        for (let k = 0; k < q.length; k++) {
          const gx = q[k] % gw, gy = (q[k] / gw) | 0;
          x0 = Math.min(x0, gx); x1 = Math.max(x1, gx); y0 = Math.min(y0, gy); y1 = Math.max(y1, gy);
          for (let yy = Math.max(0, gy - dy); yy <= Math.min(gh - 1, gy + dy); yy++) for (let xx = Math.max(0, gx - dx); xx <= Math.min(gw - 1, gx + dx); xx++) {
            const j = yy * gw + xx;
            if (cell[j] && !seen[j]) { seen[j] = 1; q.push(j); }
          }
        }
        out.push({ x: x0 * cs / w, y: y0 * cs / h, w: (x1 - x0 + 1) * cs / w, h: (y1 - y0 + 1) * cs / h });
      }
      return out;
    };
    const whisper = (tpl.erase || []).filter((e) => e.w > .2 && e.y + e.h / 2 > .12 && e.y + e.h / 2 < .88); // the old quote is not branding (erased marks at the very top or bottom edge can be the logo)
    const cand = [...groups(3, 1), ...groups(7, 2)].filter((b) => b.w > .03 && b.w < .7 && b.h > .006 && b.h < .2
      && !whisper.some((e) => overlapArea(b, e) > b.w * b.h * .3));
    const ai = tpl.family && tpl.family.variations[0].header;
    // logo: the box whose marks have the shape of the mission logo (dark or white version)
    let logo = null;
    if (logoImg) {
      const la = (logoImg.naturalWidth || logoImg.width) / (logoImg.naturalHeight || logoImg.height);
      const TW = 48, TH = Math.max(6, Math.round(TW / la));
      const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH;
      const tcx = tc.getContext('2d', { willReadFrequently: true });
      tcx.drawImage(logoImg, 0, 0, TW, TH);
      const td = tcx.getImageData(0, 0, TW, TH).data, tA = new Float32Array(TW * TH);
      for (let i = 0; i < TW * TH; i++) tA[i] = td[i * 4 + 3];
      const ncc = (b) => {
        const v = new Float32Array(TW * TH);
        for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
          const X0 = Math.floor((b.x + b.w * tx / TW) * w), X1 = Math.max(X0 + 1, Math.floor((b.x + b.w * (tx + 1) / TW) * w));
          const Y0 = Math.floor((b.y + b.h * ty / TH) * h), Y1 = Math.max(Y0 + 1, Math.floor((b.y + b.h * (ty + 1) / TH) * h));
          let sum = 0, n = 0;
          for (let y = Y0; y < Math.min(h, Y1); y++) for (let x = X0; x < Math.min(w, X1); x++) { sum += diff[y * w + x]; n++; }
          v[ty * TW + tx] = n ? sum / n : 0;
        }
        let ma = 0, mb = 0;
        for (let i = 0; i < v.length; i++) { ma += tA[i]; mb += v[i]; }
        ma /= v.length; mb /= v.length;
        let num = 0, da = 0, db = 0;
        for (let i = 0; i < v.length; i++) { const p = tA[i] - ma, q = v[i] - mb; num += p * q; da += p * p; db += q * q; }
        return da && db ? num / Math.sqrt(da * db) : 0;
      };
      let best = null;
      for (const b of cand) {
        const ar = (b.w * iw) / (b.h * ih);
        const sc = ncc(b) - .35 * Math.abs(Math.log(ar / la));
        if (!best || sc > best.sc) best = { b, sc };
      }
      if (best && best.sc > .3) logo = best.b;
    }
    if (!logo && ai && ai.logo !== 'none' && ai.logo_box && ai.logo_box.w > .02) logo = ai.logo_box;
    // header text: a thin line of letters near the top (or bottom), not the logo or the quote
    const thin = cand.filter((b) => (b.w * iw) / (b.h * ih) > 5 && b.h < .06 && (b.y + b.h < .3 || b.y > .7)
      && !(logo && overlapArea(b, logo) > b.w * b.h * .1));
    let title = null;
    if (ai && ai.show && ai.box && ai.box.w > .03) { // the AI read where it is: take the boxes there
      const hits = thin.filter((b) => overlapArea(b, ai.box) > b.w * b.h * .3);
      title = hits.length ? unionBox(hits) : null;
    }
    if (!title && thin.length) {
      const top = thin.filter((b) => b.y + b.h < .3), pool = top.length ? top : thin;
      const first = pool.reduce((a2, b) => ((top.length ? b.y < a2.y : b.y > a2.y) ? b : a2));
      const row = pool.filter((b) => Math.abs(b.y + b.h / 2 - (first.y + first.h / 2)) < .02);
      const line = [first]; // the whole line: every word next to it on the same row
      for (let grew = true; grew;) {
        grew = false;
        const u = unionBox(line);
        for (const b of row) if (!line.includes(b) && b.x < u.x + u.w + .12 && b.x + b.w > u.x - .12) { line.push(b); grew = true; }
      }
      title = unionBox(line);
    }
    const pad = (b, p) => clipBox({ x: b.x - p, y: b.y - p * iw / ih, w: b.w + 2 * p, h: b.h + 2 * p * iw / ih });
    const out = { key, title: null, logo: null };
    if (title) { const tb = pad(title, .012), cut = cutMarks(img, tb); if (cut) out.title = { box: tb, ...cut }; }
    if (logo) { const lb = pad(logo, .012), cut = cutMarks(img, lb); if (cut) out.logo = { box: lb, ...cut, isLogo: true }; }
    tpl._brand = out;
    return out;
  }

  // The logo with its lettering in another colour (the flame keeps its colours).
  function recolourLogo(logo, color) {
    logo._recol ||= {};
    if (logo._recol[color]) return logo._recol[color];
    const [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const lw = logo.naturalWidth || logo.width, lh = logo.naturalHeight || logo.height;
    const c = document.createElement('canvas'); c.width = lw; c.height = lh;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(logo, 0, 0);
    const d = x.getImageData(0, 0, lw, lh);
    const col = new Uint32Array(lw);
    for (let yy = 0; yy < lh; yy++) for (let xx = 0; xx < lw; xx++) if (d.data[(yy * lw + xx) * 4 + 3] > 40) col[xx]++;
    let start = 0; while (start < lw && !col[start]) start++;
    let flameEnd = Math.round(lw * .22), gap = 0; // the flame ends at the first clear gap
    for (let xx = start; xx < lw * .45; xx++) { if (!col[xx]) { if (++gap >= lw * .015) { flameEnd = xx; break; } } else gap = 0; }
    if (lw / lh < 2.5) flameEnd = 0; // logo stacked above its text: recolour all of it
    for (let yy = 0; yy < lh; yy++) for (let xx = flameEnd; xx < lw; xx++) { const i = (yy * lw + xx) * 4; d.data[i] = cr; d.data[i + 1] = cg; d.data[i + 2] = cb; }
    x.putImageData(d, 0, 0);
    return (logo._recol[color] = c);
  }

  // A box of the reference → pixels on a W×H idea. Things at the top keep their distance
  // from the top, things at the bottom from the bottom (so portrait/story sizes work too).
  function placeMark(b, ref, W, H) {
    const k = (ref.img.naturalHeight || ref.img.height) / (ref.img.naturalWidth || ref.img.width);
    const y = b.y + b.h / 2 < .5 ? W * b.y * k : H - W * (1 - b.y) * k;
    return { x: b.x * W, y, w: b.w * W, h: b.h * k * W };
  }
  // A cut-out exactly as it is — unless it would get lost on this photo (white lettering on a
  // bright sky, dark lettering on a dark photo): then the same letters in a readable colour.
  function drawCut(ctx, cut, b) {
    const lum = regionLum(ctx.canvas, b);
    const lost = cut.light ? lum > 160 : lum < 95;
    if (!lost) { ctx.drawImage(cut.canvas, b.x, b.y, b.w, b.h); return; }
    const col = cut.light ? '#3b3330' : '#ffffff';
    const alt = cut.isLogo ? recolourLogo(cut.canvas, col) : (cut._tint ||= tintCanvas(cut.canvas, col));
    ctx.save(); ctx.globalAlpha = .92; ctx.drawImage(alt, b.x, b.y, b.w, b.h); ctx.restore();
  }
  // Where the marks really are inside a cut-out (tight box, 0-1) and their colours: the
  // lettering colour (right part of a logo) and the overall colour.
  function cutInfo(cut) {
    if (cut._info) return cut._info;
    const c = cut.canvas, w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 70) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return (cut._info = null);
    const avg = (fromX) => { let r = 0, g = 0, b = 0, n = 0; for (let y = y0; y <= y1; y++) for (let x = Math.max(x0, fromX); x <= x1; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 170) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } } return n ? [r / n, g / n, b / n] : null; };
    const all = avg(x0);
    return (cut._info = { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h, color: all, letters: avg(Math.round(x0 + (x1 - x0) * .32)) || all });
  }
  // The colour the marks keep, unless it would get lost on this photo: then a readable shade
  // of the photo's own hue (deep on light areas, pale on dark ones).
  // Busy photos (a white rose on dark leaves, a waterfall over rocks) can read fine "on average" while half
  // the letters sit on light parts and half on dark. Judge text against the light AND dark parts (10th/90th
  // percentile) behind it; when the preferred colour fails, use white with a soft dark shade and shadow
  // (never a white haze), or dark ink when everything behind it is bright.
  function regionColour(src, box) {
    const c = document.createElement('canvas'); c.width = c.height = 1;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, Math.max(0, box.x), Math.max(0, box.y), Math.max(1, box.w), Math.max(1, box.h), 0, 0, 1, 1);
    const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
  }
  function lumStats(src, box) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, Math.max(0, box.x), Math.max(0, box.y), Math.max(1, box.w), Math.max(1, box.h), 0, 0, 32, 32);
    const d = x.getImageData(0, 0, 32, 32).data, L = [];
    for (let i = 0; i < d.length; i += 4) L.push(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]);
    L.sort((a, b) => a - b);
    return { lo: L[Math.floor(L.length * .1)], hi: L[Math.floor(L.length * .9)], mean: L.reduce((a, b) => a + b, 0) / L.length };
  }
  function busyInk(src, box, preferred, min = 3) {
    const s = lumStats(src, box), p = /^#[0-9a-f]{6}$/i.test(preferred || '') ? hexRgb(preferred) : null;
    const worst = p ? Math.min(contrast(p, [s.lo, s.lo, s.lo]), contrast(p, [s.hi, s.hi, s.hi])) : 0;
    if (p && worst >= min) return { ink: preferred, shade: 0, glow: false, changed: false };
    if (s.lo >= 150) return { ink: '#1c1816', shade: 0, glow: false, changed: true }; // everything behind is bright
    if (s.hi <= 110) return { ink: '#ffffff', shade: 0, glow: true, changed: true }; // everything behind is dark
    return { ink: '#ffffff', shade: s.hi > 190 ? .42 : .3, glow: true, changed: true };
  }
  function softShade(ctx, r, a) { // a soft, feathered dark shade behind text on a busy photo
    const W = ctx.canvas.width, pad = W * .04, cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + pad * 1.6, ry = r.h / 2 + pad;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
  }
  const glowFor = (ctx, on) => { if (on) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = ctx.canvas.width * .008; ctx.shadowOffsetY = ctx.canvas.width * .001; } };
  function markColor(ctx, r, rgb) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(ctx.canvas, Math.max(0, r.x), Math.max(0, r.y), Math.max(1, r.w), Math.max(1, r.h), 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data, bg = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) { bg[0] += d[i]; bg[1] += d[i + 1]; bg[2] += d[i + 2]; }
    bg.forEach((v, k) => { bg[k] = v / 256; });
    if (contrast(rgb, bg) >= 4.5) return toHex(rgb);
    const wantLight = relLum(bg) < .35, [h, sat] = toHsl(bg.map(Math.round)), sx = Math.max(.16, Math.min(.4, sat * .6 + .12));
    let l = wantLight ? .93 : .24, out = hslToRgb([h, sx, l]);
    while (contrast(out, bg) < 4.5 && l > .06 && l < .99) { l += wantLight ? .015 : -.02; out = hslToRgb([h, sx, l]); }
    return readableInk(toHex(out), bg[0]);
  }
  const logoLetters = (logo) => logo._letters ||= cutInfo({ canvas: (() => { const c = document.createElement('canvas'); c.width = logo.naturalWidth || logo.width; c.height = logo.naturalHeight || logo.height; c.getContext('2d').drawImage(logo, 0, 0); return c; })() }).letters;
  // The reference's logo, drawn sharp from the full-resolution logo file at the exact place,
  // size and lettering colour it has in the reference (cut-outs of a small reference blur).
  function drawCrispLogo(ctx, cut, b, logo) {
    const t = cutInfo(cut);
    if (!t || !logo) return drawCut(ctx, cut, b);
    const r = { x: b.x + t.x * b.w, y: b.y + t.y * b.h, w: t.w * b.w, h: t.h * b.h };
    const la = (logo.naturalWidth || logo.width) / (logo.naturalHeight || logo.height);
    let w = r.w, h = w / la;
    if (h > r.h * 1.15) { h = r.h; w = h * la; } // keep the logo's own shape
    const x = r.x + (r.w - w) / 2, y = r.y + (r.h - h) / 2;
    const k = busyInk(ctx.canvas, r, markColor(ctx, r, t.letters), 3), col = k.ink, own = logoLetters(logo);
    const img = own && contrast(hexRgb(col), own) < 1.4 ? logo : recolourLogo(logo, col);
    ctx.save(); if (k.shade) softShade(ctx, r, k.shade); glowFor(ctx, k.glow);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, x, y, w, h); ctx.restore();
  }
  // The reference's header line, typeset sharp: same width, height, letter spacing and colour.
  function drawCrispTitle(ctx, cut, b, text) {
    const t = cutInfo(cut), str = (text || '').trim().toUpperCase();
    if (!t || !str) return drawCut(ctx, cut, b);
    const r = { x: b.x + t.x * b.w, y: b.y + t.y * b.h, w: t.w * b.w, h: t.h * b.h };
    const chars = [...str];
    let size = r.h / .7, sp = 0; // Poppins capitals are ~0.7 em tall
    for (let k = 0; k < 4; k++) {
      ctx.font = `${HEADER.weight} ${size}px ${HEADER.font}`;
      const base = chars.reduce((a, ch) => a + (ch === ' ' ? size * .9 : ctx.measureText(ch).width), 0);
      sp = (r.w - base) / Math.max(1, chars.length - 1);
      if (sp >= 0) break;
      size *= r.w / base;
    }
    ctx.save();
    const k = busyInk(ctx.canvas, r, markColor(ctx, r, t.color), 3);
    if (k.shade) softShade(ctx, r, k.shade);
    glowFor(ctx, k.glow);
    ctx.fillStyle = k.ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    let x = r.x;
    for (const ch of chars) { if (ch !== ' ') ctx.fillText(ch, x, r.y + r.h); x += (ch === ' ' ? size * .9 : ctx.measureText(ch).width) + sp; }
    ctx.restore();
  }
  const refBrand = (ref) => { try { return ref && ref.img ? brandLayout(ref, state.logo || state.defaultLogo || null) : null; } catch { return null; } };
  const headerBottom = (W, ref) => {
    const br = refBrand(ref);
    if (br && (br.logo || br.title)) {
      const k = (ref.img.naturalHeight || ref.img.height) / (ref.img.naturalWidth || ref.img.width);
      const tops = [br.logo, br.title].filter((m) => m && m.box.y + m.box.h / 2 < .5).map((m) => m.box);
      return W * (tops.length ? Math.max(...tops.map((b) => (b.y + b.h) * k)) : .02);
    }
    return W * (HEADER.top + HEADER.logoH + HEADER.gap + HEADER.size * 1.25);
  };
  function stampHeader(ctx, W, H, logo, brand, ref, opt) {
    const o = opt || {};
    const shiftBox = (box, key) => {
      const move = o.resultEdits && o.resultEdits[key] || {};
      return { ...box, x: box.x + clampN(move.dx || 0, -.35, .35) * W, y: box.y + clampN(move.dy || 0, -.35, .35) * H };
    };
    // Never on Pujya Gurudevshri: a logo or header that would touch his face or body moves to the
    // nearest free spot (clear of the whisper and of each other too).
    const avoid = o.avoid || [], placed = [];
    const clear = (b) => {
      if (!avoid.length || !touches(b, avoid)) { placed.push(b); return b; }
      const m = W * .03, step = W / 90, pad = W * .012, all = [...avoid, ...(o.text ? [o.text] : []), ...placed];
      let best = null;
      for (let y = m; y + b.h <= H - m; y += step) for (let x = m; x + b.w <= W - m; x += step) {
        const r = { x: x - pad, y: y - pad, w: b.w + 2 * pad, h: b.h + 2 * pad };
        const cost = all.reduce((a, q) => a + overlapArea(r, q), 0) * 1e3 + Math.hypot(x - b.x, y - b.y);
        if (!best || cost < best.cost) best = { x, y, cost };
      }
      const nb = best ? { ...b, x: best.x, y: best.y } : b;
      placed.push(nb);
      return nb;
    };
    const br = refBrand(ref);
    const aiHeader = ref?.family?.variations?.[0]?.header;
    if (ref?.img) { // branding must remain legible even when the template's marks are tiny or hard to detect
      const titleUsable = br?.title && br.title.box.w > .12 && br.title.box.h > .008;
      if (titleUsable) {
        const b = clear(shiftBox(placeMark(br.title.box, ref, W, H), 'header'));
        try { drawCrispTitle(ctx, br.title, b, brand || 'SADGURU WHISPERS'); }
        catch (e) { console.error('header text:', e); drawCut(ctx, br.title, b); }
      } else {
        const specBoxValid = aiHeader?.show && aiHeader.box && aiHeader.box.w > .2 && aiHeader.box.h > .008;
        const b = clear(shiftBox(specBoxValid ? specBox(aiHeader.box, W, H) : { x: W * .12, y: W * .035, w: W * .76, h: W * .04 }, 'header'));
        if (specBoxValid && aiHeader.style) specLine(ctx, brand || 'SADGURU WHISPERS', b, aiHeader.align || 'center', aiHeader.style, W);
        else drawBrand(ctx, W, H, brand || 'SADGURU WHISPERS', 'top-center', regionLum(ctx.canvas, b) < 145 ? '#ffffff' : '#4b3038');
      }

      const source = logo || state.defaultLogo;
      const logoUsable = br?.logo && br.logo.box.w > .04 && br.logo.box.h > .008;
      if (logoUsable && source) {
        const b = clear(shiftBox(placeMark(br.logo.box, ref, W, H), 'logo'));
        try { drawCrispLogo(ctx, br.logo, b, source); }
        catch (e) { console.error('logo:', e); drawCut(ctx, br.logo, b); }
      } else if (source) {
        const specLogoBox = aiHeader?.logo && aiHeader.logo !== 'none' && aiHeader.logo_box?.w > .03
          ? specBox(aiHeader.logo_box, W, H)
          : { x: W * .045, y: H - W * .085, w: W * .25, h: W * .043 };
        const b = clear(shiftBox(specLogoBox, 'logo')), sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
        const scale = Math.min(b.w / sw, b.h / sh), w = sw * scale, h = sh * scale;
        const k = busyInk(ctx.canvas, b, readableInk('#333333', regionLum(ctx.canvas, b))), ink = k.ink;
        ctx.save(); if (k.shade) softShade(ctx, b, k.shade); glowFor(ctx, k.glow); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(recolourLogo(source, ink), b.x + (b.w - w) / 2, b.y + (b.h - h) / 2, w, h); ctx.restore();
      }
      return;
    }
    const logoSize = (h) => {
      if (!logo) return { w: 0, h: 0 };
      const r = (logo.naturalWidth || logo.width) / (logo.naturalHeight || logo.height);
      let lh = h, lw = lh * r;
      if (lw > W * HEADER.logoMaxW) { lw = W * HEADER.logoMaxW; lh = lw / r; }
      return { w: lw, h: lh };
    };
    const drawLogo = (x, y, h, align, color) => {
      if (!logo) return;
      const { w: lw, h: lh } = logoSize(h);
      const dx = align === 'center' ? x - lw / 2 : x, dy = y + (h - lh) / 2;
      const ink = readableInk(color || '#333333', regionLum(ctx.canvas, { x: dx, y: dy, w: lw, h: lh }));
      ctx.drawImage(recolourLogo(logo, ink), dx, dy, lw, lh);
    };
    const capsWidth = (size) => {
      if (!brand.trim()) return 0;
      const sp = size * HEADER.spacing;
      ctx.font = `${HEADER.weight} ${size}px ${HEADER.font}`;
      return [...brand.toUpperCase()].reduce((s, ch) => s + (ch === ' ' ? size * .9 + sp : ctx.measureText(ch).width + sp), -sp);
    };
    const drawCaps = (cx, y, size, fill) => {
      if (!brand.trim()) return;
      const sp = size * HEADER.spacing;
      ctx.font = `${HEADER.weight} ${size}px ${HEADER.font}`;
      ctx.textBaseline = 'top';
      const chars = [...brand.toUpperCase()];
      const adv = (ch) => (ch === ' ' ? size * .9 + sp : ctx.measureText(ch).width + sp);
      let x = cx - capsWidth(size) / 2;
      ctx.fillStyle = fill;
      for (const ch of chars) { if (ch !== ' ') ctx.fillText(ch, x, y); x += adv(ch); }
    };
    const inkFor = (box) => { // preserve a preferred brand color only when it remains readable
      const lum = regionLum(ctx.canvas, box), preferred = o.ink || '#333333';
      let ink = readableInk(preferred, lum), logoInk = readableInk(o.logoInk || preferred, lum);
      const k = busyInk(ctx.canvas, box, ink);
      if (k.changed) { ink = logoInk = k.ink; if (k.shade) softShade(ctx, box, k.shade); }
      return { ink, logoInk, light: relLum(hexRgb(ink)) > .5 };
    };
    const glowOn = (on) => { if (on && !o.ink) { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = W * .006; ctx.shadowOffsetY = W * .001; } else { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; } };
    ctx.save();
    if (o.pos === 'note' && o.box) { // logo and header inside the design's own note / card
      const b = o.box, k = inkFor(b);
      const hm = o.resultEdits && o.resultEdits.header || {}, lm = o.resultEdits && o.resultEdits.logo || {};
      drawLogo(b.x + b.w / 2 + clampN(lm.dx || 0, -.35, .35) * W, b.y + clampN(lm.dy || 0, -.35, .35) * H, W * .05, 'center', k.logoInk);
      drawCaps(b.x + b.w / 2 + clampN(hm.dx || 0, -.35, .35) * W, b.y + W * .066 + clampN(hm.dy || 0, -.35, .35) * H, Math.round(W * .0165), k.ink);
    } else if (o.pos === 'split') { // header top-centre, logo bottom-left
      const hm = o.resultEdits && o.resultEdits.header || {}, lm = o.resultEdits && o.resultEdits.logo || {};
      const size = Math.round(W * HEADER.size), cw = capsWidth(size);
      if (cw) {
        const b = clear({ x: (W - cw) / 2, y: W * .05, w: cw, h: size * 1.3 }), k = inkFor(b);
        glowOn(k.light); drawCaps(b.x + b.w / 2 + clampN(hm.dx || 0, -.35, .35) * W, b.y + clampN(hm.dy || 0, -.35, .35) * H, size, k.ink);
      }
      if (logo) {
        const lh = W * .042, ls = logoSize(lh), b = clear({ x: W * .065, y: H - W * .065 - lh, w: ls.w, h: lh }), k = inkFor(b);
        glowOn(k.light); drawLogo(b.x + clampN(lm.dx || 0, -.35, .35) * W, b.y + clampN(lm.dy || 0, -.35, .35) * H, lh, 'left', k.logoInk);
      }
    } else { // logo top-centre with the header under it, kept together
      const size = Math.round(W * HEADER.size), lt = W * HEADER.top, ls = logoSize(W * HEADER.logoH);
      const bw = Math.max(ls.w, capsWidth(size)), bh = W * (HEADER.logoH + HEADER.gap) + size * 1.3;
      const b = clear({ x: (W - bw) / 2, y: lt, w: bw, h: bh }), k = inkFor(b);
      const hm = o.resultEdits && o.resultEdits.header || {}, lm = o.resultEdits && o.resultEdits.logo || {};
      glowOn(k.light);
      drawLogo(b.x + bw / 2 + clampN(lm.dx || 0, -.35, .35) * W, b.y + clampN(lm.dy || 0, -.35, .35) * H, W * HEADER.logoH, 'center', k.logoInk);
      drawCaps(b.x + bw / 2 + clampN(hm.dx || 0, -.35, .35) * W, b.y + W * (HEADER.logoH + HEADER.gap) + clampN(hm.dy || 0, -.35, .35) * H, size, k.ink);
    }
    ctx.restore();
  }
  // The reference's folded-page look: find its creases — long, straight, thin lines right across
  // the page (horizontal and vertical) with the same brightness on both sides (a horizon or
  // the edge of a panel is a step, not a crease) — and how strong they are.
  function refFolds(ref) {
    if (!ref || !ref.img) return null;
    if (ref._folds !== undefined) return ref._folds;
    try {
      const iw = ref.img.naturalWidth || ref.img.width, ih = ref.img.naturalHeight || ref.img.height;
      const w = Math.min(600, iw), h = Math.round(ih * w / iw);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(ref.img, 0, 0, w, h);
      const px = x.getImageData(0, 0, w, h).data;
      x.filter = 'blur(3px)'; x.drawImage(c, 0, 0); x.filter = 'none';
      const bl = x.getImageData(0, 0, w, h).data;
      const L = new Float32Array(w * h), hp = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) { L[i] = .299 * px[i * 4] + .587 * px[i * 4 + 1] + .114 * px[i * 4 + 2]; hp[i] = L[i] - (.299 * bl[i * 4] + .587 * bl[i * 4 + 1] + .114 * bl[i * 4 + 2]); }
      const scan = (horiz) => {
        const n = horiz ? h : w, m = horiz ? w : h, at = (a, b) => (horiz ? b * w + a : a * w + b); // a along the line, b across
        const score = new Float32Array(n), cons = new Float32Array(n);
        for (let b = 0; b < n; b++) {
          let sum = 0, pos = 0;
          for (let a = 0; a < m; a++) { const v = hp[at(a, b)]; sum += v; if (v > 0) pos++; }
          score[b] = sum / m; cons[b] = Math.max(pos, m - pos) / m; // how steadily the whole line is lighter (or darker)
        }
        const sorted = [...score].map(Math.abs).sort((p, q) => p - q), noise = Math.max(.15, sorted[Math.floor(n * .6)]);
        const out = [];
        for (let b = 6; b < n - 6; b++) {
          const v = Math.abs(score[b]);
          if (v < noise * 4 || v < .9 || cons[b] < .68) continue;
          if (v < Math.abs(score[b - 1]) || v < Math.abs(score[b + 1])) continue; // the peak only
          const sg = Math.sign(score[b]); let segs = 0; // a crease runs right across the page: most 8ths of the line show it
          for (let q = 0; q < 8; q++) {
            let t = 0; const a0 = Math.floor(q * m / 8), a1 = Math.floor((q + 1) * m / 8);
            for (let a = a0; a < a1; a++) t += hp[at(a, b)];
            if (Math.sign(t) === sg && Math.abs(t / (a1 - a0)) >= v * .25) segs++;
          }
          if (segs < 6) continue;
          if (Math.max(Math.abs(score[b - 8] || 0), Math.abs(score[b + 8] || 0), Math.abs(score[b - 9] || 0), Math.abs(score[b + 9] || 0)) > v * .3) continue; // a crease is a hairline, not a band of text or waves
          let above = 0, below = 0; // same brightness on both sides: a crease, not a horizon
          for (let a = 0; a < m; a += 2) { for (let d = 4; d <= 12; d += 4) { above += L[at(a, b - d)]; below += L[at(a, b + d)]; } }
          const step = Math.abs(above - below) / (m / 2 * 3);
          if (step > 10) continue;
          if (out.some((o) => Math.abs(o.b - b) < n * .06)) { const o = out.find((q) => Math.abs(q.b - b) < n * .06); if (v > o.v) Object.assign(o, { b, v }); continue; }
          out.push({ b, v });
        }
        return out.sort((p, q) => q.v - p.v).slice(0, 3).map((o) => ({ pos: o.b / n, k: Math.max(.35, Math.min(1.2, o.v / 3)) }));
      };
      const hz = scan(true), vt = scan(false);
      // Apply page folds only when the uploaded pixels contain a detected crease.
      // AI descriptions alone must not invent a folded-paper effect.
      if (!hz.length && !vt.length) return (ref._folds = null);
      const key = [...hz, ...vt].map((f) => `${f.pos.toFixed(3)}:${f.k.toFixed(2)}`).join(',') + `|${hz.length}`;
      return (ref._folds = { h: hz, v: vt, key });
    } catch { return (ref._folds = null); }
  }
  // Only when the reference itself is a folded page: every idea from it gets that look, laid over
  // the whole print (photo, whisper, logo and header) exactly like a real folded sheet.
  function foldPrint(ctx, W, H, ref) {
    const folds = refFolds(ref);
    if (!folds) return; // the reference has no folded-page look
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .82;
    ctx.drawImage(paperTexture(W, H, folds), 0, 0); ctx.restore();
  }
  async function withHeader(blob, logo, brand, ref, fold, resultEdits = null, bare = false) {
    if (state.defaultLogoPromise) await state.defaultLogoPromise.catch(() => {});
    logo = logo || state.logo || state.defaultLogo;
    brand = brand || $('#brandText').value.trim() || 'SADGURU WHISPERS';
    await document.fonts.load('400 40px Poppins').catch(() => {});
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    bmp.close && bmp.close();
    if (!bare) stampHeader(ctx, c.width, c.height, logo, brand, ref, { ...(blob.brandOpt || {}), resultEdits }); // a series design says where its logo and header go (none on a WOT)
    if (fold) foldPrint(ctx, c.width, c.height, ref);
    return toJpeg(c);
  }


  const toJpeg = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png')); // lossless PNG (the ZIP's format)
  // Run a built-in renderer with every piece of lettering switched off (its WOT). One at a time.
  async function withoutText(run) {
    const P = CanvasRenderingContext2D.prototype, f = P.fillText, st = P.strokeText;
    P.fillText = P.strokeText = function () {};
    try { return await run(); } finally { P.fillText = f; P.strokeText = st; }
  }
  // Tell stampHeader where Pujya Gurudevshri is (and where the whisper is), so the logo and header keep off him.
  const withAvoid = (blob, avoid, text) => { if (blob && avoid && avoid.length) blob.brandOpt = { ...(blob.brandOpt || {}), avoid, text }; return blob; };

  // Output size follows the template's own proportions (width 1080–2160px).
  function templateSize(tpl) {
    const tw = tpl.img.naturalWidth, th = tpl.img.naturalHeight;
    const W = Math.min(2160, Math.max(1080, tw));
    return { W, H: Math.round(W * th / tw) };
  }

  // ---------------------------------------------------------------------------
  // Template auto-analysis: find empty space for whisper/photo, pick colour+font.
  // ---------------------------------------------------------------------------
  const hex2 = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  const toHex = ([r, g, b]) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function relLum([r, g, b]) {
    const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  }
  const contrast = (a, b) => { const [x, y] = [relLum(a), relLum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  // The preferred text colour, made darker / lighter in its own hue until it reads (≥ min contrast).
  function keepHueInk(preferred, backgroundLuminance, min = 3) {
    if (!/^#[0-9a-f]{6}$/i.test(preferred || '')) return readableInk(preferred, backgroundLuminance);
    const bg = [backgroundLuminance, backgroundLuminance, backgroundLuminance];
    if (contrast(hexRgb(preferred), bg) >= min) return preferred;
    const [h, s, l0] = toHsl(hexRgb(preferred)), up = backgroundLuminance < 128;
    for (let l = l0, i = 0; i < 40; i++) {
      l = up ? Math.min(1, l + .025) : Math.max(0, l - .025);
      const c = toHex(hslToRgb([h, s, l]));
      if (contrast(hexRgb(c), bg) >= min) return c;
    }
    return readableInk(preferred, backgroundLuminance);
  }
  function readableInk(preferred, backgroundLuminance) {
    const bg = [backgroundLuminance, backgroundLuminance, backgroundLuminance];
    const base = /^#[0-9a-f]{6}$/i.test(preferred || '') ? hexRgb(preferred) : null;
    if (base && contrast(base, bg) >= 4.5) return preferred;
    const light = [255, 255, 255], dark = [18, 18, 18];
    return contrast(light, bg) >= contrast(dark, bg) ? '#ffffff' : '#121212';
  }
  function toHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }

  // Largest rectangle of `true` cells (histogram method). Returns cells {x,y,w,h}.
  function maxRect(grid, GW, GH) {
    const hts = new Array(GW).fill(0);
    let best = { x: 0, y: 0, w: 0, h: 0, a: 0 };
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) hts[x] = grid[y * GW + x] ? hts[x] + 1 : 0;
      const stack = [];
      for (let x = 0; x <= GW; x++) {
        const h = x < GW ? hts[x] : 0;
        let start = x;
        while (stack.length && stack[stack.length - 1][1] >= h) {
          const [sx, sh] = stack.pop();
          const a = sh * (x - sx);
          if (a > best.a && x - sx >= 3 && sh >= 2) best = { x: sx, y: y - sh + 1, w: x - sx, h: sh, a };
          start = sx;
        }
        stack.push([start, h]);
      }
    }
    return best.a ? best : null;
  }

  // Downscaled analysis grid of an image/canvas.
  function makeGrid(src, GW = 96) {
    const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
    const GH = Math.max(8, Math.round(GW * sh / sw));
    const c = document.createElement('canvas');
    c.width = GW; c.height = GH;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(src, 0, 0, GW, GH);
    const d = cx.getImageData(0, 0, GW, GH).data;
    const N = GW * GH;
    const lum = new Float32Array(N), alpha = new Float32Array(N);
    for (let i = 0; i < N; i++) { lum[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; alpha[i] = d[i * 4 + 3] / 255; }
    const at = (x, y) => Math.min(GH - 1, Math.max(0, y)) * GW + Math.min(GW - 1, Math.max(0, x));
    const edge = new Float32Array(N);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      edge[y * GW + x] = Math.max(Math.abs(lum[at(x + 1, y)] - lum[at(x - 1, y)]), Math.abs(lum[at(x, y + 1)] - lum[at(x, y - 1)]));
    }
    return { d, GW, GH, N, alpha, edge, at };
  }

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const clipBox = (b) => { const x = clamp01(b.x), y = clamp01(b.y); return { x, y, w: clamp01(b.x + b.w) - x, h: clamp01(b.y + b.h) - y }; };
  const padBox = (r, p) => ({ x: r.x + r.w * p, y: r.y + r.h * p, w: r.w * (1 - 2 * p), h: r.h * (1 - 2 * p) });
  function unionBox(boxes) {
    if (!boxes || !boxes.length) return null;
    const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
    const x1 = Math.max(...boxes.map((b) => b.x + b.w)), y1 = Math.max(...boxes.map((b) => b.y + b.h));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  const overlapArea = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const alignFor = (t) => { const c = t.x + t.w / 2; return t.w > .55 ? 'center' : c < .42 ? 'left' : c > .58 ? 'right' : 'center'; };
  const colorDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // Different ways to share one free area between whisper and photo.
  function splitsOf(f) {
    const v = (textFirst) => textFirst
      ? { text: padBox({ x: f.x, y: f.y, w: f.w, h: f.h * .38 }, .04), photo: padBox({ x: f.x, y: f.y + f.h * .41, w: f.w, h: f.h * .59 }, .02) }
      : { photo: padBox({ x: f.x, y: f.y, w: f.w, h: f.h * .59 }, .02), text: padBox({ x: f.x, y: f.y + f.h * .62, w: f.w, h: f.h * .38 }, .04) };
    const h = (textFirst) => textFirst
      ? { text: padBox({ x: f.x, y: f.y, w: f.w * .46, h: f.h }, .04), photo: padBox({ x: f.x + f.w * .5, y: f.y, w: f.w * .5, h: f.h }, .02) }
      : { photo: padBox({ x: f.x, y: f.y, w: f.w * .5, h: f.h }, .02), text: padBox({ x: f.x + f.w * .54, y: f.y, w: f.w * .46, h: f.h }, .04) };
    return f.w / f.h < 1.2 ? [v(true), v(false), h(true), h(false)] : [h(true), h(false), v(true), v(false)];
  }

  // Analyse a (text-cleaned) template. Returns the best arrangement for whisper + photo,
  // alternative arrangements ("ideas"), and a palette of readable colours + fonts.
  // `oldText` = where the template's original quote was; the whisper goes there.
  function analyzeTemplate(src, { withPhoto = true, oldText = null, ink = null, textAlign = null } = {}) {
    const { d, GW, GH, N, alpha, edge, at } = makeGrid(src);
    const thr = Math.max(6, [...edge].sort((a, b) => a - b)[Math.floor(N * .35)]);
    const busy = new Uint8Array(N);
    for (let i = 0; i < N; i++) busy[i] = edge[i] > thr || alpha[i] < .5 ? 1 : 0;
    const calm = new Uint8Array(N);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let ok = x > 1 && y > 1 && x < GW - 2 && y < GH - 2;
      for (let dy = -1; ok && dy <= 1; dy++) for (let dx = -1; ok && dx <= 1; dx++) if (busy[at(x + dx, y + dy)]) ok = false;
      calm[y * GW + x] = ok ? 1 : 0;
    }
    const frac = (r) => ({ x: r.x / GW, y: r.y / GH, w: r.w / GW, h: r.h / GH });
    const maskOut = (grid, b, m = 1) => {
      for (let y = Math.floor(b.y * GH) - m; y <= Math.ceil((b.y + b.h) * GH) + m; y++)
        for (let x = Math.floor(b.x * GW) - m; x <= Math.ceil((b.x + b.w) * GW) + m; x++)
          if (y >= 0 && x >= 0 && y < GH && x < GW) grid[y * GW + x] = 0;
    };
    const inText = oldText && oldText.w * oldText.h > .015
      ? clipBox({ x: oldText.x - .01, y: oldText.y - .01, w: oldText.w + .02, h: oldText.h + .02 }) : null;
    if (inText) { // keep a safe margin from the canvas edges
      const x0 = Math.max(inText.x, .055), y0 = Math.max(inText.y, .045);
      const x1 = Math.min(inText.x + inText.w, .945), y1 = Math.min(inText.y + inText.h, .955);
      Object.assign(inText, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }

    // Transparent window (PNG) → photo goes behind the template.
    let windowBox = null;
    let tx0 = GW, ty0 = GH, tx1 = -1, ty1 = -1, tCount = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (alpha[y * GW + x] < .5) {
      tCount++; tx0 = Math.min(tx0, x); ty0 = Math.min(ty0, y); tx1 = Math.max(tx1, x); ty1 = Math.max(ty1, y);
    }
    if (tCount > N * .04) windowBox = frac({ x: tx0, y: ty0, w: tx1 - tx0 + 1, h: ty1 - ty0 + 1 });

    // Existing photo in the template = large dense cluster of detail.
    let photoRegion = null;
    {
      // Background colour estimate: the (cleaned) old-text area, else the calm cells.
      let bs = [0, 0, 0], bn = 0;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        const inside = inText ? (x / GW >= inText.x && x / GW <= inText.x + inText.w && y / GH >= inText.y && y / GH <= inText.y + inText.h) : calm[i];
        if (!inside) continue;
        bs = bs.map((v, k) => v + d[i * 4 + k]); bn++;
      }
      const bgEst = bn ? bs.map((v) => v / bn) : [255, 255, 255];
      // A photo = lots of detail OR clearly different colour from the background.
      const R = 3, dense = new Uint8Array(N);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        if (alpha[i] < .5) continue;
        if (inText && x / GW >= inText.x && x / GW <= inText.x + inText.w && y / GH >= inText.y && y / GH <= inText.y + inText.h) continue;
        let n = 0;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) n += busy[at(x + dx, y + dy)];
        const differs = colorDist([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], bgEst) > 45;
        dense[i] = n / ((2 * R + 1) ** 2) > .3 || differs ? 1 : 0;
      }
      const seen = new Uint8Array(N);
      let best = null;
      for (let i = 0; i < N; i++) {
        if (!dense[i] || seen[i]) continue;
        const q = [i]; seen[i] = 1;
        let n = 0, x0 = GW, y0 = GH, x1 = 0, y1 = 0;
        while (q.length) {
          const j = q.pop(), x = j % GW, y = (j / GW) | 0;
          n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
          for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
            const k = ny * GW + nx;
            if (dense[k] && !seen[k]) { seen[k] = 1; q.push(k); }
          }
        }
        if (!best || n > best.n) best = { n, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
      }
      if (best) {
        const area = best.w * best.h / N;
        if (area >= .15 && area <= .92 && best.n / (best.w * best.h) >= .4) photoRegion = frac(best);
      }
      if (photoRegion && inText && overlapArea(photoRegion, inText) > .5 * inText.w * inText.h) photoRegion = null;
      if (photoRegion) { // a photo close to the canvas edge usually runs off it – snap to the edge
        const r = photoRegion;
        if (r.x < .1) { r.w += r.x; r.x = 0; }
        if (r.y < .1) { r.h += r.y; r.y = 0; }
        if (r.x + r.w > .9) r.w = 1 - r.x;
        if (r.y + r.h > .9) r.h = 1 - r.y;
      }
      // An old post (text over a photo) whose photo has soft edges: assume the photo
      // fills the side opposite the old text.
      const busyShare = busy.reduce((a, b) => a + b, 0) / N;
      if (!photoRegion && inText && (busyShare > .15 || withPhoto)) {
        const cx = inText.x + inText.w / 2, cy = inText.y + inText.h / 2;
        if (inText.w < .6) photoRegion = cx < .5
          ? { x: inText.x + inText.w + .02, y: 0, w: 1 - (inText.x + inText.w + .02), h: 1 }
          : { x: 0, y: 0, w: inText.x - .02, h: 1 };
        else photoRegion = cy < .5
          ? { x: 0, y: inText.y + inText.h + .02, w: 1, h: 1 - (inText.y + inText.h + .02) }
          : { x: 0, y: 0, w: 1, h: inText.y - .02 };
        if (photoRegion.w < .25 || photoRegion.h < .25) photoRegion = null;
      }
    }

    const R1c = maxRect(calm, GW, GH) || { x: Math.round(GW * .1), y: Math.round(GH * .1), w: Math.round(GW * .8), h: Math.round(GH * .3), a: 1 };
    const R1 = frac(R1c);
    const masked = Uint8Array.from(calm);
    maskOut(masked, R1);
    const R2c = maxRect(masked, GW, GH);
    const R2 = R2c && R2c.a >= R1c.a * .3 && R2c.w >= GW * .25 ? frac(R2c) : null;

    const arrs = [];
    const add = (a) => {
      // Skip cramped ideas: the whisper and the photo both need real space.
      if (!a || !a.text || a.text.w < .25 || a.text.h < .12 || a.text.w * a.text.h < .05) return;
      if (a.photo && (a.photo.w < .22 || a.photo.h < .22)) return;
      // Copy boxes so arrangements never share (and accidentally change) each other's boxes.
      arrs.push({ photoBehind: false, feather: false, ...a, text: { ...a.text }, photo: a.photo ? { ...a.photo } : null, clear: a.feather && a.photo ? clipBox({ x: a.photo.x - .07, y: a.photo.y - .07, w: a.photo.w + .14, h: a.photo.h + .14 }) : null });
    };
    if (windowBox) {
      add({ text: inText || padBox(R1, .04), photo: windowBox, photoBehind: true });
      add({ text: padBox(R1, .04), photo: windowBox, photoBehind: true });
      if (R2) add({ text: padBox(R2, .04), photo: windowBox, photoBehind: true });
    } else if (inText) {
      if (withPhoto) {
        if (photoRegion) add({ text: inText, photo: photoRegion, feather: true }); // replace the template's photo
        const free = Uint8Array.from(calm);
        maskOut(free, inText, 2);
        const F = maxRect(free, GW, GH);
        if (F && F.a >= N * .08) add({ text: inText, photo: padBox(frac(F), .02) });
      }
      add({ text: inText }); // keep the template's own picture, only replace the words
      if (withPhoto) splitsOf(R1).forEach(add);
    } else {
      if (withPhoto) {
        if (R2) add({ photo: padBox(R1, .02), text: padBox(R2, .04) });
        splitsOf(R1).forEach(add);
        if (R2) add({ photo: padBox(R2, .02), text: padBox(R1, .04) });
        if (photoRegion) add({ text: padBox(R1, .04), photo: photoRegion, feather: true });
      }
      add({ text: padBox(R1, .04) });
    }
    // Whisper and photo must not overlap: let them meet in the middle.
    for (const a of arrs) {
      const t = a.text, p = a.photo;
      if (!p || a.photoBehind || overlapArea(t, p) <= 0) continue;
      const tcx = t.x + t.w / 2, pcx = p.x + p.w / 2, tcy = t.y + t.h / 2, pcy = p.y + p.h / 2;
      if (Math.abs(tcx - pcx) >= Math.abs(tcy - pcy)) {
        const [L, Rt] = tcx < pcx ? [t, p] : [p, t];
        const mid = (L.x + L.w + Rt.x) / 2;
        const lEnd = mid - .01, rStart = mid + .01, rEnd = Rt.x + Rt.w;
        L.w = Math.max(.05, lEnd - L.x); Rt.x = rStart; Rt.w = Math.max(.05, rEnd - rStart);
      } else {
        const [T, B] = tcy < pcy ? [t, p] : [p, t];
        const mid = (T.y + T.h + B.y) / 2;
        const bEnd = B.y + B.h;
        T.h = Math.max(.05, mid - .01 - T.y); B.y = mid + .01; B.h = Math.max(.05, bEnd - B.y);
      }
    }
    const keys = new Set();
    const uniq = arrs.filter((a) => {
      const k = JSON.stringify([a.text, a.photo].map((b) => b && [b.x, b.y, b.w, b.h].map((v) => v.toFixed(2))));
      if (keys.has(k)) return false;
      keys.add(k);
      return true;
    });
    uniq.forEach((a) => { a.align = alignFor(a.text); a.valign = 'middle'; });

    if (!uniq.length) uniq.push({ text: { x: .08, y: .22, w: .84, h: .3 }, photo: null, photoBehind: false, feather: false, clear: null, align: 'left', valign: 'middle' });
    // Background colour under the whisper → readable colours + fonts.
    const t = uniq[0].text;
    let sum = [0, 0, 0], n = 0;
    for (let y = Math.floor(t.y * GH); y < Math.ceil((t.y + t.h) * GH); y++) for (let x = Math.floor(t.x * GW); x < Math.ceil((t.x + t.w) * GW); x++) {
      const i = at(x, y) * 4, a = d[i + 3] / 255;
      sum = sum.map((v, k) => v + d[i + k] * a + 255 * (1 - a)); n++;
    }
    const bg = n ? sum.map((v) => v / n) : [255, 255, 255];
    const main = uniq[0];
    if (inText && main.text === uniq[0].text) { // follow the template's own text alignment
      if (textAlign) main.align = textAlign;
      main.valign = 'top';
    }
    const palette = makePalette(d, N, bg, ink);
    const calmShare = calm.reduce((a, b) => a + b, 0) / N;
    const photoBg = !windowBox && calmShare < .3;
    if (photoBg && palette.colors[0] && relLum(hexRgb(palette.colors[0])) > .5) { // light text on a photo → clean light sans first
      palette.fonts = ['clean', ...palette.fonts.filter((f) => f !== 'clean')];
    }
    return { ...main, alts: uniq.slice(1), palette, photoBg };
  }

  // Strong colours in the image, most common first (ignoring ones close to `bg`).
  function findAccents(d, N, bg, k = 3) {
    const buckets = new Map();
    for (let i = 0; i < N; i++) {
      if (d[i * 4 + 3] < 128) continue;
      const rgb = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
      const [h, s, l] = toHsl(rgb);
      if (s < .3 || l < .18 || l > .78 || contrast(rgb, bg) < 1.4) continue;
      const key = Math.floor(h / 15);
      const b = buckets.get(key) || { n: 0, sum: [0, 0, 0] };
      b.n++; b.sum = b.sum.map((v, j) => v + rgb[j]);
      buckets.set(key, b);
    }
    return [...buckets.values()].filter((b) => b.n >= N * .005).sort((a, b) => b.n - a.n).slice(0, k).map((b) => b.sum.map((v) => v / b.n));
  }

  // Shift a colour darker/lighter until it is readable on `bg`.
  function readable(c, bg) {
    const dark = relLum(bg) < .3;
    for (let t = 0; t <= .8; t += .1) {
      const cand = mix(c, dark ? [255, 255, 255] : [0, 0, 0], t);
      if (contrast(cand, bg) >= 4.5) return cand;
    }
    return dark ? [250, 247, 240] : [28, 22, 16];
  }

  // Fonts ordered by how well they suit the mood of the colours.
  function fontRank(bg, accent) {
    const [ah, as] = accent ? toHsl(accent) : [0, 0];
    const [bh, bs] = toHsl(bg);
    const warm = (accent && ah >= 10 && ah <= 60) || (bs > .15 && bh >= 15 && bh <= 60);
    let first = 'ink';
    if (relLum(bg) < .3) first = 'elegant';
    else if (accent && as > .6 && (ah < 30 || ah > 330)) first = 'saffron';
    else if (warm) first = 'classic';
    return [first, ...STYLES.map((s) => s.id).filter((id) => id !== first)];
  }

  function makePalette(d, N, bg, ink) {
    const accents = findAccents(d, N, bg);
    const colors = [];
    const push = (c) => { if (!colors.some((x) => colorDist(x, c) < 40)) colors.push(c); };
    if (ink) { const c = hexRgb(ink); push(contrast(c, bg) >= 3 ? c : readable(c, bg)); }
    accents.forEach((a) => push(readable(a, bg)));
    push(relLum(bg) < .3 ? mix(bg, [255, 255, 255], .92) : mix(bg, [20, 14, 8], .85));
    return { colors: colors.slice(0, 4).map(toHex), fonts: fontRank(bg, accents[0]), bg: toHex(bg) };
  }

  // Colours + fonts for built-in layouts, taken from the photo (cached per image).
  function photoPalette(im) {
    if (im.palette) return im.palette;
    const { d, N } = makeGrid(im.img, 64);
    let sum = [0, 0, 0];
    for (let i = 0; i < N; i++) sum = sum.map((v, k) => v + d[i * 4 + k]);
    const panel = mix(sum.map((v) => v / N), [255, 255, 255], .82);
    const accents = findAccents(d, N, panel);
    const colors = [];
    accents.forEach((a) => {
      const c = readable(a, panel);
      if (!colors.some((x) => colorDist(x.rgb, c) < 40)) colors.push({ rgb: c, onLight: toHex(c), onDark: toHex(mix(a, [255, 255, 255], .85)) });
    });
    colors.push({ rgb: [0, 0, 0], onLight: toHex(mix(panel, [20, 14, 8], .85)), onDark: '#ffffff' });
    im.palette = { panel: toHex(panel), colors: colors.slice(0, 4), fonts: fontRank(panel, accents[0]) };
    return im.palette;
  }

  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const fontById = (id) => STYLES.find((s) => s.id === id) || STYLES[0];

  // Built-in layouts drawn in a template's theme: its background, quote colour and fonts.
  function themeStyle(tpl, v) {
    const p = tpl.palette;
    const font = fontById(p.fonts[v.f % p.fonts.length]);
    const color = p.colors[v.c % p.colors.length];
    const bg = hexRgb(p.bg);
    const light = relLum(bg) > .45;
    return {
      ...font, name: `${font.family} · ${tpl.name} theme`,
      onLight: light ? color : toHex(mix(bg, [20, 14, 8], .85)),
      onDark: light ? p.bg : toHex(mix(hexRgb(color), [255, 255, 255], .85)),
      panel: light ? p.bg : toHex(mix(bg, [255, 255, 255], .85)),
    };
  }

  // Plain background in a template's colours (used when no photos are added).
  function themedPlain(tpl) {
    tpl._plainIm = tpl._plainIm || {};
    const key = tpl.palette.bg;
    if (!tpl._plainIm[key]) {
      const c = document.createElement('canvas');
      c.width = c.height = 1080;
      const ctx = c.getContext('2d');
      const bg = hexRgb(tpl.palette.bg);
      const g = ctx.createRadialGradient(540, 420, 80, 540, 540, 900);
      g.addColorStop(0, toHex(mix(bg, [255, 255, 255], .35))); g.addColorStop(1, toHex(mix(bg, [0, 0, 0], .08)));
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
      c._plain = true;
      tpl._plainIm[key] = { id: `plain-${tpl.id}`, name: 'plain', img: c };
    }
    return tpl._plainIm[key];
  }

  function layoutStyle(im, v) {
    const p = photoPalette(im);
    const font = fontById(p.fonts[v.f % p.fonts.length]);
    const col = p.colors[v.c % p.colors.length];
    return { ...font, name: font.family, onLight: col.onLight, onDark: col.onDark, panel: p.panel };
  }

  // Template arrangements: [0] is what's saved/edited, the rest are alternative ideas.
  const mirrorBox = (b) => b && { ...b, x: 1 - b.x - b.w };
  // A template gives two layouts: exactly as designed, and its mirror image.
  function tplArrangements(tpl) {
    if (tpl.photoBg) {
      const base = { text: tpl.text, photo: { x: 0, y: 0, w: 1, h: 1 }, align: tpl.align, valign: tpl.valign, mirrored: false };
      const cy = tpl.text.y + tpl.text.h / 2; // full-background version only when it won't cover the person
      return cy < .35 || cy > .65 ? [{ ...base, photoMode: 'merge' }, { ...base, photoMode: 'full' }] : [{ ...base, photoMode: 'merge' }];
    }
    const main = { text: tpl.text, photo: tpl.photo, photoBehind: tpl.photoBehind, align: tpl.align, valign: tpl.valign, mirrored: false };
    const flip = {
      ...main, mirrored: true, text: mirrorBox(main.text), photo: mirrorBox(main.photo),
      align: main.align === 'left' ? 'right' : main.align === 'right' ? 'left' : main.align,
    };
    return [main, flip];
  }

  function tplView(tpl, v = { a: 0, c: 0, f: 0 }) {
    const arrs = tplArrangements(tpl);
    const pal = tpl.palette;
    const font = fontById(pal.fonts[v.f % pal.fonts.length]);
    const color = pal.colors[v.c % pal.colors.length];
    return { arr: arrs[v.a % arrs.length], style: { ...font, name: font.family, onLight: color, onDark: color } };
  }

  // ---------------------------------------------------------------------------
  // Removing the template's old text
  // ---------------------------------------------------------------------------
  let ocrWorker = null;
  async function getOcr() {
    if (ocrWorker) return ocrWorker;
    if (!window.Tesseract) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
        s.onload = res;
        s.onerror = () => rej(new Error('Text reader failed to load'));
        document.head.append(s);
      });
    }
    ocrWorker = await window.Tesseract.createWorker('eng');
    return ocrWorker;
  }

  // Find the main quote lines (the biggest text) and return boxes to erase.
  async function detectTextBoxes(img) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const sc = Math.min(1, 1800 / Math.max(W, H));
    const c = document.createElement('canvas');
    c.width = Math.round(W * sc); c.height = Math.round(H * sc);
    const cx = c.getContext('2d');
    cx.fillStyle = '#fff';
    cx.fillRect(0, 0, c.width, c.height);
    cx.drawImage(img, 0, 0, c.width, c.height);
    const worker = await getOcr();
    const { data } = await worker.recognize(c);
    // Second pass: inverted + stretched contrast, so light text on photos is found too.
    const c2 = document.createElement('canvas');
    c2.width = c.width; c2.height = c.height;
    const c2x = c2.getContext('2d');
    const raw = cx.getImageData(0, 0, c.width, c.height), q = raw.data;
    let lo = 255, hi = 0;
    for (let i = 0; i < q.length; i += 4) { const v = .299 * q[i] + .587 * q[i + 1] + .114 * q[i + 2]; q[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < q.length; i += 4) { const v = 255 - (q[i] - lo) * 255 / Math.max(1, hi - lo); q[i] = q[i + 1] = q[i + 2] = v; }
    c2x.putImageData(raw, 0, 0);
    const { data: data2 } = await worker.recognize(c2);
    const rawLines = [...(data.lines || []), ...(data2.lines || [])];
    // Rebuild each line's box from its confident words only (ignores "letters" found in photos).
    let lines = [];
    for (const l of rawLines) {
      let words = (l.words || []).filter((w) => w.confidence >= 25 && /[A-Za-z0-9]/.test(w.text));
      const hs = words.map((w) => w.bbox.y1 - w.bbox.y0).sort((a, b) => a - b);
      const med = hs[Math.floor(hs.length / 2)] || 0;
      words = words.filter((w) => { const h = w.bbox.y1 - w.bbox.y0; return h >= med * .5 && h <= med * 1.8; })
        .sort((a, b) => a.bbox.x0 - b.bbox.x0);
      // Split the line where words are far apart; keep real pieces, drop small far-away junk
      // (e.g. "letters" the reader finds in a photo next to the text).
      const groups = [];
      for (const w of words) {
        const g = groups[groups.length - 1];
        if (g && w.bbox.x0 - g[g.length - 1].bbox.x1 < med * 1.6) g.push(w); else groups.push([w]);
      }
      const letters = (g) => g.map((w) => w.text).join('').replace(/[^A-Za-z]/g, '').length;
      const best = [...groups].sort((a, b) => letters(b) - letters(a))[0] || [];
      words = groups.filter((g) => g === best || (letters(g) >= 4 && g.some((w) => w.confidence >= 60))).flat();
      if (!words.length || words.map((w) => w.text).join('').replace(/[^A-Za-z]/g, '').length < 2) continue;
      const b = unionBox(words.map((w) => ({ x: w.bbox.x0, y: w.bbox.y0, w: w.bbox.x1 - w.bbox.x0, h: w.bbox.y1 - w.bbox.y0 })));
      lines.push({ x: b.x / c.width, y: b.y / c.height, w: b.w / c.width, h: b.h / c.height, text: words.map((w) => w.text).join(' ') });
    }
    // The two passes find many of the same lines: keep one of each.
    lines = lines.filter((l, i) => !lines.slice(0, i).some((m) => overlapArea(l, m) > .5 * Math.min(l.w * l.h, m.w * m.h)));
    // A quote has lowercase letters; ALL-CAPS lines are headers/labels, not the quote.
    const isQuote = (l) => (l.text.match(/[a-z]/g) || []).length >= 3;
    if (!lines.some(isQuote)) return { boxes: [], marks: [], ink: null, align: null, lineH: null };
    const refH = Math.max(...lines.filter(isQuote).map((l) => l.h));
    const ar = H / W;
    const padL = (l) => clipBox({ x: l.x - l.h * ar * .6, y: l.y - l.h * .25, w: l.w + l.h * ar * 1.2, h: l.h * 1.5 });
    const chosen = lines.filter((l) => isQuote(l) && l.h >= refH * .6);
    // Also take shorter lines that belong to the same paragraph (e.g. "every moment.").
    let grew = true;
    while (grew) {
      grew = false;
      for (const l of lines) {
        if (chosen.includes(l) || l.h < refH * .3 || !isQuote(l)) continue;
        if (chosen.some((m) => Math.max(l.y, m.y) - Math.min(l.y + l.h, m.y + m.h) < refH * .9
          && Math.min(l.x + l.w, m.x + m.w) - Math.max(l.x, m.x) > 0)) { chosen.push(l); grew = true; }
      }
    }
    let boxes = chosen.map(padL);
    // Grow each box sideways while its edge still cuts through letter strokes
    // (the reader's boxes sometimes stop just before the last letter).
    const px = cx.getImageData(0, 0, c.width, c.height).data;
    const lumAt = (x, y) => { const i = (y * c.width + x) * 4; return .299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2]; };
    const inky = (x, y0, y1) => {
      const vals = [];
      for (let y = y0; y <= y1; y++) vals.push(lumAt(x, y));
      const sorted = [...vals].sort((a, b) => a - b), med = sorted[sorted.length >> 1];
      return vals.filter((v) => Math.abs(v - med) > 40).length / vals.length > .02;
    };
    boxes = boxes.map((b) => {
      let x0 = Math.round(b.x * c.width), x1 = Math.round((b.x + b.w) * c.width) - 1;
      const y0 = Math.max(0, Math.round(b.y * c.height)), y1 = Math.min(c.height - 1, Math.round((b.y + b.h) * c.height) - 1);
      const lineH = (y1 - y0) / 1.5;
      const maxGrow = Math.round(lineH * 5), maxGap = Math.round(lineH * .45);
      // Walk outwards; keep going across letter-sized gaps, stop at a bigger gap.
      const grow = (start, dir) => {
        let edge = start;
        for (let x = start + dir, gap = 0; Math.abs(x - start) <= maxGrow && x >= 0 && x < c.width; x += dir) {
          if (inky(x, y0, y1)) { edge = x; gap = 0; } else if (++gap > maxGap) break;
        }
        return edge;
      };
      x1 = grow(x1, 1);
      x0 = grow(x0, -1);
      const pad = Math.round(lineH * .25);
      return clipBox({ x: (x0 - pad) / c.width, y: b.y, w: (x1 - x0 + 2 * pad) / c.width, h: b.h });
    });
    // Merge lines of the same paragraph into blocks.
    let merged = true;
    while (merged) {
      merged = false;
      outer: for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const gap = Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h);
        const hOverlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        if (gap < Math.min(a.h, b.h) * .8 && hOverlap > 0) {
          boxes = boxes.filter((_, k) => k !== i && k !== j).concat([unionBox([a, b])]);
          merged = true;
          break outer;
        }
      }
    }

    // --- The template's own text style (used as the reference for new designs) ---
    // Ink colour: pixels inside the quote lines that clearly differ from their background.
    let inkSum = [0, 0, 0], inkN = 0;
    for (const l of chosen) {
      const x0 = Math.round(l.x * c.width), x1 = Math.round((l.x + l.w) * c.width);
      const y0 = Math.round(l.y * c.height), y1 = Math.round((l.y + l.h) * c.height);
      const step = Math.max(1, Math.round((x1 - x0) * (y1 - y0) / 40000));
      const lum = [];
      for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) lum.push(lumAt(x, y));
      const med = [...lum].sort((a, b) => a - b)[lum.length >> 1];
      for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
        if (Math.abs(lumAt(x, y) - med) < 70) continue;
        const i = (y * c.width + x) * 4;
        inkSum = inkSum.map((v, k) => v + px[i + k]); inkN++;
      }
    }
    const ink = inkN > 20 ? toHex(inkSum.map((v) => v / inkN)) : null;
    // Alignment: which edge of the lines lines up best.
    const sd = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
    let align = null;
    if (chosen.length >= 2) {
      const spreads = { left: sd(chosen.map((l) => l.x)), center: sd(chosen.map((l) => l.x + l.w / 2)), right: sd(chosen.map((l) => l.x + l.w)) };
      align = Object.keys(spreads).sort((a, b) => spreads[a] - spreads[b])[0];
    }
    const lineH = [...chosen.map((l) => l.h)].sort((a, b) => a - b)[chosen.length >> 1];
    // Small text (header, logo line…) – kept as-is in new designs. Widened to catch logo icons.
    const quoteArea = unionBox(chosen);
    let marks = rawLines
      .filter((l) => (l.confidence >= 20 || /[A-Za-z]{4,}/.test(l.text)) && (l.text.match(/[A-Za-z]/g) || []).length >= 3)
      .map((l) => ({ x: l.bbox.x0 / c.width, y: l.bbox.y0 / c.height, w: (l.bbox.x1 - l.bbox.x0) / c.width, h: (l.bbox.y1 - l.bbox.y0) / c.height }))
      .filter((l) => l.h < refH * .75 && l.w < .9 && overlapArea(l, quoteArea) < l.w * l.h * .2)
      .map((l) => clipBox({ x: l.x - l.h * ar * 2.2, y: l.y - l.h * .6, w: l.w + l.h * ar * 2.8, h: l.h * 2.2 }));
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < marks.length && !again; i++) for (let j = i + 1; j < marks.length && !again; j++) {
        if (overlapArea(marks[i], marks[j]) > 0) { marks = marks.filter((_, k) => k !== i && k !== j).concat([unionBox([marks[i], marks[j]])]); again = true; }
      }
    }
    return { boxes, marks, ink, align, lineH };
  }

  // Fill boxes from their surroundings (smooth blend of the edges) – works well on
  // plain, gradient and soft backgrounds.
  function inpaint(src, boxes) {
    const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    for (const b of boxes || []) {
      const x0 = Math.max(0, Math.floor(b.x * W) - 1), y0 = Math.max(0, Math.floor(b.y * H) - 1);
      const x1 = Math.min(W - 1, Math.ceil((b.x + b.w) * W) + 1), y1 = Math.min(H - 1, Math.ceil((b.y + b.h) * H) + 1);
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (w < 4 || h < 4) continue;
      const id = ctx.getImageData(x0, y0, w, h), p = id.data;
      const px = (x, y) => { const i = (y * w + x) * 4; return [p[i], p[i + 1], p[i + 2], p[i + 3]]; };
      const smooth = (arr) => arr.map((_, i) => {
        const s = [0, 0, 0, 0]; let n = 0;
        for (let k = -4; k <= 4; k++) { const v = arr[i + k]; if (v) { for (let j = 0; j < 4; j++) s[j] += v[j]; n++; } }
        return s.map((a) => a / n);
      });
      const top = smooth(Array.from({ length: w }, (_, x) => px(x, 0)));
      const bot = smooth(Array.from({ length: w }, (_, x) => px(x, h - 1)));
      const left = smooth(Array.from({ length: h }, (_, y) => px(0, y)));
      const right = smooth(Array.from({ length: h }, (_, y) => px(w - 1, y)));
      // Edge pixels that clearly belong to something else (hair, a photo) would streak
      // into the fill – replace them with the typical background colour.
      const all = [...top, ...bot, ...left, ...right];
      const med = [0, 1, 2, 3].map((k) => { const v = all.map((c) => c[k]).sort((x, y) => x - y); return v[v.length >> 1]; });
      for (const arr of [top, bot, left, right]) arr.forEach((c, i) => { if (colorDist(c, med) > 70) arr[i] = med; });
      for (let y = 1; y < h - 1; y++) {
        const ty = y / (h - 1), dy = Math.min(y, h - 1 - y), wv = 1 / (dy * dy);
        for (let x = 1; x < w - 1; x++) {
          const tx = x / (w - 1), dx = Math.min(x, w - 1 - x), wh = 1 / (dx * dx);
          const i = (y * w + x) * 4;
          for (let k = 0; k < 4; k++) {
            const hv = left[y][k] * (1 - tx) + right[y][k] * tx;
            const vv = top[x][k] * (1 - ty) + bot[x][k] * ty;
            p[i + k] = (hv * wh + vv * wv) / (wh + wv);
          }
        }
      }
      ctx.putImageData(id, x0, y0);
    }
    return c;
  }

  // Template with its old text removed (cached until the erase boxes change).
  function getClean(t) {
    const key = JSON.stringify(t.erase || []);
    if (t._cleanKey !== key) {
      t._clean = t.erase && t.erase.length ? inpaint(t.img, t.erase) : t.img;
      t._cleanKey = key;
      t._bases = {};
    }
    return t._clean;
  }

  // Base image for an arrangement. When our photo replaces the template's photo,
  // the old photo is blended away first so it doesn't ghost through the soft edges.
  function getBase(t, arr) {
    const clean = getClean(t);
    if (!arr.feather || !arr.photo) return clean;
    const area = arr.clear || arr.photo; // the template's whole old photo
    const key = JSON.stringify(area);
    t._bases = t._bases || {};
    if (!t._bases[key]) t._bases[key] = inpaint(clean, [area]);
    return t._bases[key];
  }

  // Photo with soft (faded) edges, except edges that touch the canvas border.
  function drawFeathered(ctx, img, x, y, w, h, W, H) {
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(w)); t.height = Math.max(1, Math.round(h));
    const tc = t.getContext('2d');
    drawCover(tc, img, 0, 0, t.width, t.height, 0.5, 0.35);
    const f = Math.min(t.width, t.height) * .14;
    tc.globalCompositeOperation = 'destination-out';
    const strip = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const g = tc.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      tc.fillStyle = g;
      tc.fillRect(rx, ry, rw, rh);
    };
    if (x > W * .01) strip(0, 0, f, 0, 0, 0, f, t.height);
    if (x + w < W * .99) strip(t.width, 0, t.width - f, 0, t.width - f, 0, f, t.height);
    if (y > H * .01) strip(0, 0, 0, f, 0, 0, t.width, f);
    if (y + h < H * .99) strip(0, t.height, 0, t.height - f, 0, t.height - f, t.width, f);
    ctx.drawImage(t, x, y);
  }

  function drawPhotoPlaceholder(ctx, x, y, w, h) {
    ctx.fillStyle = '#cfd8e3';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#7d8ea3';
    ctx.font = `600 ${Math.round(Math.min(w, h) * .1)}px Inter`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Your photo', x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
  }

  // Background colours of the template (cached): under the text, and overall.
  function refColors(tpl) {
    const key = `${tpl._cleanKey}|${JSON.stringify(tpl.photo)}`;
    if (tpl._refKey === key && tpl._ref) return tpl._ref;
    const { d, GW, GH } = makeGrid(getClean(tpl), 48);
    let sum = [0, 0, 0], n = 0;
    const p = tpl.photo;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      if (p && x / GW >= p.x && x / GW <= p.x + p.w && y / GH >= p.y && y / GH <= p.y + p.h) continue;
      const i = (y * GW + x) * 4;
      if (d[i + 3] < 128) continue;
      sum = sum.map((v, k) => v + d[i + k]); n++;
    }
    const bg = tpl.palette.bg;
    tpl._ref = { bg, bg2: n ? toHex(sum.map((v) => v / n)) : bg };
    tpl._refKey = key;
    return tpl._ref;
  }

  // Copy a small piece of the template (header, logo…) with soft edges.
  function drawPatch(ctx, img, src, dst, W, H) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(dst.w * W)); t.height = Math.max(1, Math.round(dst.h * H));
    const tc = t.getContext('2d');
    tc.drawImage(img, src.x * iw, src.y * ih, src.w * iw, src.h * ih, 0, 0, t.width, t.height);
    const f = Math.min(t.width, t.height) * .3;
    tc.globalCompositeOperation = 'destination-out';
    const strip = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const g = tc.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      tc.fillStyle = g; tc.fillRect(rx, ry, rw, rh);
    };
    if (dst.x > .005) strip(0, 0, f, 0, 0, 0, f, t.height);
    if (dst.x + dst.w < .995) strip(t.width, 0, t.width - f, 0, t.width - f, 0, f, t.height);
    if (dst.y > .005) strip(0, 0, 0, f, 0, 0, t.width, f);
    if (dst.y + dst.h < .995) strip(0, t.height, 0, t.height - f, 0, t.height - f, t.width, f);
    ctx.drawImage(t, dst.x * W, dst.y * H);
  }

  // Build a NEW design in the style of the template: same layout, background
  // colours, fade, quote colour/size/alignment and small marks – with our photo + whisper.
  // ---------------------------------------------------------------------------
  // Template merge: keep the real template (old text erased, old photo removed),
  // colour-match our photo to it and blend it in with soft edges.
  // ---------------------------------------------------------------------------
  function channelStats(src, region) {
    const { d, GW, GH } = makeGrid(src, 64);
    const sum = [0, 0, 0], sq = [0, 0, 0];
    let n = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      if (region && !(x / GW >= region.x && x / GW <= region.x + region.w && y / GH >= region.y && y / GH <= region.y + region.h)) continue;
      const i = (y * GW + x) * 4;
      if (d[i + 3] < 128) continue;
      for (let k = 0; k < 3; k++) { sum[k] += d[i + k]; sq[k] += d[i + k] ** 2; }
      n++;
    }
    if (!n) return null;
    const mean = sum.map((v) => v / n);
    return { mean, std: sq.map((v, k) => Math.max(8, Math.sqrt(Math.max(0, v / n - mean[k] ** 2)))) };
  }

  // Photo drawn into a w×h canvas (cover), with its colours pulled towards the template's.
  function gradedPhoto(img, w, h, target, strength = .45, ay = .3, ax = .5) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    const ctx = c.getContext('2d', { willReadFrequently: true });
    drawCover(ctx, img, 0, 0, c.width, c.height, ax, ay);
    const srcStats = target && channelStats(c);
    if (!srcStats) return c;
    const id = ctx.getImageData(0, 0, c.width, c.height), p = id.data;
    const a = [0, 1, 2].map((k) => target.std[k] / srcStats.std[k]);
    for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) {
      const mapped = (p[i + k] - srcStats.mean[k]) * a[k] + target.mean[k];
      p[i + k] = p[i + k] + (mapped - p[i + k]) * strength;
    }
    ctx.putImageData(id, 0, 0);
    return c;
  }

  // Draw a canvas with per-side soft fades (in px); sides touching the canvas edge stay hard.
  function drawSoft(ctx, src, x, y, fades) {
    const t = document.createElement('canvas');
    t.width = src.width; t.height = src.height;
    const tc = t.getContext('2d');
    tc.drawImage(src, 0, 0);
    tc.globalCompositeOperation = 'destination-out';
    const strip = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const g = tc.createLinearGradient(x0, y0, x1, y1);
      [[0, 1], [.2, .88], [.45, .55], [.7, .22], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(0,0,0,${a})`));
      tc.fillStyle = g; tc.fillRect(rx, ry, rw, rh);
    };
    const { l = 0, r = 0, t: tp = 0, b = 0 } = fades;
    if (l) strip(0, 0, l, 0, 0, 0, l, t.height);
    if (r) strip(t.width, 0, t.width - r, 0, t.width - r, 0, r, t.height);
    if (tp) strip(0, 0, 0, tp, 0, 0, t.width, tp);
    if (b) strip(0, t.height, 0, t.height - b, 0, t.height - b, t.width, b);
    ctx.drawImage(t, x, y);
  }

  // Template background for an arrangement (cached): old text erased; when our photo
  // replaces the template's photo, that is blended away too; mirrored layouts are flipped
  // (with the small header/logo marks put back unflipped afterwards).
  // Remove the template's own photo by continuing the background from the text side
  // into the photo area (as if the template never had a photo). dir = text → photo.
  function extendFill(src, region, dir) {
    const W = src.width || src.naturalWidth, H = src.height || src.naturalHeight;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    const r = { x0: Math.max(0, Math.floor(region.x * W)), y0: Math.max(0, Math.floor(region.y * H)), x1: Math.min(W, Math.ceil((region.x + region.w) * W)), y1: Math.min(H, Math.ceil((region.y + region.h) * H)) };
    const horiz = dir === 'right' || dir === 'left';
    const band = Math.max(4, Math.round((horiz ? W : H) * .05));
    // sample a band of background just before the photo, on the text side
    let bx0, by0, bw, bh;
    if (dir === 'right') { bx0 = Math.max(0, r.x0 - band); by0 = 0; bw = r.x0 - bx0; bh = H; }
    if (dir === 'left') { bx0 = r.x1; by0 = 0; bw = Math.min(W, r.x1 + band) - r.x1; bh = H; }
    if (dir === 'down') { bx0 = 0; by0 = Math.max(0, r.y0 - band); bw = W; bh = r.y0 - by0; }
    if (dir === 'up') { bx0 = 0; by0 = r.y1; bw = W; bh = Math.min(H, r.y1 + band) - r.y1; }
    if (bw < 2 || bh < 2) return c;
    const d = ctx.getImageData(bx0, by0, bw, bh).data;
    const n = horiz ? bh : bw; // one colour per row (horizontal) or per column (vertical)
    let prof = Array.from({ length: n }, (_, i) => {
      const s = [0, 0, 0, 0]; let k = 0;
      const len = horiz ? bw : bh;
      for (let j = 0; j < len; j++) {
        const idx = horiz ? (i * bw + j) * 4 : (j * bw + i) * 4;
        for (let q = 0; q < 4; q++) s[q] += d[idx + q];
        k++;
      }
      return s.map((v) => v / k);
    });
    const rad = Math.max(3, Math.round(n * .02)); // smooth the profile (no streaks)
    prof = prof.map((_, i) => { const s = [0, 0, 0, 0]; let k = 0; for (let j = i - rad; j <= i + rad; j++) if (prof[j]) { for (let q = 0; q < 4; q++) s[q] += prof[j][q]; k++; } return s.map((v) => v / k); });
    const out = ctx.getImageData(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0), p = out.data, ow = r.x1 - r.x0;
    for (let y = 0; y < r.y1 - r.y0; y++) for (let x = 0; x < ow; x++) {
      const col = horiz ? prof[Math.min(n - 1, r.y0 + y - by0)] : prof[Math.min(n - 1, r.x0 + x - bx0)];
      const i = (y * ow + x) * 4;
      for (let q = 0; q < 4; q++) p[i + q] = col[q];
    }
    ctx.putImageData(out, r.x0, r.y0);
    return c;
  }

  function mergeBase(tpl, arr, replacePhoto) {
    const clean = getClean(tpl);
    const key = `${tpl._cleanKey}|${replacePhoto ? JSON.stringify(tpl.photo) : '-'}|${arr.mirrored ? 'm' : ''}`;
    tpl._merge = tpl._merge || {};
    if (tpl._merge[key]) return tpl._merge[key];
    let base = clean;
    if (replacePhoto && tpl.photo) {
      const p = tpl.photo, t = tpl.text; // the template's own photo + text areas (unmirrored)
      const horiz = Math.abs((p.x + p.w / 2) - (t.x + t.w / 2)) >= Math.abs((p.y + p.h / 2) - (t.y + t.h / 2));
      const dir = horiz ? (p.x + p.w / 2 > t.x + t.w / 2 ? 'right' : 'left') : (p.y + p.h / 2 > t.y + t.h / 2 ? 'down' : 'up');
      // reach a bit further towards the text so the old photo's soft edge goes too
      const grow = { right: { x: p.x - .06, y: 0, w: p.w + .06, h: 1 }, left: { x: p.x, y: 0, w: p.w + .06, h: 1 }, down: { x: 0, y: p.y - .06, w: 1, h: p.h + .06 }, up: { x: 0, y: p.y, w: 1, h: p.h + .06 } }[dir];
      base = extendFill(base, clipBox(grow), dir);
    }
    if (arr.mirrored) {
      if (tpl.marks && tpl.marks.length) base = inpaint(base, tpl.marks);
      const f = document.createElement('canvas');
      f.width = base.width || base.naturalWidth; f.height = base.height || base.naturalHeight;
      const fc = f.getContext('2d');
      fc.translate(f.width, 0); fc.scale(-1, 1); fc.drawImage(base, 0, 0);
      base = f;
    }
    tpl._merge = { [key]: base, ...Object.fromEntries(Object.entries(tpl._merge).slice(-5)) };
    return base;
  }

  // Lift a small mark (logo, header letters) off its background: keep only pixels that
  // clearly differ from the surrounding colour, so it can sit on a new photo.
  function liftMark(img, box) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(box.w * iw)); c.height = Math.max(1, Math.round(box.h * ih));
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, box.x * iw, box.y * ih, box.w * iw, box.h * ih, 0, 0, c.width, c.height);
    const id = ctx.getImageData(0, 0, c.width, c.height), p = id.data;
    const border = [];
    for (let x = 0; x < c.width; x++) for (const y of [0, c.height - 1]) border.push((y * c.width + x) * 4);
    for (let y = 0; y < c.height; y++) for (const x of [0, c.width - 1]) border.push((y * c.width + x) * 4);
    const bg = [0, 1, 2].map((k) => { const v = border.map((i) => p[i + k]).sort((a, b) => a - b); return v[v.length >> 1]; });
    for (let i = 0; i < p.length; i += 4) {
      const dist = colorDist([p[i], p[i + 1], p[i + 2]], bg);
      p[i + 3] = Math.round(255 * Math.min(1, Math.max(0, (dist - 30) / 60)));
    }
    ctx.putImageData(id, 0, 0);
    return c;
  }

  // Soft shadow/glow behind the text so it stays readable on any photo.
  function textScrim(ctx, t, W, H, color, alpha) {
    const cx = (t.x + t.w / 2) * W, cy = (t.y + t.h / 2) * H;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(t.w * W * .75, t.h * H * .9);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(color, alpha)); g.addColorStop(.6, rgba(color, alpha * .6)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Blur a region (downscale/upscale) with soft edges – hides leftovers of old text.
  function softBlur(ctx, src, box, W, H) {
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(box.w * W / 14)); t.height = Math.max(1, Math.round(box.h * H / 14));
    const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight;
    t.getContext('2d').drawImage(src, box.x * sw, box.y * sh, box.w * sw, box.h * sh, 0, 0, t.width, t.height);
    const u = document.createElement('canvas');
    u.width = Math.round(box.w * W); u.height = Math.round(box.h * H);
    const ux = u.getContext('2d'); ux.imageSmoothingQuality = 'high'; ux.drawImage(t, 0, 0, u.width, u.height);
    const f = Math.min(u.width, u.height) * .3;
    drawSoft(ctx, u, box.x * W, box.y * H, { l: f, r: f, t: f, b: f });
  }

  function renderPhotoBgTemplate({ tpl, arr, style, img, text, ctx, W, H }) {
    const base = getClean(tpl);
    const t = { ...arr.text };
    const full = img && arr.photoMode === 'full';
    if (full) { // our photo replaces the whole template photo, in the template's colours
      ctx.drawImage(gradedPhoto(img, W, H, channelStats(base), .5), 0, 0);
    } else {
      ctx.drawImage(base, 0, 0, W, H);
      if (tpl.erase && tpl.erase.length) {
        const u = unionBox(tpl.erase);
        softBlur(ctx, base, clipBox({ x: u.x - .04, y: u.y - .04, w: u.w + .08, h: u.h + .08 }), W, H);
      }
    }
    if (arr.align === 'center') { const cx = t.x + t.w / 2, w = Math.min(.86, Math.max(t.w, .76)); t.x = Math.min(Math.max(.07, cx - w / 2), .93 - w); t.w = w; }
    if (t.h < .2) { const cy = t.y + t.h / 2; t.y = Math.max(.05, cy - .1); t.h = .2; }
    for (const mk of tpl.marks || []) { // keep the text clear of logo/header
      if (overlapArea(t, mk) <= 0) continue;
      if (mk.y + mk.h / 2 < t.y + t.h / 2) { const b = t.y + t.h; t.y = mk.y + mk.h + .01; t.h = b - t.y; } else t.h = mk.y - .01 - t.y;
    }
    if (img && !full) { // our photo rises from the free side of the quote, fading into the template
      const below = t.y + t.h / 2 < .6;
      const r = below ? { y: Math.min(.8, t.y + t.h * .75), h: 0 } : { y: 0, h: Math.max(.2, t.y + t.h * .25) };
      if (below) r.h = 1 - r.y;
      // crop around the person: keep the photo's subject inside the visible strip
      img._facts = img._facts || photoFacts({ img });
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const vf = Math.min(1, (r.h * H) / (W * ih / iw)); // visible share of the photo height
      const top = Math.min(Math.max(0, img._facts.cy - vf * (below ? .45 : .55)), 1 - vf);
      const ay = vf < 1 ? top / (1 - vf) : .5;
      const ph = gradedPhoto(img, W, r.h * H, channelStats(base), .5, ay);
      drawSoft(ctx, ph, 0, r.y * H, below ? { t: r.h * H * .5 } : { b: r.h * H * .5 });
    }
    const inkLight = relLum(hexRgb(style.onLight)) > .5;
    textScrim(ctx, t, W, H, inkLight ? '#000000' : '#ffffff', inkLight ? .32 : .35);
    if (full) for (const mk of tpl.marks || []) ctx.drawImage(liftMark(tpl.img, mk), mk.x * W, mk.y * H, mk.w * W, mk.h * H);
    const lineSize = tpl.lineH ? tpl.lineH * H * 1.1 : W * .06;
    const maxSize = Math.round(Math.min(W * .075, Math.max(W * .045, lineSize)));
    drawWhisper(ctx, W, H, text, style, { ...t, align: arr.align, valign: 'middle', maxSize }, inkLight, style.onLight);
  }

  function renderTemplateCanvas({ tpl, v, img, text, brand, logo, canvas, skipPhoto = false, fixedHeader = false }) {
    const { W, H } = templateSize(tpl);
    const { arr, style } = tplView(tpl, v);
    canvas = canvas || document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (tpl.photoBg) {
      renderPhotoBgTemplate({ tpl, arr, style, img: skipPhoto ? null : img, text, ctx, W, H });
      if (tpl.brand) { drawBrand(ctx, W, H, brand, 'top-right', rgba(style.onLight, .75)); drawLogo(ctx, W, H, logo, 'bottom-left'); }
      return canvas;
    }
    const p = arr.photo;
    const photoImg = skipPhoto ? null : img;
    const placing = !!(p && (photoImg || !skipPhoto));

    // 1) The real template as background.
    if (arr.photoBehind) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
    const base = mergeBase(tpl, arr, placing && !arr.photoBehind);
    if (!arr.photoBehind) ctx.drawImage(base, 0, 0, W, H);

    // Which side is the photo on, relative to the text?
    const t0 = arr.text;
    const horiz = p ? Math.abs((p.x + p.w / 2) - (t0.x + t0.w / 2)) >= Math.abs((p.y + p.h / 2) - (t0.y + t0.h / 2)) : true;
    const photoAfter = p ? (horiz ? p.x + p.w / 2 > t0.x + t0.w / 2 : p.y + p.h / 2 > t0.y + t0.h / 2) : true;

    // 2) Our photo, colour-matched and blended in.
    if (placing) {
      const [x, y, w, h] = [p.x * W, p.y * H, p.w * W, p.h * H];
      if (!photoImg) drawPhotoPlaceholder(ctx, x, y, w, h);
      else {
        const edges = [p.x < .03, p.y < .03, p.x + p.w > .97, p.y + p.h > .97];
        const soft = !arr.photoBehind && (edges.filter(Boolean).length >= 2 || p.w * p.h >= .3);
        const target = channelStats(base) || null;
        const ph = gradedPhoto(photoImg, w, h, target, soft ? .45 : .25);
        if (!soft) ctx.drawImage(ph, x, y); // framed spot: fill it exactly
        else {
          const m = Math.min(w, h), big = (horiz ? w : h) * .5, small = m * .14;
          const toward = (side) => (horiz ? (photoAfter ? side === 'l' : side === 'r') : (photoAfter ? side === 't' : side === 'b'));
          const fade = (side, touching) => (touching ? 0 : toward(side) ? big : small);
          drawSoft(ctx, ph, x, y, { l: fade('l', edges[0]), t: fade('t', edges[1]), r: fade('r', edges[2]), b: fade('b', edges[3]) });
        }
      }
      if (arr.photoBehind) ctx.drawImage(base, 0, 0, W, H);
    }

    // 3) Header / logo marks back on top (mirrored layouts, or where the photo covered them).
    const brandB = fixedHeader ? refBrand(tpl) : null; // its logo/header text are put back in their places afterwards
    const isBrand = (mk) => brandB && [brandB.logo, brandB.title].some((m) => m && overlapArea(mk, m.box) > mk.w * mk.h * .2);
    for (const mk of tpl.marks || []) {
      const dst = arr.mirrored ? mirrorBox(mk) : mk;
      if (isBrand(mk)) { if (arr.mirrored) softBlur(ctx, ctx.canvas, clipBox(dst), W, H); continue; }
      const covered = placing && photoImg && overlapArea(dst, p) > dst.w * dst.h * .3;
      if (arr.mirrored && !covered) drawPatch(ctx, tpl.img, mk, dst, W, H);
      // header hidden under our photo → write the header text back in the same spot
      if (covered && dst.y < .15 && brand.trim()) drawBrand(ctx, W, H, brand, dst.x + dst.w / 2 > .6 ? 'top-right' : dst.x + dst.w / 2 < .4 ? 'top-left' : 'top-center', rgba(style.onLight, .8));
    }

    // 4) The whisper: use the whole free area, readable size, template's text colour.
    const t = { ...t0 };
    if (p && placing) {
      if (horiz) {
        const top = Math.max(.07, Math.min(t.y, .22));
        t.h = Math.max(t.h, .86 - top); t.y = top;
        if (photoAfter) t.w = Math.max(t.w, p.x - .035 - t.x);
        else { const right = t.x + t.w; t.x = Math.min(t.x, p.x + p.w + .035); t.w = right - t.x; }
      } else {
        if (photoAfter) t.h = Math.max(t.h, p.y - .03 - t.y);
        else { const bottom = t.y + t.h; t.y = Math.min(t.y, p.y + p.h + .03); t.h = bottom - t.y; }
        const cx = t.x + t.w / 2, w2 = Math.min(.86, Math.max(t.w, .8));
        t.x = Math.min(Math.max(.07, cx - w2 / 2), .93 - w2); t.w = w2;
      }
      for (const mk of tpl.marks || []) { // stay clear of header/logo
        const m2 = arr.mirrored ? mirrorBox(mk) : mk;
        if (overlapArea(t, m2) <= 0) continue;
        if (m2.y + m2.h / 2 < t.y + t.h / 2) { const b = t.y + t.h; t.y = m2.y + m2.h + .01; t.h = b - t.y; } else t.h = m2.y - .01 - t.y;
      }
    }
    const lineSize = tpl.lineH ? tpl.lineH * H * 1.1 : W * .06;
    const maxSize = Math.round(Math.min(W * .075, Math.max(W * .045, lineSize)));
    const valign = horiz ? arr.valign : 'middle';
    drawWhisper(ctx, W, H, text, style, { ...t, align: arr.align, valign, maxSize }, false, style.onLight);

    if (tpl.brand) {
      drawBrand(ctx, W, H, brand, 'top-right', rgba(style.onLight, .75));
      drawLogo(ctx, W, H, logo, 'bottom-left');
    }
    return canvas;
  }

  function render({ img, layout, style, text, brand, logo, W, H }) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = style.panel;
    ctx.fillRect(0, 0, W, H);
    const out = layout.draw(ctx, W, H, img, style);
    const top = (headerBottom(W) + W * .035) / H; // whisper stays below the fixed header
    if (out.text.y < top) out.text = { ...out.text, h: Math.max(.12, out.text.h - (top - out.text.y)), y: top };
    drawWhisper(ctx, W, H, text, style, out.text, out.dark);
    const brandOnPhoto = out.brand.endsWith('-on-photo');
    const brandColor = out.brandColor || (out.dark || brandOnPhoto ? 'rgba(255,255,255,.85)' : rgba(style.onLight, .75));
    if (out.brand !== 'none') drawBrand(ctx, W, H, brand, out.brand.replace('-on-photo', ''), brandColor);
    if (out.logo !== 'none') drawLogo(ctx, W, H, logo, out.logo);
    return toJpeg(canvas);
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const state = { images: [], folders: [], results: [], templates: [], logo: null, seq: 0, used: new Set(), shown: new Set(), varCursor: new Map(), ideaSeq: 0, usedBg: new Map(), month: [] };
  const $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, children = []) => {
    const n = Object.assign(document.createElement(tag), props);
    children.forEach((c) => n.append(c));
    return n;
  };

  // ---------------------------------------------------------------------------
  // Whole month from a sheet (Excel / CSV upload or a Google Sheets link):
  // one whisper per row → one image per day (see generateMonth).
  // ---------------------------------------------------------------------------
  const sheetStatus = (msg, err = false) => { const s = $('#swSheetStatus'); s.textContent = msg; s.classList.toggle('err', err); };
  const cellText = (v) => String(v ?? '').replace(/\r\n?/g, '\n').trim();
  const WHISPER_HEAD = /^(sw|s\.?\s?w\.?|sadguru\s*whispers?|whispers?|whisper\s*text|quotes?|text|message)$/i;
  const DATE_HEAD = /^(date|day|dt|day\s*no\.?|sr\.?\s*no\.?|no\.?|#)$/i;
  // The whispers of one sheet tab (rows as arrays): the SW / "Whisper" column, or else the column
  // with the longest text. An optional Date / Day column labels each day.
  function sheetWhispers(rows) {
    rows = rows.map((r) => (r || []).map(cellText));
    let head = -1, col = -1, dateCol = -1;
    for (let i = 0; i < Math.min(rows.length, 6) && col < 0; i++) {
      const c = rows[i].findIndex((v) => WHISPER_HEAD.test(v));
      if (c >= 0) { head = i; col = c; dateCol = rows[i].findIndex((v) => DATE_HEAD.test(v)); }
    }
    if (col < 0) { // no header: the column with the most long text
      const width = Math.max(0, ...rows.map((r) => r.length)), score = new Array(width).fill(0);
      for (const r of rows) r.forEach((v, c) => { if (v.length >= 25) score[c] += v.length; });
      col = score.indexOf(Math.max(...score));
      if (!(score[col] > 0)) return [];
    }
    const out = [];
    for (const r of rows.slice(head + 1)) {
      const text = r[col] || '';
      if (text.length < 3 || WHISPER_HEAD.test(text)) continue;
      out.push({ text, date: dateCol >= 0 ? r[dateCol] || '' : '' });
    }
    return out;
  }
  function useMonth(list, from) {
    state.month = list;
    const ol = $('#monthList');
    ol.hidden = !list.length;
    ol.replaceChildren(...list.map((d) => el('li', { title: d.text }, [...(d.date ? [el('b', { textContent: `${d.date} · ` })] : []), document.createTextNode(d.text.replace(/\s+/g, ' '))])));
    $('#generateMonthBtn').disabled = !list.length;
    const label = $('#generateMonthBtn').lastChild;
    if (label && label.nodeType === 3) label.textContent = list.length ? `Generate month (${list.length})` : 'Generate month';
    if (!list.length) return sheetStatus(`No whispers found in ${from}. Put one whisper per row in a column named "SW" (or "Whisper").`, true);
    sheetStatus(`${list.length} whisper${list.length > 1 ? 's' : ''} loaded from ${from}. Add a reference template, then press Generate month (at the bottom, beside Generate ideas).`);
    if (!$('#whisper').value.trim()) $('#whisper').value = list[0].text;
  }
  $('#swSheetInput').addEventListener('change', async (event) => {
    const input = event.currentTarget, file = input.files && input.files[0];
    input.value = ''; // the same (edited) file can be chosen again
    if (!file) return;
    if (typeof XLSX === 'undefined') return sheetStatus('Could not load the Excel reader. Check your internet connection and reload.', true);
    try {
      sheetStatus('Reading sheet…');
      const wb = /\.csv$/i.test(file.name) || file.type === 'text/csv' // a CSV is UTF-8 text (curly quotes, dashes, Gujarati…), not Latin-1 bytes
        ? XLSX.read(await file.text(), { type: 'string', cellDates: true })
        : XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      let list = [];
      for (const name of wb.SheetNames) { // the first tab that has whispers
        list = sheetWhispers(XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false, dateNF: 'd mmm yyyy' }));
        if (list.length) break;
      }
      useMonth(list, `"${file.name}"`);
    } catch (e) {
      console.error(e);
      useMonth([], `"${file.name}"`);
      sheetStatus('Could not read this file. Use .xlsx, .xls or .csv.', true);
    }
  });
  async function loadSheetLink() {
    const link = $('#sheetLink').value.trim();
    const m = link.match(/\/spreadsheets\/d\/([\w-]{20,})/);
    if (!m) return sheetStatus('Paste a Google Sheets link (docs.google.com/spreadsheets/d/…).', true);
    const gid = (link.match(/[#&?]gid=(\d+)/) || [])[1] || '0'; // the tab that is open in the link
    if (typeof XLSX === 'undefined') return sheetStatus('Could not load the sheet reader. Check your internet connection and reload.', true);
    $('#sheetLoad').disabled = true;
    sheetStatus('Loading the Google Sheet…');
    try {
      const res = await fetch(`/api/sheet?id=${m[1]}&gid=${gid}`, { cache: 'no-store' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Server answered ${res.status}`);
      const wb = XLSX.read(await res.text(), { type: 'string', raw: true });
      useMonth(sheetWhispers(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false })), 'the Google Sheet');
    } catch (e) {
      sheetStatus(e.message || 'Could not load the Google Sheet.', true);
    } finally { $('#sheetLoad').disabled = false; }
  }
  $('#sheetLoad').onclick = loadSheetLink;
  $('#sheetLink').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadSheetLink(); } });
  // Line icons (24×24, stroke) used across the UI.
  const ICONS = {
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'check-all': '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    sparkles: '<path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    quote: '<path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5c0 3-1.5 5-4 6"/><path d="M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5c0 3-1.5 5-4 6"/>',
  };
  const ic = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const iconBtn = (cls, icon, label, title) => {
    const b = el('button', { className: cls, title: title || label || '' });
    b.innerHTML = ic(icon) + (label ? `<span>${label}</span>` : '');
    if (!label) b.setAttribute('aria-label', title);
    return b;
  };
  document.querySelectorAll('[data-icon]').forEach((n) => n.insertAdjacentHTML('afterbegin', ic(n.dataset.icon)));
  const lc = document.getElementById('layoutCount'); if (lc) lc.textContent = LAYOUTS.length;

  const setStatus = (msg, err = false) => { const s = $('#status'); s.textContent = msg; s.classList.toggle('err', err); };
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'whisper';

  // ---------------------------------------------------------------------------
  // Options UI
  // ---------------------------------------------------------------------------
  function buildChips(container, items, swatch) {
    items.forEach((it) => {
      const input = el('input', { type: 'checkbox', checked: it.on, value: it.id });
      const kids = [input];
      if (swatch) kids.push(el('span', { className: 'sw', style: `background:${it.onLight}` }));
      kids.push(document.createTextNode(it.name));
      const chip = el('label', { className: 'chip' }, kids);
      if (swatch) chip.style.fontFamily = `"${it.family}", serif`;
      container.append(chip);
    });
  }
  const checked = (sel, list) => [...document.querySelectorAll(`${sel} input:checked`)].map((i) => list.find((x) => x.id === i.value));

  // ---------------------------------------------------------------------------
  // Images
  // ---------------------------------------------------------------------------
  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('Could not load image'));
      img.src = src;
    });
  }

  function renderImageList() {
    const list = $('#imageList');
    list.replaceChildren();
    state.images.forEach((im) => {
      if (im.off) return; // a folder photo that does not suit the current whisper
      if (im.loading) { list.append(el('div', { className: 'thumb loading', textContent: 'Loading…' })); return; }
      const btn = iconBtn('icon-btn', 'x', '', 'Remove image');
      btn.onclick = () => {
        state.images = state.images.filter((x) => x !== im);
        if (im.folder) for (const c of im.folder.cands) if (c.full === im) { c.full = null; c.removed = true; im.folder.cands = im.folder.cands.filter((x) => x !== c); }
        renderImageList();
      };
      const kids = [el('img', { src: im.src }), btn];
      if (im.picked) kids.push(el('span', { className: 'pick-badge', textContent: im.aiFit != null ? `Suits ${Math.round(im.aiFit)}/10` : 'Best pick', title: im.aiWhy || 'Auto-picked from the Drive folder' }));
      list.append(el('div', { className: 'thumb', title: im.name }, kids));
    });
  }

  async function addFiles(fileList) {
    const files = [...fileList]; // copy now: the input is cleared right after this call
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      const src = URL.createObjectURL(f);
      try {
        state.images.push({ id: `img${++state.seq}`, name: f.name.replace(/\.[^.]+$/, ''), src, img: await loadImage(src) });
      } catch { setStatus(`Could not read ${f.name}`, true); }
    }
    renderImageList();
  }

  function driveId(link) {
    const m = link.match(/\/d\/([\w-]{10,})/) || link.match(/[?&]id=([\w-]{10,})/);
    if (m) return m[1];
    return /^[\w-]{20,}$/.test(link) ? link : null;
  }

  const folderId = (link) => { const m = link.match(/\/folders\/([\w-]{10,})/) || link.match(/folderview\?(?:[^#]*&)?id=([\w-]{10,})/); return m ? m[1] : null; };
  // `…/open?id=…` and bare ids can be a folder or a file: try as a folder first.
  const maybeFolder = (link) => (!/\/file\/d\/|uc\?|thumbnail\?/.test(link) ? (link.match(/[?&]id=([\w-]{10,})/) || link.match(/^([\w-]{25,})$/) || [])[1] || null : null);

  // Run `fn` over `items`, a few at a time.
  async function pool(items, n, fn) {
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) await fn(items[i++]); }));
  }

  async function loadDriveImage(id, name, size) {
    const res = await fetch(`/api/drive?id=${encodeURIComponent(id)}${size ? `&sz=${size}` : ''}`);
    if (!res.ok) throw new Error(await res.text());
    const src = URL.createObjectURL(await res.blob());
    return { id: `img${++state.seq}`, name: name || `drive-${id.slice(0, 6)}`, src, img: await loadImage(src), drive: true, driveId: id };
  }

  // A whole Drive folder: every photo is checked with a small preview and kept as a
  // candidate. Only the ones the AI finds suitable for the current whisper are loaded
  // and used (see syncFolders) — e.g. 2 of 5. Other designs use the reference's backgrounds.
  const FIT_MIN = 6; // AI score (0-10) a folder photo needs to be used for a whisper
  async function addDriveFolder(fid) {
    setStatus('Reading the Google Drive folder…');
    const res = await fetch(`/api/drive-folder?id=${encodeURIComponent(fid)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not read the folder.');
    const files = data.files.filter((f) => !/\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|mp4|mov|avi|mkv|mp3|wav|psd|ai|svg|json|html?)$/i.test(f.name || ''));
    if (!files.length) throw new Error('No photos found in that folder.');
    const text = $('#whisper').value;
    const cands = [];
    let done = 0;
    await pool(files, 6, async (f) => {
      try {
        const im = await loadDriveImage(f.id, f.name, 360);
        cands.push({ f, im, score: photoPickScore(im, f.name, text) });
        URL.revokeObjectURL(im.src);
      } catch { /* not an image or not shared */ }
      setStatus(`Checking folder photos ${++done} / ${files.length}…`);
    });
    if (!cands.length) throw new Error('Could not open the photos in that folder.');
    cands.sort((p, q) => q.score - p.score);
    let folder = state.folders.find((x) => x.fid === fid);
    if (!folder) state.folders.push(folder = { fid, cands: [] });
    folder.cands = cands.slice(0, 48); // the AI looks at the 48 most promising photos
    folder.text = null;
    const r = await syncFolder(folder, text.trim());
    return { ...r, total: files.length };
  }

  // Use only the folder photos that suit this whisper: ask the AI (once per whisper), load the
  // suitable ones in full quality, and set aside the rest. Without a whisper or AI: the best N.
  // month: { days } — a whole month: enough photos for one each day, best-suited first (no cut-off).
  async function syncFolder(folder, text, month = null) {
    const want = $('#pickCount').value, cap = month ? Math.max(month.days, 8) : want === 'all' ? Infinity : Number(want);
    if (folder.text === text && folder.cap === cap) return folder.result;
    folder.cap = cap;
    let chosen, err = null;
    if (text) {
      err = await analyzePeople(folder.cands.map((c) => c.im), text, (n, t) => setStatus(`AI is checking which photos suit this whisper ${n} / ${t}…`));
      for (const c of folder.cands) c.score = photoPickScore(c.im, c.f.name, text);
    }
    if (text && !err) chosen = folder.cands.filter((c) => month || c.im.aiFit >= FIT_MIN).sort((p, q) => q.score - p.score).slice(0, cap);
    if (chosen && !chosen.length) chosen = [...folder.cands].sort((p, q) => q.score - p.score).slice(0, Math.min(cap, 3)); // none fit well: still only your Drive photos — the closest ones
    else chosen = [...folder.cands].sort((p, q) => q.score - p.score).slice(0, cap); // no whisper yet / AI unavailable
    const keep = new Set(chosen);
    for (const c of folder.cands) if (c.full) c.full.off = !keep.has(c);
    let n = 0;
    for (const c of chosen) {
      n++;
      if (c.full) continue;
      setStatus(`Loading the suitable photos ${n} / ${chosen.length}…`);
      const placeholder = { loading: true };
      state.images.push(placeholder);
      renderImageList();
      try {
        Object.assign(placeholder, await loadDriveImage(c.f.id, (c.f.name || '').replace(/\.[^.]+$/, ''), 2000), { loading: false, picked: true, folder });
        c.full = placeholder;
      } catch { state.images = state.images.filter((x) => x !== placeholder); }
      renderImageList();
    }
    for (const c of chosen) if (c.full && c.im.peopleText) Object.assign(c.full, { body: c.im.body, face: c.im.face, parts: c.im.parts, aiFit: c.im.aiFit, aiWhy: c.im.aiWhy, peopleText: c.im.peopleText });
    renderImageList();
    folder.text = err ? null : text; // try the AI again next time if it failed
    folder.result = { closest: text && !err && !folder.cands.some((c) => c.im.aiFit >= FIT_MIN), ok: chosen.filter((c) => c.full).length, checked: folder.cands.length, byAI: !!text && !err, err };
    return folder.result;
  }
  // Re-check every folder for the current whisper (Generate calls this).
  async function syncFolders(text) {
    const notes = [];
    for (const f of state.folders) {
      const r = await syncFolder(f, text);
      if (r.byAI) notes.push(r.closest ? `none of the ${r.checked} folder photos fit closely — using the ${r.ok} closest` : `${r.ok} of ${r.checked} folder photos suit this whisper`);
    }
    return notes;
  }

  let driveBusy = null;
  function addDrive() { // one run at a time; Generate waits for it
    if (!driveBusy) driveBusy = addDriveLinks().finally(() => { driveBusy = null; });
    return driveBusy;
  }
  const folderNote = (r) => (r.byAI
    ? (r.closest ? `none of the ${r.total} folder photos fit closely — using the ${r.ok} closest` : `${r.ok} of ${r.total} folder photos suit this whisper`)
    : `picked the ${r.ok} best of ${r.total} photos in the folder${r.err ? ` (AI unavailable: ${r.err})` : ' — write the whisper first to pick by suitability'}`);
  async function addDriveLinks() {
    const links = $('#driveLinks').value.split(/\s+/).map((l) => l.trim()).filter(Boolean);
    if (!links.length) return setStatus('Paste a Google Drive folder link or file links.', true);
    if (location.protocol === 'file:') return setStatus('Google Drive needs the app server. Run "npm start" and open http://localhost:3000', true);
    const btn = $('#addDrive');
    btn.disabled = true;
    let ok = 0;
    const failed = [], notes = [];
    for (const link of links) {
      const fid = folderId(link);
      if (fid) {
        try { const r = await addDriveFolder(fid); ok += r.ok; notes.push(folderNote(r)); } catch (e) { failed.push(e.message); }
        continue;
      }
      const mf = maybeFolder(link);
      if (mf) {
        try { const r = await addDriveFolder(mf); ok += r.ok; notes.push(folderNote(r)); continue; } catch { /* not a folder → try as a single file */ }
      }
      const id = driveId(link);
      if (!id) { failed.push(link); continue; }
      const placeholder = { loading: true };
      state.images.push(placeholder);
      renderImageList();
      try {
        Object.assign(placeholder, await loadDriveImage(id), { loading: false });
        ok++;
      } catch {
        state.images = state.images.filter((x) => x !== placeholder);
        failed.push(link);
      }
      renderImageList();
    }
    btn.disabled = false;
    if (failed.length) setStatus(`Added ${ok}. ${failed.length} failed — ${failed.length === 1 && !failed[0].startsWith('http') ? failed[0] : 'check they are shared as "Anyone with the link".'}`, true);
    else { setStatus(`Added ${ok} image(s) from Google Drive${notes.length ? ` — ${notes.join('; ')}` : ''}.`); $('#driveLinks').value = ''; }
  }

  const drop = $('#drop');
  $('#fileInput').onchange = (e) => { addFiles(e.target.files); e.target.value = ''; };
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  $('#addDrive').onclick = addDrive;
  // Pasting a link adds it straight away (no need to press the button).
  $('#driveLinks').addEventListener('paste', () => setTimeout(() => { if ($('#driveLinks').value.includes('drive.google.com')) addDrive(); }, 50));

  // Default logo for the fixed header: public/logo.png (an uploaded logo takes its place).
  state.defaultLogoPromise = loadImage('logo.png').then((img) => { state.defaultLogo = img; return img; }).catch(() => null);
  document.fonts.load('400 20px Poppins').catch(() => {});

  $('#logoInput').onchange = async (e) => {
    const f = e.target.files[0];
    const prev = $('#logoPreview');
    prev.replaceChildren();
    state.logo = null;
    if (!f) return;
    const src = URL.createObjectURL(f);
    state.logo = await loadImage(src);
    prev.append(el('img', { src }));
  };

  // ---------------------------------------------------------------------------
  // Custom templates – saved in the browser (IndexedDB) so they persist.
  // ---------------------------------------------------------------------------
  const TPL_FIELDS = ['id', 'name', 'blob', 'text', 'textManual', 'photo', 'photoBehind', 'feather', 'clear', 'photoBg', 'marks', 'ink', 'textAlign', 'lineH', 'align', 'valign', 'alts', 'palette', 'erase', 'brand', 'on', 'created'];
  const store = {
    db: null,
    async open() {
      if (this.db) return this.db;
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('sadguru-whispers', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('templates', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      return this.db;
    },
    async run(mode, fn) {
      const db = await this.open();
      return new Promise((res, rej) => {
        const tx = db.transaction('templates', mode);
        const req = fn(tx.objectStore('templates'));
        tx.oncomplete = () => res(req && req.result);
        tx.onerror = () => rej(tx.error);
      });
    },
    all() { return this.run('readonly', (s) => s.getAll()); },
    put(tpl) { return this.run('readwrite', (s) => s.put(Object.fromEntries(TPL_FIELDS.map((k) => [k, tpl[k]])))); },
    del(id) { return this.run('readwrite', (s) => s.delete(id)); },
  };
  const saveTpl = () => {}; // references are not saved: they last for this session only

  async function hydrateTemplate(rec) {
    const src = URL.createObjectURL(rec.blob);
    const tpl = { ...rec, src, img: await loadImage(src) };
    tpl.erase = tpl.erase || [];
    if (tpl.photoBg === undefined && tpl.palette) { // templates saved before photo-background support
      tpl.photoBg = analyzeTemplate(getClean(tpl), { withPhoto: true, oldText: unionBox(tpl.erase), ink: tpl.ink, textAlign: tpl.textAlign }).photoBg;
    }
    // Upgrade templates saved by earlier versions (no ideas/palette yet).
    if (!tpl.palette) {
      const f = analyzeTemplate(getClean(tpl), { withPhoto: !!tpl.photo, oldText: unionBox(tpl.erase) });
      tpl.palette = f.palette;
      tpl.alts = f.alts;
    }
    return tpl;
  }

  function renderTplList() {
    const list = $('#tplList');
    if (!state.templates.length) {
      list.replaceChildren(el('p', { className: 'hint', textContent: 'Add one or more finished posts as references (select several files at once to mix designs). Every reference design is used, each with its own header and logo. A new upload replaces the earlier references, and references are not saved after you close the page.' }));
      return;
    }
    list.replaceChildren(...state.templates.map((t) => {
      const cb = el('input', { type: 'checkbox', checked: t.on, title: 'Use in combinations' });
      cb.onchange = () => { t.on = cb.checked; saveTpl(t); };
      const edit = iconBtn('tpl-btn', 'edit', '', 'Edit template');
      edit.onclick = () => openEditor(t);
      const del = iconBtn('tpl-btn del', 'trash', '', 'Delete template');
      del.onclick = async () => {
        if (!confirm(`Delete template "${t.name}"?`)) return;
        state.templates = state.templates.filter((x) => x !== t);
        URL.revokeObjectURL(t.src);
        dropIdeasNotFrom(state.templates);
        renderTplList();
        store.del(t.id).catch(() => {});
      };
      const pic = [el('img', { src: t.src }), cb];
      const badge = t.aiState === 'reading' ? 'AI reading…' : t.aiState === 'done' ? 'AI style' : 'Pattern';
      const tip = t.aiState === 'done' ? `${t.name} — AI designer: ${t.family.summary}\nIdeas: ${t.family.variations.map((x) => x.name).join(', ')}` : t.aiState === 'reading' ? `${t.name} — AI is reading this design…` : t.aiState === 'failed' ? `${t.name} — AI could not read it (${t.aiError}); using the built-in pattern` : `${t.name} — every idea follows this pattern`;
      if (isPatternRef(t)) pic.push(el('span', { className: 'pat-badge', textContent: badge }));
      return el('div', { className: 'tpl-item', title: isPatternRef(t) ? tip : t.name }, [
        el('label', {}, pic),
        el('div', { className: 'tpl-name', textContent: t.name }),
        el('div', { className: 'tpl-btns' }, [edit, del]),
      ]);
    }));
  }

  // Remove references saved by earlier versions — old references are never reused.
  store.all().then((recs) => Promise.all(recs.map((r) => store.del(r.id)))).catch(() => {});

  async function findOldText(img) {
    setStatus('Reading the text on the template… (the first time downloads the text reader, ~10 MB)');
    try {
      return await detectTextBoxes(img);
    } catch {
      setStatus('Could not read the template text automatically — use "Erase" in the editor to mark it by hand.', true);
      return { boxes: [], marks: [], ink: null, align: null, lineH: null };
    }
  }

  // Remove ideas made from references that are gone (approved images are kept),
  // and start the idea list fresh for the new reference.
  function dropIdeasNotFrom(refs) {
    const keep = (r) => r.status === 'approved' || !r.src || !r.src.pat || (r.src.pat.ref && refs.includes(r.src.pat.ref)) || (!r.src.pat.ref && !refs.length);
    for (const r of state.results) if (!keep(r)) URL.revokeObjectURL(r.url);
    state.results = state.results.filter(keep);
    state.shown.clear(); state.used.clear(); state.varCursor.clear();
    renderResults(); updateMoreLabel(0);
  }

  // Adding templates applies the automatic settings and saves them directly
  // (fine-tune later with the Edit button). Several files can be added at once.
  $('#tplInput').onchange = async (e) => {
    const files = [...e.target.files].filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    await addReferenceFiles(files);
  };
  // Reference designs from uploaded files or Google Drive (each a Blob with a name).
  async function addReferenceFiles(files) {
    if (!files.length) return;
    const btn = $('#addTpl'), fileInput = $('#tplInput');
    btn.classList.add('is-disabled'); fileInput.disabled = true;
    let added = 0, same = 0;
    const seenFiles = new Set();
    for (const [n, f] of files.entries()) {
      try {
        const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('');
        if (seenFiles.has(hash)) { same++; continue; } // the same design twice → use it once
        seenFiles.add(hash);
        const src = URL.createObjectURL(f);
        const img = await loadImage(src);
        const found = await findOldText(img);
        setStatus(`Setting up template ${n + 1} of ${files.length}…`);
        const tpl = {
          id: `tpl-${Date.now()}-${n}`, name: f.name.replace(/\.[^.]+$/, ''), blob: f, created: Date.now() + n, src, img,
          erase: found.boxes, marks: found.marks, ink: found.ink, textAlign: found.align, lineH: found.lineH, brand: false, on: true,
        };
        Object.assign(tpl, analyzeTemplate(getClean(tpl), { withPhoto: true, oldText: unionBox(tpl.erase), ink: tpl.ink, textAlign: tpl.textAlign }));
        state.templates.push(tpl);
        startStyleAnalysis(tpl); // AI reads the design in the background
        saveTpl(tpl);
        renderTplList();
        added++;
      } catch {
        setStatus(`Could not read "${f.name}".`, true);
      }
    }
    btn.classList.remove('is-disabled'); fileInput.disabled = false;
    if (added) { // the new reference(s) are used from now on; older ones are unticked (tick them again to mix)
      const fresh = state.templates.slice(-added);
      let off = 0;
      for (const t of state.templates.filter((x) => !fresh.includes(x))) { URL.revokeObjectURL(t.src); off++; } // new references replace the old ones
      state.templates = fresh;
      dropIdeasNotFrom(fresh);
      renderTplList();
      setStatus(`${added} reference${added > 1 ? 's' : ''} added — ideas now follow ${added > 1 ? 'all of them' : 'it'}.${same ? ` ${same} duplicate file${same > 1 ? 's were' : ' was'} skipped.` : ''}${off ? ` The previous reference${off > 1 ? 's were' : ' was'} removed.` : ''}`);
    }
    return added;
  }

  // A reference from a Google Drive link: one image file, or a folder (its first few images).
  const REF_FOLDER_MAX = 4;
  async function addReferenceLink() {
    const box = $('#tplLink'), link = box.value.trim();
    if (!link) return;
    const go = $('#tplLinkBtn'); go.disabled = true;
    try {
      if (!/drive\.google\.com|docs\.google\.com|^[\w-]{20,}$/.test(link)) throw new Error('Paste a Google Drive link (a shared image file or folder).');
      let items = [];
      const fid = folderId(link) || maybeFolder(link);
      if (fid) {
        setStatus('Reading the Google Drive folder…');
        const res = await fetch(`/api/drive-folder?id=${encodeURIComponent(fid)}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const imgs = data.files.filter((f) => /\.(png|jpe?g|webp|gif|heic|bmp)$/i.test(f.name || '') || !/\.[a-z0-9]{2,4}$/i.test(f.name || ''));
          if (!imgs.length) throw new Error('No images found in that folder.');
          items = imgs.slice(0, REF_FOLDER_MAX);
        } else if (folderId(link)) throw new Error(data.error || 'Could not read the folder. Share it as "Anyone with the link".');
      }
      if (!items.length) { const id = driveId(link); if (!id) throw new Error('That does not look like a Google Drive file or folder link.'); items = [{ id, name: '' }]; }
      const files = [];
      for (const [n, it] of items.entries()) {
        setStatus(`Downloading reference ${n + 1} of ${items.length} from Google Drive…`);
        const res = await fetch(`/api/drive?id=${encodeURIComponent(it.id)}&sz=2000`);
        if (!res.ok) throw new Error((await res.text()) || 'Could not download the image.');
        const blob = await res.blob();
        if (!blob.type.startsWith('image/')) throw new Error('That Drive file is not an image.');
        files.push(new File([blob], (it.name || `drive-reference-${it.id.slice(0, 6)}`).replace(/\.[^.]+$/, '') + '.' + (blob.type.split('/')[1] || 'png'), { type: blob.type }));
      }
      const added = await addReferenceFiles(files);
      if (added) box.value = '';
      if (items.length === REF_FOLDER_MAX) setStatus(`${added} reference${added > 1 ? 's' : ''} added from the folder (its first ${REF_FOLDER_MAX} images; paste single file links for others).`);
    } catch (err) {
      setStatus(err.message || 'Could not add the reference from Google Drive.', true);
    } finally { go.disabled = false; }
  }
  $('#tplLinkBtn').onclick = addReferenceLink;
  $('#tplLink').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addReferenceLink(); } });
  $('#tplLink').addEventListener('paste', () => setTimeout(() => { if ($('#tplLink').value.includes('drive.google.com')) addReferenceLink(); }, 50));

  // ---------- Template editor ----------
  const ed = { tpl: null, draft: null, isNew: false, drag: null, raf: 0 };
  const edEl = {
    modal: $('#tplEditor'), stage: $('#stage'), canvas: $('#stageCanvas'),
    boxText: $('#boxText'), boxPhoto: $('#boxPhoto'), eraseBoxes: $('#eraseBoxes'), name: $('#tplName'),
    align: $('#tplAlign'), valign: $('#tplValign'), autoInfo: $('#autoInfo'), eraseInfo: $('#eraseInfo'),
    brand: $('#tplBrand'), behind: $('#tplPhotoBehind'),
  };
  const drawMode = () => document.querySelector('input[name=drawMode]:checked').value;

  function openEditor(tpl, isNew = false) {
    ed.tpl = tpl;
    ed.isNew = isNew;
    ed.draft = { ...tpl, text: { ...tpl.text }, photo: tpl.photo ? { ...tpl.photo } : null, erase: (tpl.erase || []).map((b) => ({ ...b })) };
    edEl.name.value = tpl.name;
    edEl.brand.checked = tpl.brand;
    document.querySelector('input[name=drawMode][value=text]').checked = true;
    syncEditorFields();
    edEl.modal.hidden = false;
    updateEditor();
  }

  function syncEditorFields() {
    const d = ed.draft;
    edEl.align.value = d.align;
    edEl.valign.value = d.valign;
    edEl.behind.checked = !!d.photoBehind;
    const font = fontById(d.palette.fonts[0]);
    edEl.autoInfo.innerHTML = `<b>${font.family}</b>, color <span class="sw" style="background:${d.palette.colors[0]}"></span> ${d.palette.colors[0]}`
      + `<br>2 layouts (as designed + mirrored) · ${d.palette.colors.length} colors · ${d.palette.fonts.length} fonts for “Another”.`;
    edEl.eraseInfo.textContent = d.erase.length ? `${d.erase.length} text area(s) removed.` : 'No text removed.';
    document.fonts.load(`${font.weight} 40px "${font.family}"`).then(updateEditor);
  }

  function placeBox(node, b) {
    node.hidden = !b;
    if (!b) return;
    Object.assign(node.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` });
  }

  function placeEraseBoxes() {
    edEl.eraseBoxes.replaceChildren(...ed.draft.erase.map((b) => {
      const n = el('div', { className: 'box erase-box' });
      placeBox(n, b);
      return n;
    }));
  }

  function updateEditor() {
    cancelAnimationFrame(ed.raf);
    ed.raf = requestAnimationFrame(() => {
      const d = ed.draft;
      const photo = state.images.find((i) => !i.loading);
      const text = $('#whisper').value.trim() || 'What have you done with your time with your Guru? Be accountable for every moment.';
      renderTemplateCanvas({ tpl: d, img: photo && photo.img, text, brand: $('#brandText').value, logo: state.logo, canvas: edEl.canvas });
      placeBox(edEl.boxText, d.text);
      placeBox(edEl.boxPhoto, d.photo);
      placeEraseBoxes();
    });
  }

  const stagePoint = (e) => {
    const r = edEl.canvas.getBoundingClientRect();
    return { x: clamp01((e.clientX - r.left) / r.width), y: clamp01((e.clientY - r.top) / r.height) };
  };
  edEl.stage.addEventListener('pointerdown', (e) => {
    edEl.stage.setPointerCapture(e.pointerId);
    const mode = drawMode();
    ed.drag = { start: stagePoint(e), mode, prev: ed.draft[mode] };
    if (mode === 'erase') ed.draft.erase.push({ x: ed.drag.start.x, y: ed.drag.start.y, w: 0, h: 0 });
  });
  edEl.stage.addEventListener('pointermove', (e) => {
    if (!ed.drag) return;
    const a = ed.drag.start, b = stagePoint(e);
    const box = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    if (ed.drag.mode === 'erase') {
      ed.draft.erase[ed.draft.erase.length - 1] = box;
      placeEraseBoxes(); // re-render once the drag ends (erasing is heavier)
    } else {
      ed.draft[ed.drag.mode] = box;
      if (ed.drag.mode === 'photo') { ed.draft.feather = false; ed.draft.clear = null; }
      updateEditor();
    }
  });
  const endDrag = () => {
    if (!ed.drag) return;
    if (ed.drag.mode === 'erase') {
      const box = ed.draft.erase[ed.draft.erase.length - 1];
      if (box.w < .01 || box.h < .01) ed.draft.erase.pop();
      syncEditorFields();
    } else {
      const box = ed.draft[ed.drag.mode];
      if (!box || box.w < .03 || box.h < .02) ed.draft[ed.drag.mode] = ed.drag.prev; // ignore accidental clicks
    }
    ed.drag = null;
    updateEditor();
  };
  edEl.stage.addEventListener('pointerup', endDrag);
  edEl.stage.addEventListener('pointercancel', endDrag);

  edEl.align.onchange = () => { ed.draft.align = edEl.align.value; ed.draft.textManual = true; updateEditor(); };
  edEl.valign.onchange = () => { ed.draft.valign = edEl.valign.value; ed.draft.textManual = true; updateEditor(); };
  function redetect(withPhoto) {
    const d = ed.draft;
    const f = analyzeTemplate(getClean(d), { withPhoto, oldText: unionBox(d.erase), ink: d.ink, textAlign: d.textAlign });
    Object.assign(d, f, { text: f.text, photo: f.photo, textManual: false });
    syncEditorFields();
    updateEditor();
  }
  $('#detectBoth').onclick = () => redetect(true);
  $('#detectText').onclick = () => redetect(false);
  $('#findText').onclick = async () => {
    const b = $('#findText');
    b.disabled = true;
    const found = await findOldText(ed.tpl.img);
    Object.assign(ed.draft, { erase: found.boxes, marks: found.marks, ink: found.ink, textAlign: found.align, lineH: found.lineH });
    b.disabled = false;
    redetect(true);
    setStatus(ed.draft.erase.length ? 'Template text removed.' : 'No text found — draw over it with "Erase text".');
  };
  $('#clearErase').onclick = () => { ed.draft.erase = []; syncEditorFields(); updateEditor(); };
  edEl.brand.onchange = () => { ed.draft.brand = edEl.brand.checked; updateEditor(); };
  edEl.behind.onchange = () => { ed.draft.photoBehind = edEl.behind.checked; updateEditor(); };
  $('#clearPhoto').onclick = () => { ed.draft.photo = null; ed.draft.feather = false; ed.draft.clear = null; updateEditor(); };

  $('#tplCancel').onclick = () => {
    if (ed.isNew) URL.revokeObjectURL(ed.tpl.src);
    edEl.modal.hidden = true;
  };
  $('#tplSave').onclick = () => {
    Object.assign(ed.tpl, ed.draft, { name: edEl.name.value.trim() || 'Template' });
    if (ed.isNew) state.templates.push(ed.tpl);
    saveTpl(ed.tpl);
    renderTplList();
    edEl.modal.hidden = true;
    setStatus(`Template "${ed.tpl.name}" saved.`);
  };

  // ---------------------------------------------------------------------------
  // Ideas: every source (template × photo, layout × photo) has a list of
  // variations (arrangement × colour × font). Each click takes the next unused one.
  // ---------------------------------------------------------------------------
  function seededShuffle(arr, seedStr) {
    let h = 2166136261;
    for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rand = () => {
      h += 0x6D2B79F5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  function variantOrder(dims, seed) {
    const all = [];
    for (let a = 0; a < dims[0]; a++) for (let c = 0; c < dims[1]; c++) for (let f = 0; f < dims[2]; f++) all.push([a, c, f]);
    const [first, ...rest] = all; // [0,0,0] = best guess comes first
    return [first, ...seededShuffle(rest, seed)];
  }

  // Soft plain backgrounds used by built-in layouts when no photos are added.
  const PLAIN_BGS = [
    { id: 'plain-cream', name: 'cream', stops: ['#f7efe3', '#e6d6bf'] },
    { id: 'plain-ivory', name: 'ivory', stops: ['#fdfcf9', '#ebe5db'] },
    { id: 'plain-navy', name: 'navy', stops: ['#22335a', '#0f1628'] },
  ];
  function plainImage(i) {
    const bg = PLAIN_BGS[i % PLAIN_BGS.length];
    if (!bg.im) {
      const c = document.createElement('canvas');
      c.width = c.height = 1080;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(540, 420, 80, 540, 540, 900);
      g.addColorStop(0, bg.stops[0]);
      g.addColorStop(1, bg.stops[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1080);
      c._plain = true; // lets layouts skip photo-only decorations
      bg.im = { id: bg.id, name: bg.name, img: c };
    }
    return bg.im;
  }


  // ---------------------------------------------------------------------------
  // Whisper-only layouts (no photo): drawn on the template's own background
  // (old quote removed, logo/header kept) or on a plain background.
  // Each gets the free zone {top, bottom} between header and logo, and returns the text box.
  // ---------------------------------------------------------------------------
  const TEXT_LAYOUTS = [
    { id: 't-center', name: 'Centered', base: 9, cat: 't-plain', draw: (ctx, W, H, s, z) => ({ x: .1, y: z.top + (z.bottom - z.top) * .2, w: .8, h: (z.bottom - z.top) * .6, align: 'center', valign: 'middle' }) },
    { id: 't-top', name: 'Upper third', base: 7, cat: 't-plain', draw: (ctx, W, H, s, z) => ({ x: .1, y: z.top + .02, w: .8, h: (z.bottom - z.top) * .45, align: 'center', valign: 'top' }) },
    { id: 't-bottom', name: 'Lower third', base: 7, cat: 't-plain', draw: (ctx, W, H, s, z) => ({ x: .1, y: z.top + (z.bottom - z.top) * .5, w: .8, h: (z.bottom - z.top) * .48, align: 'center', valign: 'bottom' }) },
    {
      id: 't-left', name: 'Left column', base: 8, cat: 't-editorial',
      draw(ctx, W, H, s, z) {
        ctx.fillStyle = s.onLight; ctx.fillRect(W * .08, (z.top + .08) * H, W * .006, (z.bottom - z.top - .16) * H);
        return { x: .12, y: z.top + .06, w: .7, h: z.bottom - z.top - .12, align: 'left', valign: 'middle' };
      },
    },
    {
      id: 't-card', name: 'Frosted card', base: 8, cat: 't-card',
      draw(ctx, W, H, s, z, light) {
        const y = z.top + (z.bottom - z.top) * .18, h = (z.bottom - z.top) * .64;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = W * .04; ctx.shadowOffsetY = W * .01;
        ctx.fillStyle = light ? 'rgba(15,12,10,.42)' : 'rgba(255,255,255,.62)';
        roundRect(ctx, W * .09, y * H, W * .82, h * H, W * .03); ctx.fill(); ctx.restore();
        return { x: .15, y: y + .04, w: .7, h: h - .08, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-quote', name: 'Big quote mark', base: 8, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        ctx.fillStyle = rgba(s.onLight, .22); ctx.font = `700 ${Math.round(W * .3)}px Georgia, serif`; ctx.textBaseline = 'top';
        ctx.fillText('“', W * .08, (z.top + .01) * H);
        return { x: .12, y: z.top + .16, w: .76, h: z.bottom - z.top - .22, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-divider', name: 'Dividers', base: 8, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        const y1 = z.top + (z.bottom - z.top) * .2, y2 = z.top + (z.bottom - z.top) * .8;
        ctx.strokeStyle = rgba(s.onLight, .75); ctx.lineWidth = W * .002;
        for (const y of [y1, y2]) {
          ctx.beginPath(); ctx.moveTo(W * .34, y * H); ctx.lineTo(W * .47, y * H); ctx.moveTo(W * .53, y * H); ctx.lineTo(W * .66, y * H); ctx.stroke();
          diamond(ctx, W / 2, y * H, W * .009, rgba(s.onLight, .85));
        }
        return { x: .12, y: y1 + .04, w: .76, h: y2 - y1 - .08, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-frame', name: 'Frame', base: 7, cat: 't-frame',
      draw(ctx, W, H, s, z) {
        const y = z.top + .02, h = z.bottom - z.top - .04;
        ctx.strokeStyle = rgba(s.onLight, .7); ctx.lineWidth = W * .003; ctx.strokeRect(W * .08, y * H, W * .84, h * H);
        ctx.lineWidth = W * .0012; ctx.strokeRect(W * .095, (y + .015) * H, W * .81, (h - .03) * H);
        return { x: .15, y: y + .06, w: .7, h: h - .12, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-mandala', name: 'Mandala glow', base: 7, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        const cx = W / 2, cy = (z.top + z.bottom) / 2 * H, r = Math.min(W, (z.bottom - z.top) * H) * .3;
        petalRing(ctx, cx, cy, r * .7, 32, r * .55, r * .12, rgba(s.onLight, .08));
        dotRing(ctx, cx, cy, r * 1.35, 72, W * .0035, rgba(s.onLight, .22));
        return { x: .14, y: z.top + (z.bottom - z.top) * .22, w: .72, h: (z.bottom - z.top) * .56, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-band', name: 'Band', base: 7, cat: 't-card',
      draw(ctx, W, H, s, z, light) {
        const y = z.top + (z.bottom - z.top) * .25, h = (z.bottom - z.top) * .5;
        const g = ctx.createLinearGradient(0, 0, W, 0);
        const c = light ? '#000000' : '#ffffff';
        g.addColorStop(0, rgba(c, 0)); g.addColorStop(.15, rgba(c, light ? .35 : .5)); g.addColorStop(.85, rgba(c, light ? .35 : .5)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.fillRect(0, y * H, W, h * H);
        return { x: .1, y: y + .03, w: .8, h: h - .06, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-vignette', name: 'Vignette', base: 7, cat: 't-dark',
      draw(ctx, W, H) {
        ctx.fillStyle = 'rgba(20,14,8,.42)'; ctx.fillRect(0, 0, W, H);
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .2, W / 2, H / 2, Math.hypot(W, H) * .6);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        return null; // default centered box, light text
      },
      light: true,
    },
    {
      id: 't-lotus', name: 'Lotus', base: 7, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        drawLotus(ctx, W / 2, z.bottom * H, W * .26, s.onLight, .22);
        return { x: .1, y: z.top + .03, w: .8, h: (z.bottom - z.top) * .62, align: 'center', valign: 'middle' };
      },
    },

    // ----- More whisper-only styles -----
    {
      id: 't-arch', name: 'Arch outline', base: 8, cat: 't-frame',
      draw(ctx, W, H, s, z) {
        const x = W * .2, w = W * .6, r = w / 2, y0 = (z.top + .02) * H, y1 = (z.bottom - .02) * H;
        ctx.setLineDash([W * .004, W * .011]); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(s.onLight, .7); ctx.lineWidth = W * .004;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0 + r); ctx.arc(x + r, y0 + r, r, Math.PI, 0); ctx.lineTo(x + w, y1); ctx.stroke();
        ctx.setLineDash([]); ctx.lineCap = 'butt';
        const top = (y0 + r * .55) / H;
        return { x: .25, y: top, w: .5, h: z.bottom - .06 - top, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-circle', name: 'Circle', base: 8, cat: 't-frame',
      draw(ctx, W, H, s, z) {
        const cy = (z.top + z.bottom) / 2 * H, r = Math.min(W, (z.bottom - z.top) * H) * .44;
        ctx.strokeStyle = rgba(s.onLight, .65); ctx.lineWidth = W * .003; ctx.beginPath(); ctx.arc(W / 2, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = W * .0012; ctx.beginPath(); ctx.arc(W / 2, cy, r * .94, 0, Math.PI * 2); ctx.stroke();
        return { x: .5 - r * .7 / W, y: (cy - r * .55) / H, w: r * 1.4 / W, h: r * 1.1 / H, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-corners', name: 'Corner brackets', base: 7, cat: 't-frame',
      draw(ctx, W, H, s, z) {
        const x0 = W * .1, x1 = W * .9, y0 = (z.top + .04) * H, y1 = (z.bottom - .04) * H, L = W * .08;
        ctx.strokeStyle = rgba(s.onLight, .8); ctx.lineWidth = W * .005; ctx.beginPath();
        ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0); ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
        ctx.moveTo(x1, y1 - L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - L, y1); ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L); ctx.stroke();
        return { x: .16, y: z.top + .1, w: .68, h: z.bottom - z.top - .2, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-split', name: 'Side panel', base: 7, cat: 't-card',
      draw(ctx, W, H, s, z, light) {
        const g = ctx.createLinearGradient(0, 0, W * .62, 0);
        const c = light ? '#000000' : '#ffffff';
        g.addColorStop(0, rgba(c, light ? .45 : .62)); g.addColorStop(.8, rgba(c, light ? .3 : .45)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W * .62, H);
        return { x: .07, y: z.top + .04, w: .46, h: z.bottom - z.top - .08, align: 'left', valign: 'middle' };
      },
    },
    {
      id: 't-underline', name: 'Brush underline', base: 7, cat: 't-editorial',
      draw(ctx, W, H, s, z) {
        const y = (z.top + (z.bottom - z.top) * .74) * H;
        ctx.strokeStyle = rgba(s.onLight, .7); ctx.lineCap = 'round'; ctx.lineWidth = W * .007;
        ctx.beginPath(); ctx.moveTo(W * .36, y); ctx.quadraticCurveTo(W * .5, y - W * .02, W * .64, y + W * .004); ctx.stroke();
        ctx.lineWidth = W * .003; ctx.beginPath(); ctx.moveTo(W * .4, y + W * .014); ctx.quadraticCurveTo(W * .52, y, W * .6, y + W * .016); ctx.stroke(); ctx.lineCap = 'butt';
        return { x: .1, y: z.top + (z.bottom - z.top) * .18, w: .8, h: (z.bottom - z.top) * .5, align: 'center', valign: 'bottom' };
      },
    },
    {
      id: 't-sun', name: 'Sun rays', base: 7, cat: 't-graphic',
      draw(ctx, W, H, s, z, light) {
        const cx = W / 2, cy = (z.top + z.bottom) / 2 * H, R = Math.hypot(W, H);
        ctx.fillStyle = light ? 'rgba(255,240,210,.07)' : rgba(s.onLight, .06);
        for (let i = 0; i < 40; i += 2) {
          const a0 = i * Math.PI / 20, a1 = (i + 1) * Math.PI / 20;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.fill();
        }
        return null;
      },
    },
    {
      id: 't-diya', name: 'Diya', base: 8, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        drawDiya(ctx, W / 2, (z.bottom - .05) * H, Math.min(W, H) * .09);
        return { x: .1, y: z.top + .03, w: .8, h: (z.bottom - z.top) * .62, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-ribbon', name: 'Ribbon', base: 7, cat: 't-card',
      draw(ctx, W, H, s, z, light) {
        const cy = (z.top + z.bottom) / 2 * H, h = (z.bottom - z.top) * H * .34, n = W * .05;
        ctx.fillStyle = light ? 'rgba(0,0,0,.38)' : rgba(s.onLight, .16);
        ctx.beginPath(); ctx.moveTo(W * .02, cy - h / 2); ctx.lineTo(W * .98, cy - h / 2); ctx.lineTo(W * .98 - n, cy); ctx.lineTo(W * .98, cy + h / 2);
        ctx.lineTo(W * .02, cy + h / 2); ctx.lineTo(W * .02 + n, cy); ctx.closePath(); ctx.fill();
        return { x: .12, y: (cy - h / 2) / H + .02, w: .76, h: h / H - .04, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-pillars', name: 'Pillars', base: 7, cat: 't-frame',
      draw(ctx, W, H, s, z) {
        const y0 = (z.top + .06) * H, y1 = (z.bottom - .06) * H;
        ctx.strokeStyle = rgba(s.onLight, .6); ctx.lineWidth = W * .0025;
        for (const x of [W * .12, W * .88]) {
          ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
          diamond(ctx, x, y0, W * .009, rgba(s.onLight, .8)); diamond(ctx, x, y1, W * .009, rgba(s.onLight, .8));
        }
        return { x: .17, y: z.top + .08, w: .66, h: z.bottom - z.top - .16, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-dots', name: 'Dotted corners', base: 6, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        dotGrid(ctx, W * .05, z.top * H, W * .2, H * .14, W * .026, W * .0038, rgba(s.onLight, .4));
        dotGrid(ctx, W * .75, (z.bottom - .14) * H, W * .2, H * .14, W * .026, W * .0038, rgba(s.onLight, .4));
        return null;
      },
    },
    {
      id: 't-leaves', name: 'Leaf sprigs', base: 7, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        drawSprig(ctx, W / 2, (z.top + .05) * H, W * .16, rgba(s.onLight, .55), false);
        drawSprig(ctx, W / 2, (z.bottom - .05) * H, W * .16, rgba(s.onLight, .55), true);
        return { x: .12, y: z.top + .12, w: .76, h: z.bottom - z.top - .24, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-om', name: 'Om watermark', base: 7, cat: 't-graphic',
      draw(ctx, W, H, s, z, light) {
        const size = Math.min(W, (z.bottom - z.top) * H) * .75;
        ctx.fillStyle = light ? 'rgba(255,240,210,.09)' : rgba(s.onLight, .08);
        ctx.font = `${Math.round(size)}px "Noto Sans Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ॐ', W / 2, (z.top + z.bottom) / 2 * H); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        return null;
      },
    },
    {
      id: 't-waves', name: 'Waves', base: 6, cat: 't-graphic',
      draw(ctx, W, H, s, z) {
        ctx.lineWidth = W * .003;
        for (let k = 0; k < 3; k++) {
          const y = (z.bottom - .03 - k * .025) * H; ctx.strokeStyle = rgba(s.onLight, .5 - k * .13);
          ctx.beginPath(); ctx.moveTo(0, y);
          for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(W * (i + .5) / 6, y + (i % 2 ? 1 : -1) * H * .015, W * (i + 1) / 6, y);
          ctx.stroke();
        }
        return { x: .1, y: z.top + .04, w: .8, h: (z.bottom - z.top) * .7, align: 'center', valign: 'middle' };
      },
    },
    {
      id: 't-strip', name: 'Glass strip', base: 7, cat: 't-card',
      draw(ctx, W, H, s, z, light) {
        ctx.fillStyle = light ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.55)';
        ctx.fillRect(W * .2, 0, W * .6, H);
        ctx.fillStyle = rgba(s.onLight, .5); ctx.fillRect(W * .2, 0, W * .003, H); ctx.fillRect(W * .797, 0, W * .003, H);
        return { x: .25, y: z.top + .04, w: .5, h: z.bottom - z.top - .08, align: 'center', valign: 'middle' };
      },
    },
  ];

  { const tlc = document.getElementById('textLayoutCount'); if (tlc) tlc.textContent = TEXT_LAYOUTS.length; }

  function drawSprig(ctx, cx, y, len, color, flip) {
    ctx.save(); ctx.translate(cx, y); if (flip) ctx.scale(1, -1);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = len * .025;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * len * .5, -len * .12, side * len, 0); ctx.stroke();
      for (let i = 1; i <= 3; i++) {
        const x = side * len * i / 4, yy = -len * .1 * Math.sin(Math.PI * i / 4);
        ctx.save(); ctx.translate(x, yy); ctx.rotate(side * -.6);
        ctx.beginPath(); ctx.ellipse(0, -len * .06, len * .035, len * .08, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    ctx.beginPath(); ctx.arc(0, 0, len * .03, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function renderTextLayout({ tl, tpl, im, style, text, brand, logo, W, H }) {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    let zone = { top: .1, bottom: .9 };
    if (tpl) {
      const base = getClean(tpl);
      ctx.drawImage(base, 0, 0, W, H);
      if (tpl.erase && tpl.erase.length) { const u = unionBox(tpl.erase); softBlur(ctx, base, clipBox({ x: u.x - .04, y: u.y - .04, w: u.w + .08, h: u.h + .08 }), W, H); }
      for (const m of tpl.marks || []) { // keep clear of the template's logo/header
        if (m.y + m.h / 2 < .5) zone.top = Math.max(zone.top, m.y + m.h + .02); else zone.bottom = Math.min(zone.bottom, m.y - .02);
      }
      zone.top = Math.max(.05, zone.top); zone.bottom = Math.min(.95, zone.bottom);
      if (zone.bottom - zone.top < .35) zone = { top: .1, bottom: .9 };
    } else {
      drawCover(ctx, im.img, 0, 0, W, H, .5, .5);
      zone = { top: .1, bottom: .88 };
    }
    zone.top = Math.max(zone.top, (headerBottom(W, tpl) + W * .03) / H); // below the fixed header
    let light = relLum(hexRgb(style.onLight)) > .5;
    if (!tpl && photoFacts(im).lum < 110 && !light) { style = { ...style, onLight: style.onDark && style.onDark.startsWith('#') ? style.onDark : '#fbf7f0' }; light = true; } // dark plain background → light text
    if (tl.light && !light) { style = { ...style, onLight: '#fbf7f0' }; light = true; }
    const spec = tl.draw(ctx, W, H, style, zone, light) || { x: .1, y: zone.top + (zone.bottom - zone.top) * .2, w: .8, h: (zone.bottom - zone.top) * .6, align: 'center', valign: 'middle' };
    if (tpl && tl.cat !== 't-card') textScrim(ctx, spec, W, H, light ? '#000000' : '#ffffff', light ? .28 : .3);
    const lineSize = tpl && tpl.lineH ? tpl.lineH * H * 1.15 : W * .062;
    const maxSize = Math.round(Math.min(W * .08, Math.max(W * .048, lineSize)));
    drawWhisper(ctx, W, H, text, style, { ...spec, maxSize }, light, style.onLight);
    if (!tpl) { // plain background: add header + logo from Branding
      if (brand.trim()) drawBrand(ctx, W, H, brand, 'top-center', light ? 'rgba(255,255,255,.85)' : rgba(style.onLight, .75));
      drawLogo(ctx, W, H, logo, 'bottom-center');
    }
    return toJpeg(canvas);
  }


  // ---------------------------------------------------------------------------
  // Colour themes for whisper-only ideas (no template, no photo).
  // ---------------------------------------------------------------------------
  const THEMES = [
    { id: 'saffron', name: 'Saffron Dawn', base: 8, bg: ['#fff4e0', '#f6c98f'], type: 'linear', ink: '#8a3b12', accent: '#d86a1c', fonts: ['classic', 'saffron', 'elegant'] },
    { id: 'sandal', name: 'Sandalwood', base: 8, bg: ['#f6ead8', '#dfc39c'], type: 'radial', ink: '#5b3a1e', accent: '#a8743a', fonts: ['classic', 'elegant', 'ink'] },
    { id: 'midnight', name: 'Midnight', base: 8, bg: ['#24365f', '#0b1224'], type: 'radial', ink: '#f6ead8', accent: '#e8c27a', fonts: ['elegant', 'saffron', 'clean'] },
    { id: 'maroon', name: 'Temple Maroon', base: 8, bg: ['#5e1d1d', '#220707'], type: 'radial', ink: '#f5d58a', accent: '#d4a24c', fonts: ['saffron', 'elegant', 'classic'] },
    { id: 'blush', name: 'Lotus Blush', base: 7, bg: ['#fdf0f2', '#f1c6d1'], type: 'linear', ink: '#74283f', accent: '#c2577a', fonts: ['elegant', 'ink', 'classic'] },
    { id: 'sage', name: 'Sage', base: 7, bg: ['#f0f4ec', '#c6d6bc'], type: 'linear', ink: '#2c4630', accent: '#5f8a52', fonts: ['ink', 'clean', 'elegant'] },
    { id: 'ivory', name: 'Ivory Minimal', base: 7, bg: ['#fcfbf8', '#e9e3d9'], type: 'radial', ink: '#2b2622', accent: '#8a7a68', fonts: ['clean', 'ink', 'elegant'] },
    { id: 'ocean', name: 'Ocean Calm', base: 7, bg: ['#e9f2f8', '#b6cfe2'], type: 'linear', ink: '#1b3a58', accent: '#3a78aa', fonts: ['clean', 'elegant', 'ink'] },
    { id: 'sunset', name: 'Sunset', base: 8, bg: ['#f6a35c', '#c2405a'], type: 'linear', ink: '#fffaf0', accent: '#ffe2b3', fonts: ['saffron', 'clean', 'elegant'] },
    { id: 'charcoal', name: 'Charcoal', base: 7, bg: ['#3b3734', '#141210'], type: 'radial', ink: '#f2ede6', accent: '#c9a86a', fonts: ['clean', 'elegant', 'saffron'] },
    { id: 'lavender', name: 'Lavender Dusk', base: 7, bg: ['#f1ebf8', '#cbbbe4'], type: 'linear', ink: '#3b275f', accent: '#7656ab', fonts: ['elegant', 'ink', 'clean'] },
    { id: 'terracotta', name: 'Terracotta', base: 7, bg: ['#f6e6d8', '#d8946c'], type: 'radial', ink: '#561f0c', accent: '#a5441c', fonts: ['classic', 'ink', 'saffron'] },
  ];

  // Textured background for a theme (gradient + soft glow + fine grain), cached.
  function themeImage(th) {
    if (th._im) return th._im;
    const c = document.createElement('canvas');
    c.width = c.height = 1080;
    const ctx = c.getContext('2d');
    const g = th.type === 'radial' ? ctx.createRadialGradient(540, 420, 60, 540, 540, 900) : ctx.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    const glow = ctx.createRadialGradient(780, 260, 0, 780, 260, 620);
    glow.addColorStop(0, 'rgba(255,255,255,.16)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 1080);
    let seed = [...th.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000; i++) { // fine paper grain
      ctx.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)';
      ctx.fillRect(rnd() * 1080, rnd() * 1080, 1.6, 1.6);
    }
    c._plain = true;
    th._im = { id: `theme-${th.id}`, name: th.name, img: c };
    return th._im;
  }

  function themeTextStyle(th, v) {
    const font = fontById(th.fonts[v.f % th.fonts.length]);
    const bgMid = mix(hexRgb(th.bg[0]), hexRgb(th.bg[1]), .5);
    const colors = [th.ink, toHex(contrast(hexRgb(th.accent), bgMid) >= 3 ? hexRgb(th.accent) : readable(hexRgb(th.accent), bgMid))];
    const ink = colors[v.c % colors.length];
    return { ...font, name: font.family, onLight: ink, onDark: ink, panel: th.bg[0] };
  }

  // ---------------------------------------------------------------------------
  // Photo pattern — the style of a reference design such as the Sadguru Whispers
  // posts: full-bleed photo with a soft matte look and folded-paper texture, a
  // centred header (logo + spaced title) and the whisper in a light sans with its
  // key phrase in bold italic. Ideas change photo, key phrase, alignment, tone
  // and font, but always keep the reference's pattern.
  // ---------------------------------------------------------------------------
  const PATTERN_FONTS = [
    { id: 'josefin', family: 'Josefin Sans', light: 300, bold: 700 },
    { id: 'jost', family: 'Jost', light: 300, bold: 600 },
    { id: 'poppins', family: 'Poppins', light: 300, bold: 600 },
  ];
  const PATTERN_TONES = [
    { id: 'Matte', filter: 'saturate(.86) contrast(.93) brightness(1.03)', tint: null },
    { id: 'Warm', filter: 'saturate(.8) contrast(.9) brightness(1.04) sepia(.14)', tint: 'rgba(255,190,140,.35)' },
    { id: 'Soft', filter: 'saturate(.68) contrast(.86) brightness(1.07)', tint: 'rgba(170,190,225,.35)' },
  ];
  const DEFAULT_PATTERN = { id: 'sadguru', name: 'Sadguru Whispers', aspect: 1, header: null, headerLight: true, headerBox: { x: .3, y: .06, w: .4, h: .1 }, text: { x: .085, w: .66 }, align: 'left', lineH: .056 };

  // Treat a reference as a photo pattern when its picture fills the whole design.
  const isPatternRef = () => true; // every reference design is followed as a pattern

  // ---- Keep the whisper off Pujya Gurudevshri ------------------------------
  // The AI marks each photo's person: im.body (head, body, shawl, hands) and im.face,
  // as fractions of the photo. Colour skin checks miss faces in black-and-white or
  // toned photos, so these boxes are the main guard; skin/edges are the fallback.
  const imgDims = (im) => (im.photoLook ? { width: im.cw, height: im.ch } : im.img);
  function subjectBoxes(im) {
    if (!im) return null;
    if (im.photoLook && im.src) { // a soft-focus / golden / twilight copy: same crop as its photo
      const inner = subjectBoxes(im.src);
      if (!inner) return null;
      const m = (b) => { if (!b) return null; const r = mapCover(b, im.src.img, 0, 0, im.cw, im.ch, im.fit.ax, im.fit.ay); return { x: r.x / im.cw, y: r.y / im.ch, w: r.w / im.cw, h: r.h / im.ch }; };
      return { body: m(inner.body), face: m(inner.face), parts: inner.parts.map(m) };
    }
    return im.body ? { body: im.body, face: im.face, parts: im.parts && im.parts.length ? im.parts : [im.body] } : null;
  }
  // Where a box of the image (fractions) lands on the canvas when drawn with drawCover.
  function mapCover(b, img, x, y, w, h, ax = .5, ay = .5) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const scale = Math.max(w / iw, h / ih), sx = (iw - w / scale) * ax, sy = (ih - h / scale) * ay;
    return { x: x + (b.x * iw - sx) * scale, y: y + (b.y * ih - sy) * scale, w: b.w * iw * scale, h: b.h * ih * scale };
  }
  // The person on the canvas (pixels), with a margin the whisper must keep clear of.
  function avoidRects(im, x, y, w, h, ax, ay, W) {
    const sb = subjectBoxes(im);
    if (!sb || !sb.body) return [];
    const dims = imgDims(im), pad = W * .035, out = [];
    for (const [kind, b] of [...sb.parts.map((q) => ['body', q]), ['face', sb.face]]) {
      if (!b || b.w <= 0 || b.h <= 0) continue;
      const r = mapCover(b, dims, x, y, w, h, ax, ay), p = kind === 'face' ? pad * 1.6 : pad;
      out.push({ kind, x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p, raw: r });
    }
    return out;
  }
  // Share of a rectangle that is inside the canvas (1 = fully visible).
  const visibleShare = (r, W, H) => (r.w * r.h > 0 ? overlapArea(r, { x: 0, y: 0, w: W, h: H }) / (r.w * r.h) : 1);
  // Largest rectangle inside `area` that touches none of `blocks` (all in pixels).
  function freeTextBox(blocks, area, W, H, minW = .3, minH = .12) {
    const G = 48, cw = W / G, ch = H / G, free = new Uint8Array(G * G);
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
      const cell = { x: gx * cw, y: gy * ch, w: cw, h: ch };
      const inside = cell.x >= area.x - 1 && cell.y >= area.y - 1 && cell.x + cw <= area.x + area.w + 1 && cell.y + ch <= area.y + area.h + 1;
      free[gy * G + gx] = inside && !blocks.some((b) => overlapArea(cell, b) > 0) ? 1 : 0;
    }
    let best = null;
    const col = new Uint8Array(G);
    for (let y0 = 0; y0 < G; y0++) {
      col.fill(1);
      for (let y1 = y0; y1 < G; y1++) {
        for (let x = 0; x < G; x++) col[x] &= free[y1 * G + x];
        const h = (y1 - y0 + 1) * ch;
        if (h < minH * H) continue;
        for (let x = 0; x < G;) {
          if (!col[x]) { x++; continue; }
          let x1 = x;
          while (x1 + 1 < G && col[x1 + 1]) x1++;
          const w = (x1 - x + 1) * cw;
          if (w >= minW * W) {
            const score = Math.min(w, W * .84) * Math.min(h, H * .5) * (1 - y0 / G * .15);
            if (!best || score > best.score) best = { score, x: x * cw, y: y0 * ch, w, h };
          }
          x = x1 + 1;
        }
      }
    }
    return best;
  }
  // Move a text box that would touch the person into the largest free space,
  // keeping it as close to where the design wanted it as the space allows.
  function relocateText(b, avoid, others, W, H) {
    const m = W * .02;
    const fb = freeTextBox([...avoid, ...others], { x: W * .055, y: W * .05, w: W * .89, h: H - W * .1 }, W, H, .26, .1);
    if (!fb) return null;
    const w = fb.w - 2 * m, h = Math.min(fb.h - 2 * m, Math.max(b.h, H * .32));
    return { x: fb.x + m, y: clampN(b.y, fb.y + m, fb.y + fb.h - m - h), w, h, maxBottom: fb.y + fb.h - m };
  }
  const touches = (r, avoid) => avoid.some((a) => overlapArea(r, a) > 0);
  // Bounding box of everything drawn on a transparent layer.
  function alphaBox(l) {
    const { width: w, height: h } = l, d = l.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : { x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4 };
  }
  // Draw a header / logo / label on its own layer; if it would touch the person, move it to
  // the nearest free spot (clear of `blocks` too), or leave it out when `skip` is set.
  function drawClear(ctx, W, H, avoid, blocks, draw, skip = false) {
    if (!avoid.length) return { ret: draw(ctx), box: null };
    const l = document.createElement('canvas'); l.width = W; l.height = H;
    const ret = draw(l.getContext('2d'));
    const bb = alphaBox(l);
    if (!bb) return { ret, box: null };
    let dx = 0, dy = 0;
    if (touches(bb, avoid)) {
      if (skip) return { ret, box: null };
      const m = W * .03, step = W / 90, pad = W * .012, all = [...avoid, ...blocks];
      let best = null;
      for (let y = m; y + bb.h <= H - m; y += step) for (let x = m; x + bb.w <= W - m; x += step) {
        const r = { x: x - pad, y: y - pad, w: bb.w + 2 * pad, h: bb.h + 2 * pad };
        const cost = all.reduce((a, q) => a + overlapArea(r, q), 0) * 1e3 + Math.hypot(x - bb.x, y - bb.y);
        if (!best || cost < best.cost) best = { cost, x, y };
      }
      if (best) { dx = best.x - bb.x; dy = best.y - bb.y; }
    }
    ctx.drawImage(l, dx, dy);
    return { ret, box: { x: bb.x + dx, y: bb.y + dy, w: bb.w, h: bb.h } };
  }

  // Where the picture is empty: edge detail + skin (faces, hands) per cell, so the
  // whisper never sits on a person.
  function sceneGrid(c) {
    const gr = makeGrid(c, 48), skin = new Float32Array(gr.N);
    for (let i = 0; i < gr.N; i++) {
      const r = gr.d[i * 4], g = gr.d[i * 4 + 1], b = gr.d[i * 4 + 2];
      const y = .299 * r + .587 * g + .114 * b, cb = 128 - .1687 * r - .3313 * g + .5 * b, cr = 128 + .5 * r - .4187 * g - .0813 * b;
      skin[i] = y > 55 && cr > 137 && cr < 178 && cb > 82 && cb < 128 && r > g && r > b ? 1 : 0;
    }
    return { ...gr, skin };
  }
  // Cost of putting text in a box (pixels): busy detail, skin, uneven light all count against it.
  function zoneCost(sg, box, W, H) {
    const x0 = Math.max(0, Math.floor(box.x / W * sg.GW)), x1 = Math.min(sg.GW, Math.ceil((box.x + box.w) / W * sg.GW));
    const y0 = Math.max(0, Math.floor(box.y / H * sg.GH)), y1 = Math.min(sg.GH, Math.ceil((box.y + box.h) / H * sg.GH));
    let e = 0, sk = 0, l = 0, l2 = 0, n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * sg.GW + x, L = .299 * sg.d[i * 4] + .587 * sg.d[i * 4 + 1] + .114 * sg.d[i * 4 + 2];
      e += sg.edge[i]; sk += sg.skin[i]; l += L; l2 += L * L; n++;
    }
    if (!n) return 1e9;
    const sd = Math.sqrt(Math.max(0, l2 / n - (l / n) ** 2));
    let pen = 0; // the AI-found person (sg.avoid, same pixels as box) is off-limits
    for (const a of sg.avoid || []) pen += overlapArea(box, a) / Math.max(1, box.w * box.h) * (a.kind === 'face' ? 500 : 260);
    return e / n + (sk / n) * 120 + sd * .12 + pen;
  }

  function findClearTextBox(sg, W, H, preferred = null) {
    const candidates = [];
    const add = (b, bias = 0) => candidates.push({ x: b.x * W, y: b.y * H, w: b.w * W, h: b.h * H, bias });
    if (preferred) add({ x: preferred.x / W, y: preferred.y / H, w: preferred.w / W, h: preferred.h / H }, -18);
    for (const b of [
      { x: .055, y: .12, w: .42, h: .28 }, { x: .525, y: .12, w: .42, h: .28 },
      { x: .055, y: .38, w: .42, h: .48 }, { x: .525, y: .38, w: .42, h: .48 },
      { x: .08, y: .08, w: .84, h: .30 }, { x: .08, y: .58, w: .84, h: .32 },
      { x: .12, y: .28, w: .76, h: .44 }, { x: .06, y: .20, w: .88, h: .60 }
    ]) add(b);
    let best = null;
    for (const c of candidates) {
      let cost = zoneCost(sg, c, W, H) + c.bias;
      if (c.y < H * .16) cost += 18;
      cost += Math.abs(c.w / c.h - 1.55) * 1.5;
      if (!best || cost < best.cost) best = { cost, box: { x: c.x, y: c.y, w: c.w, h: c.h } };
    }
    return best ? best.box : preferred;
  }

  // Cut the header (logo + title) out of the reference: keep only the fine detail
  // that stands out from the smoothed background, so it can sit on any photo.
  function extractHeader(img, hint) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.min(1, 1600 / iw);
    const w = Math.round(iw * s), fullH = ih * s, h = Math.round(fullH * .3);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, iw, ih * .3, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data;
    const b = document.createElement('canvas'); b.width = w; b.height = h;
    const bx = b.getContext('2d', { willReadFrequently: true });
    bx.drawImage(c, 0, 0);
    bx.filter = `blur(${Math.max(4, Math.round(w / 45))}px)`;
    bx.drawImage(c, 0, 0);
    const bp = bx.getImageData(0, 0, w, h).data;
    const diff = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) diff[i] = Math.hypot(px[i * 4] - bp[i * 4], px[i * 4 + 1] - bp[i * 4 + 1], px[i * 4 + 2] - bp[i * 4 + 2]);
    const thr = 42;
    // bands of rows that hold marks, each with its horizontal extent
    const bands = [];
    let cur = null;
    const gapMax = Math.round(fullH * .012);
    for (let y = Math.round(fullH * .01); y < h; y++) {
      let n = 0, x0 = w, x1 = 0;
      for (let x = Math.round(w * .08); x < w * .92; x++) if (diff[y * w + x] > thr) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; }
      if (n >= 2) {
        if (cur && y - cur.y1 <= gapMax) { cur.y1 = y; cur.x0 = Math.min(cur.x0, x0); cur.x1 = Math.max(cur.x1, x1); cur.n += n; } else { cur = { y0: y, y1: y, x0, x1, n }; bands.push(cur); }
      }
    }
    for (const bd of bands) { // keep the main centred group of columns (drops cloud/leaf bits at the sides)
      const cols = new Float32Array(w);
      for (let y = bd.y0; y <= bd.y1; y++) for (let x = bd.x0; x <= bd.x1; x++) if (diff[y * w + x] > thr) cols[x]++;
      const runs = [];
      let r = null;
      for (let x = bd.x0; x <= bd.x1; x++) {
        if (cols[x]) { if (r && x - r.x1 <= w * .07) { r.x1 = x; r.m += cols[x]; } else { r = { x0: x, x1: x, m: cols[x] }; runs.push(r); } }
      }
      const best = runs.filter((q) => Math.abs((q.x0 + q.x1) / 2 / w - .5) < .14).sort((p, q) => q.m - p.m)[0];
      if (best) { bd.x0 = best.x0; bd.x1 = best.x1; }
    }
    const centred = (bd) => { const m = (bd.x0 + bd.x1) / 2 / w, bw = (bd.x1 - bd.x0) / w; return m > .38 && m < .62 && bw < .62 && bd.y1 - bd.y0 >= 3; };
    // Where the header (logo + its small wordmark + title) is: found from the marks, else the
    // AI's header box, else the usual top-centre spot. The reference always has one.
    let X0, Y0, X1, Y1;
    const start = bands.findIndex(centred);
    let hd = null;
    if (start >= 0) {
      hd = { ...bands[start] };
      for (let i = start + 1; i < bands.length; i++) { // logo + title sit close together
        const bd = bands[i];
        if (bd.y0 - hd.y1 > fullH * .03 || !centred(bd)) break;
        hd.y1 = bd.y1; hd.x0 = Math.min(hd.x0, bd.x0); hd.x1 = Math.max(hd.x1, bd.x1);
      }
      const hh = (hd.y1 - hd.y0) / fullH, hw = (hd.x1 - hd.x0) / w;
      if (hh < .02 || hh > .2 || hw < .1 || hw > .75 || hd.y0 / fullH > .2) hd = null;
    }
    if (hd) { // generous margin so thin strokes and the small wordmark are never cut off
      X0 = hd.x0 - w * .03; X1 = hd.x1 + w * .03; Y0 = hd.y0 - fullH * .015; Y1 = hd.y1 + fullH * .015;
    } else {
      const hb = hint && hint.y + hint.h < .3 && hint.w > .05 ? hint : { x: .2, y: .015, w: .6, h: .16 };
      X0 = (hb.x - .02) * w; X1 = (hb.x + hb.w + .02) * w; Y0 = (hb.y - .01) * fullH; Y1 = (hb.y + hb.h + .01) * fullH;
    }
    X0 = Math.max(0, Math.round(X0)); Y0 = Math.max(0, Math.round(Y0)); X1 = Math.min(w - 1, Math.round(X1)); Y1 = Math.min(h - 1, Math.round(Y1));
    const o = document.createElement('canvas'); o.width = X1 - X0 + 1; o.height = Y1 - Y0 + 1;
    const ox = o.getContext('2d');
    const od = ox.createImageData(o.width, o.height);
    const OW = o.width, OH = o.height;
    // Marks are lighter than the background behind them (white title, bright flame) — or darker,
    // for a dark header on a light design. Only that direction counts, so compression noise and
    // shadows around the letters are left behind.
    const lumAt = (d, i) => .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    let pos = 0, neg = 0;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = y * w + x, dl = lumAt(px, i) - lumAt(bp, i); if (dl > 40) pos++; else if (dl < -40) neg++; }
    const sign = pos >= neg ? 1 : -1;
    const dL = new Float32Array(OW * OH);
    const satAt = (d, i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b); return mx ? (mx - Math.min(r, g, b)) / mx : 0; };
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { // brighter (or darker) than behind it — or clearly more colourful (the orange flame)
      const i = (y + Y0) * w + x + X0;
      const colourful = satAt(px, i) - satAt(bp, i) > .22 ? diff[i] * .9 : 0;
      dL[y * OW + x] = Math.max(sign * (lumAt(px, i) - lumAt(bp, i)), colourful);
    }
    const T = 14, keep = new Uint8Array(OW * OH), seen = new Uint8Array(OW * OH);
    for (let i0 = 0; i0 < OW * OH; i0++) { // whole marks only: soft cloud/leaf texture is dropped
      if (seen[i0] || dL[i0] <= T) continue;
      const comp = [i0]; seen[i0] = 1;
      let peak = 0;
      for (let k = 0; k < comp.length; k++) {
        const i = comp[k], x = i % OW, y = (i / OW) | 0;
        peak = Math.max(peak, dL[i]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = x + dx, ny = y + dy, j = ny * OW + nx;
          if (nx >= 0 && ny >= 0 && nx < OW && ny < OH && !seen[j] && dL[j] > T) { seen[j] = 1; comp.push(j); }
        }
      }
      if (peak > 45) for (const i of comp) keep[i] = 1;
    }
    // Alpha = how far each pixel goes toward the solid stroke next to it; colour of soft edge
    // pixels = colour of that solid stroke (no old background mixed in).
    const R = 3;
    let lum = 0, wsum = 0;
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      const k = y * OW + x, j = k * 4;
      if (!keep[k]) { od.data[j + 3] = 0; continue; }
      let m = 0, mi = k;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * OW + nx;
        if (nx >= 0 && ny >= 0 && nx < OW && ny < OH && keep[n] && dL[n] > m) { m = dL[n]; mi = n; }
      }
      const a = Math.min(1, Math.max(0, (dL[k] - T) / (Math.max(45, m * .9) - T)));
      const src = a > .75 ? k : mi, si = ((src / OW | 0) + Y0) * w + (src % OW) + X0;
      od.data[j] = px[si * 4]; od.data[j + 1] = px[si * 4 + 1]; od.data[j + 2] = px[si * 4 + 2];
      od.data[j + 3] = Math.round(a * 255);
      lum += a * (.299 * od.data[j] + .587 * od.data[j + 1] + .114 * od.data[j + 2]); wsum += a;
    }
    ox.putImageData(od, 0, 0);
    if (wsum < 30) return null; // nothing there
    return { canvas: o, light: wsum ? lum / wsum > 150 : true, box: { x: X0 / w, y: Y0 / fullH, w: o.width / w, h: o.height / fullH } };
  }

  function patternOf(tpl) {
    if (tpl._pat) return tpl._pat;
    const iw = tpl.img.naturalWidth, ih = tpl.img.naturalHeight;
    let hd = null;
    const fh = tpl.family && tpl.family.variations[0].header; // the AI's header box, if it has read the design
    const hint = fh ? unionBox([fh.box, fh.logo !== 'none' && fh.logo_box].filter((b) => b && b.w > .01)) : null;
    try { hd = extractHeader(tpl.img, hint); } catch { /* drawn header instead */ }
    const t = unionBox(tpl.erase);
    const text = t && t.w > .3 ? { x: Math.min(.2, Math.max(.06, t.x)), w: Math.min(.86, Math.max(.55, t.w)), y: t.y } : DEFAULT_PATTERN.text;
    tpl._pat = {
      id: tpl.id, name: tpl.name, ref: tpl, aspect: ih / iw,
      header: hd && hd.canvas, headerLight: hd ? hd.light : true, headerBox: hd ? hd.box : DEFAULT_PATTERN.headerBox,
      text, align: tpl.textAlign === 'center' ? 'center' : 'left',
      lineH: tpl.lineH ? Math.min(.07, Math.max(.042, tpl.lineH)) : DEFAULT_PATTERN.lineH,
    };
    return tpl._pat;
  }

  // Pixel geometry of the pattern on a W×H canvas (header on top, whisper below it).
  function patGeom(pat, W, H) {
    const refH = W * pat.aspect;
    const oy = Math.max(0, H - refH) * .3;
    const hb = pat.headerBox;
    const header = { x: hb.x * W, y: oy + hb.y * refH, w: hb.w * W, h: hb.h * refH };
    if (!pat.header) { header.x = W * .25; header.w = W * .5; }
    const below = header.y + header.h + W * .035;
    const textY = pat.text.y != null ? Math.max(below - W * .015, oy + pat.text.y * refH) : below; // where the reference has its quote
    return { header, textX: pat.text.x * W, textY, textW: pat.text.w * W, textMaxH: W * .27 + Math.max(0, H - refH) * .12 };
  }

  // How well a photo suits the pattern: calm area for header + whisper on top,
  // the subject below. Also finds the best crop.
  function patternFit(im, pat, W, H) {
    const person = !!im.body;
    const key = `${pat.id}|${W}x${H}|${person ? 'p' : ''}`;
    im._fit = im._fit || {};
    if (im._fit[key]) return im._fit[key];
    const img = im.img;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const gr = im._grid || (im._grid = makeGrid(img, 64));
    const { d, GW, GH, edge } = gr;
    const g = patGeom(pat, W, H);
    const zoneY1 = Math.min(.62, (g.textY + g.textMaxH * .8) / H);
    const scale = Math.max(W / iw, H / ih), sw = W / scale / iw, sh = H / scale / ih;
    const axs = sw < .85 ? (person ? [.5, .3, .7, 0, 1] : [.5, .3, .7]) : [.5], ays = sh < .85 ? [0, .2, .4, .6] : [.5];
    let best = null;
    for (const ax of axs) for (const ay of ays) {
      const sx = (1 - sw) * ax, sy = (1 - sh) * ay;
      let ze = 0, zn = 0, zl = 0, zl2 = 0, re = 0, rn = 0;
      for (let gy = 0; gy < GH; gy++) {
        const oy = ((gy + .5) / GH - sy) / sh;
        if (oy < 0 || oy > 1) continue;
        for (let gx = 0; gx < GW; gx++) {
          const ox = ((gx + .5) / GW - sx) / sw;
          if (ox < 0 || ox > 1) continue;
          const i = gy * GW + gx;
          if (oy < zoneY1) {
            if (ox < .04 || ox > .96) continue;
            const L = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
            ze += edge[i]; zl += L; zl2 += L * L; zn++;
          } else { re += edge[i]; rn++; }
        }
      }
      if (!zn) continue;
      ze /= zn; zl /= zn; re = rn ? re / rn : ze;
      const sd = Math.sqrt(Math.max(0, zl2 / zn - zl * zl));
      let score = 10 - ze * .32 - sd * .025 + Math.min(3.5, Math.max(0, re - ze) * .14) - (zl > 225 ? 1.5 : 0) - (Math.min(iw, ih) < 700 ? 1.5 : 0) - Math.abs(ax - .5) * .6;
      if (person) { // the person found by the AI: keep the face whole, leave room for the whisper beside them
        const av = avoidRects(im, 0, 0, W, H, ax, ay, W);
        for (const a of av) if (a.kind === 'face' && visibleShare(a.raw, W, H) < .97) score -= 8;
        const fb = freeTextBox(av, { x: W * .055, y: W * .05, w: W * .89, h: H - W * .1 }, W, H, .26, .1);
        score += fb ? 2.5 * Math.min(1, fb.score / (W * H * .3)) - 1 : -4;
      }
      if (!best || score > best.score) best = { ax, ay, score, lum: zl };
    }
    im._fit[key] = best || { ax: .5, ay: .5, score: 0, lum: 128 };
    return im._fit[key];
  }

  // Fine folded-paper texture (blended over the photo), cached per size.
  const paperCache = new Map();
  const NO_FOLDS = { h: [], v: [], key: 'none' };
  function paperTexture(W, H, folds) {
    const k = `${W}x${H}|${folds ? folds.key : 'std'}`;
    if (paperCache.has(k)) return paperCache.get(k);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    let seed = 1234567;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    x.fillStyle = '#808080'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 28; i++) { // soft uneven blotches
      const r = (.12 + rnd() * .35) * W, gx = rnd() * W, gy = rnd() * H, l = rnd() < .5 ? '255,255,255' : '0,0,0';
      const g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
      g.addColorStop(0, `rgba(${l},.06)`); g.addColorStop(1, `rgba(${l},0)`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    const hs = folds ? folds.h : [{ pos: .445, k: 1 }], vs = folds ? folds.v : [{ pos: .335, k: .5 }];
    const fy = H * (hs[0] ? hs[0].pos : 2), fx = W * (vs[0] ? vs[0].pos : 2);
    if (hs.length || vs.length) { // the panels between folds catch the light a little differently
      x.fillStyle = 'rgba(0,0,0,.035)'; x.fillRect(0, 0, Math.min(W, fx), Math.min(H, fy)); if (fx < W && fy < H) x.fillRect(fx, fy, W - fx, H - fy);
      x.fillStyle = 'rgba(255,255,255,.03)'; if (fx < W) x.fillRect(fx, 0, W - fx, Math.min(H, fy));
    }
    const crease = (horiz, pos, k2) => {
      const pts = [];
      for (let i = 0; i <= 30; i++) { const t = i / 30, j = (rnd() - .5) * W * .0025; pts.push(horiz ? [t * W, pos + j] : [pos + j, t * H]); }
      const stroke = (off, color, lw) => {
        x.beginPath();
        pts.forEach(([a, b], i) => { const p = horiz ? [a, b + off] : [a + off, b]; if (i) x.lineTo(...p); else x.moveTo(...p); });
        x.strokeStyle = color; x.lineWidth = lw; x.stroke();
      };
      x.save(); x.filter = `blur(${Math.max(1, W * .004)}px)`; stroke(W * .003, `rgba(0,0,0,${.25 * k2})`, W * .007); x.restore();
      stroke(0, `rgba(255,255,255,${.6 * k2})`, Math.max(1, W * .0016));
      stroke(W * .002, `rgba(0,0,0,${.28 * k2})`, Math.max(1, W * .001));
    };
    for (const f of hs) crease(true, H * f.pos, f.k);
    for (const f of vs) crease(false, W * f.pos, f.k);
    for (let i = 0; i < 45; i++) { // fine wrinkles
      let px0 = rnd() * W, py0 = rnd() * H;
      const ang = rnd() * Math.PI * 2, len = (.03 + rnd() * .12) * W;
      x.beginPath(); x.moveTo(px0, py0);
      for (let s = 0; s < 5; s++) { px0 += Math.cos(ang + (rnd() - .5)) * len / 5; py0 += Math.sin(ang + (rnd() - .5)) * len / 5; x.lineTo(px0, py0); }
      x.strokeStyle = rnd() < .5 ? `rgba(255,255,255,${.06 + rnd() * .08})` : `rgba(0,0,0,${.05 + rnd() * .07})`;
      x.lineWidth = 1; x.stroke();
    }
    const id = x.getImageData(0, 0, W, H), p = id.data;
    for (let i = 0; i < p.length; i += 4) { const n = (rnd() - .5) * 16; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    x.putImageData(id, 0, 0);
    paperCache.set(k, c);
    return c;
  }

  // ---- Whisper with an emphasised key phrase -------------------------------
  const KEY_WORDS = /guru|god|divin|dharma|faith|soul|self|devot|grace|love|truth|peace|silen|surrender|bliss|liberat|moksha|meditat|aware|compassion|humil|gratitude|grateful|joy|blossom|light|heart|pure|purity|wisdom|karma|bhakti|seva|pray|etern|inner|still|cheer|calm|correction|ambassador|blessing|presence|kind|bliss|true|sweet/i;
  const LEAD_STOP = /^(when|if|and|but|so|then|that|which|who|as|to|be|is|are|was|were|it|its|has|have|had|will|can|may|let|resolve|always|never|just|only|very|more|most|all|of|in|on|for|with|by|from|at|into|you|we|i|they|do|does)$/i;
  const DETERMINER = /^(a|an|the|your|my|our|his|her|their|this|these|those)$/i;
  const bareWord = (w) => w.replace(/[^\p{L}\p{N}'’]/gu, '');

  // Words of the whisper; *marked words* are the user's own emphasis.
  function parseWhisper(text) {
    const words = [];
    let inMark = false;
    text.split('\n').forEach((para, pi) => {
      if (pi) words.push({ br: true });
      for (const tok of para.trim().split(/\s+/).filter(Boolean)) {
        const stars = (tok.match(/\*/g) || []).length;
        const opens = /^[^\p{L}\p{N}]*\*/u.test(tok), closes = /\*[^\p{L}\p{N}]*$/u.test(tok);
        if (opens) inMark = true;
        const em = inMark;
        if (closes && (!opens || stars >= 2)) inMark = false;
        const t = tok.replace(/\*/g, '');
        if (t) words.push({ t, em, marked: stars > 0 || em });
      }
    });
    return words;
  }

  // Up to three choices of key phrase (as true/false per word).
  function emphasisOptions(words) {
    if (words.some((w) => w.em)) return [words.map((w) => !!w.em)];
    const clauses = [];
    let s = null;
    words.forEach((w, i) => {
      if (w.br) { if (s !== null) clauses.push([s, i]); s = null; return; }
      if (s === null) s = i;
      if (/[,.;:!?—–]["'”’)]*$/.test(w.t)) { clauses.push([s, i + 1]); s = null; }
    });
    if (s !== null) clauses.push([s, words.length]);
    const cands = [];
    const isKey = (i) => KEY_WORDS.test(words[i].t);
    clauses.forEach(([a, b], ci) => {
      let st = a, en = b;
      for (let i = a; i < b - 1; i++) if (DETERMINER.test(bareWord(words[i].t))) st = i + 1;
      while (st < en - 1 && LEAD_STOP.test(bareWord(words[st].t))) st++;
      if (en - st > 5) { // long clause → a short phrase around its first key word
        let k = -1;
        for (let i = st; i < en; i++) if (isKey(i)) { k = i; break; }
        if (k < 0) st = en - 4;
        else if (k - st <= 2) en = k + 1;
        else { st = k - 1; en = Math.min(en, st + 4); }
        while (st < en - 1 && LEAD_STOP.test(bareWord(words[st].t))) st++;
      }
      const n = en - st;
      let keys = 0;
      for (let i = st; i < en; i++) if (isKey(i)) keys++;
      if (n < 1 || (n === 1 && !keys)) return;
      cands.push({ st, en, score: Math.min(2, keys) * 3 + (n >= 2 && n <= 5 ? 2 : 0) - ci * .1 });
    });
    cands.sort((p, q) => q.score - p.score);
    const total = words.filter((w) => !w.br).length, out = [], seen = new Set();
    for (const c of cands) {
      if (c.en - c.st > Math.max(2, total * .55)) continue;
      const k = `${c.st}-${c.en}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(words.map((w, i) => i >= c.st && i < c.en));
      if (out.length === 3) break;
    }
    if (!out.length) out.push(words.map(() => false));
    return out;
  }

  // The editor's text colour — but one put on all images at once is skipped where it would not be readable.
  function pickedInk(q, canvas, box) {
    if (!/^#[0-9a-f]{6}$/i.test((q && q.color) || '')) return null;
    if (q.colorAll) { // judged against the darkest (dark colour) or lightest (light colour) part behind the text
      const rgb = hexRgb(q.color), st = lumStats(canvas, box), l = relLum(rgb) > .4 ? st.hi : st.lo;
      if (contrast(rgb, [l, l, l]) < 2.5) return null;
    }
    return q.color;
  }
  // The editor's font choice (family, weight, upright / italic) over a renderer's own font set.
  function fontEdit(pf, q) {
    if (!q || !(q.font || q.weight || q.italic)) return pf;
    const out = { ...pf };
    if (q.font) { out.family = q.font; out.emFamily = q.font; }
    if (q.weight) { out.light = +q.weight; out.bold = Math.min(800, Math.max(+q.weight + 200, 600)); }
    if (q.italic) { out.style = q.italic; out.emStyle = q.italic === 'italic' ? 'italic' : 'normal'; }
    return out;
  }
  const richFont = (pf, em, size) => (em ? `${pf.emStyle || 'italic'} ${pf.bold} ${size}px "${pf.emFamily || pf.family}"` : `${pf.style ? `${pf.style} ` : ''}${pf.light} ${size}px "${pf.family}"`);
  function layoutRich(ctx, words, emph, pf, maxW, maxH, maxSize, minSize, lh) {
    let res = null;
    for (let size = maxSize; size >= minSize; size--) {
      ctx.font = richFont(pf, false, size);
      const sp = ctx.measureText(' ').width;
      const lines = [];
      let cur = [], cw = 0, fits = true;
      words.forEach((w, i) => {
        if (w.br) { lines.push({ words: cur, last: true }); cur = []; cw = 0; return; }
        ctx.font = richFont(pf, emph[i], size);
        const ww = { t: w.t, em: emph[i], w: ctx.measureText(w.t).width, i };
        if (ww.w > maxW) fits = false;
        const nw = cur.length ? cw + sp + ww.w : ww.w;
        if (nw <= maxW || !cur.length) { cur.push(ww); cw = nw; } else { lines.push({ words: cur, last: false }); cur = [ww]; cw = ww.w; }
      });
      lines.push({ words: cur, last: true });
      res = { size, lines, sp, fits: fits && lines.length * size * lh <= maxH };
      if (res.fits) return res;
    }
    return res;
  }
  function drawRich(ctx, L, x, y, w, align, pf, lh, o = {}) {
    const resultEdit = ctx.__resultEdit;
    const originalFill = ctx.fillStyle;
    if (resultEdit) {
      x += clampN(resultEdit.dx || 0, -.35, .35) * ctx.canvas.width;
      y += clampN(resultEdit.dy || 0, -.35, .35) * ctx.canvas.height;
      align = resultEdit.align || align;
      const scale = clampN(resultEdit.size || 1, .6, 1.5);
      if (scale !== 1) L = { ...L, size: L.size * scale, sp: L.sp * scale, lines: L.lines.map((line) => ({ ...line, words: line.words.map((word) => ({ ...word, w: word.w * scale })) })) };
      if (/^#[0-9a-f]{6}$/i.test(resultEdit.color || '')) ctx.fillStyle = resultEdit.color;
    }
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    // one readable shade for the whole quote (large text: 3:1), keeping each colour's hue — the same on every line
    const blockLum = o.bgLum ?? sampleLum(ctx, { x, y, w: Math.max(2, w), h: Math.max(2, L.lines.length * L.size * lh) });
    const blockInk = { text: keepHueInk(ctx.fillStyle, blockLum), em: o.emColor ? keepHueInk(o.emColor, blockLum) : null };
    L.lines.forEach((ln, li) => {
      const tw = ln.words.reduce((s, wd) => s + wd.w, 0), gaps = ln.words.length - 1;
      let sp = L.sp;
      if (align === 'justify' && !ln.last && gaps > 0) { const j = (w - tw) / gaps; if (j < L.sp * 2.2) sp = j; }
      let cx = x;
      if (align === 'center') cx = x + (w - tw - gaps * sp) / 2;
      else if (align === 'right') cx = x + w - tw - gaps * sp;
      const ink = ctx.fillStyle;
      // one readable shade per line (large text: 3:1), keeping each colour's hue — no word-by-word patchwork
      const lineLum = blockLum, lineInk = blockInk;
      ln.words.forEach((wd, wi) => {
        const yy = y + li * L.size * lh, join = wd.em && ln.words[wi + 1] && ln.words[wi + 1].em ? sp : 0;
        const bgLum = lineLum;
        const wordInk = wd.em && lineInk.em ? lineInk.em : lineInk.text;
        if (wd.em && o.mark) { // highlighter block or underline behind the key phrase
          const sc = ctx.shadowColor; ctx.shadowColor = 'transparent';
          ctx.fillStyle = o.mark === 'highlight' ? readableInk(o.markColor, relLum(hexRgb(wordInk)) * 255) : readableInk(o.markColor || wordInk, bgLum);
          if (o.mark === 'highlight') { const p = L.size * .14; ctx.fillRect(cx - p, yy + L.size * .02, wd.w + join + (join ? 0 : p * 2), L.size * 1.02); } else ctx.fillRect(cx, yy + L.size * 1.04, wd.w + join, Math.max(2, L.size * .07));
          ctx.shadowColor = sc;
        }
        ctx.font = richFont(pf, wd.em, L.size);
        ctx.fillStyle = wordInk;
        if (wd.em && o.mark === 'highlight') { const sc = ctx.shadowColor; ctx.shadowColor = 'transparent'; ctx.fillText(wd.t, cx, yy); ctx.shadowColor = sc; } else ctx.fillText(wd.t, cx, yy);
        if (o.boxes) o.boxes.push({ t: wd.t, em: wd.em, x: cx, y: yy, w: wd.w, line: li, ink: wordInk });
        cx += wd.w + sp;
      });
      ctx.fillStyle = ink;
    });
    if (resultEdit) ctx.fillStyle = originalFill;
  }

  function regionLum(src, box) {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, box.x, box.y, box.w, box.h, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    return s / (d.length / 4);
  }
  function sampleLum(ctx, box) {
    const W = ctx.canvas.width, H = ctx.canvas.height, size = 7;
    const x = Math.max(0, Math.min(W - size, Math.round(box.x + box.w / 2 - size / 2)));
    const y = Math.max(0, Math.min(H - size, Math.round(box.y + box.h / 2 - size / 2)));
    try {
      const d = ctx.getImageData(x, y, Math.min(size, W - x), Math.min(size, H - y)).data;
      let sum = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { sum += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; n++; }
      return n ? sum / n : 128;
    } catch { return 128; }
  }
  function tintCanvas(src, color) {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  // Header drawn by the app (when the reference's header could not be cut out).
  function drawPatternHeader(ctx, W, g, logo, brand, color) {
    let y = g.header.y;
    if (logo) {
      const r = logo.naturalWidth / logo.naturalHeight;
      let lh = W * .06, lw = lh * r;
      if (lw > W * .34) { lw = W * .34; lh = lw / r; }
      ctx.drawImage(logo, (W - lw) / 2, y, lw, lh);
      y += lh + W * .022;
    } else y += W * .03;
    if (!brand.trim()) return;
    const size = Math.round(W * .0185), spacing = size * .95;
    ctx.font = `400 ${size}px Poppins`;
    ctx.textBaseline = 'top';
    const chars = [...brand.toUpperCase()];
    const adv = (ch) => (ch === ' ' ? size * 1.4 : ctx.measureText(ch).width + spacing);
    const width = chars.reduce((s, ch) => s + adv(ch), -spacing);
    let x = (W - width) / 2;
    ctx.fillStyle = color;
    for (const ch of chars) { if (ch !== ' ') ctx.fillText(ch, x, y); x += adv(ch); }
  }

  // The reference's own photo with its old whisper softened away (whisper-only ideas).
  function refBackground(tpl) {
    if (tpl._refBg !== undefined) return tpl._refBg;
    tpl._refBg = null;
    if (tpl.erase && tpl.erase.length) {
      const base = getClean(tpl);
      const c = document.createElement('canvas');
      c.width = base.width || base.naturalWidth; c.height = base.height || base.naturalHeight;
      const x = c.getContext('2d');
      x.drawImage(base, 0, 0);
      const u = unionBox(tpl.erase);
      softBlur(x, base, clipBox({ x: u.x - .04, y: u.y - .04, w: u.w + .08, h: u.h + .08 }), c.width, c.height);
      tpl._refBg = { id: `refbg-${tpl.id}`, name: tpl.name, img: c, own: true };
    }
    return tpl._refBg;
  }

  // Keep the actual paper, grain and lighting from non-photo references. The
  // quote is already removed by getClean; remove detected branding and labels
  // too so they can be drawn crisply in their proper positions later.
  function referenceSurface(tpl) {
    if (tpl._surfaceBg) return tpl._surfaceBg;
    const base = getClean(tpl), marks = [];
    const branding = refBrand(tpl);
    if (branding?.title) marks.push(branding.title.box);
    if (branding?.logo) marks.push(branding.logo.box);
    for (const label of tpl.family?.variations?.[0]?.labels || []) if (label.box) marks.push(label.box);
    tpl._surfaceBg = marks.length ? inpaint(base, marks) : base;
    return tpl._surfaceBg;
  }
  // "A new colour each day" (like a month of the same crumpled paper in olive, crimson, teal, mustard…):
  // the reference's own texture — creases, speckles, grain — laid over a new flat colour.
  function surfaceDetail(tpl, W, H) {
    const k = `${W}x${H}`;
    if (tpl._detail && tpl._detail.k === k) return tpl._detail.c;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    drawCover(x, referenceSurface(tpl), 0, 0, W, H, .5, .5);
    const img = x.getImageData(0, 0, W, H), d = img.data;
    let mean = 0;
    for (let i = 0; i < d.length; i += 4) mean += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    mean /= d.length / 4;
    for (let i = 0; i < d.length; i += 4) {
      const v = clampN(128 + (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2] - mean) * 1.1, 0, 255);
      d[i] = d[i + 1] = d[i + 2] = v;
    }
    x.putImageData(img, 0, 0);
    tpl._detail = { k, c };
    return c;
  }
  // One day's background: the reference's texture turned/flipped/zoomed so its creases fall elsewhere,
  // over the day's colour — sometimes a soft shift into a related second colour — with light from a
  // different side each day. Same kind of surface every day, never the same picture twice.
  function drawTintedSurface(ctx, tpl, t, W, H) {
    const hex = typeof t === 'string' ? t : t.hex, k = typeof t === 'string' ? 0 : t.look || 0;
    const rnd = (i) => { const x = Math.sin((k + 1) * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    ctx.save();
    if (k % 3 === 1) { // a soft shift into a related colour
      const [h, sat, l] = toHsl(hexRgb(hex)), a = rnd(1) * Math.PI * 2, r = Math.hypot(W, H) / 2;
      const g = ctx.createLinearGradient(W / 2 - Math.cos(a) * r, H / 2 - Math.sin(a) * r, W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
      g.addColorStop(0, hex); g.addColorStop(1, toHex(hslToRgb([(h + (rnd(2) < .5 ? -28 : 28) + 360) % 360, Math.min(1, sat * 1.05), Math.max(.08, l - .06)])));
      ctx.fillStyle = g;
    } else ctx.fillStyle = hex;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'overlay';
    const z = k ? 1 + rnd(3) * .45 : 1, fx = k && rnd(4) < .5 ? -1 : 1, fy = k && rnd(5) < .5 ? -1 : 1;
    ctx.save(); ctx.translate(W / 2 + (rnd(7) - .5) * W * (z - 1) * .9, H / 2 + (rnd(8) - .5) * H * (z - 1) * .9); // never past an edge
    ctx.scale(fx * z, fy * z);
    if (k && W === H && rnd(6) < .5) ctx.rotate(Math.PI / 2);
    ctx.drawImage(surfaceDetail(tpl, W, H), -W / 2, -H / 2); ctx.restore();
    if (k) { // light from a new side each day: a soft glow there, a little shade opposite
      const a = rnd(9) * Math.PI * 2, R = Math.hypot(W, H) * .75, lx = W / 2 + Math.cos(a) * W * .45, ly = H / 2 + Math.sin(a) * H * .45;
      ctx.globalCompositeOperation = 'soft-light';
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R);
      g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  // The reference's average colour and whether it is one flat colour with a texture (paper, card, fabric).
  function surfaceTone(tpl) {
    if (tpl._tone) return tpl._tone;
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.filter = 'blur(1px)'; x.drawImage(referenceSurface(tpl), 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data, n = d.length / 4, m = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) m[j] += d[i + j] / n;
    let sd = 0;
    for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) sd += (d[i + j] - m[j]) ** 2 / (n * 3);
    let cx = 0, cy = 0, ws = 0, sat = 0; // how much the colours agree on one hue (a wall in light and shadow does)
    for (let i = 0; i < d.length; i += 4) { const [h, sa] = toHsl([d[i], d[i + 1], d[i + 2]]); cx += Math.cos(h * Math.PI / 180) * sa; cy += Math.sin(h * Math.PI / 180) * sa; ws += sa; sat += sa / n; }
    const oneHue = sat < .12 || Math.hypot(cx, cy) / Math.max(1e-6, ws) > .9;
    // light-to-dark range at a coarse scale: paper with creases ≈ 5-10, a wall with soft shadows ≈ 25-80, a photo more
    const c2 = document.createElement('canvas'); c2.width = c2.height = 16;
    const x2 = c2.getContext('2d', { willReadFrequently: true }); x2.filter = 'blur(1px)'; x2.drawImage(referenceSurface(tpl), 0, 0, 16, 16);
    const d2 = x2.getImageData(0, 0, 16, 16).data, L = [];
    for (let i = 0; i < d2.length; i += 4) L.push(.299 * d2[i] + .587 * d2[i + 1] + .114 * d2[i + 2]);
    L.sort((p, q) => p - q);
    const range = L[230] - L[25], flat = range < 16 && Math.sqrt(sd) < 16;
    return (tpl._tone = { hex: toHex(m), flat, light: relLum(m) > .4, wall: !flat && range >= 18 && range <= 95 && oneHue && sat < .45 && relLum(m) > .12 });
  }
  // A wide set of rich, muted colours (white text reads on every dark one) and soft pastels for light
  // references. Each month: colours never used in past posts, in a new order, far from the days around them.
  const TINTS_DARK = ['#7b2d43', '#1f5c5b', '#b0612e', '#3b4a7a', '#4d5e3a', '#8c3b2f', '#5b3a6e', '#a17a1f', '#2f4858', '#6e3b2e',
    '#2d6a4f', '#9e4a5a', '#41546b', '#7a6a2e', '#335c67', '#8a5a44', '#4b3b5c', '#a3542b', '#25455e', '#6b4f3a', '#3e6259', '#8f3f55',
    '#56607a', '#7d4e2d', '#2e3f4f', '#9b6b3c', '#5d6b45', '#6a2c3a', '#3f6f8a', '#80577a', '#9b2b30', '#2e5638', '#a8892b', '#4a6f70',
    '#556b86', '#7d8f70', '#5e3553', '#9a4f35', '#2b3a57', '#664633', '#94606a', '#3c3f42', '#2d6772', '#4f6a2c', '#6d2232', '#3f3f78',
    '#8f5a2e', '#244a44', '#7a5a78', '#66673f'];
  const TINTS_LIGHT = ['#f3e3d3', '#dfe9dc', '#dde6f0', '#efdcdf', '#e6e0f0', '#f1e8c9', '#d9ebe8', '#ecdcc8', '#e3e8d2', '#f0dde8',
    '#d8e2ea', '#efe6dc', '#dfeedf', '#e9e2d3', '#f2e0d6', '#e2e6ee', '#f4ead8', '#e4dceb', '#dcebf0', '#efe0cf', '#e7efe2', '#f2dfe3',
    '#e0e4d6', '#ece4f2', '#f1e6e0', '#dbe6e0'];
  const rgbDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // The month's colours, planned once: day 1 the reference's own; then colours no past post used, each far
  // from the 3 days before it, in an order that changes with the month's sheet.
  function planTints(tpl, N, seedText = '') {
    const tone = surfaceTone(tpl);
    return planColours(tone.light ? TINTS_LIGHT : TINTS_DARK, tone.hex, N, seedText, 45);
  }
  function planColours(set, ownHex, N, seedText = '', ownGap = 45) {
    const own = hexRgb(ownHex);
    let seed = [...seedText].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const past = (archive.prints || []).map((p) => { const m = [0, 0, 0]; for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) m[j] += p.c[i * 3 + j] / 16; return m; });
    let pool = set.filter((h) => rgbDist(hexRgb(h), own) > ownGap);
    const fresh = pool.filter((h) => !past.some((m) => rgbDist(hexRgb(h), m) < 28)); // never a colour a past month used
    if (fresh.length >= Math.min(N, pool.length) * .6) pool = fresh;
    pool = pool.map((h) => [rnd(), h]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const plan = [null], used = new Map();
    for (let n = 1; n < N + 8; n++) { // (a few spare colours for "try another")
      const recent = plan.slice(-3).map((h) => (h ? hexRgb(h) : own));
      let best = null, bestScore = -1;
      for (const h of pool) {
        const score = Math.min(...recent.map((r) => rgbDist(hexRgb(h), r))) - (used.get(h) || 0) * 400;
        if (score > bestScore) { best = h; bestScore = score; }
      }
      plan.push(best); used.set(best, (used.get(best) || 0) + 1);
    }
    return plan;
  }
  // ---- New backgrounds generated from the reference --------------------------
  // The reference's colours (sky, ground, accent) drive painted scenes — clouds,
  // misty hills, window light, leaf shadows… — in several colour moods. The top
  // stays calm for the header + whisper; detail sits lower, like the reference.
  const hslToRgb = ([h, s, l]) => {
    h = (((h % 360) + 360) % 360) / 360;
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p); };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
  };
  const towardHue = (h, target, keep = .12) => target + ((((h - target) % 360) + 540) % 360 - 180) * keep; // near the target hue, keeps a little of the original
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;
  const lighten = (c, t) => mix(c, [255, 255, 255], t), darken = (c, t) => mix(c, [0, 0, 0], t);

  const SOFT_SKY = { top: [128, 158, 196], mid: [176, 182, 192], bottom: [150, 140, 132], accent: [226, 168, 170] };
  function patPalette(pat) {
    if (pat.ref) return refPalette(pat.ref);
    if (pat.palImg) return refPalette(pat.palImg);
    return SOFT_SKY;
  }
  function refPalette(tpl) {
    if (tpl._rpal) return tpl._rpal;
    const { d, GW, GH, N } = makeGrid(tpl.erase && tpl.erase.length ? getClean(tpl) : tpl.img, 48);
    const avg = (y0, y1) => {
      const s = [0, 0, 0];
      let n = 0;
      for (let y = Math.floor(y0 * GH); y < Math.ceil(y1 * GH); y++) for (let x = 0; x < GW; x++) { const i = (y * GW + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; }
      return s.map((v) => v / n);
    };
    const sat = [];
    for (let i = 0; i < N; i++) { const c = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], [, s, l] = toHsl(c); if (l > .15 && l < .9) sat.push({ c, s }); }
    sat.sort((a, b) => b.s - a.s);
    const top = sat.slice(0, Math.max(1, Math.round(sat.length * .08)));
    const mid = avg(0, 1);
    let accent = top.length ? top.reduce((s, p) => s.map((v, k) => v + p.c[k] / top.length), [0, 0, 0]) : null;
    if (!accent || top[0].s < .2) accent = hslToRgb([toHsl(mid)[0] + 40, .45, .62]);
    tpl._rpal = { top: avg(0, .35), mid, bottom: avg(.6, 1), accent };
    return tpl._rpal;
  }

  // Colour moods: the reference's own colours, then shifted versions of them.
  const BG_MOODS = [
    { id: 'ref', name: 'Reference colours', f: (c) => c },
    { id: 'golden', name: 'Golden hour', f: ([h, s, l]) => [towardHue(h, 38, 0), Math.min(.72, s * .6 + .3), l * .92 + .06] },
    { id: 'dusk', name: 'Dusk', f: ([h, s, l]) => [towardHue(h, 332, 0), Math.min(.55, s * .6 + .18), l * .86] },
    { id: 'mist', name: 'Mist', f: ([h, s, l]) => [h, s * .35, Math.min(.92, l * .6 + .4)] },
    { id: 'twilight', name: 'Twilight', f: ([h, s, l]) => [towardHue(h, 226, 0), Math.min(.6, s * .7 + .2), l * .55] },
  ];
  const shiftPal = (P, mood) => Object.fromEntries(Object.entries(P).map(([k, c]) => [k, hslToRgb(mood.f(toHsl(c)))]));

  function blurLayer(W, H, px, draw) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    draw(c.getContext('2d'));
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const ox = o.getContext('2d'); ox.filter = `blur(${Math.max(1, px)}px)`; ox.drawImage(c, 0, 0);
    return o;
  }
  function vFill(x, W, H, stops, y0 = 0, y1 = H) {
    const g = x.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([t, c]) => g.addColorStop(t, css(c)));
    x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0);
  }
  function ridgePath(x, W, H, y0, amp, ph, ph2) {
    x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W + 1; px += W / 80) x.lineTo(px, y0 - amp * (.6 * Math.sin(px / W * 3.1 + ph) + .4 * Math.sin(px / W * 7.7 + ph2)));
    x.lineTo(W, H); x.closePath();
  }
  function petalsOn(c, W, H, P, rnd, n, alpha) {
    for (let i = 0; i < n; i++) {
      const px = W * (.3 + rnd() * .75), py = H * (.42 + rnd() * .6), r = W * (.01 + rnd() * .02);
      c.save(); c.translate(px, py); c.rotate(rnd() * Math.PI);
      c.fillStyle = css(lighten(P.accent, .15 + rnd() * .35), alpha * (.6 + rnd() * .4));
      c.beginPath(); c.ellipse(0, 0, r, r * .55, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }

  // Smooth fractal noise (value noise, several octaves) — gives natural shapes.
  function makeNoise(seed) {
    const hash = (x, y) => {
      let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1013904223)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const sm = (t) => t * t * (3 - 2 * t);
    const n2 = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    return (x, y, oct = 5) => {
      let s = 0, amp = .5, f = 1, norm = 0;
      for (let i = 0; i < oct; i++) { s += amp * n2(x * f + i * 17.3, y * f + i * 9.1); norm += amp; amp *= .5; f *= 2; }
      return s / norm;
    };
  }
  const smooth01 = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };

  // Paint fn(u, v) → [r, g, b] on a smaller grid, then scale up smoothly.
  function paintField(W, H, k, fn) {
    const w = Math.ceil(W / k), h = Math.ceil(H / k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d'), id = cx.createImageData(w, h), p = id.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const col = fn(x / (w - 1), y / (h - 1)), i = (y * w + x) * 4;
      p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255;
    }
    cx.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(c, 0, 0, W, H);
    return o;
  }

  // Sky with real-looking clouds: lit tops, shaded undersides, lighter horizon.
  function skyField(W, H, P, N, { coverage = .5, horizon = 1, sun = .5 } = {}) {
    const zen = mix(P.top, darken(P.top, .2), .4), hor = lighten(P.top, .55);
    const lit = lighten(mix(P.top, P.accent, .15), .9), shadow = mix(darken(P.top, .12), [190, 192, 200], .45);
    return paintField(W, H, 3, (u, v) => {
      const vv = v / horizon;
      let sky = mix(zen, hor, Math.pow(Math.min(1, vv), 1.4));
      const glow = Math.exp(-((u - sun) ** 2 * 6 + (vv - .95) ** 2 * 10));
      sky = mix(sky, lighten(P.accent, .7), glow * .35);
      if (vv > 1.02) return sky;
      const sx = u * 2.4, sy = vv * 6.5;
      const d = N(sx, sy, 6) - (1 - vv) * .05 * (1 - coverage);
      const a = smooth01((d - (.62 - coverage * .2)) / .16);
      if (a <= 0) return sky;
      const d2 = N(sx + .02, sy - .18, 6);
      const l = clamp01(.55 + (d - d2) * 5);
      return mix(sky, mix(shadow, lit, l), a * .95);
    });
  }

  // Plaster wall with fine texture and gentle light fall-off.
  function plasterWall(W, H, wall, N) {
    return paintField(W, H, 2, (u, v) => {
      const t = (N(u * 14, v * 14, 4) - .5) * .14 + (N(u * 70, v * 70, 2) - .5) * .07;
      const fall = .06 - .14 * Math.hypot(u - .65, v - .35);
      return wall.map((c) => c * (1 + t + fall));
    });
  }
  const wallTone = (P) => { const [h, s, l] = toHsl(mix(P.mid, P.bottom, .3)); return hslToRgb([h, Math.min(.35, s), Math.min(.78, Math.max(.5, l))]); };
  // Light through a window: a sharp core plus a wide soft edge (penumbra).
  function lightPatch(W, H, draw) {
    const core = blurLayer(W, H, W * .005, draw), soft = blurLayer(W, H, W * .03, draw);
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const x = o.getContext('2d'); x.globalAlpha = .55; x.drawImage(soft, 0, 0); x.globalAlpha = .7; x.drawImage(core, 0, 0);
    return o;
  }

  const BG_KINDS = [
    { id: 'clouds', name: 'Cloudy sky', base: 9, draw(x, W, H, P, rnd) {
      x.drawImage(skyField(W, H, P, makeNoise((rnd() * 1e6) | 0), { coverage: .45 + rnd() * .2, sun: .2 + rnd() * .6 }), 0, 0);
    } },
    { id: 'hills', name: 'Misty hills', base: 9, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0);
      x.drawImage(skyField(W, H, P, N, { coverage: .3, horizon: .66, sun: .25 + rnd() * .5 }), 0, 0);
      const hor = lighten(P.top, .55), far = mix(hor, darken(P.bottom, .3), .3), near = darken(mix(P.bottom, P.mid, .3), .45);
      for (let L = 0; L < 5; L++) {
        const t = L / 4, base = H * (.6 + L * .075), amp = H * (.05 + .025 * L);
        x.beginPath(); x.moveTo(0, H);
        for (let px = 0; px <= W + 2; px += W / 300) {
          const r = (N(px / W * 2.2 + L * 7, L * 3.1, 5) - .5) * 2 * amp + (N(px / W * 70, L * 5.3, 2) - .5) * H * .012 * t; // ridge + tree line
          x.lineTo(px, base - r);
        }
        x.lineTo(W, H); x.closePath();
        const g = x.createLinearGradient(0, base - amp, 0, H);
        g.addColorStop(0, css(mix(far, near, t))); g.addColorStop(1, css(darken(mix(far, near, t), .15)));
        x.fillStyle = g; x.fill();
        const fy = base + H * .02, fog = x.createLinearGradient(0, fy - H * .05, 0, fy + H * .07); // fog in the valley
        fog.addColorStop(0, css(hor, 0)); fog.addColorStop(.5, css(hor, .45 - t * .25)); fog.addColorStop(1, css(hor, 0));
        x.fillStyle = fog; x.fillRect(0, fy - H * .05, W, H * .12);
      }
    } },
    { id: 'window', name: 'Window light', base: 9, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0), wall = wallTone(P);
      x.drawImage(plasterWall(W, H, wall, N), 0, 0);
      const sk = -.5 - rnd() * .4, ox = W * (.35 + rnd() * .3), oy = H * (.28 + rnd() * .12), pw = W * (.2 + rnd() * .06), ph = H * .26;
      const patch = lightPatch(W, H, (c) => {
        c.setTransform(1, .12, sk, 1, ox, oy);
        c.fillStyle = '#fff';
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.fillRect(i * (pw + W * .02), j * (ph + W * .02), pw, ph); // window panes
      });
      x.globalCompositeOperation = 'soft-light'; x.drawImage(patch, 0, 0);
      x.globalCompositeOperation = 'screen'; x.globalAlpha = .35;
      x.drawImage(tintCanvas(patch, css(lighten(mix(wall, [255, 214, 160], .5), .3))), 0, 0);
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    } },
    { id: 'leaves', name: 'Leaf shadows', base: 8, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0), wall = wallTone(P);
      x.drawImage(plasterWall(W, H, lighten(wall, .1), N), 0, 0);
      const g = x.createRadialGradient(W * .8, H * .2, 0, W * .8, H * .2, W);
      g.addColorStop(0, 'rgba(255,236,200,.3)'); g.addColorStop(1, 'rgba(255,236,200,0)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const shadow = lightPatch(W, H, (c) => {
        c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineWidth = W * .005;
        for (let b = 0; b < 3; b++) {
          let px = W * (.6 + rnd() * .45), py = H * 1.03, a = -Math.PI / 2 - .3 - rnd() * .6;
          for (let s = 0; s < 18 && py > H * .45; s++) {
            const st = W * (.035 + rnd() * .02), nx = px + Math.cos(a) * st, ny = py + Math.sin(a) * st;
            c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
            for (const side of [-1, 1]) {
              const len = W * (.035 + rnd() * .035);
              c.save(); c.translate(nx, ny); c.rotate(a + side * (.8 + rnd() * .4));
              c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .28, len, 0); c.quadraticCurveTo(len * .5, len * .28, 0, 0); c.fill(); c.restore();
            }
            px = nx; py = ny; a += (rnd() - .5) * .3;
          }
        }
      });
      x.globalCompositeOperation = 'multiply'; x.globalAlpha = .5; x.drawImage(tintCanvas(shadow, css(darken(wall, .55))), 0, 0);
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    } },
    { id: 'lake', name: 'Still lake', base: 8, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0), hy = Math.round(H * (.6 + rnd() * .06));
      const sky = skyField(W, H, P, N, { coverage: .4 + rnd() * .15, horizon: hy / H, sun: .3 + rnd() * .4 });
      x.drawImage(sky, 0, 0);
      const shore = darken(mix(P.bottom, P.mid, .4), .4);
      x.beginPath(); x.moveTo(0, hy + 1);
      for (let px = 0; px <= W + 2; px += W / 300) x.lineTo(px, hy - H * (.004 + .03 * N(px / W * 3, 1.7, 4) ** 2 * 2) - (N(px / W * 80, 2.2, 2) - .5) * H * .006);
      x.lineTo(W, hy + 1); x.closePath();
      x.fillStyle = css(mix(shore, lighten(P.top, .5), .35)); x.fill();
      for (let y = hy; y < H; y += 2) { // reflection, rippling more towards the viewer
        const k = (y - hy) / (H - hy), src = Math.max(0, hy - (y - hy) * .9 - 2);
        const off = (N(y / H * 40, 4.4, 3) - .5) * W * .03 * k;
        x.drawImage(sky, 0, src, W, 2, off, y, W, 2);
      }
      const wg = x.createLinearGradient(0, hy, 0, H);
      wg.addColorStop(0, css(darken(P.top, .1), .15)); wg.addColorStop(1, css(darken(P.top, .45), .55));
      x.fillStyle = wg; x.fillRect(0, hy, W, H - hy);
      for (let i = 0; i < 140; i++) {
        const y = hy + Math.pow(rnd(), 1.5) * (H - hy);
        x.fillStyle = `rgba(255,255,255,${.04 + rnd() * .1})`;
        x.fillRect(rnd() * W, y, W * (.03 + rnd() * .2), Math.max(1, W * .0013 * (1 + (y - hy) / (H - hy))));
      }
    } },
    { id: 'lights', name: 'Soft lights', base: 7, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0);
      const a = darken(P.bottom, .55), b = darken(P.accent, .35), c2 = darken(P.top, .4);
      x.drawImage(blurLayer(W, H, W * .02, (c) => c.drawImage(paintField(W, H, 8, (u, v) => { const n = N(u * 2.5, v * 2.5, 4), m = N(u * 2 + 9, v * 2, 3); return mix(mix(c2, a, v * .8), b, smooth01((n - .45) * 4) * .6 + m * .2); }), 0, 0)), 0, 0);
      x.globalCompositeOperation = 'screen';
      for (const [blur, n, rmin, rmax] of [[W * .006, 16, .05, .1], [W * .002, 26, .015, .05]]) {
        x.drawImage(blurLayer(W, H, blur, (c) => {
          for (let i = 0; i < n; i++) {
            const r = W * (rmin + rnd() * (rmax - rmin)), cx = rnd() * W, cy = H * (.35 + rnd() * .65);
            const col = lighten(rnd() < .6 ? P.accent : [255, 214, 150], .35), al = .12 + rnd() * .22;
            const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
            g.addColorStop(0, css(col, al * .6)); g.addColorStop(.85, css(col, al)); g.addColorStop(.97, css(lighten(col, .3), al * 1.5)); g.addColorStop(1, css(col, 0));
            c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
          }
        }), 0, 0);
      }
      x.globalCompositeOperation = 'source-over';
    } },
    { id: 'petals', name: 'Falling petals', base: 7, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0);
      const g1 = lighten(P.mid, .35), g2 = mix(P.bottom, [120, 150, 100], .35), g3 = lighten(P.accent, .3);
      x.drawImage(blurLayer(W, H, W * .03, (c) => c.drawImage(paintField(W, H, 8, (u, v) => {
        const n = N(u * 3, v * 3, 4), m = N(u * 4 + 5, v * 4, 3);
        return mix(mix(g1, g2, smooth01((n - .5) * 3 + v - .45)), g3, smooth01((m - .55) * 5) * .5);
      }), 0, 0)), 0, 0);
      const petal = (c, px, py, r, col, al) => {
        c.save(); c.translate(px, py); c.rotate(rnd() * Math.PI * 2);
        const g = c.createRadialGradient(-r * .3, -r * .2, 0, 0, 0, r);
        g.addColorStop(0, css(lighten(col, .45), al)); g.addColorStop(1, css(darken(col, .08), al));
        c.fillStyle = g; c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .4, -r * .75, r * .7, -r * .55, r, 0); c.bezierCurveTo(r * .5, r * .45, -r * .5, r * .5, -r, 0); c.fill();
        c.restore();
      };
      x.drawImage(blurLayer(W, H, W * .006, (c) => { for (let i = 0; i < 22; i++) petal(c, W * (.2 + rnd() * .85), H * (.4 + rnd() * .62), W * (.02 + rnd() * .02), g3, .7); }), 0, 0);
      for (let i = 0; i < 9; i++) petal(x, W * (.4 + rnd() * .6), H * (.52 + rnd() * .5), W * (.03 + rnd() * .025), g3, .95);
    } },
    { id: 'silk', name: 'Flowing silk', base: 7, draw(x, W, H, P, rnd) {
      const N = makeNoise((rnd() * 1e6) | 0), base = mix(P.accent, P.mid, .45), f = 2.6 + rnd() * 1.2, ang = .5 + rnd() * .6;
      x.drawImage(paintField(W, H, 2, (u, v) => {
        const amp = .25 + .75 * v, w = (N(u * 1.1, v * 1.1, 2) - .5) * .9 + (N(u * 3, v * 3, 2) - .5) * .12; // long soft folds
        const ph = (u * Math.cos(ang) + v * Math.sin(ang) + w) * Math.PI * f;
        const shade = .5 + .5 * Math.cos(ph) * amp;
        const spec = Math.pow(clamp01(Math.cos(ph - .5)), 18) * .35 * amp;
        return mix(mix(darken(base, .32), lighten(base, .42), Math.pow(shade, 1.3)), [255, 255, 255], spec);
      }), 0, 0);
    } },
    { id: 'dreamy', name: 'Dreamy blur', base: 8, draw(x, W, H, P, rnd, pat, mood) {
      const own = pat.ref ? refBackground(pat.ref) : null;
      x.filter = `blur(${Math.round(W * .045)}px) saturate(1.15)`;
      drawCover(x, own ? own.img : pat.ref ? pat.ref.img : pat.palImg.img, -W * .1, -H * .1, W * 1.2, H * 1.2, .5, .7);
      x.filter = 'none';
      if (mood.id !== 'ref') { x.globalCompositeOperation = 'color'; x.fillStyle = css(P.mid, .55); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
      const sx = W * (.2 + rnd() * .6), g = x.createRadialGradient(sx, H * .7, 0, sx, H * .7, W * .5);
      g.addColorStop(0, css(lighten(P.accent, .6), .3)); g.addColorStop(1, css(P.accent, 0));
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    } },
  ];

  // Real photos (e.g. from your Drive folder) turned into extra backgrounds.
  const PHOTO_LOOKS = [
    { id: 'softfocus', name: 'Soft focus', draw(x, img, W, H, fit) {
      x.filter = `blur(${Math.round(W * .012)}px) saturate(1.1) brightness(1.04)`;
      drawCover(x, img, -W * .03, -H * .03, W * 1.06, H * 1.06, fit.ax, fit.ay);
      x.filter = 'none';
      const g = x.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, W * .8);
      g.addColorStop(0, 'rgba(255,248,235,.22)'); g.addColorStop(1, 'rgba(255,248,235,0)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    } },
    { id: 'golden', name: 'Golden light', draw(x, img, W, H, fit) {
      x.filter = 'saturate(1.05) sepia(.22) brightness(1.03)';
      drawCover(x, img, 0, 0, W, H, fit.ax, fit.ay);
      x.filter = 'none';
      const g = x.createRadialGradient(W * .85, H * .08, 0, W * .85, H * .08, W * 1.1); // low sun from the corner
      g.addColorStop(0, 'rgba(255,200,120,.55)'); g.addColorStop(.4, 'rgba(255,170,90,.2)'); g.addColorStop(1, 'rgba(255,150,80,0)');
      x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,170,90,.35)'; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
    } },
    { id: 'twilight', name: 'Twilight', draw(x, img, W, H, fit) {
      x.filter = 'saturate(.85) brightness(.82) contrast(1.05)';
      drawCover(x, img, 0, 0, W, H, fit.ax, fit.ay);
      x.filter = 'none';
      x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(70,90,170,.6)'; x.fillRect(0, 0, W, H);
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(40,50,110,.35)'); g.addColorStop(.7, 'rgba(230,140,150,.15)'); g.addColorStop(1, 'rgba(40,40,80,.2)');
      x.globalCompositeOperation = 'source-over'; x.fillStyle = g; x.fillRect(0, 0, W, H);
    } },
  ];
  function photoLook(pat, im, look, W, H) {
    const key = `ph-${pat.id}-${im.id}-${look.id}-${W}x${H}${im.body ? '-p' : ''}`;
    pat._gen = pat._gen || {};
    if (pat._gen[key]) return pat._gen[key];
    const fit = patternFit(im, pat, W, H);
    let cv = null;
    const out = { id: key, name: `${im.name} · ${look.name}`, gen: true, photoLook: true, kind: im.id, mood: look.id, base: fit.score - 1.5, inkDark: '#3a332d', src: im, fit, cw: W, ch: H };
    Object.defineProperty(out, 'img', { get() {
      if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; look.draw(cv.getContext('2d'), im.img, W, H, fit); }
      return cv;
    } });
    pat._gen[key] = out;
    return out;
  }

  // One generated background (painted only when first used).
  function genBackground(pat, kind, mood, W, H) {
    const key = `gen-${pat.id}-${kind.id}-${mood.id}-${W}x${H}`;
    pat._gen = pat._gen || {};
    if (pat._gen[key]) return pat._gen[key];
    const P = shiftPal(patPalette(pat), mood);
    const [h, s] = toHsl(P.mid);
    let cv = null;
    const im = { id: key, name: `${kind.name} · ${mood.name}`, gen: true, kind: kind.id, mood: mood.id, base: kind.base + (mood.id === 'ref' ? 1 : 0), inkDark: toHex(hslToRgb([h, Math.min(.45, s), .2])) };
    Object.defineProperty(im, 'img', { get() {
      if (cv) return cv;
      cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const x = cv.getContext('2d');
      let seed = [...key].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      kind.draw(x, W, H, P, rnd, pat, mood);
      const v = x.createRadialGradient(W / 2, H * .45, W * .3, W / 2, H * .5, W * .95); // soft vignette
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.18)');
      x.fillStyle = v; x.fillRect(0, 0, W, H);
      return cv;
    } });
    pat._gen[key] = im;
    return im;
  }

  async function renderPattern({ pat, im, theme, v, text, W, H, logo, brand, edits = null }) {
    const quoteEdit = edits && edits.quote || {};
    if (quoteEdit.font) await loadFontFamily(quoteEdit.font);
    const pf = fontEdit(PATTERN_FONTS[v.f % PATTERN_FONTS.length], quoteEdit);
    const tone = PATTERN_TONES[v.c % PATTERN_TONES.length];
    await Promise.all([document.fonts.load(richFont(pf, false, 40)), document.fonts.load(richFont(pf, true, 40)), document.fonts.load('400 20px Poppins')]);
    const words = parseWhisper(text);
    const opts = emphasisOptions(words);
    const emph = opts[Math.floor(v.a / 2) % opts.length];
    let align = v.a % 2 ? (pat.align === 'center' ? 'left' : 'justify') : pat.align;
    if (typeof v.align === 'string') align = v.align;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = patGeom(pat, W, H);
    const own = !!im.own;
    g.textY = Math.max(g.textY, headerBottom(W, pat.ref) + W * .035); // whisper starts below the fixed header
    g.textX += clampN(quoteEdit.dx || 0, -.35, .35) * W;
    g.textY += clampN(quoteEdit.dy || 0, -.35, .35) * H;
    if (quoteEdit.align) align = quoteEdit.align;

    // 1. photo, softened to the matte look of the reference
    ctx.fillStyle = '#6f6a66'; ctx.fillRect(0, 0, W, H);
    if (own) {
      ctx.drawImage(im.img, 0, 0, W, H);
    } else {
      const painted = theme || im.gen; // generated backgrounds keep their own colours
      const fit = painted ? { ax: .5, ay: .5 } : patternFit(im, pat, W, H);
      ctx.filter = painted ? 'none' : tone.filter;
      drawCover(ctx, im.img, 0, 0, W, H, fit.ax, fit.ay);
      ctx.filter = 'none';
      if (!painted) {
        if (tone.tint) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = tone.tint; ctx.fillRect(0, 0, W, H); }
        ctx.globalCompositeOperation = 'lighten'; ctx.fillStyle = 'rgb(30,30,36)'; ctx.fillRect(0, 0, W, H); // lifted blacks
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    // 1b. keep the whisper off people: use the emptier column if the full width is busy
    const fit0 = own || theme || im.gen ? { ax: .5, ay: .5 } : patternFit(im, pat, W, H);
    const avoid = own || theme ? [] : avoidRects(im, 0, 0, W, H, fit0.ax, fit0.ay, W);
    if (!own && !theme && (!im.gen || avoid.length)) {
      const sg = sceneGrid(c), h = g.textMaxH * .8;
      sg.avoid = avoid;
      const opts2 = [
        { x: g.textX, w: g.textW, bias: .8 },
        { x: W * .07, w: W * .43, bias: 1 },
        { x: W * .5, w: W * .43, bias: 1 },
      ].map((o) => ({ ...o, cost: zoneCost(sg, { x: o.x, y: g.textY, w: o.w, h }, W, H) * o.bias }));
      const best = opts2.reduce((a, b) => (b.cost < a.cost ? b : a));
      g.textX = best.x; g.textW = best.w;
    }
    let textBottom = null; // set when the whisper had to move beside the person
    if (avoid.length && touches({ x: g.textX, y: g.textY, w: g.textW, h: g.textMaxH }, avoid)) {
      const hb = { x: g.header.x - W * .02, y: 0, w: g.header.w + W * .04, h: g.header.y + g.header.h + W * .02 };
      const nb = relocateText({ x: g.textX, y: g.textY, w: g.textW, h: g.textMaxH }, avoid, [hb], W, H);
      if (nb) { g.textX = nb.x; g.textY = nb.y; g.textW = nb.w; g.textMaxH = nb.h; textBottom = nb.maxBottom; }
    }

    // 2. readable text: light ink with a gentle shade, or dark ink on very bright areas
    const zone = { x: Math.max(0, g.textX - W * .03), y: Math.max(0, g.header.y - W * .02), w: Math.min(W, g.textW + W * .06), h: 0 };
    zone.h = Math.min(H - zone.y, g.textY + g.textMaxH * .7 - zone.y);
    const zl = regionLum(c, zone);
    let ink = '#ffffff', shadow = true;
    if (theme) { ink = theme.ink; shadow = relLum(hexRgb(theme.ink)) > .5; } else if (!own && zl > (im.gen && !im.photoLook ? 168 : 200)) { ink = im.inkDark || '#3a332d'; shadow = false; } else if (!own && zl > 130) {
      const a = Math.min(.5, (zl - 120) / 190), end = zone.y + zone.h + W * .2;
      const gr = ctx.createLinearGradient(0, 0, 0, end);
      gr.addColorStop(0, `rgba(16,20,28,${a})`); gr.addColorStop(.6, `rgba(16,20,28,${a * .75})`); gr.addColorStop(1, 'rgba(16,20,28,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, end);
    }
    { const pk = pickedInk(quoteEdit, c, zone); if (pk) ink = pk; }
    const inkLight = relLum(hexRgb(ink)) > .5;

    // 3. folded-paper texture: laid over the finished idea (foldPrint), the reference's own folds

    // 5. whisper, key phrase in bold italic
    const lh = 1.22;
    const maxSize = Math.round(Math.min(W * .066, Math.max(W * .044, pat.lineH * W * pat.aspect)) * clampN(quoteEdit.size || 1, .6, 1.5));
    let L = layoutRich(ctx, words, emph, pf, g.textW, g.textMaxH, maxSize, Math.round(W * .032), lh);
    let tw = g.textW;
    if (!L.fits && textBottom != null) L = layoutRich(ctx, words, emph, pf, tw, textBottom - g.textY, maxSize, Math.round(W * .02), lh); // stay beside the person: smaller text instead of wider
    else if (!L.fits) { tw = W - 2 * g.textX; L = layoutRich(ctx, words, emph, pf, tw, g.textMaxH * 1.5, maxSize, Math.round(W * .026), lh); }
    ctx.fillStyle = ink;
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = W * .008; ctx.shadowOffsetY = W * .0012; }
    drawRich(ctx, L, g.textX, g.textY, tw, align, pf, lh);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    // 4. header: the fixed header is added to every idea afterwards (stampHeader), clear of him
    return withAvoid(await toJpeg(c), avoid, { x: g.textX, y: g.textY, w: tw, h: L.lines.length * L.size * lh });
  }

  // ---------------------------------------------------------------------------
  // AI style matching: Claude reads the reference (server.js → design-spec.js) and
  // returns its design as a spec — photo area & filters, overlays, shapes, whisper
  // box & typography, header, labels. renderSpec() re-draws that design on any photo.
  // ---------------------------------------------------------------------------
  async function analyzeStyle(tpl, instructions = '', avoid = []) {
    const img = tpl.img, iw = img.naturalWidth, ih = img.naturalHeight;
    const k = Math.min(1, 1568 / Math.max(iw, ih));
    const c = document.createElement('canvas'); c.width = Math.round(iw * k); c.height = Math.round(ih * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const image = c.toDataURL('image/jpeg', .9).split(',')[1];
    const res = await fetch('/api/design-spec', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image, mediaType: 'image/jpeg', instructions, avoid }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.family || !(data.family.variations || []).length) throw new Error(data.error || `Server answered ${res.status}`);
    return data.family;
  }
  // Realistic backgrounds for the scenes the AI suggested: free CC0 photos (Openverse).
  // The AI then looks at all candidates next to the template and keeps the ones a designer would use.
  const thumbB64 = (img, max) => {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/jpeg', .8).split(',')[1], mediaType: 'image/jpeg' };
  };
  // Tiny fingerprint of a photo (8×8 brightness pattern) to spot the same picture under another id.
  function photoHash(img) {
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data, g = [];
    for (let i = 0; i < 64; i++) g.push(d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
    const m = g.reduce((a, b) => a + b, 0) / 64;
    return g.map((v) => (v > m ? 1 : 0));
  }
  const sameHash = (a, b) => a && b && a.reduce((n, v, i) => n + (v !== b[i]), 0) <= 6;

  // more = true: the next page of results for every scene, added to the photos already found.
  // month = { scenes }: a whole month needs many photos — these scenes (each on its next page), a lower
  // bar (anything the AI finds usable, not only its favourites) and more photos per scene.
  // One photo search. When the free search has used up its searches, state.photoLimited is set so
  // the app can say so instead of quietly reusing the same photos.
  async function searchPhotos(q, page) {
    if (state.photoLimited && Date.now() - state.photoLimited < 15 * 60e3) return []; // try again after 15 minutes
    const d = await (await fetch(`/api/photos?q=${encodeURIComponent(q)}&page=${page}`)).json();
    state.photoLimited = d.limited ? Date.now() : 0;
    return d.photos || [];
  }
  async function findScenePhotos(tpl, more = false, month = null) {
    const fam = tpl.family;
    if (!fam.variations.some((x) => x.uses_photo)) { tpl.stock = []; return 0; }
    const ref = fam.variations.find((x) => x.uses_photo);
    const [W, H] = $('#sizeSelect').value.split('x').map(Number);
    const scenes = month ? month.scenes.map((query) => ({ query })) : (fam.scenes || []).slice(0, 10), cands = [];
    tpl.photoPage = more ? (tpl.photoPage || 1) + 1 : 1;
    tpl.seenStock = more && tpl.seenStock ? tpl.seenStock : new Set();
    if (!more || !tpl.pageOf) tpl.pageOf = new Map(); // the results page each scene is on
    const known = () => [...(more ? tpl.stock || [] : []), ...state.images, ...cands.map((c) => c.im)];
    let done = 0;
    await pool(scenes, 5, async (sc) => {
      try {
        const page = tpl.pageOf.has(sc.query) ? tpl.pageOf.get(sc.query) + 1 : more && !month ? tpl.photoPage : 1;
        tpl.pageOf.set(sc.query, page);
        if (page > 12) return;
        const photos = await searchPhotos(sc.query, page);
        for (const ph of photos.filter((p) => !tpl.seenStock.has(p.id)).slice(0, month ? 6 : 4)) {
          tpl.seenStock.add(ph.id);
          try {
            const full = await loadImage(`/api/photo?id=${encodeURIComponent(ph.id)}`);
            if (Math.min(full.naturalWidth, full.naturalHeight) < 600) continue;
            const k = Math.min(1, 1800 / Math.max(full.naturalWidth, full.naturalHeight)); // keep memory low
            const img = document.createElement('canvas'); img.width = Math.round(full.naturalWidth * k); img.height = Math.round(full.naturalHeight * k);
            img.getContext('2d').drawImage(full, 0, 0, img.width, img.height);
            const im = { id: `stock-${ph.id}`, name: sc.query, img, stock: true, credit: ph.creator, hash: photoHash(img) };
            if (known().some((k) => sameHash(k.hash || (k.img && (k.hash = photoHash(k.img))), im.hash))) continue; // same picture again
            if (month && usedBefore(im)) continue; // published in a past month
            cands.push({ im, scene: sc.query, cost: specCrops(im, ref, W, H)[0].cost, score: 5 });
          } catch { /* skip this photo */ }
        }
      } catch { /* skip this scene */ }
      if (state.templates.includes(tpl)) setStatus(`Finding realistic backgrounds… ${++done} / ${scenes.length} scenes`);
    });
    let rated = false;
    if (cands.length) {
      if (state.templates.includes(tpl)) setStatus(`AI is choosing the best of ${cands.length} backgrounds…`);
      try {
        const res = await fetch('/api/rate-photos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ template: thumbB64(tpl.img, 512), photos: cands.map((c) => thumbB64(c.im.img, 320)) }) });
        const data = await res.json();
        if (res.ok && Array.isArray(data.ratings)) {
          for (const r of data.ratings) { const c = cands[Math.round(r.photo) - 1]; if (c) { c.score = clampN(r.score, 0, 10); c.reason = r.reason; } }
          rated = true;
        }
      } catch { /* keep the calm-space check only */ }
    }
    const rank = (c) => c.score * 3 - c.cost / 10;
    let keep = cands.filter((c) => (rated ? c.score >= (month ? 4 : 6) : c.cost < (month ? 60 : 40))).sort((a, b) => rank(b) - rank(a));
    if (month) console.info(`Month backgrounds: ${cands.length} found, ${keep.length} kept`, cands.map((c) => `${c.scene}: ${c.score}`));
    if (keep.length < 10) keep = keep.concat(cands.filter((c) => !keep.includes(c) && (rated ? c.score >= 4 : c.cost < 60)).sort((a, b) => rank(b) - rank(a)).slice(0, 10 - keep.length)); // top up with the next best
    const perScene = {};
    const picked = keep.filter((c) => (perScene[c.scene] = (perScene[c.scene] || 0) + 1) <= (month ? 4 : 2)).map((c) => Object.assign(c.im, { aiScore: c.score }));
    tpl.stock = more ? [...(tpl.stock || []), ...picked] : picked;
    tpl.stockRated = rated;
    return picked.length;
  }

  // No reference: realistic nature photos (free CC0) in the series look — soft light, calm space,
  // a gentle film grain — like frosted flowers, peaks above clouds, sunflowers at sunset.
  const NATURE_SCENES = ['flowers frosted glass', 'mountain peak above clouds', 'sunflower field sunset', 'sunset field sun flare',
    'misty lake morning', 'foggy forest sunrise', 'golden wheat field', 'cherry blossom branch', 'calm sea dawn', 'dew drops flower',
    'lotus pond', 'clouds mountains', 'lavender field sunset', 'soft pink roses', 'meadow golden hour', 'snowy mountains morning',
    'sunrise over hills', 'pastel sky clouds', 'misty valley', 'white flowers soft light',
    'white tulip petals close up', 'pink flower petals', 'daisy flowers meadow', 'sea sunset waves'];
  state.nature = { text: '', stock: [], round: 0, seen: new Set(), scenes: NATURE_SCENES };
  // Scenes that express the whisper's meaning come first, then calm nature in general.
  const MEANING_SCENES = [
    [/light|lamp|awake|dawn|enlighten|bright|shine|illumin|hope|new|begin/i, ['sunrise golden light', 'sun rays through trees', 'sunrise over hills']],
    [/peace|still|calm|quiet|silen|rest|tranquil|serene|meditat/i, ['still lake reflection', 'misty lake morning', 'calm sea dawn']],
    [/love|heart|devot|compassion|kind|grace|gentle|tender/i, ['soft pink roses', 'flowers frosted glass', 'cherry blossom branch']],
    [/path|journey|walk|way|road|step|seek|search|goal|destin/i, ['forest path morning', 'country road sunset', 'mountain trail']],
    [/soul|self|eternal|infinite|vast|truth|divine|god|supreme|liberat|moksha|free/i, ['mountain peak above clouds', 'sky above clouds', 'starry night sky']],
    [/grow|bloom|flower|blossom|patience|seed|nurtur/i, ['lotus flower pond', 'flower bud dew', 'sunflower field sunset']],
    [/surrender|let go|flow|river|accept|change|time|moment|impermanen/i, ['gentle river flow', 'waterfall long exposure', 'autumn leaves water']],
    [/strength|courage|steady|firm|faith|trust|strong/i, ['mountain sunrise', 'old tree sunrise', 'rock sea waves']],
    [/joy|happy|bliss|smile|gratitude|thank|celebrat/i, ['sunflower field sunset', 'meadow golden hour', 'wildflowers sunshine']],
    [/dark|pain|sorrow|suffer|fear|storm|difficult/i, ['sun through storm clouds', 'light after rain', 'rainbow over hills']],
  ];
  const scenesFor = (text) => { const out = []; for (const [re, sc] of MEANING_SCENES) if (re.test(text)) out.push(...sc); return [...new Set([...out, ...NATURE_SCENES])]; };
  function filmLook(img) { // soft fade + fine grain, like analogue film
    const x = img.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, img.width, img.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const g = (Math.random() - .5) * 26;
      for (let k = 0; k < 3; k++) a[i + k] = Math.max(0, Math.min(255, 14 + a[i + k] * .93 + g));
    }
    x.putImageData(d, 0, 0);
  }
  async function findNaturePhotos() {
    const N = state.nature, round = N.round++, per = 10, all = N.scenes;
    const scenes = Array.from({ length: per }, (_, i) => all[(round * per + i) % all.length]);
    const page = 1 + Math.floor((round * per) / all.length);
    if (page > 8) return 0;
    const cands = [];
    const known = () => [...N.stock, ...state.images, ...cands.map((c) => c.im)];
    let done = 0;
    await pool(scenes, 5, async (q) => {
      try {
        const photos = await searchPhotos(q, page);
        for (const ph of photos.filter((p) => !N.seen.has(p.id)).slice(0, 4)) {
          N.seen.add(ph.id);
          try {
            const full = await loadImage(`/api/photo?id=${encodeURIComponent(ph.id)}`);
            if (Math.min(full.naturalWidth, full.naturalHeight) < 600) continue;
            const k = Math.min(1, 1600 / Math.max(full.naturalWidth, full.naturalHeight));
            const img = document.createElement('canvas'); img.width = Math.round(full.naturalWidth * k); img.height = Math.round(full.naturalHeight * k);
            img.getContext('2d').drawImage(full, 0, 0, img.width, img.height);
            const im = { id: `nature-${ph.id}`, name: q, img, stock: true, nature: true, credit: ph.creator, hash: photoHash(img) };
            if (known().some((o) => sameHash(o.hash || (o.img && (o.hash = photoHash(o.img))), im.hash))) continue; // same picture again
            cands.push({ im, scene: q, score: 5 });
          } catch { /* skip this photo */ }
        }
      } catch { /* skip this scene */ }
      setStatus(`Finding realistic nature backgrounds… ${++done} / ${scenes.length} scenes`);
    });
    let rated = false;
    if (cands.length) {
      setStatus(`AI is choosing the best of ${cands.length} nature photos…`);
      try {
        const res = await fetch('/api/rate-photos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ whisper: N.text, photos: cands.map((c) => thumbB64(c.im.img, 320)) }), signal: AbortSignal.timeout(60000) }); // a busy AI never holds up the ideas
        const data = await res.json();
        if (res.ok && Array.isArray(data.ratings)) {
          for (const r of data.ratings) { const c = cands[Math.round(r.photo) - 1]; if (c) c.score = clampN(r.score, 0, 10); }
          rated = true;
        }
      } catch { /* keep them all */ }
    }
    let keep = cands.filter((c) => !rated || c.score >= 6);
    if (rated && keep.length < 10) keep = keep.concat(cands.filter((c) => !keep.includes(c) && c.score >= 4.5).sort((a, b) => b.score - a.score).slice(0, 10 - keep.length)); // top up with the next best
    const perScene = {};
    const picked = keep.sort((a, b) => b.score - a.score).filter((c) => (perScene[c.scene] = (perScene[c.scene] || 0) + 1) <= 3)
      .map((c) => { filmLook(c.im.img); return Object.assign(c.im, { aiScore: c.score }); });
    N.stock.push(...picked);
    return picked.length;
  }


  // Photo designs are always full-bleed and clean: no photo cropped into a circle, arch, card or band,
  // no blur, no milky white washes, light tints, soft white orbs or light panels over the photo — the photo
  // shows in its own clear colours. Only the template's own framing (design 1) is kept.
  function fullBleedPhotos(family) {
    const master = family.variations[0];
    const light = (h) => /^#[0-9a-f]{6}$/i.test(h || '') && relLum(hexRgb(h)) > .35;
    family.variations.forEach((v, i) => {
      if (!v.uses_photo || !v.photo) return;
      const keepFrame = i === 0 && master.photo.shape !== 'rect';
      const ph = { ...v.photo, blur: 0, brightness: clampN(v.photo.brightness || 1, .9, 1.05), contrast: clampN(v.photo.contrast || 1, 1, 1.15), sepia: Math.min(clampN(v.photo.sepia || 0, 0, 1), .1) };
      if (light(ph.tint_color) || ['screen', 'normal', 'soft-light'].includes(ph.tint_blend) && ph.tint_opacity > .15) ph.tint_opacity = light(ph.tint_color) ? 0 : Math.min(ph.tint_opacity || 0, .15);
      v.photo = keepFrame ? ph : { ...ph, area: { x: 0, y: 0, w: 1, h: 1 }, shape: 'rect', corner_radius: 0, border_width: 0 };
      v.overlays = (v.overlays || []).filter((o) => !light(o.color)).map((o) => ({ ...o, opacity: Math.min(clampN(o.opacity, 0, 1), .4) }));
      v.shapes = (v.shapes || []).filter((x) => !['soft-orb', 'circle', 'rect'].includes(x.type));
      if (v.whisper_style && light(v.whisper_style.panel_color)) v.whisper_style = { ...v.whisper_style, panel_opacity: 0 };
    });
    return family;
  }

  // ---- "Light and shadow on a wall" months -----------------------------------
  // A plain wall in a soft colour with the shadow of palm fronds, a leafy branch, big leaves, window
  // blinds or a window frame falling across one side; the whisper sits in the clear light on the other.
  // Painted fresh every day — so never a background a past month used.
  const WALLS = ['#efd6c2', '#f2f0ec', '#e2e5e8', '#cdbfb2', '#ecc9b8', '#d2b190', '#e9dcc8', '#d9dfd0', '#dfd9e4', '#e3b49b',
    '#a7856b', '#ddd6cb', '#f4ecdc', '#e7cfcb', '#d6e0e3', '#c9b79c', '#e8d9b5', '#bfc8c0', '#b99782', '#f1e3d3', '#e6d3e0',
    '#d3cbbd', '#efe2cf', '#cfd8d6', '#e9c7a8', '#9c8a7b'];
  const SHADOW_KINDS = ['palm', 'branch', 'bigleaf', 'blinds', 'window', 'branchwindow'];
  function planShadows(tpl, N, seedText = '') {
    const cols = planColours(WALLS, surfaceTone(tpl).hex, N, seedText, 0);
    let seed = [...seedText].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 11);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const kinds = SHADOW_KINDS.map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    // the shadow comes in from the left or right (never across the whisper), the whisper sits higher or lower
    return cols.map((hex, n) => ({ shadow: true, hex: hex || cols[1], kind: kinds[n % kinds.length], side: (n + (n / 4 | 0)) % 2 ? 'right' : 'left', at: [.24, .34, .44][(n * 2 + (n / 3 | 0)) % 3], look: n }));
  }
  // Fine plaster grain (painted, so no trace of the reference's own shadows), centred on mid-grey.
  function wallGrain(tpl, W, H) {
    const k = `${W}x${H}`;
    if (wallGrain.cache && wallGrain.cache.k === k) return wallGrain.cache.c;
    const n = document.createElement('canvas'); n.width = W; n.height = H;
    const x = n.getContext('2d'), img = x.createImageData(W, H), d = img.data;
    let a = 987654321; // mulberry32: no visible weave in the grain
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - .5) * 60; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const cx = c.getContext('2d'); cx.filter = `blur(${Math.max(.6, W / 1500)}px)`; cx.drawImage(n, 0, 0);
    wallGrain.cache = { k, c };
    return c;
  }
  const SHADOW_PAD = .12; // the mask reaches past the edges so its blur never leaves a light border
  function shadowMask(W, H, kind, side, rnd) {
    const P = Math.round(W * SHADOW_PAD), c = document.createElement('canvas'); c.width = W + 2 * P; c.height = H + 2 * P;
    const x = c.getContext('2d'); x.translate(P, P); x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineCap = 'round';
    // where the plant grows in from: the shadow side
    const from = { left: [-.08, .25 + rnd() * .5], right: [1.08, .25 + rnd() * .5], top: [.2 + rnd() * .6, -.08], bottom: [.2 + rnd() * .6, 1.08] }[side];
    const toward = { left: 0, right: Math.PI, top: Math.PI / 2, bottom: -Math.PI / 2 }[side];
    const leaf = (px, py, ang, len, wid) => {
      x.save(); x.translate(px, py); x.rotate(ang);
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * .25, -wid, len * .7, -wid * .9, len, 0); x.bezierCurveTo(len * .7, wid * .9, len * .25, wid, 0, 0); x.fill(); x.restore();
    };
    const stem = (n, stepK, width, leafFn, start = from, dir = toward + (rnd() - .5) * 1.0, curve = (rnd() - .5) * .12) => {
      let px = start[0] * W, py = start[1] * H, a = dir;
      x.lineWidth = W * width;
      for (let s = 0; s < n; s++) {
        const st = W * stepK * (.85 + rnd() * .3), nx = px + Math.cos(a) * st, ny = py + Math.sin(a) * st;
        x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
        leafFn(nx, ny, a, s, n);
        px = nx; py = ny; a += curve + (rnd() - .5) * .08;
      }
    };
    if (kind === 'palm') { // long fronds: a curving rib with many long, slim leaflets swept forward
      for (let f = 0; f < 1 + (rnd() * 2 | 0); f++) {
        const st = [from[0] + (rnd() - .5) * .15, from[1] + (rnd() - .5) * .4];
        stem(24, .034, .004, (nx, ny, a, s, n) => {
          const len = W * .26 * Math.sin(Math.PI * (s + 2) / (n + 3));
          for (const sd of [-1, 1]) leaf(nx, ny, a + sd * (.62 + rnd() * .1), len, W * .007);
        }, st);
      }
    } else if (kind === 'branch') { // leafy branches (olive / eucalyptus)
      for (let b = 0; b < 3 + (rnd() * 2 | 0); b++) {
        const st = [from[0] + (rnd() - .5) * .1, from[1] + (rnd() - .5) * .45];
        stem(13, .055, .005, (nx, ny, a) => { for (const sd of [-1, 1]) if (rnd() < .9) leaf(nx, ny, a + sd * (.55 + rnd() * .45), W * (.075 + rnd() * .045), W * .024); }, st);
      }
    } else if (kind === 'bigleaf') { // a few big, tall leaves on long stems (like a peace lily)
      for (let b = 0; b < 5 + (rnd() * 3 | 0); b++) {
        const px = (from[0] + (rnd() - .5) * .3) * W, py = (from[1] + (rnd() - .5) * .45) * H, a = toward + (rnd() - .5) * 1.2, len = W * (.38 + rnd() * .25);
        x.lineWidth = W * .007; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len * .5, py + Math.sin(a) * len * .5); x.stroke();
        leaf(px + Math.cos(a) * len * .45, py + Math.sin(a) * len * .45, a + (rnd() - .5) * .5, len * .6, W * (.06 + rnd() * .04));
      }
    } else if (kind === 'blinds' || kind === 'window' || kind === 'branchwindow') {
      // light through an opening onto a shaded wall: shade everything, then cut out the lit shape
      x.globalAlpha = .55; x.fillRect(-P, -P, W + 2 * P, H + 2 * P); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out';
      const sk = (side === 'left' ? 1 : -1) * (.35 + rnd() * .35), ox = side === 'left' ? W * .05 : side === 'right' ? W * .45 : W * .2, oy = side === 'top' ? H * .02 : H * (.15 + rnd() * .2);
      x.transform(1, .1 * Math.sign(sk), sk, 1, ox, oy);
      if (kind === 'blinds') { const sw = H * (.018 + rnd() * .012); for (let i = 0; i < 16; i++) x.fillRect(0, i * sw * 2.1, W * .55, sw); }
      else { const pw = W * (.2 + rnd() * .05), ph = H * (.26 + rnd() * .06), g = W * .022; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.fillRect(i * (pw + g), j * (ph + g), pw, ph); }
      x.setTransform(1, 0, 0, 1, P, P); x.globalCompositeOperation = 'source-over';
      if (kind === 'branchwindow') stem(12, .055, .005, (nx, ny, a) => { for (const sd of [-1, 1]) if (rnd() < .85) leaf(nx, ny, a + sd * (.6 + rnd() * .4), W * (.07 + rnd() * .04), W * .022); });
    }
    return c;
  }
  function drawShadowWall(ctx, tpl, d, W, H) {
    const look = d.look || 0, rnd = (() => { let sd = (look + 1) * 2654435761 >>> 0; return () => ((sd = (sd * 1103515245 + 12345) >>> 0) / 4294967296); })();
    const wall = hexRgb(d.hex);
    ctx.save();
    ctx.fillStyle = d.hex; ctx.fillRect(0, 0, W, H);
    // daylight from the open side, a little dimmer toward the shadow side
    const lit = { left: [W, H * .2], right: [0, H * .2], top: [W * .5, H], bottom: [W * .5, 0] }[d.side] || [W * .8, H * .2];
    const g = ctx.createRadialGradient(lit[0], lit[1], 0, lit[0], lit[1], Math.hypot(W, H) * .95);
    g.addColorStop(0, 'rgba(255,248,236,.22)'); g.addColorStop(.6, 'rgba(255,248,236,0)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    try { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .4; ctx.drawImage(wallGrain(tpl, W, H), 0, 0); } catch {}
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the shadow: a soft penumbra plus a firmer core, in a deeper warm shade of the wall
    const mask = shadowMask(W, H, d.kind, d.side, rnd), soft = W * (d.kind === 'palm' ? .004 + rnd() * .004 : d.kind === 'branch' || d.kind === 'bigleaf' ? .006 + rnd() * .008 : .008 + rnd() * .014);
    const layer = (blur, a) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const P = Math.round(W * SHADOW_PAD); x.filter = `blur(${blur}px)`; x.drawImage(mask, -P, -P); x.filter = 'none';
      x.globalCompositeOperation = 'source-in'; x.fillStyle = toHex(mix(wall, [70, 50, 40], .55)); x.fillRect(0, 0, W, H);
      ctx.globalAlpha = a; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(c, 0, 0);
    };
    layer(soft * 2.4, .38); layer(soft * .8, .42);
    ctx.restore();
  }
  // Where the whisper goes on a shadow-wall day: in the clear light, away from the shadow.
  function shadowSpec(spec, t) {
    const ws = shadowLayout(spec.whisper, t.side, t.at), dark = relLum(hexRgb(t.hex)) < .3;
    const ink = /^#[0-9a-f]{6}$/i.test(ws.style.color || '') ? ws.style.color : '#3b2f2a';
    const color = dark ? '#ffffff' : contrast(hexRgb(ink), hexRgb(t.hex)) >= 4 ? ink : '#3b2f2a';
    return { ...spec, uses_photo: false, overlays: [], shapes: [], labels: [], whisper: { ...ws, style: { ...ws.style, color } }, _surface: true, _tint: t };
  }
  function shadowLayout(ws, side, at = .3) {
    const box = side === 'left' ? { x: .42, y: at, w: .48, h: .36 } : side === 'right' ? { x: .09, y: at, w: .48, h: .36 }
      : side === 'top' ? { x: .14, y: .52, w: .72, h: .3 } : { x: .14, y: .22, w: .72, h: .3 };
    return { ...ws, box, align: side === 'left' ? 'right' : side === 'right' ? 'left' : 'center', vertical: 'middle', panel_opacity: 0, shadow: false };
  }

  // ---- "Colour blur" months -----------------------------------------------------
  // A soft, out-of-focus field of colour with heavy film grain (the December look): sweeping painterly
  // swashes, drifting blobs, a light flare, long-exposure bands. New colours and a new shape every day,
  // painted fresh, so never a background from a past month. The reference's own text layout is kept.
  const BLUR_PALETTES = [
    ['#7a3b2a', '#c4714f', '#e8c3a8', '#b9b6b8'], ['#e9b8c9', '#f6e3d8', '#b8c8e8', '#fbf3ec'], ['#8d9a6a', '#d9c7a0', '#f1e6d2', '#c4a1b8'],
    ['#2e3a5c', '#8a7fb0', '#e7b7a3', '#f4dcc8'], ['#d96a3b', '#f2a66b', '#f8dcc1', '#a5594a'], ['#b7d3cf', '#eae2d6', '#f5c9b3', '#8fb0ad'],
    ['#6b2d3c', '#c06c78', '#f0c4c0', '#e8dfd8'], ['#c9b8e8', '#f3e8f2', '#f7d3c3', '#a593cf'], ['#405a48', '#93a98b', '#e6dcc3', '#c2a07a'],
    ['#f4d06f', '#f8ead0', '#e89b7b', '#fff8ea'], ['#1f2a2e', '#5b6d6f', '#c9a27a', '#e8d2b6'], ['#a7c7e7', '#f1e9df', '#e9b4a8', '#d7e3ef'],
    ['#8a4f7d', '#d89bb5', '#f6d9d2', '#5e4a7a'], ['#c2a083', '#efe2d2', '#9fb3a8', '#e4c9b2'], ['#e07a5f', '#f2cc8f', '#f4f1de', '#81b29a'],
    ['#3d405b', '#b07d8c', '#f0c6b4', '#e9e3dc'], ['#9e6b4a', '#d6a77a', '#f3e1c7', '#6e7f8f'], ['#d8e2dc', '#ffe5d9', '#ffcad4', '#f4acb7'],
    ['#264653', '#2a9d8f', '#e9c46a', '#f4e3c8'], ['#b5838d', '#e5989b', '#ffcdb2', '#ffe8d6'], ['#6d597a', '#b56576', '#eaac8b', '#f6e0d0'],
    ['#cfd6e4', '#f2efe9', '#e8c7c0', '#9aa8c2'], ['#7f5539', '#b08968', '#e6ccb2', '#ede0d4'], ['#5a7d9a', '#a8c0d4', '#f3dfc8', '#e2a68f'],
    ['#efd3a8', '#f9efe1', '#d4a5a5', '#c7b9a3'], ['#4a3f6b', '#9d7bb0', '#f2b5a0', '#f7e6da'], ['#a3b18a', '#dad7cd', '#f1d6c1', '#588157'],
    ['#c1666b', '#e4b4a8', '#f4ebe1', '#7a8b99'], ['#e6c07b', '#f3e3c3', '#b9a7c9', '#f8f1e6'], ['#355070', '#6d597a', '#e56b6f', '#eaac8b'],
    ['#d4c1ec', '#f7eef0', '#bfe1e5', '#ecd2c4'], ['#8c5e58', '#c99d8f', '#eadbd2', '#b7b2a8'],
  ];
  const BLUR_STYLES = ['swash', 'mesh', 'flare', 'bands', 'drift'];
  function planBlurs(tpl, N, seedText = '') {
    let own = '#000000';
    try { own = surfaceTone(tpl).hex; } catch {}
    const order = planColours(BLUR_PALETTES.map((x) => x[0]), own, N, seedText, 0); // past posts' colours left out, neighbours far apart
    let seed = [...seedText].reduce((a, ch) => (a * 43 + ch.charCodeAt(0)) >>> 0, 17);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const styles = BLUR_STYLES.map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return order.map((h, n) => {
      const p = (BLUR_PALETTES.find((x) => x[0] === h) || BLUR_PALETTES[n % BLUR_PALETTES.length]).slice();
      if (n % 3 === 1) p.reverse(); // the light end leads on some days, the deep end on others
      return { blur: true, palette: p, style: styles[n % styles.length], look: n };
    });
  }
  function drawBlurField(ctx, d, W, H) {
    if (d.glow) return drawGlowField(ctx, d, W, H); // a February-style glow
    let sd = (d.look + 7) * 2654435761 >>> 0;
    const rnd = () => ((sd = (sd * 1103515245 + 12345) >>> 0) / 4294967296);
    const S = 180, sc = document.createElement('canvas'); sc.width = sc.height = S; // painted small, blurred, then enlarged: perfectly smooth
    const x = sc.getContext('2d'), [a, b, c, e] = d.palette;
    const blob = (cx, cy, r, col, al = 1) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(0, 0, S, S); };
    const flip = rnd() < .5, ang = (flip ? -1 : 1) * (.75 + rnd() * .5);
    x.fillStyle = a; x.fillRect(0, 0, S, S);
    x.filter = `blur(${S * .06}px)`;
    if (d.style === 'swash') { // long painterly strokes sweeping across on a diagonal
      x.save(); x.translate(S / 2, S / 2); x.rotate(ang);
      const cols = [b, c, e, c, b];
      let y = -S * (.15 + rnd() * .2);
      for (const col of cols) { const h = S * (.08 + rnd() * .14); x.globalAlpha = .6 + rnd() * .35; x.fillStyle = col; x.fillRect(-S, y, S * 2, h); y += h * (.6 + rnd() * .6); }
      x.restore(); x.globalAlpha = 1;
    } else if (d.style === 'mesh') { // drifting blobs of colour
      x.filter = 'none';
      for (const [col, al] of [[b, .95], [c, .9], [e, .8], [b, .5], [c, .6]]) blob(S * rnd(), S * rnd(), S * (.3 + rnd() * .35), col, al);
    } else if (d.style === 'flare') { // light pouring in from one corner, the deep colour in the other
      x.filter = 'none';
      x.fillStyle = c; x.fillRect(0, 0, S, S);
      const k = (rnd() * 4) | 0, cx = k % 2 ? S : 0, cy = k > 1 ? S : 0;
      blob(S - cx, S - cy, S * (.8 + rnd() * .3), a, .95); blob(cx, cy, S * .7, e, .9); blob(S * (.3 + rnd() * .4), S * (.3 + rnd() * .4), S * .35, b, .55);
    } else if (d.style === 'bands') { // soft vertical bands, like a long exposure
      let xx = -S * .1;
      while (xx < S * 1.1) { const w = S * (.06 + rnd() * .2); x.globalAlpha = .55 + rnd() * .45; x.fillStyle = [b, c, e, a][(rnd() * 4) | 0]; x.fillRect(xx, -S * .1, w, S * 1.2); xx += w; }
      x.globalAlpha = 1;
    } else { // drift: a two-colour sweep with one soft cloud and one streak
      x.filter = 'none';
      const R = S * .75, g = x.createLinearGradient(S / 2 - Math.cos(ang) * R, S / 2 - Math.sin(ang) * R, S / 2 + Math.cos(ang) * R, S / 2 + Math.sin(ang) * R);
      g.addColorStop(0, a); g.addColorStop(.5, c); g.addColorStop(1, e); x.fillStyle = g; x.fillRect(0, 0, S, S);
      blob(S * (.2 + rnd() * .6), S * (.2 + rnd() * .6), S * .45, b, .8);
      x.filter = `blur(${S * .05}px)`; x.save(); x.translate(S / 2, S / 2); x.rotate(-ang * .7); x.globalAlpha = .55; x.fillStyle = c; x.fillRect(-S, -S * .05, S * 2, S * .12); x.restore(); x.globalAlpha = 1;
    }
    x.filter = 'none';
    const s2 = document.createElement('canvas'); s2.width = s2.height = S; const y2 = s2.getContext('2d');
    y2.filter = `blur(${S * .035}px)`; y2.drawImage(sc, -S * .1, -S * .1, S * 1.2, S * 1.2); // blur once more, edges kept full
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(s2, S * .04, S * .04, S * .92, S * .92, 0, 0, W, H);
    ctx.restore();
    filmGrain(ctx, W, H, .5 + rnd() * .15); // the reference's fine film grain (it also hides any banding)
  }
  // ---- "Gradient glow" months --------------------------------------------------
  // Bright grainy colour glows (the February look): a sun-like glow, a two-colour wash, a mottled field,
  // pastel mist, one soft orb on white, a flowing ribbon, a horizontal ellipse glow or an aurora cross —
  // new colours and shape every day. A small centred condensed serif whisper, its key phrase in a second
  // colour, and one thin line ornament (arcs, sparkle, brackets, ring, rule, waves, outline, line, dots).
  const GLOW_PALETTES = [
    ['#ff8a3d', '#ffb27a', '#fff38a', '#ffe1c7'], ['#1f6f5c', '#8fc7b0', '#dfeee6', '#f3f7f4'], ['#3b82f6', '#93c5fd', '#dbeafe', '#f5f9ff'],
    ['#d9570f', '#f08a24', '#f6c26b', '#fbe3c5'], ['#2f5fb8', '#5b8fd6', '#a9c6ee', '#e8f0fb'], ['#f6b6c8', '#b7dcf5', '#fff3b0', '#fbf3f7'],
    ['#c8102e', '#f05a28', '#ff9a6b', '#ffe0d4'], ['#7a2433', '#d8663f', '#f3a27a', '#fbe7dc'], ['#f26a3d', '#ffd0b5', '#fff4ec', '#ffffff'],
    ['#1f8a8a', '#a7d8d6', '#e7f3f2', '#f7fbfb'], ['#5b2a86', '#9b5de5', '#d1b3ff', '#efe6ff'], ['#ff2e7e', '#ff7eb3', '#ffc2d9', '#fff0f6'],
    ['#f4a3a3', '#f7c6a8', '#fde3d0', '#fff8f2'], ['#d63a5a', '#f2b544', '#fde8c4', '#f2ece4'], ['#0f5d63', '#2bb3a3', '#c7e86b', '#f2f7d8'],
    ['#ff4d2e', '#ff9f68', '#ffe3d1', '#ffffff'], ['#1c4f2f', '#3f8a54', '#cfe3c8', '#f1f6ee'], ['#e2725b', '#f7b267', '#f4e1c1', '#fffaf2'],
    ['#8a5a3b', '#c79a6b', '#ece0d1', '#f8f3ec'], ['#3a0ca3', '#4361ee', '#4cc9f0', '#e0f7ff'], ['#b5179e', '#f72585', '#ffb3d9', '#fff0fa'],
    ['#fb8500', '#ffb703', '#ffe8a3', '#fff8e1'], ['#2a9d8f', '#e9c46a', '#f4a261', '#fdf3e3'], ['#6a994e', '#a7c957', '#f2e8cf', '#fbf8ef'],
    ['#d00000', '#faa307', '#ffba08', '#fff1d6'], ['#023e8a', '#0096c7', '#90e0ef', '#eaf8fc'], ['#9d4edd', '#ff6d00', '#ffd6a5', '#fff4e6'],
    ['#b5838d', '#e5989b', '#ffcdb2', '#fff4ee'],
  ];
  const GLOW_STYLES = ['sun', 'wash', 'mottle', 'pastel', 'orb', 'ribbon', 'ellipse', 'aurora'];
  const GLOW_ORNAMENTS = ['arcs', 'sparkle', 'brackets', 'ring', 'rule', 'waves', 'outline', 'vline', 'dots', 'none'];
  // where the whisper sits (box as fractions, alignment): mostly centred, sometimes low-left, high or right
  const GLOW_SPOTS = [
    { box: { x: .14, y: .4, w: .72, h: .2 }, align: 'center' }, { box: { x: .14, y: .38, w: .72, h: .22 }, align: 'center' },
    { box: { x: .08, y: .62, w: .56, h: .2 }, align: 'left' }, { box: { x: .14, y: .26, w: .72, h: .2 }, align: 'center' },
    { box: { x: .14, y: .5, w: .72, h: .2 }, align: 'center' }, { box: { x: .4, y: .36, w: .5, h: .24 }, align: 'right' },
    { box: { x: .1, y: .4, w: .56, h: .22 }, align: 'left' },
  ];
  function planGlows(tpl, N, seedText = '') {
    let own = '#000000';
    try { own = surfaceTone(tpl).hex; } catch {}
    const order = planColours(GLOW_PALETTES.map((x) => x[0]), own, N, seedText, 0); // past posts' colours left out, neighbours far apart
    let seed = [...seedText].reduce((a, ch) => (a * 47 + ch.charCodeAt(0)) >>> 0, 23);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const shuffle = (list) => list.map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const styles = shuffle(GLOW_STYLES), orns = shuffle(GLOW_ORNAMENTS), spots = GLOW_SPOTS.map((x, k) => k);
    return order.map((h, n) => ({ blur: true, glow: true, palette: (GLOW_PALETTES.find((x) => x[0] === h) || GLOW_PALETTES[n % GLOW_PALETTES.length]).slice(),
      style: styles[n % styles.length], ornament: orns[(n * 3) % orns.length], spot: spots[(n * 5 + (n >> 2)) % spots.length], look: n }));
  }
  function drawGlowField(ctx, d, W, H) {
    let sd = (d.look + 11) * 2654435761 >>> 0;
    const rnd = () => ((sd = (sd * 1103515245 + 12345) >>> 0) / 4294967296);
    const S = 220, sc = document.createElement('canvas'); sc.width = sc.height = S;
    const x = sc.getContext('2d'), [a, b, c, e] = d.palette;
    const blob = (cx, cy, r, stops, sy = 1) => {
      x.save(); x.translate(cx, cy); x.scale(1, sy);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([o, col, al]) => g.addColorStop(o, rgba(col, al)));
      x.fillStyle = g; x.fillRect(-S * 2, -S * 2, S * 4, S * 4); x.restore();
    };
    const corner = () => [[0, 0], [S, 0], [0, S], [S, S]][(rnd() * 4) | 0];
    if (d.style === 'sun') { // a bright sun-like glow on a warm ground, deeper colour in one corner
      x.fillStyle = e; x.fillRect(0, 0, S, S);
      const [kx, ky] = corner(); blob(kx, ky, S * .8, [[0, a, 1], [1, a, 0]]);
      blob(S * (.35 + rnd() * .3), S * (.3 + rnd() * .3), S * .42, [[0, c, 1], [.55, b, .75], [1, b, 0]]);
    } else if (d.style === 'wash') { // a two-colour wash across the page
      const an = rnd() * Math.PI * 2, R = S * .75, g = x.createLinearGradient(S / 2 - Math.cos(an) * R, S / 2 - Math.sin(an) * R, S / 2 + Math.cos(an) * R, S / 2 + Math.sin(an) * R);
      g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, S, S);
      blob(S * rnd(), S * rnd(), S * .4, [[0, c, .5], [1, c, 0]]);
    } else if (d.style === 'mottle') { // one colour, softly mottled
      x.fillStyle = b; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 7; i++) blob(S * rnd(), S * rnd(), S * (.15 + rnd() * .2), [[0, i % 2 ? a : c, .55], [1, i % 2 ? a : c, 0]]);
    } else if (d.style === 'pastel') { // pastel mist
      x.fillStyle = e; x.fillRect(0, 0, S, S);
      for (const [col, r] of [[a, .5], [b, .45], [c, .4]]) blob(S * rnd(), S * rnd(), S * r, [[0, col, .85], [1, col, 0]]);
    } else if (d.style === 'orb') { // one soft orb on a light ground
      x.fillStyle = e; x.fillRect(0, 0, S, S);
      const cx = S * (.42 + rnd() * .16), cy = S * (.42 + rnd() * .16), r = S * (.36 + rnd() * .08);
      blob(cx, cy, r, [[0, c, 1], [.45, b, .95], [.8, a, .85], [1, a, 0]]);
    } else if (d.style === 'ribbon') { // a deep ribbon flowing through
      x.fillStyle = b; x.fillRect(0, 0, S, S);
      x.strokeStyle = a; x.lineWidth = S * (.28 + rnd() * .12); x.lineCap = 'round'; x.beginPath();
      const up = rnd() < .5; x.moveTo(S * (.2 + rnd() * .3), up ? -S * .1 : S * 1.1); x.bezierCurveTo(S * 1.1, S * .4, -S * .1, S * .6, S * (.5 + rnd() * .3), up ? S * 1.1 : -S * .1); x.stroke();
      blob(S * rnd(), S * rnd(), S * .3, [[0, c, .6], [1, c, 0]]);
    } else if (d.style === 'ellipse') { // a wide glow on a calm ground
      x.fillStyle = e; x.fillRect(0, 0, S, S);
      blob(S / 2, S * (.45 + rnd() * .1), S * .48, [[0, a, 1], [.35, b, .9], [.75, c, .6], [1, c, 0]], .5);
    } else { // aurora: colours meeting in a soft cross
      x.fillStyle = e; x.fillRect(0, 0, S, S);
      blob(0, 0, S * .75, [[0, a, 1], [1, a, 0]]); blob(S, S, S * .75, [[0, b, 1], [1, b, 0]]);
      blob(S, 0, S * .6, [[0, c, .9], [1, c, 0]]); blob(0, S, S * .6, [[0, b, .7], [1, b, 0]]);
    }
    const s2 = document.createElement('canvas'); s2.width = s2.height = S; const y2 = s2.getContext('2d');
    y2.filter = `blur(${S * (d.style === 'orb' || d.style === 'ellipse' ? .02 : .045)}px)`; y2.drawImage(sc, -S * .06, -S * .06, S * 1.12, S * 1.12);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(s2, S * .03, S * .03, S * .94, S * .94, 0, 0, W, H);
    ctx.restore();
    filmGrain(ctx, W, H, .62 + rnd() * .12); // the February grain
  }
  function glowSpec(spec, t) {
    const spot = GLOW_SPOTS[t.spot || 0];
    return { ...spec, uses_photo: false, overlays: [], shapes: [], labels: [], photo: { ...(spec.photo || {}), area: { x: 0, y: 0, w: 0, h: 0 } },
      // the February series' type: a condensed serif, small and centred, the key phrase in a second colour
      whisper: { ...spec.whisper, box: spot.box, align: spot.align, vertical: 'middle', line_height: 1.08, panel_opacity: 0, shadow: false, quote_marks: false,
        emphasis: 'color', emphasis_color: '#c2410c', emphasis_font_family: 'Instrument Serif', emphasis_weight: 400,
        style: { ...spec.whisper.style, font_family: 'Instrument Serif', font_weight: 400, italic: false, uppercase: false, letter_spacing: 0, size: .046 } }, _tint: t };
  }
  const GLOW_ACCENT_DARK = ['#c2410c', '#1d4ed8', '#be185d', '#b45309', '#6d28d9', '#0f766e', '#b91c1c', '#9d174d'];
  const GLOW_ACCENT_LIGHT = ['#ffd27a', '#ffb3c7', '#9ee7ff', '#d9f99d', '#ffc9a3', '#e9d5ff', '#fde68a'];
  // The second colour for the key phrase: stands apart from the field behind it and from the ink.
  function glowAccent(src, box, ink, look) {
    const set = relLum(hexRgb(ink)) > .5 ? GLOW_ACCENT_LIGHT : GLOW_ACCENT_DARK, bg = regionColour(src, box), [bh] = toHsl(bg);
    const dist = (h) => Math.abs(((toHsl(hexRgb(h))[0] - bh) % 360 + 540) % 360 - 180);
    const ok = set.filter((h) => dist(h) > 45 && contrast(hexRgb(h), bg) >= 2.6);
    const list = ok.length ? ok : set.filter((h) => contrast(hexRgb(h), bg) >= 2.6);
    return list.length ? list[look % list.length] : null;
  }
  // One thin line ornament, in the text's colour, kept off the whisper.
  function drawOrnament(ctx, kind, box, color, W, H, look) {
    if (!kind || kind === 'none') return;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = .72; ctx.lineWidth = Math.max(1.5, W * .0022); ctx.lineCap = 'round';
    const flip = look % 2 === 1;
    if (kind === 'arcs') { // concentric rings coming in from one edge
      const cx = flip ? -W * .02 : W * 1.02, cy = H * (.22 + (look % 3) * .05);
      ctx.lineWidth = Math.max(2, W * .003);
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(cx, cy, W * (.07 + i * .022), 0, Math.PI * 2); ctx.stroke(); }
    } else if (kind === 'sparkle') { // a four-point star in a corner
      const cx = flip ? W * .2 : W * .8, cy = H * .8, r = W * .075;
      ctx.beginPath(); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + Math.cos(an + Math.PI / 4) * r * .08, cy + Math.sin(an + Math.PI / 4) * r * .08, cx + Math.cos(an) * r, cy + Math.sin(an) * r); }
      ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.quadraticCurveTo(cx, cy, cx, cy - r); ctx.quadraticCurveTo(cx, cy, cx + r, cy); ctx.quadraticCurveTo(cx, cy, cx, cy + r); ctx.quadraticCurveTo(cx, cy, cx - r, cy); ctx.stroke();
    } else if (kind === 'brackets') { // corner marks framing the whisper
      const m = W * .07, x0 = Math.max(W * .05, box.x - m), y0 = Math.max(H * .16, box.y - m * 1.4), x1 = Math.min(W * .95, box.x + box.w + m), y1 = Math.min(H * .86, box.y + box.h + m * 1.4), k = W * .025;
      for (const [px, py, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { ctx.beginPath(); ctx.moveTo(px, py + dy * k); ctx.lineTo(px, py); ctx.lineTo(px + dx * k, py); ctx.stroke(); }
    } else if (kind === 'ring') { // a tilted ellipse around the whisper
      ctx.beginPath(); ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w * .7, Math.max(box.h * 1.7, W * .15), flip ? .16 : -.16, 0, Math.PI * 2); ctx.stroke();
    } else if (kind === 'rule') { // a short rule with end ticks under the whisper
      const y = Math.min(H * .86, box.y + box.h + W * .06), w = W * .22, cx = box.x + box.w / 2, t = W * .006;
      ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx + w, y); ctx.moveTo(cx - w, y - t); ctx.lineTo(cx - w, y + t); ctx.moveTo(cx + w, y - t); ctx.lineTo(cx + w, y + t); ctx.stroke();
    } else if (kind === 'waves') { // three small waves below and to the side
      const x0 = flip ? box.x : box.x + box.w - W * .1, y0 = Math.min(H * .84, box.y + box.h + W * .05);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 20; k++) { const px = x0 + k / 20 * W * .1, py = y0 + i * W * .016 + Math.sin(k / 20 * Math.PI * 4) * W * .004; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
    } else if (kind === 'outline') { // a rounded outline running off one edge
      const w = W * .28, h = H * .2, x = flip ? -W * .14 : W - w + W * .14, y = H * (.12 + (look % 3) * .2);
      ctx.beginPath(); ctx.roundRect(x, y, w, h, W * .05); ctx.stroke();
    } else if (kind === 'vline') { // a thin vertical line near one side
      const x = flip ? W * .07 : W * .93; ctx.beginPath(); ctx.moveTo(x, H * .3); ctx.lineTo(x, H * .74); ctx.stroke();
    } else if (kind === 'dots') { // a dotted quarter-circle in a corner
      const cx = flip ? W : 0, cy = flip ? H : 0, r = W * .14;
      for (let i = 0; i <= 16; i++) { const an = (flip ? Math.PI : 0) + i / 16 * Math.PI / 2; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r, W * .0028, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  // A colour-blur day: the reference's own layout on a new field; the text colour is chosen from the field.
  function blurSpec(spec, t) {
    return { ...spec, uses_photo: false, overlays: [], shapes: [], labels: [], photo: { ...(spec.photo || {}), area: { x: 0, y: 0, w: 0, h: 0 } },
      // the December series' type: a light geometric sans in italic
      whisper: { ...spec.whisper, panel_opacity: 0, shadow: false, quote_marks: false, emphasis: 'none',
        style: { ...spec.whisper.style, font_family: 'Poppins', font_weight: 300, italic: true, uppercase: false, letter_spacing: 0 } }, _tint: t };
  }
  // Text on a blur: a deep shade of the colour behind it on light fields, white on deep ones.
  function blurInk(src, box) {
    const bg = regionColour(src, box), [h, s] = toHsl(bg), white = [255, 255, 255];
    let deep = [42, 29, 26];
    for (let l = .26; l > .05; l -= .04) { deep = hslToRgb([h, Math.min(.55, Math.max(.3, s)), l]).map(Math.round); if (contrast(deep, bg) >= 4.5) break; }
    // judged against the lightest and darkest parts behind the text, not just their average:
    // the reference's deep tone on light fields, white on deep and mid-tone ones
    const st = lumStats(src, box), lo = [st.lo, st.lo, st.lo], hi = [st.hi, st.hi, st.hi];
    const dW = contrast(deep, lo), wW = contrast(white, hi);
    return { ink: wW > dW * 1.1 ? '#ffffff' : toHex(deep), score: Math.max(dW, wW) };
  }

  // ---- "Notes card" months ------------------------------------------------------
  // A cream phone-Notes card in the middle ("< Notes", undo/redo, share, more) with the whisper selected:
  // each line on a yellow highlight bar between two selection handles. Behind it a soft gradient that is
  // new every day — sweeps, orbs, mesh blobs, a fade into a deep colour, blurred streaks, dark glows — with grain.
  const CARD_SCHEMES = [
    ['#ff7a5c', '#ffa27a', '#ffc98e'], ['#f6b8d1', '#a9d8f5', '#fde7a6'], ['#ff8a3d', '#ffb36b', '#ffe2b8'], ['#f04a3a', '#ff8f6b', '#fbefe6'],
    ['#f9d6c8', '#fbe9df', '#f4b6a2'], ['#fff6db', '#f7e26b', '#fffaf0'], ['#8fa8b8', '#e9c8b0', '#c7d4dc'], ['#0d1f5c', '#4a5ea8', '#f6f2ea'],
    ['#ff7b00', '#ffb35c', '#fff3e6'], ['#2f5a2e', '#7fae6a', '#d9e8c4'], ['#2a1a1a', '#6b3a34', '#b0776b'], ['#0f4c6b', '#5a9fb0', '#efe9e1'],
    ['#b9a6f5', '#e4dcff', '#8b6ff0'], ['#f3d5dc', '#e8b8c6', '#fbf1f3'], ['#a8e6cf', '#5cc6c0', '#effaf6'], ['#5b2a86', '#f08a4b', '#ffcf9e'],
    ['#9cc9ef', '#dbeaf7', '#fdf6e9'], ['#c8643c', '#e8b48a', '#f7e7d4'], ['#0f6b4f', '#9bd35a', '#eef8dc'], ['#7a1f3d', '#d9707f', '#f6dde2'],
    ['#1f3fb8', '#38b6d8', '#e9f6fb'], ['#a68a1f', '#d7c46a', '#f5efcf'], ['#d98f8f', '#f2c2a8', '#fbeee6'], ['#2b2b30', '#c9852b', '#f1c27d'],
  ];
  const CARD_STYLES = ['sweep', 'orb', 'mesh', 'fade', 'streak', 'glow'];
  function planCards(N, seedText = '') {
    const order = planColours(CARD_SCHEMES.map((x) => x[0]), '#000000', N, seedText, 0); // a new order each month; colours past posts used are left out
    let seed = [...seedText].reduce((a, ch) => (a * 37 + ch.charCodeAt(0)) >>> 0, 5);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const styles = CARD_STYLES.map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return order.map((h, n) => ({ card: true, scheme: CARD_SCHEMES.find((x) => x[0] === h) || CARD_SCHEMES[n % CARD_SCHEMES.length], style: styles[n % styles.length], look: n }));
  }
  function drawCardBackground(ctx, d, W, H) {
    let sd = (d.look + 3) * 2654435761 >>> 0;
    const rnd = () => ((sd = (sd * 1103515245 + 12345) >>> 0) / 4294967296);
    const [a, b, c] = d.scheme, blob = (x, y, r, col, al = 1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    ctx.save();
    if (d.style === 'sweep') {
      const an = rnd() * Math.PI * 2, R = Math.hypot(W, H) / 2, g = ctx.createLinearGradient(W / 2 - Math.cos(an) * R, H / 2 - Math.sin(an) * R, W / 2 + Math.cos(an) * R, H / 2 + Math.sin(an) * R);
      g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (d.style === 'orb') {
      ctx.fillStyle = c; ctx.fillRect(0, 0, W, H);
      blob(W * (.3 + rnd() * .4), H * (.3 + rnd() * .4), W * (.55 + rnd() * .2), a, .95); blob(W * rnd(), H * rnd(), W * .45, b, .6);
    } else if (d.style === 'mesh') {
      ctx.fillStyle = c; ctx.fillRect(0, 0, W, H);
      for (const [col, al] of [[a, .9], [b, .85], [a, .5], [b, .6]]) blob(W * rnd(), H * rnd(), W * (.4 + rnd() * .35), col, al);
    } else if (d.style === 'fade') { // a light top fading into a deep colour (or the other way round)
      const down = rnd() < .65, g = ctx.createLinearGradient(0, down ? 0 : H, 0, down ? H : 0);
      g.addColorStop(0, c); g.addColorStop(.38, c); g.addColorStop(.62, b); g.addColorStop(1, a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (d.style === 'streak') { // soft vertical streaks, like a long-exposure blur
      const st = document.createElement('canvas'); st.width = 40; st.height = 1; const sx = st.getContext('2d');
      for (let i = 0; i < 40; i++) { sx.fillStyle = [a, b, c][(rnd() * 3) | 0]; sx.fillRect(i, 0, 1, 1); }
      ctx.imageSmoothingEnabled = true; ctx.filter = `blur(${W * .025}px)`; ctx.drawImage(st, -W * .08, -H * .08, W * 1.16, H * 1.16); ctx.filter = 'none';
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(c, .35)); g.addColorStop(1, rgba(a, .25)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else { // glow: a deep ground with light rising from one side
      ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
      blob(W * (.2 + rnd() * .6), H * (.85 + rnd() * .3), W * .85, b, .9); blob(W * rnd(), H * (1 + rnd() * .2), W * .45, c, .5);
    }
    ctx.restore();
    filmGrain(ctx, W, H, .35 + rnd() * .3);
  }
  // The card, sized like the reference's (60% of the width, centred), grown to fit the whisper.
  async function drawNotesDay(ctx, d, text, W, H, q = {}) {
    drawCardBackground(ctx, d, W, H);
    const YEL = '#f2c200', BAR = 'rgba(247,226,140,.78)', CARD = '#fffbf6';
    const INK = /^#[0-9a-f]{6}$/i.test(q.color || '') ? q.color : '#3d2b1f';
    const cx = W * .2, cw = W * .6, colX = W * .257, colW = W * .493;
    if (q.font) await loadFontFamily(q.font);
    const FACE = `${q.italic === 'italic' ? 'italic ' : ''}${q.weight || 400}`, FAM = `"${q.font || 'Lora'}"`, SC = clampN(q.size || 1, .6, 1.5); // the editor's font choice
    await Promise.all([document.fonts.load(`${FACE} 40px ${FAM}`), document.fonts.load('400 40px Inter')]).catch(() => {});
    const words = text.replace(/\*/g, '').replace(/\s+/g, ' ').trim().split(' ');
    let f = W * .031 * SC, lines = [];
    for (; f > W * .019 * SC; f *= .94) {
      ctx.font = `${FACE} ${f}px ${FAM}`;
      lines = []; let cur = '';
      for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > colW * .94 && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur);
      if (lines.length <= 7) break;
    }
    const pitch = f * 1.36, barH = f * 1.16, textH = lines.length * pitch - (pitch - barH);
    // the reference's card is 0.454 of the width tall; a long whisper makes it taller, a short one sits centred in it
    const ch = Math.max(W * .454, W * .151 + textH + W * .094), cy = (H - ch) / 2, area0 = W * .1, top0 = area0 + (ch - area0 - W * .045 - textH) / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.06)'; ctx.shadowBlur = W * .02; ctx.shadowOffsetY = W * .004;
    ctx.fillStyle = CARD; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, W * .06); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // toolbar
    const ty = cy + W * .043, lw = Math.max(1.5, W * .0028);
    ctx.strokeStyle = YEL; ctx.fillStyle = YEL; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(W * .247, ty - W * .013); ctx.lineTo(W * .228, ty); ctx.lineTo(W * .247, ty + W * .013); ctx.stroke();
    ctx.font = `400 ${W * .029}px Inter, Helvetica, Arial`; ctx.textBaseline = 'middle'; ctx.fillText('Notes', W * .271, ty + W * .001);
    const circ = (x, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw * .5; ctx.beginPath(); ctx.arc(x, ty, W * .0195, 0, Math.PI * 2); ctx.stroke(); };
    const arrow = (x, col, dir) => { // undo (dir 1) / redo (dir -1): a hook with an arrow head
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw * 1.1; const r = W * .0062, yT = ty - W * .006;
      ctx.beginPath(); ctx.moveTo(x - dir * W * .006, yT); ctx.lineTo(x + dir * W * .002, yT);
      ctx.arc(x + dir * W * .002, yT + r, r, -Math.PI / 2, Math.PI / 2, dir < 0); ctx.lineTo(x - dir * W * .007, yT + 2 * r); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - dir * W * .0115, yT); ctx.lineTo(x - dir * W * .005, yT - W * .0055); ctx.lineTo(x - dir * W * .005, yT + W * .0055); ctx.closePath(); ctx.fill();
    };
    circ(W * .483, YEL); arrow(W * .483, YEL, 1); circ(W * .537, '#b8b8b8'); arrow(W * .537, '#b8b8b8', -1);
    ctx.strokeStyle = YEL; ctx.lineWidth = lw; const sx = W * .685; // share
    ctx.beginPath(); ctx.moveTo(sx - W * .008, ty - W * .005); ctx.lineTo(sx - W * .017, ty - W * .005); ctx.lineTo(sx - W * .017, ty + W * .017); ctx.lineTo(sx + W * .017, ty + W * .017); ctx.lineTo(sx + W * .017, ty - W * .005); ctx.lineTo(sx + W * .008, ty - W * .005); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, ty + W * .008); ctx.lineTo(sx, ty - W * .019); ctx.moveTo(sx - W * .007, ty - W * .012); ctx.lineTo(sx, ty - W * .019); ctx.lineTo(sx + W * .007, ty - W * .012); ctx.stroke();
    ctx.lineWidth = lw; ctx.strokeStyle = YEL; ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(W * .756, ty, W * .0195, 0, Math.PI * 2); ctx.stroke(); // more
    for (const dx of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(W * .756 + dx * W * .0105, ty, W * .0032, 0, Math.PI * 2); ctx.fill(); }
    // the selected whisper
    const y0 = cy + top0;
    lines.forEach((ln, i) => {
      const y = y0 + i * pitch;
      ctx.fillStyle = BAR; ctx.fillRect(colX, y, colW, barH);
      ctx.fillStyle = INK; ctx.font = `${FACE} ${f}px ${FAM}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ln, colX + colW / 2, y + barH * .54);
    });
    ctx.textAlign = 'left';
    const handle = (x, yTop, yBot, dotY) => { ctx.strokeStyle = YEL; ctx.fillStyle = YEL; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yBot); ctx.stroke(); ctx.beginPath(); ctx.arc(x, dotY, W * .0055, 0, Math.PI * 2); ctx.fill(); };
    const yl = y0 + (lines.length - 1) * pitch;
    handle(colX, y0, y0 + barH, y0); handle(colX + colW, yl, yl + barH, yl + barH);
    ctx.restore();
  }
  // Does the reference look like a Notes card: a big cream card in the middle with yellow highlights, on colour?
  function looksLikeNotesCard(tpl) {
    try {
      const n = 54, c = document.createElement('canvas'); c.width = c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(tpl.img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data;
      let white = 0, yellow = 0, inner = 0, edgeWhite = 0, edge = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 4, [h, sa, l] = toHsl([d[k], d[k + 1], d[k + 2]]);
        const isWhite = l > .93, inC = i > n * .25 && i < n * .75 && j > n * .32 && j < n * .68;
        if (inC) { inner++; if (isWhite) white++; if (h > 38 && h < 62 && sa > .45 && l > .45 && l <= .93) yellow++; }
        if (i < 3 || j < 3 || i >= n - 3 || j >= n - 3) { edge++; if (isWhite) edgeWhite++; }
      }
      return white / inner > .25 && yellow / inner > .08 && (white + yellow) / inner > .6 && edgeWhite / edge < .6;
    } catch { return false; }
  }

  // ---- "Nature photo, film grain, pen marks" months --------------------------------
  // A new nature photo each day (skies, sunsets, water, roads, forests, mountains, flowers…) with film grain;
  // the whisper centred in the calmest part of the sky in a tall condensed serif, the key phrase in an
  // accent colour, one word circled and one underlined by hand.
  const FILM_SCENES = ['soft clouds sky', 'sunset sky clouds', 'sun rays through clouds', 'sunrise over field', 'water ripples sunlight',
    'calm lake reflection', 'empty road horizon', 'forest path light', 'misty forest', 'misty mountains valley', 'wildflowers sunset',
    'cosmos flowers sky', 'meadow grass wind', 'soft ocean waves', 'flowers behind frosted glass', 'blue sky white clouds', 'golden hour field',
    'autumn trees light', 'snowy mountains', 'pastel sky dusk', 'lavender field', 'dew on leaves', 'sunlit wheat field', 'foggy hills morning'];
  // A photo template (its own text laid on a moody photo, often a folded print): calm, cinematic, symbolic
  // scenes — the photo can echo the whisper (hands, a notebook, a candle, water drops) — besides nature.
  const CINEMA_SCENES = ['misty pine forest', 'hand writing notebook', 'incense smoke', 'sunset silhouette birds', 'hands sunset light',
    'water drop ripple', 'meditation candle light', 'country road golden hour', 'sun rays over sea', 'cherry blossom blue sky',
    'grass against blue sky', 'white silk fabric', 'candle flame dark', 'open book window light', 'lotus pond', 'feather soft light',
    'mountain lake dawn', 'tea cup window light', 'footprints in sand', 'lantern at dusk', 'old wooden door light', 'rain on window',
    'bare tree fog', 'full moon dusk sky', 'wildflowers at dusk', 'path through wheat field'];
  // ---- "Soft floral" months -----------------------------------------------------
  // Airy, high-key close-ups of pale flowers (the May look): translucent petals, white space, soft focus.
  // Only photos that are already light and soft are used (no white wash is ever painted on); the whisper
  // sits small in a soft serif, dusty rose, key words bold, in the calmest light part, left or right.
  const PETAL_SCENES = ['white tulip', 'white orchid', 'magnolia', 'white rose', 'peony', 'calla lily', 'cherry blossom', 'white lily',
    'anemone', 'hydrangea', 'ranunculus', 'sweet pea', 'white cosmos', 'gypsophila', 'lisianthus', 'pink tulip', 'white flower',
    'pastel flowers', 'blush rose', 'apple blossom', 'white daisy', 'frangipani', 'pink orchid', 'white poppy'];
  function petalScenes(seedText = '') {
    let seed = [...seedText].reduce((a, ch) => (a * 53 + ch.charCodeAt(0)) >>> 0, 7);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    return PETAL_SCENES.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }
  // A light, soft photo (mostly pale, little contrast, not colourful): the May look. Cached per image.
  function isHighKey(im) {
    if (!im || !im.img) return false;
    if (im._hk != null) return im._hk;
    try {
      const N = 32, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im.img, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data, L = [];
      let sat = 0;
      for (let i = 0; i < d.length; i += 4) { L.push(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]); sat += toHsl([d[i], d[i + 1], d[i + 2]])[1]; }
      L.sort((a, b) => a - b);
      const mean = L.reduce((a, b) => a + b, 0) / L.length, p20 = L[Math.floor(L.length * .2)];
      im._hk = mean > 178 && p20 > 135 && sat / L.length < .42;
    } catch { im._hk = false; }
    return im._hk;
  }
  function petalSpec(spec, t) {
    const ws = spec.whisper, ph = spec.photo || {};
    return {
      ...spec, uses_photo: true, overlays: [], shapes: [], labels: [],
      photo: { ...ph, area: { x: 0, y: 0, w: 1, h: 1 }, shape: 'rect', corner_radius: 0, blur: 0, tint_opacity: 0, border_width: 0, brightness: 1.02, contrast: 1, saturation: Math.min(1, ph.saturation || 1), sepia: 0 },
      // the May series' type: a soft serif, small, dusty rose, key words in bold
      whisper: { ...ws, vertical: 'middle', line_height: 1.12, emphasis: 'bold', emphasis_font_family: 'Fraunces', emphasis_weight: 700, panel_opacity: 0, quote_marks: false, shadow: false,
        style: { ...ws.style, font_family: 'Fraunces', font_weight: 300, italic: false, uppercase: false, color: '#8c4a4f', size: .036, letter_spacing: 0 } },
      _petal: t,
    };
  }
  // The calmest light part of the photo for the whisper: left or right, high or middle.
  function petalBox(c, W, H, look) {
    const spots = [{ x: .07, y: .2, w: .52, align: 'left' }, { x: .41, y: .2, w: .52, align: 'right' }, { x: .07, y: .36, w: .52, align: 'left' },
      { x: .41, y: .36, w: .52, align: 'right' }, { x: .07, y: .5, w: .52, align: 'left' }, { x: .41, y: .5, w: .52, align: 'right' }];
    let best = null;
    spots.forEach((sp, k) => {
      const r = { x: W * sp.x, y: H * sp.y, w: W * sp.w, h: H * .2 }, st = lumStats(c, r);
      const cost = (st.hi - st.lo) + Math.max(0, 200 - st.mean) * .6 + ((k + look) % 3) * 4; // calm and light; a little variety
      if (!best || cost < best.cost) best = { cost, r, align: sp.align };
    });
    return { ...best.r, align: best.align };
  }
  const FILM_ACCENT_LIGHT = ['#ffcf8a', '#ffd9a0', '#ffb98a', '#a9d4ff', '#f7c6d9', '#c9f0b4'];
  const FILM_ACCENT_DARK = ['#c2551f', '#2f6fd6', '#b23a48', '#7a4fbf', '#c27a12', '#2f8a5a'];
  function filmScenes(seedText = '') {
    let seed = [...seedText].reduce((a, ch) => (a * 41 + ch.charCodeAt(0)) >>> 0, 3);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    return FILM_SCENES.map((s) => [rnd(), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }
  function filmSpec(spec, t) {
    const ws = spec.whisper, ph = spec.photo || {};
    return {
      ...spec, uses_photo: true, overlays: [], shapes: [], labels: [],
      photo: { ...ph, area: { x: 0, y: 0, w: 1, h: 1 }, shape: 'rect', corner_radius: 0, blur: 0, tint_opacity: 0, border_width: 0, brightness: 1, contrast: 1.03, saturation: Math.min(1.05, ph.saturation || 1), sepia: 0 },
      whisper: { ...ws, align: 'center', vertical: 'middle', line_height: 1.06, emphasis: 'color', emphasis_color: '#ffcf8a', panel_opacity: 0, quote_marks: false, shadow: false,
        style: { ...ws.style, font_family: 'Instrument Serif', font_weight: 400, italic: false, uppercase: false, size: .056, letter_spacing: -.01 } },
      _film: t,
    };
  }
  // The calmest band of the photo for the whisper (a plain sky, still water), below the header.
  function filmBox(c, W, H) {
    let best = null;
    for (const fy of [.13, .22, .31, .4, .5]) {
      const r = { x: W * .1, y: H * fy, w: W * .8, h: H * .26 }, s = lumStats(c, r), cost = s.hi - s.lo + fy * 18;
      if (!best || cost < best.cost) best = { cost, r };
    }
    return { x: W * .12, y: best.r.y, w: W * .76, h: best.r.h };
  }
  // A hand-drawn ellipse around one key word and a swoosh under another, in the text's own colour.
  function penMarks(ctx, boxes, size, color, look) {
    if (!boxes.length) return;
    const stop = /^(the|and|but|for|you|your|are|with|that|this|from|into|not|its|it's|has|have|was|will|of|to|in|on|is|a|an|as|by|be|or|at|so|if|we|our|all|can)$/i;
    const clean = (t) => t.replace(/[^\p{L}\p{N}'’-]/gu, '');
    const lines = [...new Set(boxes.map((b) => b.line))];
    const groups = []; // runs of emphasised words on one line
    boxes.forEach((b, k) => { if (!b.em) return; const g = groups[groups.length - 1]; if (g && g[g.length - 1].k === k - 1 && g[0].line === b.line) g.push({ ...b, k }); else groups.push([{ ...b, k }]); });
    const longest = (list) => list.filter((b) => !stop.test(clean(b.t)) && clean(b.t).length > 2).sort((p, q) => clean(q.t).length - clean(p.t).length)[0];
    let circ = null;
    if (groups.length) { const g = groups[0]; circ = g.length <= 2 && g.reduce((a, b) => a + b.w, 0) < size * 7 ? g : [longest(g) || g[0]]; }
    else { const w = longest(boxes); if (w) circ = [w]; }
    const usedLine = circ ? circ[0].line : -1;
    let under = groups.length > 1 && groups[groups.length - 1][0].line !== usedLine ? groups[groups.length - 1] : null;
    if (!under) { const w = longest(boxes.filter((b) => b.line !== usedLine && clean(b.t).length >= 5)); if (w) under = [w]; }
    if (under && under.length > 3) under = under.slice(-3);
    ctx.save();
    ctx.strokeStyle = color; ctx.globalAlpha = .92; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'transparent';
    const wob = (i) => Math.sin(i * 1.7 + look) * size * .012;
    if (circ) {
      const x0 = Math.min(...circ.map((b) => b.x)), x1 = Math.max(...circ.map((b) => b.x + b.w)), y = circ[0].y;
      const cx = (x0 + x1) / 2, cy = y + size * .52, rx = (x1 - x0) / 2 + size * .2, ry = size * .58, rot = -.05 + (look % 3) * .03;
      ctx.lineWidth = Math.max(1.5, size * .045); ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = Math.PI * 1.08 + i / 60 * Math.PI * 2.1, gx = Math.cos(a) * (rx + wob(i)), gy = Math.sin(a) * (ry + wob(i) * .6) - (i / 60) * size * .06;
        const px = cx + gx * Math.cos(rot) - gy * Math.sin(rot), py = cy + gx * Math.sin(rot) + gy * Math.cos(rot);
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    if (under && (!circ || under[0] !== circ[0])) {
      const x0 = Math.min(...under.map((b) => b.x)) - size * .08, x1 = Math.max(...under.map((b) => b.x + b.w)) + size * .12, y = under[0].y + size * 1.02;
      ctx.lineWidth = Math.max(1.5, size * .04); ctx.beginPath();
      ctx.moveTo(x0, y + size * .02); ctx.quadraticCurveTo((x0 + x1) / 2, y + size * .16, x1, y - size * .04);
      ctx.quadraticCurveTo(x1 - size * .25, y + size * .02, x1 - size * .55, y + size * .1); // the pen flicks back
      ctx.stroke();
    }
    ctx.restore();
  }
  // How far apart the colours of a reference are (corners, edges, centre; grain and small text smoothed away).
  function colourSpread(img) {
    try {
      const N = 24, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(2px)'; x.drawImage(img, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data, P = [];
      for (const fy of [.15, .5, .85]) for (const fx of [.15, .5, .85]) { const i = ((fy * N | 0) * N + (fx * N | 0)) * 4; P.push([d[i], d[i + 1], d[i + 2]]); }
      let sp = 0; for (const p of P) for (const q of P) sp = Math.max(sp, rgbDist(p, q));
      return sp;
    } catch { return 0; }
  }
  // A one-colour textured reference (paper, card, fabric): its month is the same surface in a new colour
  // each day. Other references: a different design each day. A choice the user made by hand is kept.
  function autoMonthMode(tpl) {
    const sel = $('#monthMode');
    if (!sel || sel.dataset.touched) return;
    let mode = 'mix';
    const byAi = { texture: 'tint', 'shadow-wall': 'shadow', 'notes-card': 'card', 'nature-photo': 'film', 'photo-template': 'same', 'colour-blur': 'blur', 'gradient-glow': 'glow', 'soft-floral': 'petal', designs: 'mix' }[tpl.family && tpl.family.month_kind];
    if (byAi === 'tint' && colourSpread(tpl.img) > 110) { sel.value = 'blur'; return; } // "one colour" but it holds several melting into each other: a colour blur
    if (byAi) { sel.value = byAi; return; } // the AI said which kind of month the reference starts
    try {
      const t = surfaceTone(tpl);
      if (looksLikeNotesCard(tpl)) mode = 'card'; // a Notes card with highlighted text on a gradient
      else if (t.wall) mode = 'shadow'; // a plain wall in light and shadow
      else if (!tpl.family.variations[0].uses_photo && t.flat) mode = 'tint'; // one flat colour with a texture
      else if (tpl.family.variations[0].uses_photo && !(tpl.erase || []).length && !refBrand(tpl)?.title) mode = 'film'; // a bare photo: a nature photo each day
    } catch {}
    sel.value = mode;
  }
  function startStyleAnalysis(tpl, instructions = $('#designPrompt').value.trim()) {
    const requestedPrompt = String(instructions || '').trim().slice(0, 2000);
    const previousFamily = tpl.family, previousPrompt = tpl.promptUsed;
    tpl.aiState = 'reading';
    tpl.specPromise = analyzeStyle(tpl, requestedPrompt).then(async (family) => {
      fullBleedPhotos(family);
      tpl.family = family; tpl.spec = family.variations[0]; tpl.familyMore = false;
      autoMonthMode(tpl);
      tpl.promptUsed = requestedPrompt;
      tpl.stock = []; tpl.photoPage = 1; tpl.seenStock = new Set();
      // Fetch candidate images only when the uploaded monthly concept is photographic.
      if (family.variations.some((x) => x.uses_photo)) {
        if (state.templates.includes(tpl)) setStatus('AI read the design — finding matching photo backgrounds…');
        await findScenePhotos(tpl).catch(() => { tpl.stock = []; });
      }
      tpl.aiState = 'done';
      if (state.templates.includes(tpl)) setStatus(family.variations.some((x) => x.uses_photo)
        ? `AI matched the monthly concept in "${tpl.name}" and found ${tpl.stock.length} related photo backgrounds.`
        : `AI matched the monthly concept in "${tpl.name}" and prepared ${family.variations.length} related design variations.`);
    }, (err) => {
      tpl.aiError = err.message;
      if (previousFamily) {
        tpl.family = previousFamily; tpl.promptUsed = previousPrompt; tpl.aiState = 'done';
        if (state.templates.includes(tpl)) setStatus(`Could not apply the new visual direction to "${tpl.name}" (${err.message}); keeping its previous analysis.`, true);
      } else {
        tpl.aiState = 'failed';
        if (state.templates.includes(tpl)) setStatus(`AI could not read "${tpl.name}" (${err.message}) — using the template pattern instead.`, true);
      }
    }).finally(() => { if (state.templates.includes(tpl)) renderTplList(); });
    return tpl.specPromise;
  }

  // Load any Google Font the spec names (weights/italics where the family has them).
  const fontLinks = new Map();
  function loadFontFamily(family) {
    if (!family) return Promise.resolve();
    if (fontLinks.has(family)) return fontLinks.get(family);
    const q = family.replace(/ /g, '+');
    const p = new Promise((resolve) => {
      const add = (href, onerror) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = resolve; l.onerror = onerror; document.head.appendChild(l); };
      add(`https://fonts.googleapis.com/css2?family=${q}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap`,
        () => add(`https://fonts.googleapis.com/css2?family=${q}:wght@400;700&display=swap`,
          () => add(`https://fonts.googleapis.com/css2?family=${q}&display=swap`, resolve)));
    });
    fontLinks.set(family, p);
    return p;
  }

  const clampN = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
  const specBox = (b, W, H) => ({ x: clampN(b.x, 0, 1) * W, y: clampN(b.y, 0, 1) * H, w: clampN(b.w, 0, 1) * W, h: clampN(b.h, 0, 1) * H });
  // Decorative shapes may run past the edges (rings or a box cut off by the canvas).
  const shapeBox = (b, W, H) => ({ x: clampN(b.x, -.6, 1.6) * W, y: clampN(b.y, -.6, 1.6) * H, w: clampN(b.w, 0, 2) * W, h: clampN(b.h, 0, 2) * H });
  // The series' signature motifs. Returns false for the plain shapes (drawn by the caller).
  function drawMotif(ctx, s, r, sw, W, H) {
    const col = specColor(s.color), a = clampN(s.opacity, 0, 1);
    if (!['soft-orb', 'rings', 'corner-brackets', 'tick-divider'].includes(s.type) || a <= 0) return ['soft-orb', 'rings', 'corner-brackets', 'tick-divider'].includes(s.type);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = sw; ctx.lineCap = 'square';
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.min(r.w, r.h) / 2;
    if (s.type === 'soft-orb') { // filled circle with a feathered, grainy edge
      const c2 = /^#[0-9a-f]{6}$/i.test(s.color2 || '') ? s.color2 : s.color;
      const g = ctx.createRadialGradient(cx - R * .2, cy + R * .15, 0, cx, cy, R);
      g.addColorStop(0, specColor(s.color)); g.addColorStop(.62, specColor(c2, .92)); g.addColorStop(.86, specColor(c2, .45)); g.addColorStop(1, specColor(c2, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      filmGrain(ctx, W, H, .9, (x) => x.arc(cx, cy, R * .98, 0, Math.PI * 2));
      return true;
    }
    if (s.type === 'rings') {
      const n = Math.round(clampN(s.count || 6, 2, 12));
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(cx, cy, R * (1 - i * .62 / n), 0, Math.PI * 2); ctx.stroke(); }
    } else if (s.type === 'corner-brackets') {
      const L = Math.min(r.w, r.h) * .09;
      for (const [x, y, dx, dy] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) {
        ctx.beginPath(); ctx.moveTo(x, y + dy * L); ctx.lineTo(x, y); ctx.lineTo(x + dx * L, y); ctx.stroke();
      }
    } else { // tick-divider: a rule with short ticks at both ends
      const y = cy, t = Math.max(sw * 3, H * .007);
      ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y);
      ctx.moveTo(r.x, y - t); ctx.lineTo(r.x, y + t); ctx.moveTo(r.x + r.w, y - t); ctx.lineTo(r.x + r.w, y + t); ctx.stroke();
    }
    ctx.restore();
    return true;
  }
  const specColor = (hex, a = 1) => rgba(/^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#000000', clampN(a, 0, 1));
  function shapePath(ctx, r, shape, radius) {
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
    } else if (shape === 'arch') {
      const rr = r.w / 2;
      ctx.moveTo(r.x, r.y + r.h); ctx.lineTo(r.x, r.y + rr);
      ctx.arc(r.x + rr, r.y + rr, rr, Math.PI, 0); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.closePath();
    } else if (radius > 0) {
      ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(radius, r.w / 2, r.h / 2));
    } else ctx.rect(r.x, r.y, r.w, r.h);
  }
  const specFont = (st, size) => `${st.italic ? 'italic' : 'normal'} ${Math.round(st.font_weight || 400)} ${size}px "${st.font_family}"`;

  // One line of fixed text (header, labels), shrunk to fit its box.
  function specLine(ctx, text, b, align, st, W) {
    if (!text || b.w <= 0) return;
    const t = st.uppercase ? text.toUpperCase() : text;
    let size = Math.max(8, (st.size || .03) * W);
    for (;;) {
      ctx.font = specFont(st, size); ctx.letterSpacing = `${(st.letter_spacing || 0) * size}px`;
      if (ctx.measureText(t).width <= b.w * 1.02 || size <= 8) break;
      size *= .95;
    }
    let col = /^#[0-9a-f]{6}$/i.test(st.color || '') ? st.color : '#ffffff';
    const tw = Math.min(b.w, ctx.measureText(t).width), tx = align === 'right' ? b.x + b.w - tw : align === 'left' ? b.x : b.x + (b.w - tw) / 2;
    const l = regionLum(ctx.canvas, { x: tx, y: b.y + b.h / 2 - size * .6, w: Math.max(4, tw), h: size * 1.2 });
    col = readableInk(col, l);
    ctx.fillStyle = col; ctx.textBaseline = 'middle';
    ctx.textAlign = align === 'justify' ? 'center' : align;
    ctx.fillText(t, align === 'right' ? b.x + b.w : align === 'left' ? b.x : b.x + b.w / 2, b.y + b.h / 2);
    ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }

  // Fine monochrome film grain over a region (strength 0-1).
  const grainTiles = new Map();
  function filmGrain(ctx, W, H, strength, clip = null) {
    const size = 256;
    if (!grainTiles.has(size)) {
      const t = document.createElement('canvas'); t.width = t.height = size;
      const x = t.getContext('2d'), d = x.createImageData(size, size);
      for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() + Math.random() + Math.random() - 1.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); grainTiles.set(size, t);
    }
    ctx.save();
    if (clip) { ctx.beginPath(); clip(ctx); ctx.clip(); }
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = clampN(strength, 0, 1) * .55;
    ctx.fillStyle = ctx.createPattern(grainTiles.get(size), 'repeat'); ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Canvas background of a design: flat, gradient, glow, mesh, watercolour wash or paper.
  function specBackground(ctx, bg, fallback, W, H, seed) {
    const cols = ((bg && bg.colors) || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
    if (!cols.length) cols.push(/^#[0-9a-f]{6}$/i.test(fallback || '') ? fallback : '#e8e4df');
    const type = bg ? bg.type : 'solid';
    const stops = (g) => cols.forEach((c, i) => g.addColorStop(cols.length === 1 ? 0 : i / (cols.length - 1), c));
    const fx = clampN(bg && Number.isFinite(bg.focus_x) ? bg.focus_x : .5, -.2, 1.2) * W, fy = clampN(bg && Number.isFinite(bg.focus_y) ? bg.focus_y : .42, -.2, 1.2) * H;
    let sd0 = seed || 7;
    const rnd0 = () => ((sd0 = (sd0 * 16807) % 2147483647) / 2147483647);
    if (type === 'solid' || cols.length === 1) { ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, W, H); } else if (type === 'radial-glow') {
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy)) * 1.05); stops(g);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (type === 'mesh') { // soft blurred colour blobs over the base colour
      ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, W, H);
      const blobs = cols.slice(1), turn = ((Number.isFinite(bg.angle) ? bg.angle : 0) * Math.PI) / 180;
      ctx.save(); ctx.filter = `blur(${Math.round(W * .09)}px)`;
      blobs.forEach((c, i) => {
        const a = turn + (i / blobs.length) * Math.PI * 2 + rnd0() * .6, d = .2 + rnd0() * .22;
        const x = fx + Math.cos(a) * d * W, y = fy + Math.sin(a) * d * H, r = W * (.32 + rnd0() * .22);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, .95)); g.addColorStop(.6, rgba(c, .55)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      });
      ctx.restore();
    } else { // CSS-style angle: 0 = to top, 90 = to right, 180 = to bottom
      const a = ((Number.isFinite(bg.angle) ? bg.angle : 180) * Math.PI) / 180, vx = Math.sin(a), vy = -Math.cos(a);
      const len = Math.abs(W * vx) + Math.abs(H * vy);
      const g = ctx.createLinearGradient(W / 2 - vx * len / 2, H / 2 - vy * len / 2, W / 2 + vx * len / 2, H / 2 + vy * len / 2); stops(g);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    let sd = seed || 7;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    if (type === 'watercolor') { // soft pigment blooms + downward drips
      const dark = cols.reduce((a, c) => (relLum(hexRgb(c)) < relLum(hexRgb(a)) ? c : a));
      ctx.save(); ctx.filter = `blur(${Math.round(W * .045)}px)`;
      for (let i = 0; i < 16; i++) {
        ctx.globalAlpha = .1 + rnd() * .18; ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
        ctx.beginPath(); ctx.ellipse(rnd() * W, rnd() * H * .8, W * (.12 + rnd() * .28), H * (.08 + rnd() * .2), rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
      }
      ctx.filter = `blur(${Math.round(W * .008)}px)`;
      for (let i = 0; i < 46; i++) {
        const x = rnd() * W, h = H * (.15 + rnd() * .5), w = W * (.004 + rnd() * .02);
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba(dark, .35 * rnd() + .08)); g.addColorStop(1, rgba(dark, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x, 0, w, h);
      }
      ctx.restore();
    }
    const tex = Math.max(clampN(bg && bg.texture, 0, 1), type === 'paper' ? .5 : type === 'watercolor' ? .35 : 0);
    if (tex > 0 && type !== 'paper' && type !== 'watercolor') { filmGrain(ctx, W, H, tex); return; } // colour fields: fine film grain
    if (tex > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = tex * .7;
      ctx.drawImage(paperTexture(W, H, NO_FOLDS), 0, 0); ctx.restore(); // paper grain only — folds come only from a folded reference
    }
  }

  // Distinct related colorways for the same monthly design pattern. Rotate the
  // template's hues while preserving each color's lightness and saturation.
  const MONTHLY_PALETTES = [
    null,
    { name: 'Amber', hue: 38 },
    { name: 'Ocean', hue: 205 },
    { name: 'Lavender', hue: 270 },
    { name: 'Rose', hue: 332 },
    { name: 'Coral', hue: 14 },
    { name: 'Sage', hue: 145 },
    { name: 'Teal', hue: 185 },
  ];
  const MONTHLY_SHAPE_PACKS = [
    (color) => [
      { type: 'circle-outline', area: { x: .015, y: .2, w: .25, h: .25 }, color, color2: color, opacity: .38, stroke_width: .0025, corner_radius: 1 },
      { type: 'circle-outline', area: { x: .79, y: .64, w: .18, h: .18 }, color, color2: color, opacity: .28, stroke_width: .002, corner_radius: 1 },
    ],
    (color) => [
      { type: 'line', area: { x: .07, y: .18, w: .12, h: 0 }, color, color2: color, opacity: .42, stroke_width: .0025, corner_radius: 0 },
      { type: 'line', area: { x: .07, y: .18, w: 0, h: .1 }, color, color2: color, opacity: .42, stroke_width: .0025, corner_radius: 0 },
      { type: 'line', area: { x: .81, y: .76, w: .12, h: 0 }, color, color2: color, opacity: .42, stroke_width: .0025, corner_radius: 0 },
      { type: 'line', area: { x: .93, y: .66, w: 0, h: .1 }, color, color2: color, opacity: .42, stroke_width: .0025, corner_radius: 0 },
    ],
    (color) => [
      { type: 'circle', area: { x: .035, y: .29, w: .16, h: .16 }, color, color2: color, opacity: .1, stroke_width: 0, corner_radius: 1 },
      { type: 'circle-outline', area: { x: .78, y: .58, w: .2, h: .2 }, color, color2: color, opacity: .35, stroke_width: .003, corner_radius: 1 },
      { type: 'circle', area: { x: .84, y: .64, w: .08, h: .08 }, color, color2: color, opacity: .12, stroke_width: 0, corner_radius: 1 },
    ],
    (color) => [
      { type: 'rect-outline', area: { x: .045, y: .16, w: .91, h: .68 }, color, color2: color, opacity: .24, stroke_width: .002, corner_radius: .035 },
      { type: 'line', area: { x: .12, y: .78, w: .18, h: 0 }, color, color2: color, opacity: .35, stroke_width: .0025, corner_radius: 0 },
    ],
    (color) => [
      { type: 'circle-outline', area: { x: .78, y: .18, w: .17, h: .17 }, color, color2: color, opacity: .34, stroke_width: .0025, corner_radius: 1 },
      { type: 'rect-outline', area: { x: .035, y: .66, w: .19, h: .13 }, color, color2: color, opacity: .28, stroke_width: .002, corner_radius: .04 },
      { type: 'line', area: { x: .74, y: .78, w: .18, h: 0 }, color, color2: color, opacity: .32, stroke_width: .002, corner_radius: 0 },
    ],
  ];
  const MONTHLY_SHAPE_NAMES = ['orbit rings', 'corner lines', 'soft discs', 'fine frame', 'side motifs'];
  const MONTHLY_VARIATION_COUNT = 1 + (MONTHLY_PALETTES.length - 1) * MONTHLY_SHAPE_PACKS.length;
  function monthlyPaletteSpec(spec, index, shapeIndex = 0, allowShapeAccents = false) {
    const palette = MONTHLY_PALETTES[index % MONTHLY_PALETTES.length];
    if (!palette) return spec;
    const sourceColors = [...(spec.background?.colors || []), spec.background_color]
      .filter((c) => /^#[0-9a-f]{6}$/i.test(c || ''));
    const chromatic = sourceColors.map((c) => toHsl(hexRgb(c))).filter(([, s, l]) => s > .08 && l > .08 && l < .92);
    const baseHue = chromatic.length ? chromatic.sort((a, b) => b[1] - a[1])[0][0] : 0;
    const shift = ((palette.hue - baseHue + 540) % 360) - 180;
    const recolor = (hex, tintNeutral = false) => {
      if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
      const [h, s, l] = toHsl(hexRgb(hex));
      if (s < .04 && !tintNeutral) return hex;
      const nextSaturation = tintNeutral ? Math.max(s, .14) : Math.min(s, .88);
      return toHex(hslToRgb([((h + shift) % 360 + 360) % 360, nextSaturation, l]));
    };
    const out = JSON.parse(JSON.stringify(spec));
    out.surface_hue_shift = shift;
    if (out.background) out.background.colors = (out.background.colors || []).map((c) => recolor(c, true));
    out.background_color = recolor(out.background_color, true);
    for (const overlay of out.overlays || []) overlay.color = recolor(overlay.color);
    for (const shape of out.shapes || []) {
      shape.color = recolor(shape.color);
      shape.color2 = recolor(shape.color2);
    }
    if (out.photo && out.photo.tint_opacity > 0) out.photo.tint_color = recolor(out.photo.tint_color);
    let motif = '';
    if (allowShapeAccents) {
      const shapeColors = (out.background?.colors || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
      const accent = shapeColors.find((c) => toHsl(hexRgb(c))[1] > .1) || out.background_color || '#ffffff';
      const packIndex = ((shapeIndex + index) % MONTHLY_SHAPE_PACKS.length + MONTHLY_SHAPE_PACKS.length) % MONTHLY_SHAPE_PACKS.length;
      out.shapes = [...(out.shapes || []), ...MONTHLY_SHAPE_PACKS[packIndex](accent)];
      motif = ` with ${MONTHLY_SHAPE_NAMES[packIndex]}`;
    }
    if (out.uses_photo && out.photo) {
      out.photo.tint_color = toHex(hslToRgb([palette.hue, .42, .52]));
      out.photo.tint_opacity = Math.max(out.photo.tint_opacity || 0, .12);
      if (!out.photo.tint_blend || out.photo.tint_blend === 'normal') out.photo.tint_blend = 'soft-light';
    }
    out.name = `${palette.name}${motif}`;
    out.summary = `The same monthly design concept in a ${palette.name.toLowerCase()} palette${motif}.`;
    return out;
  }

  // Whole month: soft colourways for colour-field designs, so no two nearby days share a colour family
  // (the AI tends to keep every design in the template's hue). colors: centre/base first.
  const COLOURWAYS = [
    { name: 'Sunrise', colors: ['#fdf58a', '#fcc96b', '#fc9a5a', '#fdd2b4'], ink: '#8f2a36', accent: '#e8590c', line: '#9b2d3a' },
    { name: 'Sage forest', colors: ['#cfe3d8', '#e9f0ee', '#2f8a64', '#8fbfa1'], ink: '#1f2d4a', accent: '#17706b', line: '#1b6a6a' },
    { name: 'Cornflower', colors: ['#6a9fe0', '#4b86cf', '#3566b4'], ink: '#f6f2ea', accent: '#14284f', line: '#0b4fc0' },
    { name: 'Pastel prism', colors: ['#f4dbe6', '#b7dcf0', '#f6c7da', '#f5e8c4'], ink: '#26324f', accent: '#a0168f', line: '#ffffff' },
    { name: 'Lavender dusk', colors: ['#9d8ad8', '#7c68c4', '#5b4b9a'], ink: '#fbf7ff', accent: '#ffd27a', line: '#e9defc' },
    { name: 'Teal mist', colors: ['#d4f1ee', '#a5ddd7', '#5fb3ad'], ink: '#123b3f', accent: '#b4481e', line: '#1d6b68' },
    { name: 'Blush', colors: ['#fff4f0', '#ffd9cc', '#f7ad98'], ink: '#6e1b1b', accent: '#c2410c', line: '#b4533c' },
    { name: 'Midnight', colors: ['#4b5f94', '#2c3e66', '#1b2747'], ink: '#f4efe6', accent: '#f5c56b', line: '#c9d5f2' },
    { name: 'Golden sand', colors: ['#fff3d1', '#f8d98a', '#e9b04f'], ink: '#4a2f0e', accent: '#b23a14', line: '#8a5a1c' },
    { name: 'Rose', colors: ['#fde2e4', '#f7b7c3', '#e88aa2'], ink: '#4a1730', accent: '#a3123f', line: '#9c2c55' },
    { name: 'Mint lemon', colors: ['#f6fbd9', '#c9efcf', '#8fdcc0'], ink: '#1f3a2e', accent: '#d0512b', line: '#2f7a5c' },
    { name: 'Plum', colors: ['#f7e3f0', '#e3b5d3', '#c77fb0'], ink: '#3d1035', accent: '#9d1f6c', line: '#7d2a63' },
  ];
  // A design's colour family: { h: hue of its most colourful background / orb colour, dark } or { neutral }.
  // Two families are the same when their hues are within 40° (and both light or both dark).
  const sameFamily = (a, b) => (a.neutral || b.neutral ? !!a.neutral === !!b.neutral && a.dark === b.dark : a.dark === b.dark && Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h)) < 40);
  // Average hue of colours, weighted by how colourful each is; nearly grey → neutral.
  function familyOf(hsls) {
    let x = 0, y = 0, wsum = 0, l = 0;
    for (const [h, sa, li] of hsls) { const w = sa * (1 - Math.abs(li - .5) * 1.2); x += Math.cos(h * Math.PI / 180) * w; y += Math.sin(h * Math.PI / 180) * w; wsum += Math.max(0, w); l += li; }
    const dark = l / Math.max(1, hsls.length) < .45;
    if (wsum / Math.max(1, hsls.length) < .08) return { neutral: true, dark };
    return { h: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360, dark };
  }
  function colourFamily(spec) {
    const cols = [...(spec.background?.colors || []), spec.background_color, ...(spec.shapes || []).filter((x) => x.type === 'soft-orb').flatMap((x) => [x.color, x.color2])]
      .filter((c) => /^#[0-9a-f]{6}$/i.test(c || '')).map((c) => toHsl(hexRgb(c)));
    return familyOf(cols);
  }
  // The colour family a finished image really shows (e.g. the template's own background on day 1).
  async function imageFamily(blob) {
    const bmp = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, 24, 24); bmp.close && bmp.close();
    const d = x.getImageData(0, 0, 24, 24).data, hsls = [];
    for (let i = 0; i < d.length; i += 4) hsls.push(toHsl([d[i], d[i + 1], d[i + 2]]));
    return familyOf(hsls);
  }
  // The design with a colourway: background, text, key phrase and motifs recoloured; layout untouched.
  function applyColourway(spec, k) {
    const cw = COLOURWAYS[k % COLOURWAYS.length], out = JSON.parse(JSON.stringify(spec)), c = cw.colors;
    if (!out.background) out.background = { type: 'radial-glow', colors: [], angle: 180, texture: .3 };
    if (out.background.type === 'solid') out.background.type = 'radial-glow';
    out.background.colors = out.background.type === 'mesh' ? [c[c.length - 1], ...c.slice(0, -1)] : [...c];
    out.background_color = c[0];
    for (const o of out.overlays || []) o.color = c[c.length - 1];
    for (const x of out.shapes || []) {
      if (x.type === 'soft-orb' || x.type === 'circle' || x.type === 'rect') { x.color = c[1] || c[0]; x.color2 = c[c.length - 1]; } else { x.color = x.color2 = cw.line; }
    }
    out.whisper = { ...out.whisper, style: { ...out.whisper.style, color: cw.ink }, emphasis_color: cw.accent };
    if (out.whisper.emphasis === 'none') out.whisper.emphasis = 'color';
    if (out.whisper.panel_opacity > 0) out.whisper.panel_color = relLum(hexRgb(cw.ink)) > .5 ? '#1b1b2a' : '#ffffff';
    out.labels = (out.labels || []).map((l) => ({ ...l, style: { ...l.style, color: cw.ink } }));
    out.name = `${spec.name} · ${cw.name.toLowerCase()}`;
    return out;
  }

  // Whole month: a design's own colours in another SHADE (lighter, deeper, warmer, cooler, softer,
  // richer) — the same colour family, never a new hue. turn 0 = the design's own colours.
  const MONTH_SHADES = [null,
    { name: 'Lighter', dh: 0, ds: -.04, dl: .07 }, { name: 'Deeper', dh: 0, ds: .05, dl: -.08 },
    { name: 'Warmer', dh: -14, ds: .03, dl: .01 }, { name: 'Cooler', dh: 14, ds: 0, dl: 0 },
    { name: 'Softer', dh: 0, ds: -.14, dl: .04 }, { name: 'Richer', dh: 6, ds: .12, dl: -.04 }];
  function monthShadeSpec(spec, turn) {
    const sh = MONTH_SHADES[turn % MONTH_SHADES.length];
    if (!sh) return spec;
    const tone = (hex) => {
      if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
      const [h, sa, l] = toHsl(hexRgb(hex));
      return toHex(hslToRgb([((h + sh.dh) % 360 + 360) % 360, Math.max(0, Math.min(1, sa + (sa > .04 ? sh.ds : 0))), Math.max(.02, Math.min(.98, l + sh.dl))]));
    };
    const out = JSON.parse(JSON.stringify(spec));
    if (out.background) out.background.colors = (out.background.colors || []).map(tone);
    out.background_color = tone(out.background_color);
    for (const o of out.overlays || []) o.color = tone(o.color);
    for (const x of out.shapes || []) { x.color = tone(x.color); x.color2 = tone(x.color2); }
    if (out.uses_photo && out.photo && sh.dh) { // a photo: a faint warm / cool light, its grade kept
      out.photo.tint_color = sh.dh < 0 ? '#ffb070' : '#7090d0';
      out.photo.tint_opacity = Math.max(out.photo.tint_opacity || 0, .1);
      if (!out.photo.tint_blend || out.photo.tint_blend === 'normal') out.photo.tint_blend = 'soft-light';
    }
    out.surface_hue_shift = (spec.surface_hue_shift || 0) + sh.dh; out.surface_light = sh.dl; // the template itself: its real surface, shaded
    out.name = `${spec.name} · ${sh.name.toLowerCase()}`;
    return out;
  }

  // Which crop of a photo keeps the whisper on calm space (sky, wall, blur) and off faces.
  const cropCache = new Map();
  function specCrops(im, sp, W, H) {
    const hasPerson = !!subjectBoxes(im);
    const key = `${im.id}|${sp.name}|${W}x${H}|${hasPerson ? 'p' : ''}`;
    if (cropCache.has(key)) return cropCache.get(key);
    const sw = 96, sh = Math.max(8, Math.round(96 * H / W)), k = sw / W;
    const c = document.createElement('canvas'); c.width = sw; c.height = sh;
    const cx = c.getContext('2d', { willReadFrequently: true });
    const pa = specBox(sp.photo.area, W, H), wb = specBox(sp.whisper.box, W, H);
    const box = { x: wb.x * k, y: wb.y * k, w: wb.w * k, h: wb.h * k };
    const tries = [[.5, .5], [.5, .3], [.5, .72], [.25, .5], [.75, .5]];
    if (hasPerson) tries.push([0, .5], [1, .5], [.5, 0], [.5, 1], [0, 0], [1, 0]);
    const out = tries.map(([ax, ay]) => {
      cx.fillStyle = '#808080'; cx.fillRect(0, 0, sw, sh);
      drawCover(cx, im.img, pa.x * k, pa.y * k, pa.w * k, pa.h * k, ax, ay);
      const sg = sceneGrid(c);
      let cost;
      if (hasPerson) {
        sg.avoid = avoidRects(im, pa.x * k, pa.y * k, pa.w * k, pa.h * k, ax, ay, sw);
        cost = zoneCost(sg, box, sw, sh);
        for (const a of sg.avoid) { // never cut the face; keep most of the body in view
          const vis = visibleShare(a.raw, sw, sh);
          cost += a.kind === 'face' ? (vis < .97 ? 400 : 0) : (1 - vis) * 25;
        }
        if (touches(box, sg.avoid)) { // the whisper will move: prefer crops with a roomy free area
          const fb = freeTextBox(sg.avoid, { x: sw * .055, y: sw * .05, w: sw * .89, h: sh - sw * .1 }, sw, sh, .26, .1);
          cost += fb ? 25 - 40 * Math.min(1, fb.score / (sw * sh * .3)) : 200;
        }
      } else cost = zoneCost(sg, box, sw, sh);
      return { ax, ay, cost };
    }).sort((a, b) => a.cost - b.cost);
    cropCache.set(key, out);
    return out;
  }

  async function renderSpec({ spec: sp, tpl, im, v, text, W, H, logo, brand, edits = null, bare = false }) {
    const fe = edits && edits.quote;
    if (fe && (fe.font || fe.weight || fe.italic)) { // the editor's font choice
      const s0 = sp.whisper.style;
      sp = { ...sp, whisper: { ...sp.whisper,
        ...(fe.font ? { emphasis_font_family: fe.font } : {}),
        ...(fe.weight ? { emphasis_weight: Math.min(800, Math.max(+fe.weight + 200, 600)) } : {}),
        style: { ...s0, ...(fe.font ? { font_family: fe.font } : {}), ...(fe.weight ? { font_weight: +fe.weight } : {}), ...(fe.italic ? { italic: fe.italic === 'italic' } : {}) } } };
    }
    if (sp._tint && sp._tint.card) { // a Notes-card day: its own gradient, card and highlighted whisper
      const cc = document.createElement('canvas'); cc.width = W; cc.height = H;
      if (bare) drawCardBackground(cc.getContext('2d'), sp._tint, W, H); // WOT: the gradient alone
      else await drawNotesDay(cc.getContext('2d'), sp._tint, (edits && edits.quote && edits.quote.text) || text, W, H, (edits && edits.quote) || {});
      return await toJpeg(cc);
    }
    const ws = sp.whisper, st = ws.style, hd = sp.header, quoteEdit = edits && edits.quote || {};
    let textAlign = quoteEdit.align || ws.align;
    const styles = [st, { ...st, font_family: ws.emphasis_font_family, font_weight: ws.emphasis_weight, italic: true }, hd.style, ...(sp.labels || []).map((l) => l.style)];
    await Promise.all([...new Set(styles.map((s) => s.font_family))].map(loadFontFamily));
    await Promise.all(styles.map((s) => document.fonts.load(specFont(s, 40)).catch(() => {})));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // 1. background, then (photo designs) the photo in its area with its filters and tint.
    // Non-photo references use their cleaned source surface so real shadows,
    // paper grain and lighting survive instead of being replaced by a generic texture.
    if (sp._tint && sp._tint.blur) { // a new soft colour field with grain; its shapes repainted (same colours) until the whisper's area reads clearly
      const wb = specBox(ws.box, W, H);
      let best = null, last = null;
      for (let k = 0; k < 5; k++) {
        last = k ? { ...sp._tint, look: sp._tint.look + 101 * k } : sp._tint;
        drawBlurField(ctx, last, W, H);
        const sc = Math.min(blurInk(c, wb).score, blurInk(c, { x: W * .2, y: H * .03, w: W * .6, h: H * .13 }).score + .4); // the whisper's area and the header's
        if (!best || sc > best.sc) best = { t: last, sc };
        if (sc >= 3.6) break;
      }
      if (best.t !== last) drawBlurField(ctx, best.t, W, H);
    } else if (tpl?.img && sp._tint && sp._tint.shadow) { // a new wall in light and shadow
      drawShadowWall(ctx, tpl, sp._tint, W, H);
    } else if (tpl?.img && sp.uses_photo === false && sp._surface && sp._tint) { // the template's own texture in a new colour
      drawTintedSurface(ctx, tpl, sp._tint, W, H);
    } else if (tpl?.img && sp.uses_photo === false && sp._surface) { // the template itself: its real surface
      const shift = clampN(sp.surface_hue_shift || 0, -180, 180);
      ctx.save();
      if (shift || sp.surface_light) ctx.filter = `hue-rotate(${shift}deg) saturate(1.08) brightness(${1 + clampN(sp.surface_light || 0, -.3, .3) * 1.5})`;
      drawCover(ctx, referenceSurface(tpl), 0, 0, W, H, .5, .5);
      ctx.restore();
    } else {
      specBackground(ctx, sp.background, sp.background_color, W, H, 11 + v.c * 97 + (sp.name || '').length);
    }
    const ph = sp.photo, pa = specBox(ph.area, W, H);
    const withPhoto = sp.uses_photo !== false && im && im.img;
    let avoid = [];
    if (ph.shape === 'circle') { const d = Math.min(pa.w, pa.h); pa.x += (pa.w - d) / 2; pa.y += (pa.h - d) / 2; pa.w = pa.h = d; }
    if (withPhoto && pa.w > 2 && pa.h > 2) {
      ctx.save(); shapePath(ctx, pa, ph.shape, ph.shape === 'rounded' ? (ph.corner_radius || .03) * W : 0); ctx.clip();
      ctx.filter = `brightness(${clampN(ph.brightness, .2, 3)}) contrast(${clampN(ph.contrast, .2, 3)}) saturate(${1 + (clampN(ph.saturation, 0, 3) - 1) * .5}) sepia(${clampN(ph.sepia, 0, 1) * .4}) blur(${clampN(ph.blur, 0, .05) * W}px)`;
      const crops = specCrops(im, sp, W, H), ok = crops.filter((q) => q.cost < crops[0].cost + 30); // calmest crops first, never one that cuts the face
      const { ax, ay } = ok[v.c % Math.min(3, ok.length)];
      drawCover(ctx, im.img, pa.x, pa.y, pa.w, pa.h, ax, ay);
      avoid = avoidRects(im, pa.x, pa.y, pa.w, pa.h, ax, ay, W);
      ctx.filter = 'none';
      if (ph.tint_opacity > 0 && ph.tint_blend !== 'color') {
        ctx.globalCompositeOperation = ph.tint_blend === 'normal' ? 'source-over' : ph.tint_blend;
        ctx.fillStyle = specColor(ph.tint_color, ph.tint_opacity); ctx.fillRect(pa.x, pa.y, pa.w, pa.h);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
      if (ph.border_width > 0) { ctx.strokeStyle = specColor(ph.border_color); ctx.lineWidth = ph.border_width * W; shapePath(ctx, pa, ph.shape, ph.shape === 'rounded' ? (ph.corner_radius || .03) * W : 0); ctx.stroke(); }
    }

    if (sp._film && withPhoto) filmGrain(ctx, W, H, .45); // the film look
    // 2. overlays (washes, gradients, vignettes, panels) in paint order
    // (the reference's folded-page texture is laid over the finished idea — see foldPrint)

    for (const o of sp.overlays || []) {
      const r = specBox(o.area, W, H), a = clampN(o.opacity, 0, 1);
      if (a <= 0 || r.w <= 0 || r.h <= 0) continue;
      if (o.type === 'linear-gradient') {
        const d = o.direction;
        const [x0, y0, x1, y1] = d === 'to-top' ? [0, r.y + r.h, 0, r.y] : d === 'to-bottom' ? [0, r.y, 0, r.y + r.h] : d === 'to-left' ? [r.x + r.w, 0, r.x, 0] : [r.x, 0, r.x + r.w, 0];
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, specColor(o.color, a)); g.addColorStop(1, specColor(o.color, 0));
        ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
      } else if (o.type === 'vignette') {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.hypot(r.w, r.h) / 2;
        const g = ctx.createRadialGradient(cx, cy, R * .45, cx, cy, R);
        g.addColorStop(0, specColor(o.color, 0)); g.addColorStop(1, specColor(o.color, a));
        ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
      } else if (r.w > W * .9 && r.h < H * .9 && (r.y < H * .02 || r.y + r.h > H * .98)) { // a wash along the top or bottom: soft edge
        const top = r.y < H * .02, g = ctx.createLinearGradient(0, top ? r.y : r.y + r.h, 0, top ? r.y + r.h : r.y);
        g.addColorStop(0, specColor(o.color, a)); g.addColorStop(.55, specColor(o.color, a * .8)); g.addColorStop(1, specColor(o.color, 0));
        ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
      } else {
        ctx.fillStyle = specColor(o.color, a); shapePath(ctx, r, 'rect', (o.corner_radius || 0) * W); ctx.fill();
      }
    }

    if (bare) return await toJpeg(c); // WOT ("without text"): the background alone — no divider, whisper, labels, header or logo

    // 3. decorative shapes (lines, frames, dots)
    for (const s of sp.shapes || []) {
      const r = shapeBox(s.area, W, H), sw = Math.max(1, (s.stroke_width || .003) * W);
      if (drawMotif(ctx, s, r, sw, W, H)) continue; // orb, rings, corner brackets, tick divider
      ctx.globalAlpha = clampN(s.opacity, 0, 1);
      ctx.fillStyle = ctx.strokeStyle = specColor(s.color); ctx.lineWidth = sw;
      if (s.color2 && s.color2 !== s.color && !s.type.endsWith('outline') && s.type !== 'line') {
        const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, specColor(s.color)); g.addColorStop(1, specColor(s.color2)); ctx.fillStyle = g;
      }
      if (s.type === 'line') { ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.stroke(); } else {
        shapePath(ctx, r, s.type.startsWith('circle') ? 'circle' : 'rect', (s.corner_radius || 0) * W);
        if (s.type.endsWith('outline')) ctx.stroke(); else ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 4. the whisper in the template's box and typography, key phrase emphasised the same way
    const body = st.uppercase ? text.toUpperCase() : text;
    const words = parseWhisper(body);
    const opts = emphasisOptions(words);
    const emphasis = ws.emphasis === 'none' && /\*[^*]+\*/.test(text) ? 'bold' : ws.emphasis; // your *stars* always show
    const emph = emphasis === 'none' ? words.map(() => false) : opts[v.a % opts.length];
    const bw = Math.round(st.font_weight || 400);
    const ew = Math.round(ws.emphasis_weight > bw ? ws.emphasis_weight : Math.min(900, bw + 200));
    const pf = { family: st.font_family, style: st.italic ? 'italic' : 'normal', light: bw, bold: bw, emStyle: st.italic ? 'italic' : 'normal' };
    const o = {};
    if (['bold-italic', 'bold', 'italic'].includes(emphasis)) {
      pf.emFamily = ws.emphasis === emphasis ? ws.emphasis_font_family : st.font_family;
      pf.emStyle = emphasis === 'bold' ? pf.style : 'italic';
      pf.bold = emphasis === 'italic' ? bw : ew;
    }
    if (emphasis === 'color') o.emColor = /^#[0-9a-f]{6}$/i.test(ws.emphasis_color || '') ? ws.emphasis_color : specColor(ws.emphasis_color); // hex, so the readability check keeps it
    if (emphasis === 'highlight' || emphasis === 'underline') { o.mark = emphasis; o.markColor = specColor(ws.emphasis_color); }
    let b = sp._film && withPhoto ? filmBox(c, W, H) : sp._petal && withPhoto ? petalBox(c, W, H, sp._petal.look || 0) : specBox(ws.box, W, H), lh = clampN(ws.line_height, 1, 2.2);
    if (sp._petal && b.align && !quoteEdit.align) textAlign = b.align; // left or right, on the side the photo leaves free
    { const top = headerBottom(W, tpl) + W * .035; if (b.y < top) b = { ...b, h: Math.max(W * .12, b.h - (top - b.y)), y: top }; } // below the fixed header
    const manualTemplate = tpl && tpl.textManual && tpl.text;
    if (manualTemplate) {
      b = specBox(tpl.text, W, H);
    }
    b.x += clampN(quoteEdit.dx || 0, -.35, .35) * W;
    b.y += clampN(quoteEdit.dy || 0, -.35, .35) * H;
    if (b.w < W * .2 || b.h < H * .06 || b.x + b.w < W * .08 || b.y + b.h < H * .12) {
      const top = Math.max(headerBottom(W, tpl) + W * .05, H * .26);
      b = { x: W * .08, y: top, w: W * .84, h: Math.max(H * .24, H - top - W * .14) };
    }
    if (!manualTemplate && withPhoto && pa.w < W * .95 && overlapArea(b, pa) > b.w * b.h * .05) { // card/arch/side photo: keep the whisper beside or below it
      const m = W * .04;
      const room = [
        { x: b.x, y: b.y, w: pa.x - m - b.x, h: b.h },
        { x: pa.x + pa.w + m, y: b.y, w: b.x + b.w - (pa.x + pa.w + m), h: b.h },
        { x: b.x, y: pa.y + pa.h + m, w: b.w, h: Math.min(b.h * 1.4, H - (pa.y + pa.h + m) - W * .12) },
      ].filter((r) => r.w > W * .3 && r.h > W * .12);
      if (room.length) Object.assign(b, room.reduce((a, r) => (r.w * r.h > a.w * a.h ? r : a)));
    }
    const target = clampN(st.size, .015, .2) * W * clampN(quoteEdit.size || 1, .6, 1.5);
    ctx.letterSpacing = `${(st.letter_spacing || 0) * target}px`;
    const lay = (bottom) => {
      let r = layoutRich(ctx, words, emph, pf, b.w, b.h * (bottom ? 1 : 1.25), Math.round(target * 1.1), Math.round(Math.max(W * .018, target * .45)), lh);
      if (!r.fits) r = layoutRich(ctx, words, emph, pf, b.w, (bottom || H - W * .04) - b.y, Math.round(target), Math.round(W * .016), lh); // longer whisper: grow downward
      return r;
    };
    let L = lay(null);
    if (!L.fits) { // keep the entire quote visible if the template's original box is too small
      const top = Math.max(headerBottom(W, tpl) + W * .035, Math.min(b.y, H * .24));
      const safe = { x: W * .055, y: top, w: W * .89, h: H - top - W * .06 };
      const expanded = layoutRich(ctx, words, emph, pf, safe.w, safe.h, Math.round(target), Math.max(10, Math.round(W * .012)), lh);
      if (expanded.fits || expanded.size > L.size) { b = safe; L = expanded; }
    }
    if (avoid.length && touches({ x: b.x, y: b.y, w: b.w, h: Math.max(b.h, L.lines.length * L.size * lh) }, avoid)) {
      // the whisper would sit on Pujya Gurudevshri: move it to the free space beside/above him
      const others = [];
      if (hd.show) others.push(specBox(hd.box, W, H));
      if (hd.logo !== 'none') others.push(specBox(hd.logo_box, W, H));
      for (const lab of sp.labels || []) others.push(specBox(lab.box, W, H));
      const nb = relocateText(b, avoid, others.map((r) => ({ x: r.x - W * .015, y: r.y - W * .015, w: r.w + W * .03, h: r.h + W * .03 })), W, H);
      if (nb) { b = { x: nb.x, y: nb.y, w: nb.w, h: nb.h }; L = lay(nb.maxBottom); }
    }
    const th = L.lines.length * L.size * lh;
    let ty = ws.vertical === 'middle' ? b.y + (b.h - th) / 2 : ws.vertical === 'bottom' ? b.y + b.h - th : b.y;
    ty = clampN(ty, W * .02, H - th - W * .02);
    const userInk = pickedInk(quoteEdit, c, { x: b.x, y: ty, w: b.w, h: th });
    const inkColor = userInk || st.color;
    let ink = specColor(inkColor), inkRgb = hexRgb(/^#[0-9a-f]{6}$/i.test(inkColor) ? inkColor : '#ffffff'), photoShadow = false;
    if (ws.panel_opacity > 0) {
      const p = L.size * .8;
      ctx.fillStyle = specColor(ws.panel_color, ws.panel_opacity);
      shapePath(ctx, { x: b.x - p, y: ty - p, w: b.w + 2 * p, h: th + 2 * p }, 'rect', (ws.panel_radius || 0) * W); ctx.fill();
    } else if (withPhoto) { // on a photo: judged against its light and dark parts; never a white haze
      const box = { x: b.x, y: ty, w: b.w, h: th };
      let k = busyInk(c, box, toHex(inkRgb), 3);
      if (sp._film && !k.changed) { const st = lumStats(c, box); if (st.hi - st.lo > 95) k = { ink: '#ffffff', shade: .38, glow: true, changed: true }; } // leaves, branches: white on a soft shade
      if (k.changed) {
        ink = k.ink; inkRgb = hexRgb(k.ink); photoShadow = k.glow;
        if (k.shade) softShade(ctx, box, k.shade);
        o.bgLum = relLum(inkRgb) > .5 ? 45 : 215; // the emphasis colour is made readable against the same
      }
    } else if (sp._tint && sp._tint.blur) { // a colour blur: a deep shade of the field (or white on a deep one), no scrim
      if (!userInk) { const k = blurInk(c, { x: b.x, y: ty, w: b.w, h: th }); ink = k.ink; inkRgb = hexRgb(k.ink); }
    } else { // a new background may be brighter/darker than the template's: add a soft scrim if the text would get lost
      const l = regionLum(c, { x: b.x, y: ty, w: b.w, h: th });
      if (contrast(inkRgb, [l, l, l]) < 2.4) {
        const lightInk = relLum(inkRgb) > .5, cx = b.x + b.w / 2, cy = ty + th / 2, R = Math.max(b.w, th) * .75;
        const g = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R);
        const col = lightInk ? '#101418' : '#ffffff', a = lightInk ? .38 : .5;
        g.addColorStop(0, rgba(col, a)); g.addColorStop(.6, rgba(col, a * .7)); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      }
    }
    const placed = [{ x: b.x - W * .02, y: ty - W * .02, w: b.w + W * .04, h: th + W * .04 }]; // header/labels keep clear of the whisper
    if (ws.quote_marks) drawClear(ctx, W, H, avoid, [], (ctx) => {
      ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = ws.emphasis_color && ws.emphasis !== 'none' ? specColor(ws.emphasis_color) : ink;
      ctx.font = `700 ${L.size * 3}px "${ws.emphasis_font_family || st.font_family}"`; ctx.textBaseline = 'top';
      ctx.textAlign = textAlign === 'center' ? 'center' : textAlign === 'right' ? 'right' : 'left';
      ctx.fillText('“', textAlign === 'center' ? b.x + b.w / 2 : textAlign === 'right' ? b.x + b.w : b.x, Math.max(0, ty - L.size * 2.1));
      ctx.restore();
    }, true); // a quote mark that would sit on the person is left out
    ctx.fillStyle = ink;
    if (sp._tint && sp._tint.glow && !(edits && edits.quote && edits.quote.color)) { const acc = glowAccent(c, { x: b.x, y: ty, w: b.w, h: th }, toHex(inkRgb), sp._tint.look || 0); o.emColor = acc || toHex(inkRgb); }
    if (sp._film) { // the accent suits the ink and stands apart from the photo's own colour behind the text
      const set = relLum(inkRgb) > .5 ? FILM_ACCENT_LIGHT : FILM_ACCENT_DARK, bgc = regionColour(c, { x: b.x, y: ty, w: b.w, h: th }), [bh, bs] = toHsl(bgc);
      const dist = (h) => Math.abs(((toHsl(hexRgb(h))[0] - bh) % 360 + 540) % 360 - 180);
      const ok = bs < .12 ? set : set.filter((h) => dist(h) > 50);
      o.emColor = (ok.length ? ok : set)[(sp._film.look || 0) % (ok.length || set.length)];
    }
    const handMarks = !!(tpl && tpl.family && tpl.family.hand_marks); // circle / underline words only when the reference does
    if (handMarks) o.boxes = [];
    if (ws.shadow || photoShadow) { ctx.shadowColor = photoShadow ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.35)'; ctx.shadowBlur = W * (photoShadow ? .012 : .008); ctx.shadowOffsetY = W * .0015; }
    drawRich(ctx, L, b.x, ty, b.w, textAlign, pf, lh, o);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    if (sp._tint && sp._tint.glow) drawOrnament(ctx, sp._tint.ornament, { x: b.x, y: ty, w: b.w, h: th }, toHex(inkRgb), W, H, sp._tint.look || 0); // not on the WOT
    if (handMarks && o.boxes && o.boxes.length) penMarks(ctx, o.boxes, L.size, o.boxes.find((x) => !x.em)?.ink || o.boxes[0].ink, (sp._film && sp._film.look) || v.c || 0);
    ctx.letterSpacing = '0px';

    // 5. header: the fixed header is added to every idea afterwards (stampHeader)

    // 6. fixed labels copied from the template (attribution, website, handle) — never on the person
    const brandWords = /shrimad|rajchandra|mission|dharampur|whisper/i; // the logo and header come from the reference itself, never typed
    const signature = /sadguru|gurudev|bapa|^\s*[~\-–—]/i; // no "~ Sadguru" sign-off under the whisper
    for (const lab of (sp.labels || []).filter((l) => !brandWords.test(l.text || '') && !signature.test((l.text || '').replace(/whispers?/i, '')))) placed.push(drawClear(ctx, W, H, avoid, placed, (ctx) => specLine(ctx, lab.text, specBox(lab.box, W, H), lab.align, lab.style, W)).box || placed[0]);
    return withAvoid(await toJpeg(c), avoid, placed[0]);
  }

  // Ask the AI where the person is in each photo (face + whole body) and how well the
  // photo suits this whisper. Returns an error message, or null when all went well.
  async function analyzePeople(ims, text, onProgress) {
    const todo = ims.filter((im) => im && im.img && !im.gen && !im.stock && !im.own && im.peopleText !== text);
    if (!todo.length || location.protocol === 'file:') return null;
    const batches = [];
    for (let i = 0; i < todo.length; i += 8) batches.push(todo.slice(i, i + 8));
    let done = 0, failed = null;
    const box = (b) => {
      if (!b || !(b.w > .01) || !(b.h > .01)) return null;
      const x = clampN(b.x, 0, 1), y = clampN(b.y, 0, 1);
      return { x, y, w: clampN(b.w, 0, 1 - x), h: clampN(b.h, 0, 1 - y) };
    };
    await pool(batches, 2, async (batch) => {
      if (failed) return;
      try {
        const res = await fetch('/api/find-people', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, photos: batch.map((im) => thumbB64(im.img, 512)) }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `AI answered ${res.status}`);
        for (const r of data.photos || []) {
          const im = batch[Math.round(r.photo) - 1];
          if (!im) continue;
          const face = r.has_person ? box(r.face) : null, parts = r.has_person ? (r.parts || []).map(box).filter(Boolean) : [];
          if (face) parts.push(face);
          im.face = face;
          im.parts = parts;
          im.body = parts.length ? unionBox(parts) : null; // whole person (for crops and checks)
          im.aiFit = clampN(r.whisper_fit, 0, 10);
          im.aiWhy = r.reason;
          im.peopleText = text;
          im._fit = null; // crops are chosen again with the person known
        }
      } catch (e) { failed = e.message; }
      done += batch.length;
      if (onProgress) onProgress(done, todo.length);
    });
    return failed;
  }

  // Score a photo for the pattern (used to auto-pick photos from a Drive folder).
  function photoPickScore(im, name, text) {
    const [W, H] = $('#sizeSelect').value.split('x').map(Number);
    const ref = state.templates.find((t) => t.on && isPatternRef(t));
    let s = patternFit(im, ref ? patternOf(ref) : DEFAULT_PATTERN, W, H).score;
    if (im.aiFit != null) s += (im.aiFit - 5) * 1.2; // suits this whisper, with room beside the person
    const tw = new Set((text.toLowerCase().match(/\p{L}{4,}/gu) || []));
    for (const w of (name || '').toLowerCase().match(/\p{L}{4,}/gu) || []) if (tw.has(w)) s += 1.5;
    return s;
  }

  // ---------------------------------------------------------------------------
  // Design styles (used when no reference is ticked): each is its own look —
  // typography, accent and header treatment — and is placed on the calmer part of
  // whatever image it gets. Ideas mix styles × images, never one style on all.
  // ---------------------------------------------------------------------------
  const STYLE_FONTS = {
    cormorant: { family: 'Cormorant Garamond', light: 500, bold: 600, emStyle: 'italic' },
    lora: { family: 'Lora', light: 400, bold: 500, emStyle: 'italic' },
    playfair: { family: 'Playfair Display', light: 400, bold: 500, emStyle: 'italic' },
    jost: { family: 'Jost', light: 300, bold: 600, emStyle: 'normal' },
    jostItalic: { family: 'Jost', light: 300, bold: 600, emStyle: 'italic' },
    poppins: { family: 'Poppins', light: 300, bold: 600, emStyle: 'normal' },
    inter: { family: 'Inter', light: 400, bold: 600, emStyle: 'normal' },
  };

  // Letter-spaced capitals; returns the width drawn.
  function spacedCaps(ctx, text, x, y, size, color, { family = 'Inter', weight = 600, spacing = .35, align = 'left', measure = false } = {}) {
    if (!text.trim()) return 0;
    size = Math.round(size * 1.2);
    ctx.font = `${weight} ${size}px "${family}"`;
    ctx.textBaseline = 'top';
    const chars = [...text.toUpperCase()], sp = size * spacing;
    const adv = (ch) => (ch === ' ' ? size * .6 + sp : ctx.measureText(ch).width + sp);
    const width = chars.reduce((s, ch) => s + adv(ch), -sp);
    if (measure) return width;
    let cx = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
    ctx.fillStyle = color;
    for (const ch of chars) { if (ch !== ' ') ctx.fillText(ch, cx, y); cx += adv(ch); }
    return width;
  }
  // Your uploaded logo (only when one is added). Returns its drawn width.
  function logoAt(ctx, logo, x, y, h, align = 'left') {
    if (!logo) return 0;
    const w = h * logo.naturalWidth / logo.naturalHeight;
    ctx.drawImage(logo, align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y, w, h);
    return w;
  }
  function edgeShade(ctx, W, H, zone, ty, th, alpha, tx, tw) {
    if (zone === 'left' || zone === 'right') {
      const end = zone === 'left' ? tx + tw + W * .12 : tx - W * .12;
      const g = ctx.createLinearGradient(zone === 'left' ? 0 : W, 0, end, 0);
      g.addColorStop(0, `rgba(14,16,22,${alpha})`); g.addColorStop(.6, `rgba(14,16,22,${alpha * .7})`); g.addColorStop(1, 'rgba(14,16,22,0)');
      ctx.fillStyle = g;
      if (zone === 'left') ctx.fillRect(0, 0, end, H); else ctx.fillRect(end, 0, W - end, H);
      return;
    }
    const end = zone === 'top' ? ty + th + H * .14 : ty - H * .14;
    const g = ctx.createLinearGradient(0, zone === 'top' ? 0 : H, 0, end);
    g.addColorStop(0, `rgba(14,16,22,${alpha})`); g.addColorStop(.6, `rgba(14,16,22,${alpha * .7})`); g.addColorStop(1, 'rgba(14,16,22,0)');
    ctx.fillStyle = g;
    if (zone === 'top') ctx.fillRect(0, 0, W, end); else ctx.fillRect(0, end, W, H - end);
  }

  const DESIGN_STYLES = [
    { id: 'serif', name: 'Centred serif', font: 'cormorant', align: 'center', max: .078, lh: 1.12, headroom: .03,
      decorate(ctx, d) {
        ctx.fillStyle = rgba(d.ink, .75);
        for (const y of [d.ty - d.W * .045, d.ty + d.th + d.W * .03]) ctx.fillRect(d.tx + d.tw / 2 - d.W * .06, y, d.W * .12, Math.max(2, d.W * .0022));
      },
      brand(ctx, d) {
        const y = d.zone === 'top' ? d.H - d.H * .09 : d.H * .07, size = Math.round(d.W * .021);
        const lh = d.W * .05;
        if (d.logo) logoAt(ctx, d.logo, d.W / 2, d.zone === 'top' ? y - lh - d.W * .015 : y, lh, 'center');
        spacedCaps(ctx, d.brand, d.W / 2, d.logo && d.zone !== 'top' ? y + lh + d.W * .015 : y, size, rgba(d.edgeInk, .9), { family: 'Cormorant Garamond', weight: 600, spacing: .3, align: 'center' });
      } },
    { id: 'glass', name: 'Glass card', font: 'lora', align: 'left', max: .054, lh: 1.22, width: .7, noShade: true,
      decorate(ctx, d) {
        const pad = d.W * .055, top = d.W * .1;
        const card = { x: d.tx - pad, y: d.ty - top, w: d.tw + pad * 2, h: d.th + top + pad };
        ctx.save(); roundRect(ctx, card.x, card.y, card.w, card.h, d.W * .025); ctx.clip();
        ctx.filter = `blur(${Math.round(d.W * .025)}px)`; ctx.drawImage(d.snapshot, 0, 0); ctx.filter = 'none';
        const lightCard = d.lum > 110;
        ctx.fillStyle = lightCard ? 'rgba(255,255,255,.55)' : 'rgba(18,20,26,.42)'; ctx.fillRect(card.x, card.y, card.w, card.h);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1, d.W * .0015);
        roundRect(ctx, card.x, card.y, card.w, card.h, d.W * .025); ctx.stroke();
        d.card = card;
        return { ink: lightCard ? '#2a2622' : '#ffffff', shadow: false };
      },
      brand(ctx, d) {
        const x = d.card.x + d.W * .055, y = d.card.y + d.W * .04, h = d.W * .032;
        const lw = d.logo ? logoAt(ctx, d.logo, x, y - h * .15, h) + d.W * .015 : 0;
        spacedCaps(ctx, d.brand, x + lw, y, Math.round(d.W * .017), rgba(d.ink, .7), { weight: 600 });
      } },
    { id: 'statement', name: 'Bold statement', font: 'playfair', align: 'left', max: .092, lh: 1.08, width: .82, accentEm: true,
      brand(ctx, d) {
        const y = d.zone === 'top' ? d.H - d.H * .08 : d.H * .065, x = d.W * .09, size = Math.round(d.W * .017);
        ctx.fillStyle = rgba(d.edgeInk, .85); ctx.fillRect(x, y + size * .45, d.W * .05, Math.max(2, d.W * .0025));
        const lw = d.logo ? logoAt(ctx, d.logo, x + d.W * .07, y - size * .4, size * 1.8) + d.W * .015 : 0;
        spacedCaps(ctx, d.brand, x + d.W * .07 + lw, y, size, rgba(d.edgeInk, .9), { weight: 600, spacing: .3 });
      } },
    { id: 'bar', name: 'Accent bar', font: 'jost', align: 'left', max: .058, lh: 1.2, width: .66, accentEm: true,
      decorate(ctx, d) { ctx.fillStyle = d.accent; ctx.fillRect(d.tx - d.W * .04, d.ty + d.W * .005, Math.max(3, d.W * .008), d.th - d.W * .01); },
      brand(ctx, d) {
        ctx.save(); ctx.translate(d.W - d.W * .055, d.H / 2); ctx.rotate(-Math.PI / 2);
        ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = d.W * .006;
        spacedCaps(ctx, d.brand, 0, -d.W * .008, Math.round(d.W * .016), rgba(d.edgeInk, .85), { weight: 500, spacing: .5, align: 'center' });
        ctx.restore();
        if (d.logo) logoAt(ctx, d.logo, d.W * .06, d.zone === 'top' ? d.H - d.W * .1 : d.W * .05, d.W * .045);
      } },
    { id: 'quote', name: 'Quote mark', font: 'lora', align: 'center', max: .06, lh: 1.25, top: .26, headroom: .08,
      decorate(ctx, d) {
        const size = d.W * .2;
        ctx.font = `500 ${size}px "Playfair Display"`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillStyle = rgba(d.accentHex, .7); ctx.fillText('“', d.tx + d.tw / 2, d.ty - size * .62); ctx.textAlign = 'left';
      },
      brand(ctx, d) {
        const y = d.zone === 'top' ? d.H - d.H * .08 : d.H * .065, size = Math.round(d.W * .016);
        const w = spacedCaps(ctx, d.brand, 0, 0, size, '', { weight: 500, spacing: .45, measure: true });
        spacedCaps(ctx, d.brand, d.W / 2, y, size, rgba(d.edgeInk, .9), { weight: 500, spacing: .45, align: 'center' });
        ctx.fillStyle = rgba(d.edgeInk, .6);
        for (const s of [-1, 1]) ctx.fillRect(d.W / 2 + s * (w / 2 + d.W * .02) - (s < 0 ? d.W * .06 : 0), y + size * .45, d.W * .06, Math.max(1, d.W * .0018));
        if (d.logo) logoAt(ctx, d.logo, d.W / 2, d.zone === 'top' ? y - d.W * .065 : y + size + d.W * .02, d.W * .045, 'center');
      } },
    { id: 'highlight', name: 'Highlighter', font: 'poppins', align: 'left', max: .058, lh: 1.32, width: .74, mark: 'highlight',
      brand(ctx, d) {
        const y = d.zone === 'top' ? d.H - d.H * .08 : d.H * .065, x = d.W * .09, size = Math.round(d.W * .017);
        const lw = d.logo ? logoAt(ctx, d.logo, x, y - size * .4, size * 1.8) + d.W * .015 : 0;
        spacedCaps(ctx, d.brand, x + lw, y, size, rgba(d.edgeInk, .9), { family: 'Poppins', weight: 600, spacing: .4 });
      } },
    { id: 'frame', name: 'Thin frame', font: 'jostItalic', align: 'center', max: .06, lh: 1.22,
      decorate(ctx, d) {
        const m = d.W * .045, size = Math.round(d.W * .017);
        const bw = d.brand.trim() ? spacedCaps(ctx, d.brand, 0, 0, size, '', { weight: 500, spacing: .45, measure: true }) + d.W * .05 : 0;
        ctx.strokeStyle = rgba(d.edgeInk, .85); ctx.lineWidth = Math.max(2, d.W * .0022);
        ctx.beginPath();
        ctx.moveTo(d.W / 2 - bw / 2, m); ctx.lineTo(m, m); ctx.lineTo(m, d.H - m); ctx.lineTo(d.W - m, d.H - m); ctx.lineTo(d.W - m, m); ctx.lineTo(d.W / 2 + bw / 2, m);
        ctx.stroke();
        d.frameM = m;
      },
      brand(ctx, d) {
        const size = Math.round(d.W * .017);
        spacedCaps(ctx, d.brand, d.W / 2, d.frameM - size / 2, size, rgba(d.edgeInk, .95), { weight: 500, spacing: .45, align: 'center' });
        if (d.logo) logoAt(ctx, d.logo, d.W / 2, d.H - d.frameM - d.W * .075, d.W * .045, 'center');
      } },
    { id: 'underline', name: 'Underlined', font: 'inter', align: 'left', max: .05, lh: 1.3, width: .76, mark: 'underline', accentEm: true,
      brand(ctx, d) {
        const y = d.zone === 'top' ? d.H - d.H * .08 : d.H * .065, x = d.W * .09, size = Math.round(d.W * .016);
        const lw = d.logo ? logoAt(ctx, d.logo, x, y - size * .4, size * 1.8) + d.W * .015 : 0;
        spacedCaps(ctx, d.brand, x + lw, y, size, rgba(d.edgeInk, .9), { weight: 700, spacing: .35 });
      } },
  ];

  // Ink that stays readable on a colour.
  const darkInkFor = (P) => { const [h, s] = toHsl(P.mid); return toHex(hslToRgb([h, Math.min(.35, s), .16])); };

  async function renderStyled({ style, pat, im, v, text, W, H, logo, brand, place, edits = null }) {
    const quoteEdit = edits && edits.quote || {};
    if (quoteEdit.font) await loadFontFamily(quoteEdit.font);
    const pf = fontEdit(STYLE_FONTS[style.font], quoteEdit);
    const tone = PATTERN_TONES[v.c % PATTERN_TONES.length];
    await Promise.all([document.fonts.load(richFont(pf, false, 40)), document.fonts.load(richFont(pf, true, 40)), document.fonts.load('600 20px Inter'), document.fonts.load('500 20px Inter'), document.fonts.load('700 20px Inter'), document.fonts.load('600 20px Poppins'), document.fonts.load('500 40px "Playfair Display"'), document.fonts.load('600 20px "Cormorant Garamond"')]);
    const words = parseWhisper(text), opts = emphasisOptions(words);
    const emph = opts[v.a % opts.length];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // 1. background image
    const painted = !!im.gen;
    const fit = painted ? { ax: .5, ay: .5 } : patternFit(im, pat, W, H);
    ctx.filter = painted ? 'none' : tone.filter;
    drawCover(ctx, im.img, 0, 0, W, H, fit.ax, fit.ay);
    ctx.filter = 'none';
    if (!painted && tone.tint) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = tone.tint; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }

    // 2. text on the emptiest part — top, bottom, left or right — never on a face
    const sg = sceneGrid(c);
    sg.avoid = avoidRects(im, 0, 0, W, H, fit.ax, fit.ay, W);
    const zones = [
      { id: 'top', box: { x: W * .06, y: H * .1, w: W * .88, h: H * .38 }, bias: .92 },
      { id: 'top-left', box: { x: W * .06, y: H * .12, w: W * .42, h: H * .28 }, bias: 1 },
      { id: 'top-right', box: { x: W * .52, y: H * .12, w: W * .42, h: H * .28 }, bias: 1 },
      { id: 'bottom-left', box: { x: W * .06, y: H * .58, w: W * .42, h: H * .28 }, bias: 1 },
      { id: 'bottom-right', box: { x: W * .52, y: H * .58, w: W * .42, h: H * .28 }, bias: 1 },
      { id: 'bottom', box: { x: W * .06, y: H * .52, w: W * .88, h: H * .38 }, bias: 1 },
      { id: 'left', box: { x: W * .05, y: H * .2, w: W * .44, h: H * .6 }, bias: 1.05 },
      { id: 'right', box: { x: W * .51, y: H * .2, w: W * .44, h: H * .6 }, bias: 1.05 },
    ];
    const wants = (id) => (place === 'side' ? id === 'left' || id === 'right' : place && id.startsWith(place)); // each idea leans to its own spot, for variety
    const zone = style.zone || zones.map((z) => ({ id: z.id, cost: zoneCost(sg, z.box, W, H) * z.bias * (wants(z.id) ? .55 : 1) })).reduce((a, b) => (b.cost < a.cost ? b : a)).id;
    const side = zone === 'left' || zone === 'right';
    let tw = side ? W * .4 : W * (style.align === 'center' ? .8 : style.width || .72);
    let tx = zone === 'left' ? W * .08 : zone === 'right' ? W * .53 : style.align === 'center' ? (W - tw) / 2 : W * .09;
    const lh = style.lh || 1.2;
    const maxSize = Math.round(W * style.max * (side ? .8 : 1) * clampN(quoteEdit.size || 1, .6, 1.5));
    let L = layoutRich(ctx, words, emph, pf, tw, H * (side ? .5 : .34), maxSize, Math.round(W * .028), lh);
    if (!L.fits) L = layoutRich(ctx, words, emph, pf, tw, H * (side ? .62 : .48), maxSize, Math.round(W * .022), lh);
    let th = L.lines.length * L.size * lh;
    let ty = side ? Math.max(H * (style.top || .18), (H - th) / 2) : zone.startsWith('top') ? H * (style.top || .18) : H * .85 - th;
    if (sg.avoid.length && touches({ x: tx, y: ty, w: tw, h: th }, sg.avoid)) { // would sit on the person: move beside/above him
      const nb = relocateText({ x: tx, y: ty, w: tw, h: th }, sg.avoid, [], W, H);
      if (nb) {
        tx = nb.x; tw = nb.w;
        L = layoutRich(ctx, words, emph, pf, tw, nb.h, maxSize, Math.round(W * .028), lh);
        if (!L.fits) L = layoutRich(ctx, words, emph, pf, tw, nb.maxBottom - nb.y, maxSize, Math.round(W * .02), lh);
        th = L.lines.length * L.size * lh;
        ty = clampN(nb.y, nb.y, nb.maxBottom - th);
      }
    }
    ty = Math.max(ty, headerBottom(W) + W * (.035 + (style.headroom || 0))); // below the fixed header (and room for a quote mark or rule above the text)
    tx += clampN(quoteEdit.dx || 0, -.35, .35) * W;
    ty += clampN(quoteEdit.dy || 0, -.35, .35) * H;
    const quoteAlign = quoteEdit.align || style.align;
    const lum = regionLum(c, { x: tx, y: ty, w: tw, h: th });
    const edgeLum = regionLum(c, { x: 0, y: zone.startsWith('top') ? H * .85 : 0, w: W, h: H * .15 });
    const P = patPalette(pat);
    let light = lum < 165;
    if (!style.noShade && light && lum > 105) edgeShade(ctx, W, H, zone.startsWith('top') ? 'top' : zone, ty, th, Math.min(.55, Math.max(.18, (lum - 95) / 230)), tx, tw);
    const d = { W, H, tx, ty, tw, th, zone, lum, logo, brand, snapshot: null, ink: light ? '#ffffff' : darkInkFor(P), edgeInk: edgeLum < 170 ? '#ffffff' : darkInkFor(P) };
    const acc = light ? lighten(P.accent, .35) : darken(P.accent, .4);
    d.accentHex = toHex(acc); d.accent = d.accentHex;
    if (style.id === 'glass') { d.snapshot = document.createElement('canvas'); d.snapshot.width = W; d.snapshot.height = H; d.snapshot.getContext('2d').drawImage(c, 0, 0); }
    const over = !style.decorate ? {} : style.id === 'quote' ? drawClear(ctx, W, H, sg.avoid, [], (x) => style.decorate(x, d), true).ret || {} : style.decorate(ctx, d) || {}; // a quote mark on the person is left out
    const ink = pickedInk(quoteEdit, c, { x: tx, y: ty, w: tw, h: th }) || over.ink || d.ink;
    const shadow = over.shadow !== undefined ? over.shadow : relLum(hexRgb(ink)) > .5;
    d.ink = ink;

    // 3. whisper (key phrase: accent colour, highlight or underline)
    const o = {};
    if (style.accentEm) o.emColor = relLum(hexRgb(ink)) > .5 ? toHex(lighten(P.accent, .45)) : toHex(darken(P.accent, .45));
    if (style.mark === 'highlight') { o.mark = 'highlight'; o.markColor = toHex(lighten(P.accent, .3)); o.emColor = '#1f1b18'; }
    if (style.mark === 'underline') { o.mark = 'underline'; o.markColor = o.emColor || d.accent; }
    ctx.fillStyle = ink;
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = W * .008; ctx.shadowOffsetY = W * .0012; }
    drawRich(ctx, L, tx, ty, tw, quoteAlign, pf, lh, o);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    // 4. header text + your logo — never on the person
    const wr = d.card || { x: tx - W * .03, y: ty - W * .03, w: tw + W * .06, h: th + W * .06 };
    if (style.brand && (brand.trim() || logo)) drawClear(ctx, W, H, sg.avoid, [wr], (x) => style.brand(x, d));
    return withAvoid(await toJpeg(c), sg.avoid, wr);
  }

  // ---------------------------------------------------------------------------
  // Series templates — the monthly sample designs, used when no reference is ticked.
  // Each is a whole look (background, card, type, colours, and where the logo and
  // header go), varied by palette, photo and alignment so every idea is new.
  // ---------------------------------------------------------------------------
  const srnd = (seed) => {
    let a = [...String(seed)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0, 1779033703);
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const SERIES_FONTS = {
    fraunces: { family: 'Fraunces', light: 400, bold: 700, emStyle: 'normal' },
    poppinsB: { family: 'Poppins', light: 400, bold: 600, emStyle: 'normal' },
    jostB: { family: 'Jost', light: 400, bold: 600, emStyle: 'normal' },
  };
  const seriesFont = (id) => SERIES_FONTS[id] || STYLE_FONTS[id];
  let grainTile = null;
  function fineGrain(ctx, W, H, a = .05) { // very fine, light grain — texture, not noise
    if (!grainTile) {
      grainTile = document.createElement('canvas'); grainTile.width = grainTile.height = 256;
      const x = grainTile.getContext('2d'), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const g = 128 + (Math.random() - .5) * 80; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
    }
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a;
    ctx.fillStyle = ctx.createPattern(grainTile, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // Paint at quarter size with a margin, blur, and scale up: smooth colour fields, quickly.
  function softLayer(W, H, blur, draw) {
    const k = .25, P = blur * 2.5;
    const c = document.createElement('canvas'); c.width = Math.ceil((W + 2 * P) * k); c.height = Math.ceil((H + 2 * P) * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(P, P); draw(x, P);
    const b = document.createElement('canvas'); b.width = c.width; b.height = c.height;
    const y = b.getContext('2d'); y.filter = `blur(${Math.max(.5, blur * k)}px)`; y.drawImage(c, 0, 0);
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(b, P * k, P * k, W * k, H * k, 0, 0, W, H);
    return o;
  }
  const pickInk = (c, box, dark, light = '#ffffff') => (regionLum(c, box) < 150 ? light : dark);
  const textGlow = (ctx, W, on) => { ctx.shadowColor = on ? 'rgba(0,0,0,.32)' : 'transparent'; ctx.shadowBlur = on ? W * .008 : 0; ctx.shadowOffsetY = on ? W * .0012 : 0; };
  const lineBoxes = (L, x, y, w, align, lh) => L.lines.map((ln, li) => { // where drawRich puts each line
    const lw = ln.words.reduce((s, wd) => s + wd.w, 0) + Math.max(0, ln.words.length - 1) * L.sp;
    return { x: align === 'center' ? x + (w - lw) / 2 : align === 'right' ? x + w - lw : x, y: y + li * L.size * lh, w: lw, h: L.size };
  });
  function swirlField(x, P, W, H, cols, r) { // flowing ribbons of colour (blurred afterwards)
    x.fillStyle = cols[0]; x.fillRect(-P, -P, W + 2 * P, H + 2 * P);
    x.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      x.strokeStyle = cols[1 + (i % (cols.length - 1))]; x.globalAlpha = .55 + r() * .35; x.lineWidth = W * (.07 + r() * .16);
      const y0 = H * r();
      x.beginPath(); x.moveTo(-W * .25, y0);
      x.bezierCurveTo(W * (.15 + r() * .3), y0 + H * (r() - .5) * 1.1, W * (.5 + r() * .3), y0 + H * (r() - .5) * 1.1, W * 1.25, H * r());
      x.stroke();
    }
    x.globalAlpha = 1;
  }
  function tornPath(ctx, x, y, w, h, r, W) { // paper torn along the top and bottom
    ctx.beginPath();
    const st = W * .012;
    ctx.moveTo(x, y + (r() - .5) * W * .01);
    for (let px = x + st; px < x + w; px += st * (.6 + r() * .8)) ctx.lineTo(px, y + (r() - .5) * W * .012);
    ctx.lineTo(x + w, y + (r() - .5) * W * .01);
    ctx.lineTo(x + w + (r() - .5) * W * .004, y + h * .5);
    ctx.lineTo(x + w, y + h + (r() - .5) * W * .012);
    for (let px = x + w - st; px > x; px -= st * (.6 + r() * .8)) ctx.lineTo(px, y + h + (r() - .5) * W * .016);
    ctx.lineTo(x, y + h + (r() - .5) * W * .012);
    ctx.lineTo(x + (r() - .5) * W * .004, y + h * .5);
    ctx.closePath();
  }
  function tape(ctx, cx, cy, w, h, ang, W) { // a strip of masking tape with nicked ends
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
    for (let i = 1; i <= 4; i++) ctx.lineTo(-w / 2 + (i % 2 ? W * .006 : 0), -h / 2 + h * i / 4);
    ctx.lineTo(w / 2, h / 2);
    for (let i = 1; i <= 4; i++) ctx.lineTo(w / 2 - (i % 2 ? W * .006 : 0), h / 2 - h * i / 4);
    ctx.closePath();
    ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowBlur = W * .006; ctx.shadowOffsetY = W * .002;
    ctx.fillStyle = 'rgba(234,224,198,.86)'; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-w / 2, -h / 2, w, h * .35);
    ctx.restore();
  }
  function notesIcons(ctx, x, y, s, col, W) { // undo, redo, share, more — right-aligned at x
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(2, W * .0045); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const gap = s * 1.9;
    // more: circle with three dots
    let cx = x - s / 2;
    ctx.beginPath(); ctx.arc(cx, y, s * .5, 0, Math.PI * 2); ctx.stroke();
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(cx + d * s * .2, y, s * .055, 0, Math.PI * 2); ctx.fill(); }
    // share: box with an arrow up
    cx -= gap;
    ctx.beginPath(); ctx.moveTo(cx - s * .2, y - s * .08); ctx.lineTo(cx - s * .38, y - s * .08); ctx.lineTo(cx - s * .38, y + s * .5); ctx.lineTo(cx + s * .38, y + s * .5); ctx.lineTo(cx + s * .38, y - s * .08); ctx.lineTo(cx + s * .2, y - s * .08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, y + s * .22); ctx.lineTo(cx, y - s * .55); ctx.moveTo(cx - s * .2, y - s * .35); ctx.lineTo(cx, y - s * .55); ctx.lineTo(cx + s * .2, y - s * .35); ctx.stroke();
    // redo, then undo: a curved arrow
    for (const dir of [1, -1]) {
      cx -= gap;
      ctx.beginPath(); ctx.arc(cx, y + s * .12, s * .34, dir > 0 ? Math.PI * 1.05 : -Math.PI * .05, dir > 0 ? Math.PI * 1.95 : Math.PI * -.95, dir < 0); ctx.stroke();
      const hx = cx + dir * s * .34, hy = y + s * .12;
      ctx.beginPath(); ctx.moveTo(hx - dir * s * .16, hy - s * .04); ctx.lineTo(hx, hy + s * .14); ctx.lineTo(hx + dir * s * .14, hy - s * .06); ctx.stroke();
    }
    ctx.restore();
  }

  // Colour palettes, each built from one hue: pale ground, muted wall, deep wall, vivid
  // colours, a complementary soft tone, and dark inks — any palette fits any background.
  const hsl = (h, s, l) => {
    h = ((h % 360) + 360) % 360;
    const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return toHex([f(0) * 255, f(8) * 255, f(4) * 255]);
  };
  const makePal = (h, name = '') => ({
    h, name, light: hsl(h, .6, .93), wall: hsl(h, .3, .83), deep: hsl(h, .42, .27),
    a: hsl(h, .8, .55), b: hsl(h + 25, .9, .72), c: hsl(h - 20, .75, .62), soft: hsl(((h + 170) % 360 > 55 && (h + 170) % 360 < 160) ? 32 : h + 170, .75, .83), // complementary pastel (never a sour green-yellow)
    ink: hsl(h, .45, .15), ink2: hsl(h, .6, .25), glow: hsl(h + 15, .9, .8), hl: hsl(h, .95, .86),
  });
  const SERIES_PALS = [['Saffron', 28], ['Marigold', 42], ['Rose', 350], ['Coral', 10], ['Lilac', 275],
    ['Indigo', 230], ['Sky', 205], ['Teal', 175], ['Sage', 120], ['Olive', 65]].map(([n, h]) => makePal(h, n));
  function palFromImage(im) { // the photo's own main hue
    if (im._pal) return im._pal;
    let hx = 0, hy = 0;
    try {
      const c = document.createElement('canvas'); c.width = c.height = 16;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im.img, 0, 0, 16, 16);
      const d = x.getImageData(0, 0, 16, 16).data;
      for (let i = 0; i < d.length; i += 4) { const [h, s, l] = toHsl([d[i], d[i + 1], d[i + 2]]); const w = s * (1 - Math.abs(l - .5) * 2); hx += Math.cos(h * Math.PI / 180) * w; hy += Math.sin(h * Math.PI / 180) * w; }
    } catch { /* default hue */ }
    const h = hx || hy ? (Math.atan2(hy, hx) * 180 / Math.PI + 360) % 360 : 30;
    return (im._pal = makePal(h, 'photo'));
  }

  // Backgrounds: painted (in any palette) or a photo.
  const SERIES_PAINTS = {
    glow: { name: 'Colour glow', paint(S) {
      const { ctx, W, H, rnd, pal } = S, alt = rnd() < .5;
      const spots = alt ? [[.22, .28, .4], [.82, .74, .44], [.58, .46, .28], [.12, .86, .26]] : [[.5, .5, .38], [.16, .16, .3], [.88, .86, .36], [.88, .12, .2]];
      const cols = [pal.a, pal.b, pal.c, rnd() < .5 ? pal.soft : pal.b];
      ctx.drawImage(softLayer(W, H, W * .1, (x, P) => {
        x.fillStyle = pal.light; x.fillRect(-P, -P, W + 2 * P, H + 2 * P);
        spots.forEach(([sx, sy, r], i) => {
          const col = cols[i], R = W * (r + rnd() * .08), gx = W * (sx + (rnd() - .5) * .12), gy = H * (sy + (rnd() - .5) * .1);
          const g = x.createRadialGradient(gx, gy, 0, gx, gy, R);
          g.addColorStop(0, col); g.addColorStop(.55, rgba(col, .8)); g.addColorStop(1, rgba(col, 0));
          x.fillStyle = g; x.beginPath(); x.arc(gx, gy, R, 0, Math.PI * 2); x.fill();
        });
      }), 0, 0);
      if (rnd() < .6) {
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1.5, W * .0018);
        for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(W * (alt ? .1 : .9), H * (i ? .9 : .1), W * (.26 + i * .12 + rnd() * .05), 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
      }
      fineGrain(ctx, W, H, .05);
    } },
    leaves: { name: 'Leaf shadow', paint(S) { paintWall(S); leafShadow(S); fineGrain(S.ctx, S.W, S.H, .035); } },
    window: { name: 'Window light', paint(S) { paintWall(S); windowLight(S); fineGrain(S.ctx, S.W, S.H, .035); } },
    plaster: { name: 'Painted wall', dark: true, paint(S) {
      const { ctx, W, H, rnd, pal } = S, base = hexRgb(pal.deep);
      ctx.drawImage(softLayer(W, H, W * .014, (x, P) => {
        x.fillStyle = pal.deep; x.fillRect(-P, -P, W + 2 * P, H + 2 * P);
        for (let i = 0; i < 320; i++) {
          x.fillStyle = toHex(i % 2 ? lighten(base, .1) : darken(base, .12)); x.globalAlpha = .25 + rnd() * .35;
          x.beginPath(); x.arc(rnd() * W, rnd() * H, W * (.008 + rnd() * .05), 0, Math.PI * 2); x.fill();
        }
        x.globalAlpha = 1;
      }), 0, 0);
      fineGrain(ctx, W, H, .1);
      const lx = rnd() < .5 ? .2 : .8, lg = ctx.createRadialGradient(W * lx, H * .12, 0, W * lx, H * .12, W * 1.1);
      lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      const vg = ctx.createRadialGradient(W / 2, H / 2, W * .35, W / 2, H / 2, Math.hypot(W, H) * .62);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    } },
    gradient: { name: 'Gradient', paint(S) {
      const { ctx, W, H, rnd, pal } = S, flip = rnd() < .5;
      const g = ctx.createLinearGradient(flip ? W : 0, 0, flip ? 0 : W, H);
      g.addColorStop(0, pal.a); g.addColorStop(1, rnd() < .5 ? pal.b : pal.soft);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(softLayer(W, H, W * .12, (x) => { x.fillStyle = rgba(pal.b, .7); x.beginPath(); x.arc(W * (.2 + rnd() * .6), H * (.15 + rnd() * .7), W * .35, 0, Math.PI * 2); x.fill(); }), 0, 0);
      fineGrain(ctx, W, H, .04);
    } },
    swirl: { name: 'Colour swirl', paint(S) {
      const { ctx, W, H, pal } = S, seed = S.rnd();
      ctx.drawImage(softLayer(W, H, W * .06, (x, P) => swirlField(x, P, W, H, [pal.a, pal.soft, pal.c], srnd(seed))), 0, 0);
      fineGrain(ctx, W, H, .04);
    } },
  };
  function paintWall(S) {
    const { ctx, W, H, pal } = S, base = hexRgb(pal.wall), g = ctx.createLinearGradient(0, 0, W * .5, H);
    g.addColorStop(0, toHex(lighten(base, .22))); g.addColorStop(1, toHex(darken(base, .07)));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function leafShadow(S) {
    const { ctx, W, H, pal } = S, shade = toHex(darken(hexRgb(pal.wall), .55)), seed = S.rnd();
    const leaves = (x) => {
      const r = srnd(seed), right = r() < .5;
      x.fillStyle = shade; x.strokeStyle = shade; x.lineCap = 'round';
      for (let b = 0; b < 3; b++) {
        const sx = right ? W * 1.05 : -W * .05, sy = H * (-.05 + r() * .4);
        const ex = right ? W * (.3 + r() * .25) : W * (.45 + r() * .25), ey = sy + H * (.12 + r() * .3);
        const c1x = (sx + ex) / 2 + (r() - .5) * W * .3, c1y = (sy + ey) / 2 + (r() - .5) * H * .2;
        x.lineWidth = W * .006; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(c1x, c1y, ex, ey); x.stroke();
        const n = 9 + Math.floor(r() * 6);
        for (let i = 1; i <= n; i++) {
          const t = i / (n + 1), px = (1 - t) ** 2 * sx + 2 * (1 - t) * t * c1x + t * t * ex, py = (1 - t) ** 2 * sy + 2 * (1 - t) * t * c1y + t * t * ey;
          const ang = Math.atan2(ey - sy, ex - sx) + (i % 2 ? 1 : -1) * (.55 + r() * .5), len = W * (.045 + r() * .04);
          x.save(); x.translate(px, py); x.rotate(ang); x.beginPath(); x.ellipse(len * .55, 0, len * .55, len * .19, 0, 0, Math.PI * 2); x.fill(); x.restore();
        }
      }
    };
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = .16; ctx.drawImage(softLayer(W, H, W * .03, (x, P) => { x.fillStyle = '#fff'; x.fillRect(-P, -P, W + 2 * P, H + 2 * P); leaves(x); }), 0, 0);
    ctx.globalAlpha = .22; ctx.drawImage(softLayer(W, H, W * .006, (x, P) => { x.fillStyle = '#fff'; x.fillRect(-P, -P, W + 2 * P, H + 2 * P); leaves(x); }), 0, 0);
    ctx.restore();
  }
  function windowLight(S) {
    const { ctx, W, H, pal, rnd } = S, shade = toHex(darken(hexRgb(pal.wall), .55));
    ctx.fillStyle = rgba(shade, .12); ctx.fillRect(0, 0, W, H);
    const x0 = W * (.08 + rnd() * .25), y0 = H * (.05 + rnd() * .1), pw = W * .24, ph = H * .26, sk = W * (rnd() < .5 ? .16 : -.12), gp = W * .028;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(softLayer(W, H, W * .012, (x, P) => {
      x.fillStyle = '#000'; x.fillRect(-P, -P, W + 2 * P, H + 2 * P);
      x.fillStyle = 'rgba(255,238,214,.55)';
      for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const px = x0 + cx * (pw + gp) + cy * (sk + gp * .5), py = y0 + cy * (ph + gp);
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + pw, py); x.lineTo(px + pw + sk, py + ph); x.lineTo(px + sk, py + ph); x.closePath(); x.fill();
      }
    }), 0, 0);
    ctx.restore();
  }
  // Ink for words over a spot: white on dark (cream on a painted wall), the palette's dark ink on light.
  const inkOn = (S, box) => (regionLum(S.c, box) < 150
    ? (S.im.dark ? { ink: '#f4ead4', em: '#f5d797', light: true } : { ink: '#ffffff', em: S.pal.glow, light: true })
    : { ink: S.pal.ink, em: S.pal.ink2, light: false });
  function shadeBehind(S, box, fromBottom) { // photos only: a soft shade from the nearest edge when the spot is mid-bright
    if (S.im.gen) return;
    const lum = regionLum(S.c, box);
    if (lum <= 105 || lum >= 180) return;
    const { ctx, W, H } = S, end = fromBottom ? box.y - H * .14 : box.y + box.h + H * .14, g = ctx.createLinearGradient(0, fromBottom ? H : 0, 0, end);
    g.addColorStop(0, 'rgba(12,16,26,.45)'); g.addColorStop(1, 'rgba(12,16,26,0)');
    ctx.fillStyle = g; ctx.fillRect(0, Math.min(fromBottom ? H : 0, end), W, Math.abs(end - (fromBottom ? H : 0)));
  }

  // Layouts (from the monthly samples) — each one works on any background above.
  const SERIES = [
    { id: 'title', name: 'Open title', fonts: ['playfair', 'lora', 'fraunces', 'cormorant'], draw(S) {
      const { ctx, W, H, alt } = S;
      S.bg(alt ? .62 : .4);
      const A = S.A, tw = A.w * (S.person ? .9 : .8), tx = A.x + (A.w - tw) / 2, t = S.fit(tw, Math.min(H * .3, A.h * .9), .058, .03, 1.28);
      const ty = S.person ? (alt ? A.y + A.h - t.h : A.y) : alt ? H * .87 - t.h : headerBottom(W) + W * .06, box = S.tb = { x: tx, y: ty, w: tw, h: t.h };
      shadeBehind(S, box, alt);
      const k = inkOn(S, box);
      ctx.fillStyle = k.ink; textGlow(ctx, W, k.light && !S.im.gen);
      drawRich(ctx, t.L, tx, ty, tw, 'center', S.pf, t.lh, { emColor: k.em });
      textGlow(ctx, W, false);
      return { pos: 'top' };
    } },
    { id: 'centre', name: 'Centre words', fonts: ['lora', 'playfair', 'fraunces', 'cormorant'], draw(S) {
      const { ctx, W, H, alt } = S;
      S.bg(.5);
      const A = S.A, tw = A.w * (S.person ? .9 : alt ? .74 : .78), tx = alt && !S.person ? A.x + A.w * .1 : A.x + (A.w - tw) / 2, t = S.fit(tw, Math.min(H * .42, A.h * .9), .066, .032, 1.24);
      const ty = S.person ? A.y + (A.h - t.h) / 2 : clampN((alt ? H * .42 : H / 2) - t.h / 2, W * .14, H - W * .17 - t.h), box = S.tb = { x: tx, y: ty, w: tw, h: t.h };
      if (!S.im.gen && regionLum(S.c, box) > 105 && regionLum(S.c, box) < 180) { S.ctx.fillStyle = 'rgba(12,16,26,.3)'; S.ctx.fillRect(0, 0, W, H); }
      const k = inkOn(S, box);
      ctx.fillStyle = k.ink; textGlow(ctx, W, k.light && !S.im.gen);
      drawRich(ctx, t.L, tx, ty, tw, alt ? 'left' : 'center', S.pf, t.lh, { emColor: k.em });
      textGlow(ctx, W, false);
      return { pos: 'split' };
    } },
    { id: 'quote', name: 'Quote', fonts: ['poppins', 'jost', 'fraunces', 'lora'], draw(S) {
      const { ctx, W, H, alt } = S;
      S.bg(.5);
      const A = S.A, tw = A.w * (S.person ? .86 : .78), tx = alt ? A.x + (A.w - tw) / 2 : A.x + A.w * (S.person ? .08 : .11), qs = W * (S.person ? .1 : .13);
      const t = S.fit(tw, Math.min(H * .38, A.h * .8 - qs * .8), .05, .028, 1.4);
      const ty = S.person ? A.y + qs * .8 + (A.h - qs * .8 - t.h) / 2 : clampN(H * .5 - t.h / 2 + qs * .3, W * .12 + qs * .7, H - W * .16 - t.h), box = S.tb = { x: tx, y: ty - qs * .8, w: tw, h: t.h + qs * .8 };
      if (!S.im.gen && regionLum(S.c, box) > 105 && regionLum(S.c, box) < 180) { ctx.fillStyle = 'rgba(12,16,26,.32)'; ctx.fillRect(0, 0, W, H); }
      const k = inkOn(S, box);
      ctx.fillStyle = rgba(k.ink, .6); ctx.font = `500 ${qs}px "Playfair Display"`; ctx.textBaseline = 'top'; ctx.textAlign = alt ? 'center' : 'left';
      ctx.fillText('“', alt ? tx + tw / 2 : tx - W * .01, ty - qs * .78); ctx.textAlign = 'left';
      ctx.fillStyle = k.ink; textGlow(ctx, W, k.light && !S.im.gen);
      drawRich(ctx, t.L, tx, ty, tw, alt ? 'center' : 'left', S.pf, t.lh, { emColor: k.em });
      textGlow(ctx, W, false);
      return { pos: 'split' };
    } },
    { id: 'petal', name: 'Soft wash', fonts: ['fraunces', 'playfair', 'lora'], skip: (im, W, H) => im.dark || im.paintId === 'swirl' || !!seriesArea(im, W, H), draw(S) { // a white wash never goes over him
      const { ctx, W, H, alt } = S;
      S.bg(.5, alt ? .7 : .5);
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, 'rgba(255,250,248,.82)'); g.addColorStop(.6, 'rgba(255,250,248,.55)'); g.addColorStop(1, 'rgba(255,250,248,.12)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const tx = W * .09, tw = W * .66, t = S.fit(tw, H * .42, .062, .03, 1.24);
      const ty = clampN(H * .32 - t.h * .2, W * .14, H - W * .17 - t.h);
      if (regionLum(S.c, { x: tx, y: ty, w: tw, h: t.h }) < 185) { ctx.fillStyle = 'rgba(255,250,248,.4)'; ctx.fillRect(0, 0, W, H); }
      const ink = alt ? S.pal.ink2 : '#6b1e2b';
      ctx.fillStyle = ink;
      drawRich(ctx, t.L, tx, ty, tw, 'left', S.pf, t.lh);
      return { pos: 'split', ink };
    } },
    { id: 'note', name: 'Torn note', fonts: ['poppinsB', 'fraunces', 'lora'], skip: (im, W, H) => { const a = seriesArea(im, W, H); return !!a && (!a.box || a.box.w < W * .42); }, draw(S) {
      const { ctx, W, H, im, rnd, alt } = S;
      S.bg(.5);
      const A = S.A, nw = S.person ? A.w * .94 : W * .76, nx = A.x + (A.w - nw) / 2, pad = Math.min(W * .07, nw * .09), bh = S.person ? 0 : W * .095; // beside him: logo and header outside the note
      const t = S.fit(nw - 2 * pad, Math.min(H * .4, A.h * .7), .048, .027, 1.45);
      const nh = pad * .8 + bh + W * .035 + t.h + pad, ny = S.person ? A.y + Math.max(0, (A.h - nh) / 2) : clampN((H - nh) / 2, W * .06, H - nh - W * .06);
      S.tb = { x: nx, y: ny - W * .03, w: nw, h: nh + W * .03 };
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = W * .03; ctx.shadowOffsetY = W * .01;
      tornPath(ctx, nx, ny, nw, nh, srnd(`${im.id}|${alt}`), W);
      ctx.fillStyle = rnd() < .5 ? '#f7f1e4' : toHex(mix(hexRgb(S.pal.light), [250, 246, 238], .5)); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.clip();
      ctx.filter = `blur(${W * .008}px)`; // soft crumple creases
      for (let i = 0; i < 9; i++) {
        ctx.strokeStyle = i % 2 ? 'rgba(120,100,70,.07)' : 'rgba(255,255,255,.5)'; ctx.lineWidth = W * (.01 + rnd() * .02);
        ctx.beginPath(); ctx.moveTo(nx + rnd() * nw, ny - W * .02); ctx.lineTo(nx + rnd() * nw, ny + nh + W * .02); ctx.stroke();
      }
      ctx.filter = 'none';
      fineGrain(ctx, W, H, .05);
      ctx.restore();
      if (alt) { tape(ctx, nx + W * .02, ny + W * .01, W * .18, W * .05, -.7, W); tape(ctx, nx + nw - W * .02, ny + W * .01, W * .18, W * .05, .7, W); }
      else tape(ctx, W / 2, ny + W * .004, W * .22, W * .055, (rnd() - .5) * .12, W);
      const ink = rnd() < .5 ? '#6b1e2b' : S.pal.ink2, ty = ny + pad * .8 + bh + W * .035;
      ctx.fillStyle = ink;
      drawRich(ctx, t.L, nx + pad, ty, nw - 2 * pad, 'center', S.pf, t.lh);
      return S.person ? { pos: 'split' } : { pos: 'note', box: { x: nx, y: ny + pad * .8, w: nw }, ink, logoInk: ink };
    } },
    { id: 'phone', name: 'Phone note', fonts: ['lora', 'fraunces', 'poppinsB'], skip: (im, W, H) => { const a = seriesArea(im, W, H); return !!a && (!a.box || a.box.w < W * .6); }, draw(S) {
      const { ctx, W, H, alt } = S;
      S.bg(.5);
      const A = S.A, cw = S.person ? A.w * .96 : W * .84, cx = A.x + (A.w - cw) / 2, pad = W * .065, tb = W * .11;
      const t = S.fit(cw - 2 * pad, Math.min(H * .46, A.h - tb - pad * 1.6), .054, .03, 1.5);
      const ch = tb + pad * .5 + t.h + pad * 1.1, cy = S.person ? A.y + Math.max(0, (A.h - ch) / 2) : clampN((H - ch) / 2, W * .13, H - ch - W * .14);
      S.tb = { x: cx, y: cy, w: cw, h: ch };
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = W * .045; ctx.shadowOffsetY = W * .014;
      roundRect(ctx, cx, cy, cw, ch, W * .045); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      const yel = '#e2a400', my = cy + tb * .55;
      ctx.save(); ctx.strokeStyle = yel; ctx.lineWidth = Math.max(2, W * .0055); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx + pad + W * .016, my - W * .02); ctx.lineTo(cx + pad, my); ctx.lineTo(cx + pad + W * .016, my + W * .02); ctx.stroke(); ctx.restore();
      ctx.fillStyle = yel; ctx.font = `500 ${Math.round(W * .036)}px Inter`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText('Notes', cx + pad + W * .03, my);
      notesIcons(ctx, cx + cw - pad, my, W * .04, yel, W);
      const tx = cx + pad, tw = cw - 2 * pad, ty = cy + tb + pad * .5;
      const boxes = lineBoxes(t.L, tx, ty, tw, 'center', t.lh), p = t.L.size * .12;
      ctx.fillStyle = alt ? S.pal.hl : '#fff0a3';
      for (const b of boxes) ctx.fillRect(b.x - p, b.y - p * .2, b.w + 2 * p, b.h * 1.2);
      const f = boxes[0], l = boxes[boxes.length - 1]; // selection handles
      ctx.strokeStyle = yel; ctx.fillStyle = yel; ctx.lineWidth = Math.max(2, W * .003);
      ctx.beginPath(); ctx.moveTo(f.x - p, f.y - p * .2); ctx.lineTo(f.x - p, f.y + f.h); ctx.stroke(); ctx.beginPath(); ctx.arc(f.x - p, f.y - p * .2, W * .008, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(l.x + l.w + p, l.y - p * .2); ctx.lineTo(l.x + l.w + p, l.y + l.h); ctx.stroke(); ctx.beginPath(); ctx.arc(l.x + l.w + p, l.y + l.h, W * .008, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2520';
      drawRich(ctx, t.L, tx, ty, tw, 'center', S.pf, t.lh);
      return { pos: 'split' };
    } },
    { id: 'glass', name: 'Glass card', fonts: ['jostB', 'poppinsB', 'playfair'], skip: (im, W, H) => { const a = seriesArea(im, W, H); return !!a && (!a.box || a.box.w < W * .5); }, draw(S) {
      const { ctx, W, H, alt } = S;
      S.bg(alt ? .65 : .5);
      if (!S.im.gen) { ctx.fillStyle = 'rgba(8,12,24,.26)'; ctx.fillRect(0, 0, W, H); }
      const A = S.A, cw = S.person ? A.w * .96 : W * .8, cx = A.x + (A.w - cw) / 2, pad = Math.min(W * .07, cw * .09), qh = W * .085;
      const t = S.fit(cw - 2 * pad, Math.min(H * .42, A.h - qh - pad * 2), .054, .03, 1.36);
      const ch = pad + qh + t.h + pad, cy = S.person ? A.y + Math.max(0, (A.h - ch) / 2) : clampN((H - ch) / 2 + H * .04, headerBottom(W) + W * .05, H - ch - W * .06);
      S.tb = { x: cx, y: cy, w: cw, h: ch };
      const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(S.c, 0, 0);
      const bright = regionLum(S.c, { x: cx, y: cy, w: cw, h: ch }) > 140;
      ctx.save(); roundRect(ctx, cx, cy, cw, ch, W * .05); ctx.clip();
      ctx.filter = `blur(${W * .03}px)`; ctx.drawImage(snap, 0, 0); ctx.filter = 'none';
      ctx.fillStyle = bright ? rgba(S.pal.ink, .38) : 'rgba(255,255,255,.13)'; ctx.fillRect(cx, cy, cw, ch);
      ctx.restore();
      roundRect(ctx, cx, cy, cw, ch, W * .05); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1.5, W * .0022); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = `500 ${Math.round(W * .14)}px "Playfair Display"`; ctx.textBaseline = 'top'; ctx.textAlign = 'center';
      ctx.fillText('“', cx + cw / 2, cy + pad * .45); ctx.textAlign = 'left';
      textGlow(ctx, W, true);
      drawRich(ctx, t.L, cx + pad, cy + pad + qh, cw - 2 * pad, 'center', S.pf, t.lh, { emColor: alt ? S.pal.glow : '#ffd45c' });
      textGlow(ctx, W, false);
      return { pos: 'top' };
    } },
    { id: 'band', name: 'Photo with colour band', fonts: ['playfair', 'lora', 'fraunces', 'poppins'], skip: (im) => !!im.gen, draw(S) {
      // the photo on one part, the words with the logo and header on a colour band beside it — never on him
      const { ctx, W, H, im, alt, pal } = S, side = alt && W >= H * .9;
      const ph = side ? H : Math.round(H * .62), pw = side ? Math.round(W * .54) : W;
      const sb = subjectBoxes(im), ay = sb && sb.face ? clampN(sb.face.y - .12, 0, 1) : .4, ax = sb && sb.body ? clampN(sb.body.x + sb.body.w / 2, 0, 1) : .5;
      const deep = S.rnd() < .45, bg = deep ? pal.deep : pal.light;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      drawCover(ctx, im.img, side ? W - pw : 0, 0, pw, ph, side ? ax : .5, ay);
      const bx = side ? 0 : 0, by = side ? 0 : ph, bw = side ? W - pw : W, bh = side ? H : H - ph;
      const g = ctx.createLinearGradient(side ? W - pw : 0, side ? 0 : ph, side ? W - pw + W * .04 : 0, side ? 0 : ph - H * .04); // soft edge into the band
      g.addColorStop(0, rgba(bg, .9)); g.addColorStop(1, rgba(bg, 0));
      ctx.fillStyle = g; side ? ctx.fillRect(W - pw, 0, W * .04, H) : ctx.fillRect(0, ph - H * .04, W, H * .04);
      ctx.fillStyle = bg; ctx.fillRect(bx, by, bw, bh);
      fineGrain(ctx, W, H, .03);
      const pad = W * .06, brandH = W * .1, tx = bx + pad, tw = bw - 2 * pad, top = by + pad * .7 + brandH;
      const t = S.fit(tw, by + bh - pad * .8 - top, side ? .05 : .056, .024, 1.3);
      const ty = top + Math.max(0, (by + bh - pad * .8 - top - t.h) / 2);
      const ink = deep ? '#f4ead4' : pal.ink;
      ctx.fillStyle = ink;
      drawRich(ctx, t.L, tx, ty, tw, 'center', S.pf, t.lh, { emColor: deep ? '#f5d797' : pal.ink2 });
      return { pos: 'note', box: { x: bx, y: by + pad * .6, w: bw }, ink, logoInk: ink };
    } },
    { id: 'orb', name: 'Colour orb', fonts: ['playfair', 'fraunces', 'cormorant'], skip: (im, W, H) => !!seriesArea(im, W, H), draw(S) {
      const { ctx, W, H, alt } = S, seed = S.rnd(), p2 = S.pal;
      S.bg(.5);
      const r = W * .26, ox = alt ? W * .4 : W * .6, oy = headerBottom(W) + W * .06 + r;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = W * .05; ctx.shadowOffsetY = W * .016;
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fillStyle = p2.soft; ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(softLayer(W, H, W * .018, (x, P) => swirlField(x, P, W, H, [p2.soft, p2.a, p2.b, '#ffffff'], srnd(seed + 1))), 0, 0);
      const gl = ctx.createRadialGradient(ox - r * .4, oy - r * .45, 0, ox - r * .4, oy - r * .45, r * 1.1);
      gl.addColorStop(0, 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(ox - r, oy - r, 2 * r, 2 * r); ctx.restore();
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = Math.max(1.5, W * .002); ctx.stroke();
      const ty0 = oy + r + W * .07, maxH = H * .92 - ty0, tw = W * .7, tx = alt ? W * .14 : W * .86 - tw, align = alt ? 'left' : 'right';
      const t = S.fit(tw, maxH, .056, .026, 1.24);
      const ty = clampN(ty0 + (maxH - t.h) * .3, ty0, H * .95 - t.h);
      shadeBehind(S, { x: tx, y: ty, w: tw, h: t.h }, true);
      const lx = alt ? W * .925 : W * .075, k = inkOn(S, { x: tx, y: ty, w: tw, h: t.h });
      ctx.fillStyle = k.light ? 'rgba(255,255,255,.8)' : rgba(k.ink, .6); ctx.fillRect(lx, H * .1, Math.max(1.5, W * .0016), H * .8);
      ctx.fillStyle = k.ink; textGlow(ctx, W, k.light && !S.im.gen);
      drawRich(ctx, t.L, tx, ty, tw, align, S.pf, t.lh, { emColor: k.em });
      textGlow(ctx, W, false);
      return { pos: 'top' };
    } },
  ].map((T) => ({ ...T, series: true }));

  // Backgrounds for the layouts: every painted kind in every palette, your photos, and the
  // realistic nature photos — so layout × background × colour × font gives new mixes.
  const seriesBgs = new Map();
  function seriesPainted() {
    const out = [];
    for (const [pid, P] of Object.entries(SERIES_PAINTS)) for (const pal of SERIES_PALS) {
      const id = `sbg-${pid}-${pal.name}`;
      if (!seriesBgs.has(id)) {
        const im = { id, name: `${P.name} · ${pal.name}`, gen: true, kind: id, mood: pid, paintId: pid, base: 10, pal, dark: !!P.dark, paint: P.paint };
        let cv = null;
        Object.defineProperty(im, 'img', { get() { if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'); x.fillStyle = P.dark ? pal.deep : pal.a; x.fillRect(0, 0, 32, 32); } return cv; } });
        seriesBgs.set(id, im);
      }
      out.push(seriesBgs.get(id));
    }
    return out;
  }
  // The part of a photo of Pujya Gurudevshri that is free of his face and body (null when he is
  // not in it): the series layouts put their words, notes and cards only there.
  function seriesArea(im, W, H) {
    if (!im || im.gen) return null;
    const key = `${W}x${H}|${im.peopleText || ''}|${im.body ? 1 : 0}`;
    im._area = im._area || {};
    if (key in im._area) return im._area[key];
    const avoid = avoidRects(im, 0, 0, W, H, .5, .5, W);
    let a = null;
    if (avoid.length) { const m = W * .04, fb = freeTextBox(avoid, { x: m, y: m, w: W - 2 * m, h: H - 2 * m }, W, H, .3, .14); a = { avoid, box: fb && { x: fb.x + W * .02, y: fb.y + W * .02, w: fb.w - W * .04, h: fb.h - W * .04 } }; }
    return (im._area[key] = a);
  }
  function seriesImages(T, images, W, H) {
    return [...images, ...state.nature.stock, ...seriesPainted()].filter((im) => !(T.skip && T.skip(im, W, H)) && (T.id === 'band' || !(seriesArea(im, W, H) && !seriesArea(im, W, H).box))); // no free space beside him: the colour band only
  }
  async function renderSeries({ T, im, v, text, W, H, edits = null }) {
    if (edits && edits.quote && edits.quote.font) await loadFontFamily(edits.quote.font);
    const pf = fontEdit(seriesFont(T.fonts[v.f % T.fonts.length]), edits && edits.quote); // the editor's font choice
    await Promise.all([document.fonts.load(richFont(pf, false, 40)), document.fonts.load(richFont(pf, true, 40)), document.fonts.load('500 40px "Playfair Display"'), document.fonts.load('500 30px Inter')]).catch(() => {});
    const words = parseWhisper(text), opts = emphasisOptions(words), emph = opts[v.a % opts.length];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.__resultEdit = edits && edits.quote ? { ...edits.quote, size: 1 } : null; // the size is fitted below, not stretched afterwards
    const scale = clampN((edits && edits.quote && edits.quote.size) || 1, .6, 1.5);
    const fit = (w, h, max, min, lh) => {
      let L = layoutRich(ctx, words, emph, pf, w, h, Math.round(W * max * scale), Math.round(W * min), lh);
      if (!L.fits) L = layoutRich(ctx, words, emph, pf, w, h * 1.35, Math.round(W * max * scale), Math.round(W * .02), lh);
      return { L, lh, h: L.lines.length * L.size * lh };
    };
    const S = { W, H, ctx, c, im, pf, alt: v.c % 2, rnd: srnd(`${T.id}|${im.id}|${v.c}|${v.f}`), fit };
    S.pal = im.pal || palFromImage(im);
    const area = T.id === 'band' ? null : seriesArea(im, W, H); // Pujya Gurudevshri in the photo: keep to the free part, same crop as measured
    S.person = !!(area && area.box);
    S.A = S.person ? area.box : { x: 0, y: 0, w: W, h: H };
    S.bg = (ay = .5, ax = .5) => { if (im.paint) im.paint(S); else drawCover(ctx, im.img, 0, 0, W, H, area ? .5 : ax, area ? .5 : ay); };
    const brandOpt = T.draw(S) || { pos: 'top' };
    brandOpt.avoid = area ? area.avoid : [];
    if (S.tb) brandOpt.text = S.tb;
    const blob = await toJpeg(c);
    blob.brandOpt = brandOpt;
    return blob;
  }

  // Built-in Sadguru Whispers pattern, used when no reference is ticked. Its colours
  // come from your first photo (or a soft sky palette when there are no photos).
  const defaultPats = new Map();
  function defaultPattern(images) {
    const im = images[0] || null, id = `sadguru-${im ? im.id : 'none'}`;
    if (!defaultPats.has(id)) defaultPats.set(id, { ...DEFAULT_PATTERN, id, ref: null, palImg: im });
    return defaultPats.get(id);
  }

  // Every idea follows the pattern (a reference's, or the built-in one) — no layouts.
  // Google Drive photos given (e.g. of Pujya Gurudevshri): every idea uses only those photos —
  // in all the designs and their photo looks — never stock, nature or painted backgrounds.
  const isDrive = (im) => !!im && (im.drive || (im.photoLook && im.src && im.src.drive));
  const driveOnly = (images) => images.some((im) => im.drive);
  function currentSources(images) {
    if (!driveOnly(images)) return currentSourcesAll(images);
    return currentSourcesAll(images.filter((im) => im.drive)).filter((s) => isDrive(s.im));
  }
  function currentSourcesAll(images) {
    const sources = [];
    for (const tpl of state.templates.filter((t) => t.on && !isPatternRef(t))) for (const im of images.length ? images : [null]) sources.push({ kind: 'tpl', tpl, im });
    const patRefs = state.templates.filter((t) => t.on && isPatternRef(t));
    const pats = patRefs.length ? patRefs.map(patternOf) : [defaultPattern(images)];
    const [W, H] = $('#sizeSelect').value.split('x').map(Number);
    if (!patRefs.length) { // no reference: different design styles × different images
      const pat = pats[0], ims = [];
      for (const im of images) { ims.push(im); for (const look of PHOTO_LOOKS) ims.push(photoLook(pat, im, look, W, H)); }
      ims.push(...state.nature.stock); // realistic nature photos lead; painted backgrounds are the fallback
      for (const kind of BG_KINDS) {
        if (kind.id === 'dreamy' && !pat.palImg) continue;
        for (const mood of BG_MOODS) ims.push(genBackground(pat, kind, mood, W, H));
      }
      const PLACES = ['bottom', 'top', 'side'], hash = (t) => [...t].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
      for (const T of SERIES) for (const im of seriesImages(T, images, W, H)) sources.push({ kind: 'pattern', style: T, pat, im }); // the sample designs, month by month
      const roomy = (im) => { const a = seriesArea(im.photoLook ? im.src : im, W, H); return !a || !!a.box; }; // no free space beside him → only the colour band layout
      for (const style of DESIGN_STYLES) for (const im of ims.filter(roomy)) sources.push({ kind: 'pattern', style, pat, im, place: PLACES[hash(`${style.id}|${im.id}`) % 3], extra: (images.length > 0 || state.nature.stock.length > 0) && im.gen && !im.photoLook });
      return sources;
    }
    for (const pat of pats) {
      if (pat.ref && pat.ref.family) continue; // AI-derived monthly variations are added below
      // your photos (e.g. from a Drive folder), plus soft-focus / golden / twilight looks of them
      for (const im of images) {
        sources.push({ kind: 'pattern', pat, im });
        for (const look of PHOTO_LOOKS) sources.push({ kind: 'pattern', pat, im: photoLook(pat, im, look, W, H) });
      }
      const own = pat.ref && refBackground(pat.ref); // the reference's own photo, old quote removed
      if (own && !images.length) sources.push({ kind: 'pattern', pat, im: own });
      // realistic backgrounds painted in the pattern's colours
      for (const kind of BG_KINDS) {
        if (kind.id === 'dreamy' && !pat.ref && !pat.palImg) continue;
        for (const mood of BG_MOODS) sources.push({ kind: 'pattern', pat, im: genBackground(pat, kind, mood, W, H), extra: images.length > 0 });
      }
    }
    // Keep each AI-generated sister design. The template's background kind and visual
    // concept are preserved; only photographic concepts receive alternate photo sources.
    const designed = new Set(pats.filter((p) => p.ref && p.ref.family));
    if (!designed.size) return sources;
    const out = sources.filter((s) => !(s.kind === 'pattern' && designed.has(s.pat)));
    for (const pat of designed) {
      const own = pat.ref && refBackground(pat.ref);
      for (const [idx, spec] of (pat.ref.family.variations || []).entries()) {
        let fallbacks;
        if (spec.uses_photo) {
          fallbacks = [];
          for (const im of images) {
            fallbacks.push(im);
            for (const look of PHOTO_LOOKS) fallbacks.push(photoLook(pat, im, look, W, H));
          }
          fallbacks.push(...(pat.ref.stock || []));
          if (!images.length && own) fallbacks.push(own);
          if (!fallbacks.length) fallbacks.push({ id: `template-${pat.ref.id}`, name: pat.ref.name, img: pat.ref.img, own: true });
        } else {
          // A sentinel lets the normal spec renderer paint its generated non-photo background.
          fallbacks = [{ id: `concept-${pat.ref.id}-${idx}`, name: spec.name || 'Template concept', none: true, img: null }];
        }
        for (const im of fallbacks) out.push({ kind: 'pattern', pat, spec, idx, im });
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Ranking: which layouts suit this photo + whisper best.
  // ---------------------------------------------------------------------------
  const BATCH = 10; // layouts shown per photo on each click
  // base = general quality, cat = kind of design (for variety), plus what each layout likes.
  const LAYOUT_META = {
    'text-left': { base: 9, cat: 'fade', subject: 'right' },
    'text-right': { base: 7, cat: 'fade', subject: 'left' },
    'text-top': { base: 5, cat: 'fade', subject: 'bottom' },
    'text-bottom': { base: 7, cat: 'dark' },
    center: { base: 6, cat: 'dark' },
    split: { base: 7, cat: 'panel', text: 'big' },
    framed: { base: 7, cat: 'panel', likes: 'landscape' },
    circle: { base: 9, cat: 'shape' },
    arch: { base: 8, cat: 'shape', likes: 'portrait', text: 'narrow' },
    polaroid: { base: 8, cat: 'shape' },
    'inset-frame': { base: 7, cat: 'dark' },
    diagonal: { base: 6, cat: 'panel', text: 'narrow' },
    'quote-mark': { base: 8, cat: 'graphic', text: 'big' },
    editorial: { base: 8, cat: 'panel', likes: 'landscape' },
    frosted: { base: 7, cat: 'overlay' },
    duotone: { base: 6, cat: 'dark' },
    'card-on-photo': { base: 8, cat: 'overlay' },
    mandala: { base: 9, cat: 'graphic' },
    lotus: { base: 8, cat: 'graphic', likes: 'landscape' },
    sunburst: { base: 7, cat: 'graphic' },
    ornate: { base: 8, cat: 'graphic' },
    hexagon: { base: 6, cat: 'shape', text: 'narrow' },
    waves: { base: 7, cat: 'panel', likes: 'landscape' },
    'offset-block': { base: 7, cat: 'shape', text: 'narrow' },
    blob: { base: 7, cat: 'shape' },
    glow: { base: 8, cat: 'night' },
    stripes: { base: 6, cat: 'graphic' },
    diya: { base: 9, cat: 'night' },
    'dotted-arch': { base: 8, cat: 'shape', likes: 'portrait' },
    triptych: { base: 7, cat: 'panel', likes: 'landscape' },
    'circle-side': { base: 8, cat: 'shape' },
    'window-grid': { base: 7, cat: 'overlay' },
    'tilted-stack': { base: 7, cat: 'shape' },
    spotlight: { base: 8, cat: 'night' },
    'film-strip': { base: 7, cat: 'graphic', likes: 'landscape' },
  };

  // Photo facts (cached): brightness, shape, and where the subject sits.
  function photoFacts(im) {
    if (im.facts) return im.facts;
    const img = im.img;
    const { d, GW, GH, N, edge } = makeGrid(img, 48);
    let lum = 0, ex = 0, ey = 0, es = 0;
    for (let i = 0; i < N; i++) {
      lum += .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
      const e = edge[i]; ex += e * (i % GW); ey += e * ((i / GW) | 0); es += e;
    }
    im.facts = {
      plain: !!img._plain,
      lum: lum / N,
      aspect: (img.naturalWidth || img.width) / (img.naturalHeight || img.height),
      cx: es ? ex / es / (GW - 1) : .5,
      cy: es ? ey / es / (GH - 1) : .5,
    };
    return im.facts;
  }

  function sourceScore(src, textLen) {
    if (src.kind === 'tpl') return { score: 13, cat: `tpl-${src.tpl.id}` }; // your own templates come first
    if (src.kind === 'pattern' && src.spec) { // exact template layout on photos and generated backgrounds
      let score = src.idx === 0 ? 16 : 8;
      if (src.spec.uses_photo) {
        const [W, H] = $('#sizeSelect').value.split('x').map(Number);
        score -= src.im.gen ? 2 : Math.min(3, specCrops(src.im, src.spec, W, H)[0].cost / 12);
        if (!src.im.stock && !src.im.gen) score += 1; // your own photos lead
        if (src.im.aiScore) score += (src.im.aiScore - 7) * .6; // the AI's favourite backgrounds first
        const fitOf = src.im.photoLook ? src.im.src.aiFit : src.im.aiFit;
        if (fitOf != null) score += (fitOf - 6) * .8; // photos that suit this whisper first
      }
      return { score, cat: src.idx === 0 ? `ai-template:${src.im.id}` : src.spec.uses_photo ? 'ai-photo' : 'ai-design', lid: src.idx === 0 && !src.im.none ? `ai0:${src.im.id}` : `ai${src.idx}`, theme: src.im.none ? null : src.im.id };
    }
    if (src.kind === 'pattern' && src.style && src.style.series) { // the sample designs lead, each one in turn
      const im = src.im, key = im.gen ? im.kind : im.id;
      let score = 13 + (im.nature ? ((im.aiScore ?? 6) - 7) * .6 : im.gen ? -.5 : 1.5); // your photos, then nature photos, then painted
      if (src.style.id === 'band') { const a = seriesArea(im, ...$('#sizeSelect').value.split('x').map(Number)); score += a ? (a.box ? 1 : 3) : -1.5; } // with him in the photo, the band keeps every word off him
      return { score, cat: im.paintId || 'photo', lid: src.style.id, theme: key, pair: `${src.style.id}|${key}`, place: im.pal ? im.pal.name : 'photo' };
    }
    if (src.kind === 'pattern' && src.style) { // vary style, image and colour mood
      const [W, H] = $('#sizeSelect').value.split('x').map(Number);
      const im = src.im, imgKey = im.gen ? im.kind : im.id;
      const score = im.nature ? 11 + ((im.aiScore ?? 6) - 7) * .8 : im.gen ? (im.photoLook ? im.base + 2 : im.base - (src.extra ? 5 : 0)) : patternFit(im, src.pat, W, H).score + 4;
      return { score: score - 3, cat: im.gen && !im.photoLook ? im.mood : 'photo', lid: src.style.id, theme: imgKey, pair: `${src.style.id}|${imgKey}`, place: src.place };
    }
    if (src.kind === 'pattern') {
      const [W, H] = $('#sizeSelect').value.split('x').map(Number);
      if (src.im.gen) return { score: src.im.photoLook ? src.im.base + 2 : src.im.base - (src.extra ? 5 : 0), cat: `pattern-${src.pat.id}`, lid: src.im.kind, theme: src.im.mood }; // vary scene/photo, colour mood and reference
      const score = (src.im.own ? 14 : src.theme ? 4 + src.theme.base * .5 : patternFit(src.im, src.pat, W, H).score + 4) + (src.im.aiFit != null ? (src.im.aiFit - 6) * .8 : 0); // your photos lead
      return { score, cat: 'pattern', lid: src.im.id, theme: src.pat.id };
    }
    if (src.kind === 'text') return { score: src.tl.base + (src.theme ? src.theme.base - 7 : 0), cat: src.tl.cat, theme: src.theme && src.theme.id, lid: src.tl.id };
    const m = LAYOUT_META[src.layout.id] || { base: 6, cat: 'other' };
    let score = m.base;
    const f = photoFacts(src.im);
    if (f.plain) { // no photo: decorative designs work better than photo-based ones
      score += { graphic: 2, panel: 1, night: 2, fade: -3, overlay: -2, dark: -2, shape: -2 }[m.cat] || 0;
    } else {
      if (m.subject === 'right') score += f.cx > .6 ? 3 : f.cx > .4 ? -4 : -6;
      if (m.subject === 'left') score += f.cx < .4 ? 3 : f.cx < .6 ? -4 : -6;
      if (m.subject === 'bottom') score += f.cy > .62 ? 2 : -4;
      if (m.likes === 'portrait') score += f.aspect < .9 ? 2 : f.aspect > 1.2 ? -1 : 0;
      if (m.likes === 'landscape') score += f.aspect > 1.2 ? 2 : f.aspect < .9 ? -1 : 0;
      if (m.cat === 'dark' || m.cat === 'night') score += f.lum < 100 ? 2 : f.lum > 185 ? -1 : 0;
    }
    if (m.text === 'narrow') score += textLen > 110 ? -3 : textLen < 60 ? 1 : 0;
    if (m.text === 'big') score += textLen > 110 ? 2 : 0;
    return { score, cat: m.cat };
  }

  // Order sources best-first per photo, keeping a good mix of design kinds.
  function rankSources(sources, text) {
    const groups = new Map();
    for (const s of sources) {
      const key = s.kind === 'pattern' ? (s.pat && s.pat.ref ? `pattern@${s.pat.id}` : 'pattern') : s.kind === 'text' || (s.kind === 'layout' && s.im.img._plain) ? 'none' : (s.im ? s.im.id : 'none');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ s, ...sourceScore(s, text.length) });
    }
    const out = [];
    for (const [key, list] of groups) {
      const used = {}, usedTh = {}, usedL = {}, usedP = {}, usedPl = {}, ranked = [];
      const adj = (x) => x.score - 2.5 * (used[x.cat] || 0) - (x.theme ? 3.5 * (usedTh[x.theme] || 0) : 0) - (x.lid ? 5 * (usedL[x.lid] || 0) : 0)
        - (x.pair ? 8 * (usedP[x.pair] || 0) : 0) - (x.place ? 1.5 * (usedPl[x.place] || 0) : 0); // a style + background pair is not repeated until all pairs are used
      while (list.length) {
        let bi = 0;
        for (let i = 1; i < list.length; i++) if (adj(list[i]) > adj(list[bi])) bi = i;
        const pick = list.splice(bi, 1)[0];
        used[pick.cat] = (used[pick.cat] || 0) + 1;
        if (pick.theme) usedTh[pick.theme] = (usedTh[pick.theme] || 0) + 1;
        if (pick.lid) usedL[pick.lid] = (usedL[pick.lid] || 0) + 1;
        if (pick.pair) usedP[pick.pair] = (usedP[pick.pair] || 0) + 1;
        if (pick.place) usedPl[pick.place] = (usedPl[pick.place] || 0) + 1;
        ranked.push(pick.s);
      }
      out.push({ key, ranked });
    }
    return out;
  }
  const srcId = (src) => (src.kind === 'pattern' ? (src.style ? `sty@${src.style.id}` : `${src.spec ? `ai${src.idx}` : 'pat'}@${src.pat.id}`) : src.kind === 'tpl' ? src.tpl.id : src.kind === 'text' ? `${src.tl.id}@${src.tpl ? src.tpl.id : src.theme ? src.theme.id : src.im.id}` : src.layout.id + (src.theme ? `@${src.theme.id}` : ''));
  const sourceKey = (src, text) => [text, src.kind, srcId(src), src.im ? src.im.id : '-'].join('|');

  function makeJob(src, v, text) {
    const job = makeJobRaw(src, v, text, '', null); // renderers draw no header of their own…
    const outputSize = $('#sizeSelect').value;
    const brand = $('#brandText').value, logo = state.logo || state.defaultLogo;
    const run = job.run;
    const ref = (src.pat && src.pat.ref) || src.tpl || null; // the reference this idea follows
    const fold = !!(ref && ref.img) && !(src.im && src.im.own); // the reference's own page already has its folds
    job.run = async () => withHeader(await run(), logo, brand, ref, fold); // …the same fixed header (and the reference's folded-page look) on every idea
    // WOT ("without text"): the same background, no whisper, header or logo (folds kept)
    job.runBare = async (edits = null) => {
      const raw = makeJobRaw(src, v, text, '', null, edits, outputSize, true);
      const blob = src.kind === 'pattern' && src.spec ? await raw.run() : await withoutText(raw.run); // other designs: drawn with no lettering
      return fold ? withHeader(blob, logo, brand, ref, fold, null, true) : blob;
    };
    if (src.kind === 'pattern') {
      job.renderWithEdits = async (edits) => {
        const editedText = edits?.quote?.text ?? text;
        const editedBrand = edits?.header?.text ?? brand;
        const edited = makeJobRaw(src, v, editedText, '', null, edits, outputSize);
        return withHeader(await edited.run(), logo, editedBrand, ref, fold, edits);
      };
      job.editDefaults = { ...(job.editDefaults || {}), headerText: brand };
    }
    return job;
  }
  function makeJobRaw(src, v, text, brand, logo, edits = null, outputSize = null, bare = false) {
    const base = slug(text.split(/\s+/).slice(0, 5).join(' '));
    const tag = `${v.a}${v.c}${v.f}`;
    const sizeValue = outputSize || $('#sizeSelect').value;
    if (src.kind === 'pattern' && src.style && src.style.series) {
      const pf = seriesFont(src.style.fonts[v.f % src.style.fonts.length]);
      const [W, H] = sizeValue.split('x').map(Number);
      return {
        src, text, font: { weight: pf.light, family: pf.family },
        editDefaults: { align: 'center', color: '#ffffff' },
        run: () => renderSeries({ T: src.style, im: src.im, v, text, W, H, edits }),
        name: `${base}_${src.style.id}_${tag}_${slug(src.im.name)}`,
        label: { layout: src.style.name, style: src.im.name },
      };
    }
    if (src.kind === 'pattern' && src.style) {
      const pf = STYLE_FONTS[src.style.font];
      const [W, H] = sizeValue.split('x').map(Number);
      return {
        src, text, font: { weight: pf.light, family: pf.family },
        editDefaults: { align: src.style.align || 'left', color: '#ffffff' },
        run: () => renderStyled({ style: src.style, pat: src.pat, im: src.im, v, text, W, H, logo, brand, place: src.place, edits }),
        name: `${base}_${src.style.id}_${tag}_${slug(src.im.name)}`,
        label: { layout: src.style.name, style: `${src.im.name}${src.im.gen ? '' : ` · ${PATTERN_TONES[v.c % PATTERN_TONES.length].id}`}` },
      };
    }
    if (src.kind === 'pattern' && src.spec) {
      const [W, H] = sizeValue.split('x').map(Number);
      const st = src.spec.whisper.style;
      const paletteIndex = v.c === 0
        ? 0 // each design first in its own colourway, as the AI designed it
        : 1 + ((src.idx + v.c - 1) % (MONTHLY_PALETTES.length - 1));
      const masterHasShapes = (src.pat.ref.family.variations[0]?.shapes || []).length > 0;
      const variantSpec = v.tint && v.tint.petal ? petalSpec(src.spec, v.tint) : v.tint && v.tint.glow ? glowSpec(src.spec, v.tint) : v.tint && v.tint.blur ? blurSpec(src.spec, v.tint) : v.tint && v.tint.film ? filmSpec(src.spec, v.tint) : v.tint && v.tint.shadow ? shadowSpec(src.spec, v.tint) : v.tint ? { ...src.spec, _surface: true, _tint: v.tint } : { ...(v.month ? (v.cw >= 0 ? applyColourway(src.spec, v.cw) : monthShadeSpec(src.spec, v.c)) : monthlyPaletteSpec(src.spec, paletteIndex, v.c, masterHasShapes)), _surface: src.idx === 0 && !(v.cw >= 0) }; // a month: the design's own colours, then shades of them; only the template itself keeps the reference's real surface
      return {
        src, text, font: { weight: st.font_weight, family: st.font_family },
        editDefaults: { align: variantSpec.whisper.align, color: variantSpec.whisper.style.color },
        run: () => renderSpec({ spec: variantSpec, tpl: src.pat.ref, im: src.im, v, text, W, H, logo, brand, edits, bare }),
        name: `${base}_${slug(variantSpec.name || src.pat.name)}_${tag}${src.im.none ? '' : `_${slug(src.im.name)}`}`,
        label: { layout: `${variantSpec.name || 'AI design'}${src.idx === 0 ? ' · your template' : ''}`, style: src.im.none ? `${st.font_family} · ${variantSpec.background ? variantSpec.background.type : ''}` : `${src.im.name}${src.im.credit ? ` · photo: ${src.im.credit}` : ''} · ${st.font_family}` },
      };
    }
    if (src.kind === 'pattern') {
      const pf = PATTERN_FONTS[v.f % PATTERN_FONTS.length];
      const defaultAlign = typeof v.align === 'string' ? v.align : v.a % 2 ? (src.pat.align === 'center' ? 'left' : 'justify') : src.pat.align;
      let [W, H] = sizeValue.split('x').map(Number);
      if (src.im.own) { W = 1080; H = Math.round(1080 * src.pat.aspect); } // keeps the reference's own layout
      return {
        src, text, font: { weight: pf.light, family: pf.family },
        editDefaults: { align: defaultAlign || 'left', color: '#ffffff' },
        run: () => renderPattern({ pat: src.pat, im: src.im, theme: src.theme, v, text, W, H, logo, brand, edits }),
        name: `${base}_${slug(src.pat.name)}_${tag}_${slug(src.im.name)}`,
        label: { layout: `${src.pat.name} pattern`, style: `${src.im.name} · ${pf.family}${src.theme || src.im.own || src.im.gen ? '' : ` · ${PATTERN_TONES[v.c % PATTERN_TONES.length].id}`}` },
      };
    }
    if (src.kind === 'text') {
      const style = src.tpl ? tplView(src.tpl, v).style : src.theme ? themeTextStyle(src.theme, v) : layoutStyle(src.im, v);
      const [W, H] = src.tpl ? Object.values(templateSize(src.tpl)) : sizeValue.split('x').map(Number);
      return {
        src, text, font: style,
        run: () => renderTextLayout({ tl: src.tl, tpl: src.tpl, im: src.im, style, text, brand, logo, W, H }),
        name: `${base}_${src.tl.id}${src.tpl ? `_${slug(src.tpl.name)}` : src.theme ? `_${src.theme.id}` : ''}_${tag}`,
        label: { layout: src.tpl ? `${src.tl.name} · ${src.tpl.name}` : src.theme ? `${src.tl.name} · ${src.theme.name}` : src.tl.name, style: style.family },
      };
    }
    if (src.kind === 'tpl') {
      const { arr, style } = tplView(src.tpl, v);
      const im = arr.photo ? src.im : null;
      return {
        src, text, font: style,
        run: () => toJpeg(renderTemplateCanvas({ tpl: src.tpl, v, img: im && im.img, text, brand, logo, skipPhoto: !im, fixedHeader: true })),
        name: `${base}_${slug(src.tpl.name)}_${tag}${im ? `_${slug(im.name)}` : ''}`,
        label: { layout: src.tpl.name, style: style.name },
      };
    }
    const [W, H] = sizeValue.split('x').map(Number);
    const style = src.theme ? themeStyle(src.theme, v) : layoutStyle(src.im, v);
    return {
      src, text, font: style,
      run: () => render({ img: src.im.img, layout: src.layout, style, text, brand, logo, W, H }),
      name: `${base}_${src.layout.id}${src.theme ? `_${slug(src.theme.name)}` : ''}_${tag}_${slug(src.im.name)}`,
      label: { layout: src.layout.name, style: style.name },
    };
  }

  function nextIdea(src, text, offset = 0) {
    let dims, id, arrs = null;
    if (src.kind === 'pattern' && src.style) {
      dims = [emphasisOptions(parseWhisper(text)).length, src.style.series ? 2 : src.im.gen ? 1 : PATTERN_TONES.length, src.style.series ? src.style.fonts.length : 1];
      id = srcId(src);
    } else if (src.kind === 'pattern') {
      dims = [emphasisOptions(parseWhisper(text)).length * 2, src.spec ? MONTHLY_VARIATION_COUNT : (src.theme || src.im.own || src.im.gen ? 1 : PATTERN_TONES.length), src.spec ? 1 : PATTERN_FONTS.length];
      id = srcId(src);
    } else if (src.kind === 'text') {
      const p = src.tpl ? src.tpl.palette : src.theme ? { colors: [0, 1], fonts: src.theme.fonts } : photoPalette(src.im);
      dims = [1, p.colors.length, p.fonts.length];
      id = srcId(src);
    } else if (src.kind === 'tpl') {
      arrs = tplArrangements(src.tpl);
      dims = [arrs.length, src.tpl.palette.colors.length, src.tpl.palette.fonts.length];
      id = src.tpl.id;
    } else {
      const p = src.theme ? src.theme.palette : photoPalette(src.im);
      dims = [1, p.colors.length, p.fonts.length];
      id = src.layout.id + (src.theme ? `@${src.theme.id}` : '');
    }
    const order = variantOrder(dims, id + (src.im ? src.im.id : ''));
    const hasSourceIdea = src.spec && [...state.used].some((usedKey) => usedKey.startsWith(`${sourceKey(src, text)}|`));
    const k = src.spec && !hasSourceIdea ? 0 : order.length ? offset % order.length : 0; // each AI design starts in its assigned colorway; later clicks cycle palettes
    for (const [a, c, f] of [...order.slice(k), ...order.slice(0, k)]) {
      let arrKey = a, imKey = '-';
      if (src.kind === 'text') { /* no photo */ } else if (src.kind === 'layout' || src.kind === 'pattern') imKey = src.im.id;
      else if (arrs[a].photo && src.im) imKey = src.im.id;
      else if (arrs[a].photo) arrKey = JSON.stringify(arrs[a].text); // no photo: ideas differ only by text box
      const key = [text, src.kind, id, imKey, arrKey, c, f].join('|');
      if (state.used.has(key)) continue;
      state.used.add(key);
      return makeJob(src, { a, c, f }, text);
    }
    return null;
  }

  // Tiny colour thumbnail of an image, to spot ideas that look the same.
  async function fingerprint(blob) {
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bmp, 0, 0, 16, 16);
    bmp.close && bmp.close();
    return x.getImageData(0, 0, 16, 16).data;
  }
  function sameLook(a, b) {
    let d = 0;
    for (let i = 0; i < a.length; i += 4) d += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return d / (a.length / 4 * 3) < 4; // average difference under 4 of 255 → a duplicate
  }

  async function runJob(job) {
    await document.fonts.load(`${job.font.weight} 40px "${job.font.family}"`);
    const blob = await job.run();
    return { id: ++state.seq, blob, url: URL.createObjectURL(blob), status: 'pending', name: job.name, label: job.label, src: job.src, text: job.text, runBare: job.runBare || null, renderWithEdits: job.renderWithEdits || null, editDefaults: job.editDefaults || null, editValues: null };
  }

  // ---------------------------------------------------------------------------
  // Generate (Start and "More ideas" both take the next new idea per source)
  // ---------------------------------------------------------------------------
  let busyGen = false;
  // First click: the 10 best layouts per photo. "More ideas": the next best
  // layouts not shown yet; once all are shown, fresh variations of the best ones.
  // Steps every generation needs first: Drive links typed but not added yet, references the AI
  // is still reading, and a changed visual direction. Returns false when it cannot go on.
  async function prepareInputs() {
    if ($('#driveLinks').value.trim()) { // links typed but not added yet → add them first
      const before = $('#driveLinks').value;
      await addDrive();
      if ($('#driveLinks').value.trim() === before.trim() && !state.images.some((i) => !i.loading)) return false; // nothing could be added; the error is shown
    }
    const reading = state.templates.filter((t) => t.on && t.aiState === 'reading');
    if (reading.length) {
      busyGen = true; $('#startBtn').disabled = true;
      setStatus('AI is reading the reference design…');
      await Promise.all(reading.map((t) => t.specPromise));
      busyGen = false; $('#startBtn').disabled = false;
    }

    const designPrompt = $('#designPrompt').value.trim().slice(0, 2000);
    const staleRefs = state.templates.filter((t) => t.on && isPatternRef(t) && t.promptUsed !== designPrompt);
    if (staleRefs.length) {
      busyGen = true; $('#startBtn').disabled = true; $('#moreIdeas').disabled = true;
      setStatus('Applying your visual direction to the selected references…');
      await Promise.all(staleRefs.map((t) => startStyleAnalysis(t, designPrompt)));
      busyGen = false; $('#startBtn').disabled = false; $('#moreIdeas').disabled = false;
      if (staleRefs.some((t) => t.family && t.promptUsed !== designPrompt)) { setStatus('The new visual direction could not be applied. Please try again or clear the direction prompt.', true); return false; }
      const staleSet = new Set(staleRefs);
      for (const r of state.results) if (r.status !== 'approved' && staleSet.has(r.src?.pat?.ref)) URL.revokeObjectURL(r.url);
      state.results = state.results.filter((r) => r.status === 'approved' || !staleSet.has(r.src?.pat?.ref));
      state.shown.clear(); state.used.clear(); state.varCursor.clear();
      state.usedBg.clear();
      renderResults();
    }
    return true;
  }

  async function start() {
    if (busyGen) return;
    if (!(await prepareInputs())) return;
    const text = $('#whisper').value.trim();
    if (!text) return setStatus('Please write the whisper first.', true);
    let folderNotes = [];
    if (state.folders.length) { // folder photos: only the ones that suit this whisper
      busyGen = true; $('#startBtn').disabled = true;
      folderNotes = await syncFolders(text);
      busyGen = false; $('#startBtn').disabled = false;
    }
    const images = state.images.filter((i) => !i.loading && !i.off);

    // Find Pujya Gurudevshri in every photo so the whisper never covers his face or body.
    if (images.some((im) => im.peopleText !== text)) {
      busyGen = true; $('#startBtn').disabled = true;
      const err = await analyzePeople(images, text, (n, t) => setStatus(`AI is finding Pujya Gurudevshri in the photos ${n} / ${t}…`));
      busyGen = false; $('#startBtn').disabled = false;
      if (err) setStatus(`AI could not check the photos (${err}) — using the built-in check instead.`, true);
    }

    // Reference-mode uses only the uploaded photos (or the cleaned reference photo).
    if (!state.usedBg.has(text)) state.usedBg.set(text, new Set());
    const usedBg = state.usedBg.get(text);
    const onlyDrive = driveOnly(images);
    const onePhoto = (s) => !onlyDrive && s.kind === 'pattern' && ((s.spec && s.spec.uses_photo && !s.im.none && !s.im.gen) || (s.style && s.im.nature));
    const fresh = (s) => !onePhoto(s) || !usedBg.has(s.im.id);
    // Each realistic photo is used once per whisper: when they run out, find new ones.
    for (const t of state.templates.filter((t) => t.on && t.family && t.aiState === 'done')) {
      const unused = [...images, ...(t.stock || [])].filter((im) => !usedBg.has(im.id)).length;
      if (onlyDrive || unused >= BATCH || (t.photoPage || 1) >= 8) continue;
      busyGen = true; $('#startBtn').disabled = true; $('#moreIdeas').disabled = true;
      setStatus('Finding new realistic backgrounds you have not used yet…');
      for (let tries = 0; tries < 2 && (t.photoPage || 1) < 8; tries++) if (await findScenePhotos(t, true).catch(() => 0)) break;
      busyGen = false; $('#startBtn').disabled = false; $('#moreIdeas').disabled = false;
    }

    if (!onlyDrive && !state.templates.some((t) => t.on)) { // no reference: realistic nature photos that suit this whisper, not used for it yet
      if (state.nature.text !== text) state.nature = { text, stock: [], round: 0, seen: state.nature.seen, scenes: scenesFor(text) }; // a new whisper gets its own backgrounds
      for (let tries = 0; tries < 3 && state.nature.stock.filter((im) => !usedBg.has(im.id)).length < BATCH; tries++) {
        busyGen = true; $('#startBtn').disabled = true; $('#moreIdeas').disabled = true;
        const before = state.nature.round;
        await findNaturePhotos().catch(() => 0);
        busyGen = false; $('#startBtn').disabled = false; $('#moreIdeas').disabled = false;
        if (state.nature.round === before) break;
      }
    }
    const groups = rankSources(currentSources(images), text);
    const firstBatch = !groups.some((g) => g.ranked.some((s) => state.shown.has(sourceKey(s, text))));
    const jobs = [];
    const jobsByGroup = new Map();
    let mode = 'new';
    // One background per idea in a batch: the same photo (or the same painted scene in another
    // colour mood, or another look of the same photo) is never shown twice in one generation.
    const bgKey = (s) => { const im = s.im; if (!im) return null; return im.photoLook ? `photo:${im.src && im.src.id}` : im.gen ? `scene:${im.kind}` : `img:${im.id}`; };
    const batchBg = new Set();
    const bgFree = (s) => { const k = bgKey(s); return onlyDrive || !k || !batchBg.has(k); }; // only your Drive photos: each may carry several designs
    const takeBg = (s) => { const k = bgKey(s); if (k) batchBg.add(k); };
    // Several references: every design gets its share of each batch (≈10 ideas in all).
    const isPat = (g) => g.key.startsWith('pattern');
    const nPat = groups.filter(isPat).length;
    const share = (g) => (isPat(g) && nPat > 1 ? Math.max(3, Math.ceil(BATCH / nPat)) : BATCH);
    for (const g of groups) {
      const unseen = g.ranked.filter((s) => !state.shown.has(sourceKey(s, text)) && fresh(s));
      const take = [];
      for (const s of unseen) {
        if (take.length >= share(g)) break;
        if (!fresh(s)) continue; // this photo was just taken by a better design
        if (!bgFree(s)) continue; // this background is already in this batch
        take.push(s); takeBg(s);
        if (onePhoto(s)) usedBg.add(s.im.id);
      }
      let got = 0;
      for (const s of take) {
        const job = nextIdea(s, text, isPat(g) ? state.ideaSeq++ : 0);
        state.shown.add(sourceKey(s, text));
        if (job) { jobs.push(job); got++; jobsByGroup.set(g.key, (jobsByGroup.get(g.key) || 0) + 1); }
      }
      const again = take.filter((s) => !onePhoto(s)); // never the same background photo twice
      if (isPat(g) && again.length) { // only a few photos: more looks of the best ones
        for (let i = 0, tries = 0; got < share(g) && tries < BATCH * 6; i++, tries++) {
          const src = again[i % again.length];
          if (!bgFree(src)) continue; // never the same background twice in one batch
          const job = nextIdea(src, text, state.ideaSeq++);
          if (job) { jobs.push(job); got++; jobsByGroup.set(g.key, (jobsByGroup.get(g.key) || 0) + 1); takeBg(src); }
        }
      }
    }
    if (jobs.length < BATCH) { // top up sparse batches with new palettes/layouts instead of stopping at the photo count
      if (!jobs.length) mode = 'variations';
      for (const g of groups) {
        const ck = `${text}|${g.key}`, list = g.ranked;
        if (!list.length) continue;
        let cur = state.varCursor.get(ck) || 0, got = jobsByGroup.get(g.key) || 0, stalled = 0;
        while (got < share(g) && jobs.length < BATCH && stalled < list.length) {
          const src = list[cur % list.length];
          cur++;
          const job = nextIdea(src, text, state.ideaSeq++);
          if (job) {
            jobs.push(job); got++;
            jobsByGroup.set(g.key, got);
            state.shown.add(sourceKey(src, text));
            if (onePhoto(src)) usedBg.add(src.im.id);
            stalled = 0;
          } else stalled++;
        }
        state.varCursor.set(ck, cur);
      }
    }
    if (!jobs.length) return setStatus('No more new backgrounds found for this whisper — add your own photos, another template, or change the whisper.', true);

    busyGen = true;
    $('#startBtn').disabled = true;
    $('#moreIdeas').disabled = true;
    await document.fonts.load('500 20px Inter');
    let inserted = 0, pending = [];
    const flush = () => { state.results.splice(inserted, 0, ...pending); inserted += pending.length; pending = []; renderResults(); };
    let dupes = 0, failed = 0, lastErr = '';
    for (const [n, job] of jobs.entries()) {
      let r;
      try { r = await runJob(job); } catch (e) { console.error('Idea failed:', e); failed++; lastErr = (e && e.message) || String(e); continue; } // one broken idea never stops the rest
      setStatus(`Generating ${n + 1} / ${jobs.length}…`);
      r.print = await fingerprint(r.blob);
      if ([...state.results, ...pending].some((o) => o.text === r.text && o.print && sameLook(o.print, r.print))) { URL.revokeObjectURL(r.url); dupes++; continue; } // looks the same as one already shown
      pending.push(r);
      if (pending.length === 4) { flush(); await new Promise((r) => setTimeout(r)); }
    }
    flush();
    const freshBg = new Set(), left = groups.reduce((a, g) => a + g.ranked.filter((s) => {
      if (state.shown.has(sourceKey(s, text)) || !fresh(s)) return false;
      if (!onePhoto(s)) return true;
      if (freshBg.has(s.im.id)) return false;
      freshBg.add(s.im.id); return true; // count each unused photo once
    }).length, 0);
    updateMoreLabel(left);
    const shownN = jobs.length - dupes - failed;
    if (dupes || failed) jobs.length = shownN; // the counts below are of the images really shown
    if (!shownN) { busyGen = false; $('#startBtn').disabled = false; $('#moreIdeas').disabled = false; return setStatus(failed ? `${failed} idea${failed > 1 ? 's' : ''} could not be drawn (${lastErr}). Please reload the page (Cmd+Shift+R) and try again.` : 'These ideas all looked like ones already shown — press "More ideas" again, or add another photo or reference.', true); }
    setStatus((dupes ? `${dupes} look-alike image${dupes > 1 ? 's were' : ' was'} left out. ` : '') + (folderNotes.length ? `${folderNotes.join('; ')}. ` : '') + (mode === 'new'
      ? (firstBatch ? `Showing the ${jobs.length} best-matching design${jobs.length > 1 ? 's' : ''}.` : `Added ${jobs.length} more design${jobs.length > 1 ? 's' : ''}.`) + (left ? ` Press "More ideas" for ${left} more design${left > 1 ? 's' : ''}.` : ' Press "More ideas" for fresh variations.')
      : `Created ${jobs.length} new variation${jobs.length > 1 ? 's' : ''} of the best layouts.`));
    busyGen = false;
    $('#startBtn').disabled = false;
    $('#moreIdeas').disabled = false;
  }
  function updateMoreLabel(left) {
    const span = $('#moreIdeas span');
    if (span) span.textContent = left ? `More ideas (${left})` : 'More ideas';
  }
  $('#whisper').addEventListener('input', () => updateMoreLabel(0));
  $('#startBtn').onclick = start;
  $('#moreIdeas').onclick = start;

  // ---------------------------------------------------------------------------
  // Whole month: one image per whisper in the sheet. Every day follows the reference's own
  // design (its template layout, not the sister designs) on a background no other day uses —
  // a different photo while there are enough, then other looks of them / painted scenes.
  // A reference that is not a photo design gets a different colourway each day instead.
  // ---------------------------------------------------------------------------
  // Past months: a Drive folder of published posts ("2026.04.01 <whisper>.png" and "2026.04.01 WOT <whisper>.png",
  // WOT = the background without text). A new month never uses one of those backgrounds again.
  // Each post is read once (a small "detail print", kept in this browser), then only new posts are read.
  // A photo counts as used when some crop of it matches a past background: the same details
  // (the image minus its soft gradients — so plain skies don't all match) and similar colours.
  // Tested on the archive: a past photo re-cropped and re-graded (wider or closer) is found; ~5% of
  // new photos are wrongly skipped (harmless: another one is used).
  const PRINT_N = 24, MATCH_CORR = .75, MATCH_COLOUR = 40;
  const ARCHIVE_CACHE = 'sw-archive-prints-v3', USED_KEY = 'sw-used-backgrounds';
  const archive = { fid: null, prints: [], count: 0 };
  const printCv = document.createElement('canvas'); printCv.width = printCv.height = PRINT_N;
  const printX = printCv.getContext('2d', { willReadFrequently: true });
  const colCv = document.createElement('canvas'); colCv.width = colCv.height = 4;
  const colX = colCv.getContext('2d', { willReadFrequently: true });
  const GAUSS = (() => { const k = []; for (let i = -9; i <= 9; i++) k.push(Math.exp(-i * i / 18)); const t = k.reduce((a, b) => a + b, 0); return k.map((v) => v / t); })();
  // Detail print of a square region of an image: { d: unit vector (24×24 high-pass grey), c: 4×4 RGB }.
  function detailPrint(img, sx, sy, ss) {
    printX.imageSmoothingQuality = 'high';
    printX.drawImage(img, sx, sy, ss, ss, 0, 0, PRINT_N, PRINT_N);
    const px = printX.getImageData(0, 0, PRINT_N, PRINT_N).data, n = PRINT_N, g = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) g[i] = px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114;
    const blur = (src, dx, dy) => { const out = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (let k = -9; k <= 9; k++) { const xx = Math.min(n - 1, Math.max(0, x + k * dx)), yy = Math.min(n - 1, Math.max(0, y + k * dy)); v += src[yy * n + xx] * GAUSS[k + 9]; } out[y * n + x] = v; } return out; };
    const bl = blur(blur(g, 1, 0), 0, 1), d = new Float32Array(n * n);
    let mean = 0; for (let i = 0; i < n * n; i++) { d[i] = g[i] - bl[i]; mean += d[i]; } mean /= n * n;
    let norm = 0; for (let i = 0; i < n * n; i++) { d[i] -= mean; norm += d[i] * d[i]; }
    norm = Math.sqrt(norm) || 1; for (let i = 0; i < n * n; i++) d[i] /= norm;
    colX.drawImage(img, sx, sy, ss, ss, 0, 0, 4, 4);
    const cp = colX.getImageData(0, 0, 4, 4).data, c = new Uint8Array(48);
    for (let i = 0; i < 16; i++) { c[i * 3] = cp[i * 4]; c[i * 3 + 1] = cp[i * 4 + 1]; c[i * 3 + 2] = cp[i * 4 + 2]; }
    return { d, c };
  }
  const packPrint = (p) => btoa(String.fromCharCode(...Array.from(p.d, (v) => Math.max(-127, Math.min(127, Math.round(v * 127 * 4))) & 255), ...p.c));
  const unpackPrint = (s) => {
    const b = Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)), n = PRINT_N * PRINT_N, d = new Float32Array(n);
    let norm = 0; for (let i = 0; i < n; i++) { d[i] = (b[i] > 127 ? b[i] - 256 : b[i]); norm += d[i] * d[i]; }
    norm = Math.sqrt(norm) || 1; for (let i = 0; i < n; i++) d[i] /= norm;
    return { d, c: b.slice(n, n + 48) };
  };
  async function loadArchive() {
    const link = ($('#archiveLink').value || '').trim();
    localStorage.setItem('sw-archive-link', link);
    const fid = (link.match(/\/folders\/([\w-]{10,})/) || link.match(/[?&]id=([\w-]{10,})/) || [])[1];
    if (!fid) { Object.assign(archive, { fid: null, prints: [], count: 0 }); return null; }
    setStatus('Reading the past months folder…');
    const res = await fetch(`/api/drive-folder?id=${encodeURIComponent(fid)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not read the past months folder.');
    const files = data.files.filter((f) => /\.(png|jpe?g|webp)$/i.test(f.name || ''));
    // one background per day: its WOT file, or the post itself when there is no WOT
    const byDay = new Map(), loose = [];
    for (const f of files) {
      const day = (f.name.match(/^(\d{4}[.\-_]\d{2}[.\-_]\d{2})/) || [])[1];
      if (!day) { loose.push(f); continue; }
      if (!byDay.has(day) || /\bWOT\b/.test(f.name)) byDay.set(day, f);
    }
    const todo = [...byDay.values(), ...loose];
    let cache = {};
    try { cache = JSON.parse(localStorage.getItem(ARCHIVE_CACHE) || '{}'); } catch { /* start again */ }
    const fresh = todo.filter((f) => !cache[f.id]);
    let done = 0;
    await pool(fresh, 8, async (f) => {
      try {
        const img = await loadImage(`/api/drive?id=${encodeURIComponent(f.id)}&sz=200`);
        const w = img.naturalWidth, h = img.naturalHeight; // the post and two closer centre crops of it
        cache[f.id] = [1, .85, .7].map((k) => { const s = Math.min(w, h) * k; return packPrint(detailPrint(img, (w - s) / 2, (h - s) / 2, s)); });
      } catch { /* not shared / not an image */ }
      setStatus(`Reading past months' backgrounds ${++done} / ${fresh.length} (only the first time)…`);
    });
    try { localStorage.setItem(ARCHIVE_CACHE, JSON.stringify(cache)); } catch { /* storage full: read again next time */ }
    Object.assign(archive, { fid, prints: todo.filter((f) => Array.isArray(cache[f.id])).flatMap((f) => cache[f.id].map(unpackPrint)), count: todo.length });
    for (const im of [...state.images, ...state.templates.flatMap((t) => t.stock || []), ...state.nature.stock]) im._usedBefore = null; // check again
    return archive;
  }
  // Does any square crop of this picture (6 sizes × 7×7 positions) match a past background?
  function matchesArchive(img) {
    const W0 = img.naturalWidth || img.width, H0 = img.naturalHeight || img.height, k = Math.min(1, 320 / Math.max(W0, H0));
    const small = document.createElement('canvas'); small.width = Math.max(1, Math.round(W0 * k)); small.height = Math.max(1, Math.round(H0 * k));
    const sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(img, 0, 0, small.width, small.height);
    const w = small.width, h = small.height, s0 = Math.min(w, h), n = PRINT_N * PRINT_N;
    for (const sc of [1, .9, .8, .7, .6, .5]) {
      const s = s0 * sc;
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
        const p = detailPrint(small, (w - s) * i / 6, (h - s) * j / 6, s);
        for (const a of archive.prints) {
          let cd = 0; for (let q = 0; q < 48; q++) cd += Math.abs(p.c[q] - a.c[q]);
          if (cd / 48 > MATCH_COLOUR) continue;
          let corr = 0; for (let q = 0; q < n; q++) corr += p.d[q] * a.d[q];
          if (corr >= MATCH_CORR) return true;
        }
      }
    }
    return false;
  }
  // Backgrounds used in months you downloaded (exact: the free photo's id or the Drive file id).
  const bgId = (im) => (im && im.stock ? im.id : im && im.driveId ? `drive-${im.driveId}` : null);
  const usedIds = () => { try { return JSON.parse(localStorage.getItem(USED_KEY) || '{}'); } catch { return {}; } };
  function rememberUsed(results) {
    const used = usedIds(), when = new Date().toISOString().slice(0, 10);
    for (const r of results) { const im = r.src && r.src.im, id = bgId(im && im.photoLook ? im.src : im); if (id) used[id] = when; }
    try { localStorage.setItem(USED_KEY, JSON.stringify(used)); } catch { /* full */ }
  }
  // Was this background (a photo, or a look of one) used in a past month?
  function usedBefore(im) {
    if (!im) return false;
    const src = im.photoLook ? im.src : im;
    if (!src || src.none || (src.gen && !src.photoLook) || !src.img) return false; // painted / non-photo designs are new each time
    if (src._usedBefore == null) {
      const id = bgId(src);
      src._usedBefore = !!(id && usedIds()[id]) || (archive.prints.length > 0 && matchesArchive(src.img));
    }
    return src._usedBefore;
  }
  { const saved = localStorage.getItem('sw-archive-link'); if (saved != null) $('#archiveLink').value = saved; }

  const monthBg = (s) => { // [which photo / scene, which exact background]
    const im = s.im;
    if (!im) return [`tpl:${s.tpl ? s.tpl.id : '-'}`, `tpl:${s.tpl ? s.tpl.id : '-'}`];
    if (im.none) return [null, null]; // non-photo design: its colourway changes instead
    if (im.photoLook) return [`img:${im.src.id}`, im.id];
    if (im.gen) return [`scene:${im.kind}`, im.id];
    return [`img:${im.id}`, im.id];
  };
  function monthJob(src, text, turn, cw = -1, tint = null) {
    if (src.kind !== 'pattern') return nextIdea(src, text, turn);
    const v = { a: 0, c: 0, f: 0, month: !!src.spec, cw, tint }; // each design in its own fonts and emphasis
    if (src.spec && !tint) v.c = turn; // photo designs: the design's n-th use this month, a new shade of it
    state.used.add([text, src.kind, srcId(src), src.im.id, v.a, v.c, v.f, cw, tint].join('|'));
    return makeJob(src, v, text);
  }
  // Draw day n (0-based) of the month; skips backgrounds other days use. Returns the result or null.
  async function drawDay(day, n, ctx, exclude = null) {
    const groups = rankSources(currentSources(ctx.images), day.text);
    const pats = groups.filter((g) => g.key.startsWith('pattern'));
    const cands = (pats.length ? pats[n % pats.length].ranked : groups.flatMap((g) => g.ranked)).filter((s) => s !== exclude);
    // Which of the reference's designs this day uses: "mix" — the series' designs in turn (day 1 the
    // template itself, day 2 the next design, …); "same" — always the reference's own layout.
    const designs = [...new Set(cands.filter((s) => s.spec).map((s) => s.idx))].sort((a, b) => a - b);
    const mode = $('#monthMode').value;
    const want = !designs.length ? null : mode !== 'mix' ? 0 : designs[n % designs.length];
    const own = want == null ? cands : cands.filter((s) => !s.spec || s.idx === want);
    let list = own.length ? own : cands;
    const fresh = list.filter((s) => !(s.im && s.im.own)); // not the reference's own photo (its old quote may show through)
    if (fresh.length) list = fresh;
    if ($('#monthMode').value === 'petal') { const light = list.filter((s) => isHighKey(s.im)); if (light.length) list = light; } // only airy, light photos
    const uses = (m, k) => m.get(k) || 0;
    const exBg = exclude ? monthBg(exclude)[1] : null;
    const past = list.filter((s) => usedBefore(s.im));
    if (past.length < list.length) list = list.filter((s) => !past.includes(s)); // never a background from a past month
    const order = [
      ...list.filter((s) => { const [c] = monthBg(s); return !c || !ctx.coarse.has(c); }), // (a non-photo design: its next colourway)
      ...list.filter((s) => { const [c, f] = monthBg(s); return c && ctx.coarse.has(c) && !ctx.fine.has(f); }),
      ...list.filter((s) => { const [c, f] = monthBg(s); return c && ctx.fine.has(f) && f !== exBg; }).sort((a, b) => uses(ctx.fine, monthBg(a)[1]) - uses(ctx.fine, monthBg(b)[1])),
    ];
    for (const s of order.slice(0, 4)) { // a background that fails to draw: the next one
      const [c, f] = monthBg(s), turn = s.spec || !c ? uses(ctx.concept, srcId(s)) : 0; // how often this design was used this month
      // Colour-field designs: never the same colour family as the last 5 days. The design's own colours
      // when they are fresh (the template's on day 1), otherwise the least-used colourway that is.
      let cw = -1, fam = null, tint = null;
      if (mode === 'film' && s.spec && s.idx === 0 && s.spec.uses_photo) tint = { film: true, look: n }; // a new nature photo each day, the January look
      else if (mode === 'petal' && s.spec && s.idx === 0 && s.spec.uses_photo) tint = { petal: true, look: n }; // a new airy flower photo each day, the May look
      else if (mode === 'card' && s.spec && s.idx === 0) { // a Notes card on a new gradient each day
        const plan = ctx.cardPlan = ctx.cardPlan || planCards((ctx.days || 31) + 8, ctx.seed || '');
        if (exclude) { ctx.spare = (ctx.spare || 0) + 1; tint = { ...plan[(ctx.days || 31) + ((ctx.spare - 1) % 8)], look: n + 40 * ctx.spare }; }
        else tint = plan[n];
      } else if (mode === 'glow' && s.spec && s.idx === 0) { // a new bright grainy glow each day
        const tp = ctx.glowPlans = ctx.glowPlans || new Map();
        if (!tp.has(s.pat.ref)) tp.set(s.pat.ref, planGlows(s.pat.ref, (ctx.days || 31) + 8, ctx.seed || ''));
        const plan = tp.get(s.pat.ref);
        if (exclude) { ctx.spare = (ctx.spare || 0) + 1; tint = { ...plan[(ctx.days || 31) + ((ctx.spare - 1) % 8)], look: n + 40 * ctx.spare }; }
        else tint = plan[n];
      } else if (mode === 'blur' && s.spec && s.idx === 0) { // a new soft colour blur each day
        const tp = ctx.blurPlans = ctx.blurPlans || new Map();
        if (!tp.has(s.pat.ref)) tp.set(s.pat.ref, planBlurs(s.pat.ref, (ctx.days || 31) + 8, ctx.seed || ''));
        const plan = tp.get(s.pat.ref);
        if (exclude) { ctx.spare = (ctx.spare || 0) + 1; tint = { ...plan[(ctx.days || 31) + ((ctx.spare - 1) % 8)], look: n + 40 * ctx.spare }; }
        else tint = plan[n];
      } else if (mode === 'shadow' && s.spec && s.idx === 0) { // a new wall, light and shadow each day
        const tp = ctx.shadowPlans = ctx.shadowPlans || new Map();
        if (!tp.has(s.pat.ref)) tp.set(s.pat.ref, planShadows(s.pat.ref, (ctx.days || 31) + 8, ctx.seed || ''));
        const plan = tp.get(s.pat.ref);
        if (exclude) { ctx.spare = (ctx.spare || 0) + 1; tint = { ...plan[(ctx.days || 31) + ((ctx.spare - 1) % 8)], look: n + 40 * ctx.spare }; }
        else tint = plan[n];
      } else if (mode === 'tint' && s.spec && !s.spec.uses_photo && s.idx === 0) { // the reference itself, a new colour and look each day
        const tp = ctx.tintPlans = ctx.tintPlans || new Map();
        if (!tp.has(s.pat.ref)) tp.set(s.pat.ref, planTints(s.pat.ref, ctx.days || 31, ctx.seed || ''));
        const plan = tp.get(s.pat.ref);
        if (exclude) { ctx.spare = (ctx.spare || 0) + 1; tint = { hex: plan[(ctx.days || 31) + ((ctx.spare - 1) % 8)], look: n + 40 * ctx.spare }; } // "try another": a spare colour
        else tint = n === 0 ? null : { hex: plan[n], look: n };
      }
      else if (s.spec && !s.spec.uses_photo) {
        const recent = (ctx.fams || []).slice(-5), own = colourFamily(s.spec), seen = (f) => recent.some((r) => sameFamily(r, f));
        ctx.cwUses = ctx.cwUses || new Map();
        if (n === 0 && s.idx === 0 || !seen(own) && turn === 0) fam = own;
        else {
          const fresh = COLOURWAYS.map((x, k) => k).filter((k) => !seen(colourFamily({ background: { colors: COLOURWAYS[k].colors } })));
          const pickFrom = fresh.length ? fresh : COLOURWAYS.map((x, k) => k);
          cw = pickFrom.reduce((a, k) => (uses(ctx.cwUses, k) < uses(ctx.cwUses, a) ? k : a), pickFrom[(n * 5) % pickFrom.length]);
          fam = colourFamily({ background: { colors: COLOURWAYS[cw].colors } });
        }
      }
      const job = monthJob(s, day.text, turn, cw, tint);
      if (!job) continue;
      let r;
      try { r = await runJob(job); } catch (e) { console.error(`Day ${n + 1} failed:`, e); continue; }
      if (c && (!tint || tint.film || tint.petal)) { if (ctx.coarse.has(c)) ctx.reused++; ctx.coarse.set(c, uses(ctx.coarse, c) + 1); ctx.fine.set(f, uses(ctx.fine, f) + 1); }
      if (s.spec || !c) ctx.concept.set(srcId(s), turn + 1);
      if (fam) { // remember the colour family the day really shows
        (ctx.fams = ctx.fams || []).push(await imageFamily(r.blob).catch(() => fam));
        if (cw >= 0) ctx.cwUses.set(cw, uses(ctx.cwUses, cw) + 1);
      }
      state.shown.add(sourceKey(s, day.text));
      r.day = n + 1; r.date = day.date || '';
      r.name = `day-${String(n + 1).padStart(2, '0')}_${r.name}`;
      r.label = { layout: `Day ${n + 1}${day.date ? ` · ${day.date}` : ''}`, style: `${r.label.layout} · ${r.label.style}` };
      return r;
    }
    return null;
  }

  async function generateMonth() {
    if (busyGen) return;
    const days = state.month.slice();
    if (!days.length) return setStatus('Upload the month\'s sheet or load a Google Sheet first.', true);
    const old = state.results.filter((r) => r.day);
    if (old.length && !confirm(`Replace the ${old.length} images from the last whole-month run with the new sheet's ${days.length} days?`)) return;
    const lock = (on) => { busyGen = on; for (const id of ['#startBtn', '#moreIdeas', '#generateMonthBtn']) $(id).disabled = on; };
    lock(true);
    try {
      if (!(await prepareInputs())) return;
      lock(true); // prepareInputs frees the buttons when it is done
      if (!state.templates.some((t) => t.on)) setStatus('No reference template added — using the built-in designs. Add a reference to give the whole month its look.');
      for (const r of old) URL.revokeObjectURL(r.url);
      state.results = state.results.filter((r) => !r.day);
      renderResults(); renderApproved();

      // A month needs more designs than one set of 8: ask the AI for 8 more, all new (once per reference).
      const want = Math.min(days.length, 16);
      if ($('#monthMode').value === 'mix') {
        for (const t of state.templates.filter((t) => t.on && t.family && t.aiState === 'done' && !t.familyMore && t.family.variations.length < want)) {
          setStatus(`AI is designing ${want - t.family.variations.length} more new designs in the style of "${t.name}" for the month (about 1–3 minutes)…`);
          try {
            const more = fullBleedPhotos({ variations: [t.family.variations[0], ...(await analyzeStyle(t, t.promptUsed || '', t.family.variations.map((v) => `${v.name}: ${v.summary}`))).variations] });
            more.variations.shift(); // (the template only set the blur limit)
            t.family.variations.push(...more.variations.map((v) => ({ ...v, name: t.family.variations.some((x) => x.name === v.name) ? `${v.name} II` : v.name })));
            t.familyMore = true;
          } catch (e) { setStatus(`Could not get more designs (${e.message}) — using the ${t.family.variations.length} designs there are.`, true); }
        }
      }
      try { await loadArchive(); } catch (e) { setStatus(`Could not read the past months folder (${e.message}) — going on without it.`, true); }
      const N = days.length;
      const monthText = days.map((d) => d.text).join('\n').slice(0, 1500); // the month's mood: photos are picked once for all days
      for (const f of state.folders) await syncFolder(f, monthText, { days: N });
      const images = state.images.filter((i) => !i.loading && !i.off);
      const unread = images.filter((im) => !im.peopleText); // where Pujya Gurudevshri is: once per photo, not once per day
      if (unread.length) {
        const err = await analyzePeople(unread, monthText, (k, t) => setStatus(`AI is finding Pujya Gurudevshri in the photos ${k} / ${t}…`));
        if (err) setStatus(`AI could not check the photos (${err}) — using the built-in check instead.`, true);
      }
      // Enough different backgrounds for every day.
      state.photoLimited = false;
      if (!driveOnly(images) && !['tint', 'shadow', 'card', 'blur', 'glow'].includes($('#monthMode').value)) {
        const mix = $('#monthMode').value === 'mix';
        for (const t of state.templates.filter((t) => t.on && t.family && t.aiState === 'done' && (mix ? t.family.variations.some((x) => x.uses_photo) : t.family.variations[0]?.uses_photo))) {
          // photos needed: one per day that uses a photo design
          const vars = t.family.variations, need = mix ? Math.ceil(N * vars.filter((x) => x.uses_photo).length / vars.length) : N;
          // the template's own scenes first, then calm scenes that suit the month's whispers
          const scenes = $('#monthMode').value === 'petal' ? petalScenes(monthText) : $('#monthMode').value === 'film' ? filmScenes(monthText)
            : $('#monthMode').value === 'same' ? [...new Set([...(t.family.scenes || []).map((x) => x.query), ...scenesFor(monthText), ...filmScenes(monthText).slice(0, 4), ...CINEMA_SCENES])]
            : [...new Set([...(t.family.scenes || []).map((x) => x.query), ...scenesFor(monthText)])];
          const petal = $('#monthMode').value === 'petal';
          const have = () => [...images, ...(t.stock || [])].filter((im) => !usedBefore(im) && (!petal || isHighKey(im))).length; // photos not used in a past month (light, airy ones for Soft floral)
          for (let round = 0; round < 10 && have() < need && !state.photoLimited; round++) {
            setStatus(`Finding ${need} different photo backgrounds for the month (${have()} so far)…`);
            const batch = Array.from({ length: Math.min(10, scenes.length) }, (_, i) => scenes[(round * 10 + i) % scenes.length]);
            await findScenePhotos(t, true, { scenes: [...new Set(batch)] }).catch((e) => console.warn('Month backgrounds:', e));
          }
        }
        if (!state.templates.some((t) => t.on)) {
          if (state.nature.text !== monthText) state.nature = { text: monthText, stock: [], round: 0, seen: state.nature.seen, scenes: scenesFor(monthText) };
          for (let tries = 0; tries < 5 && state.nature.stock.length < N; tries++) {
            const before = state.nature.round;
            await findNaturePhotos().catch(() => 0);
            if (state.nature.round === before) break;
          }
        }
      }

      const ctx = state.monthCtx = { images, coarse: new Map(), fine: new Map(), concept: new Map(), reused: 0, days: N, seed: monthText };
      const pool0 = [...images, ...state.templates.flatMap((t) => t.stock || []), ...state.nature.stock];
      ctx.skippedPast = new Set(pool0.filter(usedBefore).map((im) => im.id)).size;
      let at = 0, failed = 0;
      for (const [n, day] of days.entries()) {
        setStatus(`Whole month: drawing day ${n + 1} / ${N}…`);
        const r = await drawDay(day, n, ctx);
        if (!r) { failed++; continue; }
        r.status = 'approved';
        state.results.splice(at++, 0, r); // the month leads, in day order
        renderResults(); renderApproved();
        await new Promise((res) => setTimeout(res));
      }
      setStatus(`Whole month ready: ${at} of ${N} days, all approved — check them, then press Download ZIP.`
        + (failed ? ` ${failed} day${failed > 1 ? 's' : ''} could not be drawn.` : '')
        + (archive.count ? ` Checked against ${archive.count} past posts${ctx.skippedPast ? ` — ${ctx.skippedPast} backgrounds used before were left out` : ''}.` : '')
        + (state.photoLimited ? ' The free photo search has used up its searches for today, so fewer new photos were found — add PEXELS_API_KEY (free at pexels.com/api) to .env, or try again tomorrow.' : '')
        + (ctx.reused ? ` ${ctx.reused} day${ctx.reused > 1 ? 's' : ''} reuse a photo or scene in another look (not enough different backgrounds) — add more photos for fully different ones.` : ''), !!failed || !!state.photoLimited);
    } finally { lock(false); }
  }
  $('#generateMonthBtn').onclick = generateMonth;
  $('#monthMode').addEventListener('change', (e) => { e.target.dataset.touched = '1'; });

  async function tryAnother(r, btn) {
    if (!r.src) return;
    if (r.day && state.monthCtx) { // a day of the month: the same design on another unused background
      btn.disabled = true; btn.classList.add('loading');
      const nr = await drawDay({ text: r.text, date: r.label.layout.split(' · ')[1] || '' }, r.day - 1, state.monthCtx, r.src);
      btn.disabled = false; btn.classList.remove('loading');
      if (!nr) return setStatus('No other background could be drawn for this day.', true);
      const ctx = state.monthCtx, [c, f] = monthBg(r.src); // the old background is free again
      if (c) { if (ctx.coarse.get(c) > 1) ctx.coarse.set(c, ctx.coarse.get(c) - 1); else ctx.coarse.delete(c); if (ctx.fine.get(f) > 1) ctx.fine.set(f, ctx.fine.get(f) - 1); else ctx.fine.delete(f); }
      nr.status = r.status;
      state.results.splice(state.results.indexOf(r), 1, nr); URL.revokeObjectURL(r.url);
      renderResults(); renderApproved();
      return;
    }
    const job = nextIdea(r.src, r.text);
    if (!job) return setStatus('No more new ideas for this one.', true);
    btn.disabled = true;
    btn.classList.add('loading');
    const nr = await runJob(job);
    const idx = state.results.indexOf(r);
    if (r.status === 'approved') state.results.splice(idx + 1, 0, nr);
    else { state.results.splice(idx, 1, nr); URL.revokeObjectURL(r.url); }
    renderResults();
  }

  // ---------------------------------------------------------------------------
  // Results & approval
  // ---------------------------------------------------------------------------
  function setResultStatus(r, status) {
    r.status = r.status === status && status === 'approved' ? 'pending' : status;
    renderResults();
    renderApproved();
  }

  let editingResult = null, resultColorChanged = false, resultAlignChanged = false;
  const resultEditModal = $('#resultEditor');
  const resultEditControls = {
    quoteText: $('#editQuoteText'), quoteX: $('#editQuoteX'), quoteY: $('#editQuoteY'), quoteAlign: $('#editQuoteAlign'), quoteColor: $('#editQuoteColor'), quoteSize: $('#editQuoteSize'),
    quoteFont: $('#editQuoteFont'), quoteWeight: $('#editQuoteWeight'), quoteItalic: $('#editQuoteItalic'), applyAll: $('#editApplyAll'),
    headerText: $('#editHeaderText'), headerX: $('#editHeaderX'), headerY: $('#editHeaderY'), logoX: $('#editLogoX'), logoY: $('#editLogoY'),
  };
  const resultEditPairs = [['quoteX', 'editQuoteXValue'], ['quoteY', 'editQuoteYValue'], ['quoteSize', 'editQuoteSizeValue'], ['headerX', 'editHeaderXValue'], ['headerY', 'editHeaderYValue'], ['logoX', 'editLogoXValue'], ['logoY', 'editLogoYValue']];
  for (const [key, outputId] of resultEditPairs) resultEditControls[key].addEventListener('input', () => { $(`#${outputId}`).value = `${resultEditControls[key].value}%`; });
  resultEditControls.quoteColor.addEventListener('input', () => { resultColorChanged = true; });
  resultEditControls.quoteAlign.addEventListener('change', () => { resultAlignChanged = true; });

  function openResultEditor(r) {
    editingResult = r;
    const saved = r.editValues || { quote: {}, header: {}, logo: {} };
    const setRange = (key, value, multiplier = 100) => { resultEditControls[key].value = String(Math.round((value || 0) * multiplier)); resultEditControls[key].dispatchEvent(new Event('input')); };
    setRange('quoteX', saved.quote.dx); setRange('quoteY', saved.quote.dy);
    setRange('quoteSize', saved.quote.size || 1);
    setRange('headerX', saved.header.dx); setRange('headerY', saved.header.dy);
    setRange('logoX', saved.logo.dx); setRange('logoY', saved.logo.dy);
    resultEditControls.quoteText.value = saved.quote.text ?? r.text;
    resultEditControls.headerText.value = saved.header.text ?? r.editDefaults?.headerText ?? $('#brandText').value;
    resultAlignChanged = false;
    resultEditControls.quoteAlign.value = saved.quote.align || r.editDefaults?.align || 'left';
    resultColorChanged = !!saved.quote.color;
    resultEditControls.quoteColor.value = saved.quote.color || r.editDefaults?.color || '#ffffff';
    resultEditControls.quoteFont.value = saved.quote.font || '';
    resultEditControls.quoteWeight.value = saved.quote.weight ? String(saved.quote.weight) : '';
    resultEditControls.quoteItalic.value = saved.quote.italic || '';
    resultEditControls.applyAll.checked = false;
    $('#resultEditPreview').src = r.url;
    resultEditModal.hidden = false;
  }

  $('#resultEditClose').onclick = $('#resultEditCancel').onclick = () => { resultEditModal.hidden = true; editingResult = null; };
  resultEditModal.addEventListener('click', (e) => { if (e.target === resultEditModal) { resultEditModal.hidden = true; editingResult = null; } });
  $('#resultEditSave').onclick = async () => {
    const r = editingResult;
    if (!r || !r.renderWithEdits) return;
    const button = $('#resultEditSave'); button.disabled = true;
    const edits = {
      quote: {
        text: resultEditControls.quoteText.value.trim() || editingResult.text,
        dx: Number(resultEditControls.quoteX.value) / 100, dy: Number(resultEditControls.quoteY.value) / 100,
        align: resultAlignChanged ? resultEditControls.quoteAlign.value : null, size: Number(resultEditControls.quoteSize.value) / 100,
        color: resultColorChanged ? resultEditControls.quoteColor.value : null,
        font: resultEditControls.quoteFont.value || null, weight: resultEditControls.quoteWeight.value || null, italic: resultEditControls.quoteItalic.value || null,
      },
      header: { text: resultEditControls.headerText.value.trim(), dx: Number(resultEditControls.headerX.value) / 100, dy: Number(resultEditControls.headerY.value) / 100 },
      logo: { dx: Number(resultEditControls.logoX.value) / 100, dy: Number(resultEditControls.logoY.value) / 100 },
    };
    try {
      setStatus('Applying edits to this image…');
      const blob = await r.renderWithEdits(edits);
      const url = URL.createObjectURL(blob), oldUrl = r.url;
      r.blob = blob; r.url = url; r.editValues = edits; r.text = edits.quote.text; r.print = await fingerprint(blob);
      URL.revokeObjectURL(oldUrl);
      if (resultEditControls.applyAll.checked) { // the same font, colour and size on every other image (each keeps its own text and positions)
        const q = edits.quote, others = state.results.filter((x) => x !== r && x.renderWithEdits);
        resultEditModal.hidden = true;
        for (const [i, x] of others.entries()) {
          setStatus(`Applying the font, colour and size to all images… ${i + 1} of ${others.length}`);
          const own = x.editValues || { quote: { text: x.text }, header: {}, logo: {} };
          const e2 = { ...own, quote: { ...own.quote, text: own.quote.text ?? x.text, font: q.font, weight: q.weight, italic: q.italic, color: q.color, colorAll: !!q.color, size: q.size } }; // the colour only where it reads
          try {
            const b2 = await x.renderWithEdits(e2), u2 = URL.createObjectURL(b2), old2 = x.url;
            x.blob = b2; x.url = u2; x.editValues = e2; x.print = await fingerprint(b2); URL.revokeObjectURL(old2);
          } catch (e) { console.error('Could not restyle an image:', e); }
        }
      }
      resultEditModal.hidden = true; editingResult = null;
      renderResults(); renderApproved();
      setStatus(resultEditControls.applyAll.checked ? 'Edits applied; the font, colour and size are now on all images.' : 'Edits applied to this image.');
    } catch (err) {
      console.error('Could not apply image edits:', err);
      setStatus(`Could not apply edits (${err.message || err}).`, true);
    } finally { button.disabled = false; }
  };

  function renderResults() {
    const grid = $('#results');
    const visible = state.results.filter((r) => r.status !== 'rejected');
    $('#resultCount').textContent = visible.length;
    if (!visible.length) {
      grid.replaceChildren(el('p', { className: 'empty', innerHTML: 'Write a whisper and press <b>Generate ideas</b>.' }));
      return;
    }
    grid.replaceChildren(...visible.map((r) => {
      const img = el('img', { src: r.url, loading: 'lazy', alt: r.name });
      img.onclick = () => openLightbox(r);
      const isOk = r.status === 'approved';
      const approve = isOk
        ? iconBtn('btn success small approve', 'check', 'Approved', 'Click to un-approve')
        : iconBtn('btn primary small approve', 'check', 'Approve');
      approve.onclick = () => setResultStatus(r, 'approved');
      const reject = iconBtn('btn danger-subtle small icon', 'x', '', 'Reject');
      reject.onclick = () => setResultStatus(r, 'rejected');
      const another = iconBtn('btn secondary small', 'refresh', 'Another', 'Replace with a different idea');
      another.onclick = () => tryAnother(r, another);
      const actions = [reject, another];
      if (r.renderWithEdits) { const edit = iconBtn('btn secondary small edit-result', 'edit', 'Edit', 'Edit this generated image'); edit.onclick = () => openResultEditor(r); actions.push(edit); }
      actions.push(approve);
      const meta = el('div', { className: 'meta' });
      meta.append(el('b', { textContent: r.label.layout }), document.createTextNode(r.label.style));
      const kids = [img, meta, el('div', { className: 'card-actions' }, actions)];
      if (isOk) { const badge = el('span', { className: 'badge' }); badge.innerHTML = `${ic('check')}Approved`; kids.unshift(badge); }
      return el('div', { className: `card ${isOk ? 'approved-card' : ''}` }, kids);
    }));
  }

  function renderApproved() {
    const list = $('#approvedList');
    const approved = state.results.filter((r) => r.status === 'approved');
    $('#approvedCount').textContent = approved.length;
    $('#downloadZip').disabled = !approved.length;
    if (!approved.length) { list.replaceChildren(el('p', { className: 'empty', textContent: 'Approved images will appear here.' })); return; }
    list.replaceChildren(...approved.map((r) => {
      const rm = iconBtn('icon-btn', 'x', '', 'Remove from approved');
      rm.onclick = () => setResultStatus(r, 'pending');
      const img = el('img', { src: r.url });
      img.onclick = () => openLightbox(r);
      return el('div', { className: 'mini' }, [img, rm]);
    }));
  }

  $('#approveAll').onclick = () => {
    state.results.forEach((r) => { if (r.status === 'pending') r.status = 'approved'; });
    renderResults(); renderApproved();
  };
  $('#clearResults').onclick = () => {
    if (!confirm('Remove all combinations that are not approved?')) return;
    state.results.forEach((r) => { if (r.status !== 'approved') URL.revokeObjectURL(r.url); });
    state.results = state.results.filter((r) => r.status === 'approved');
    renderResults();
  };
  $('#clearApproved').onclick = () => {
    state.results.forEach((r) => { if (r.status === 'approved') r.status = 'pending'; });
    renderResults(); renderApproved();
  };

  // ---------------------------------------------------------------------------
  // Lightbox
  // ---------------------------------------------------------------------------
  const lb = $('#lightbox');
  let lbItem = null;
  function openLightbox(r) { lbItem = r; lb.querySelector('img').src = r.url; lb.hidden = false; }
  lb.onclick = (e) => {
    const act = e.target.dataset.lb;
    if (act && lbItem) {
      lbItem.status = act === 'approve' ? 'approved' : 'rejected';
      renderResults(); renderApproved();
    }
    lb.hidden = true;
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });

  // ---------------------------------------------------------------------------
  // ZIP download
  // ---------------------------------------------------------------------------
  // File names: "yyyy.mm.dd whisper text.png", dated the day the ZIP is downloaded.
  const ymd = (dt) => `${dt.getFullYear()}.${String(dt.getMonth() + 1).padStart(2, '0')}.${String(dt.getDate()).padStart(2, '0')}`;
  const fileText = (t) => String(t || '').replace(/\*/g, '').replace(/[:?<>|"\u0000-\u001f]/g, '').replace(/[\/\\]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 200).trim() || 'whisper';

  $('#downloadZip').onclick = async () => {
    const approved = state.results.filter((r) => r.status === 'approved');
    if (!approved.length) return;
    rememberUsed(approved.filter((r) => r.day)); // a downloaded month's backgrounds are never used again
    if (typeof JSZip === 'undefined') return setStatus('ZIP library failed to load (check internet connection).', true);
    const zip = new JSZip();
    const used = new Set(), today = ymd(new Date());
    const toPng = async (blob) => {
      if (!blob || blob.type === 'image/png') return blob; // made before the switch to PNG: convert
      const bm = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
      c.getContext('2d').drawImage(bm, 0, 0); return new Promise((res) => c.toBlob(res, 'image/png'));
    };
    let wots = 0;
    for (const [i, r] of approved.entries()) {
      // each image and its WOT ("without text": the background alone): "yyyy.mm.dd text.png" / "yyyy.mm.dd WOT text.png"
      const t = fileText(r.text);
      let k = 1, name = (wot) => `${today}${wot ? ' WOT' : ''} ${t}${k > 1 ? ` (${k})` : ''}.png`;
      while (used.has(name(false).toLowerCase())) k++; // two approved images of one whisper
      used.add(name(false).toLowerCase());
      zip.file(name(false), await toPng(r.blob));
      if (r.runBare) {
        setStatus(`Making the WOT images… ${i + 1} of ${approved.length}`);
        try { zip.file(name(true), await toPng(await r.runBare(r.editValues || null))); wots++; } catch (e) { console.error('WOT failed:', e); }
      }
    }
    setStatus('Building ZIP…');
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `sadguru-whispers-${new Date().toISOString().slice(0, 10)}.zip` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setStatus(`Downloaded ${approved.length} image(s)${wots ? ` and ${wots} WOT image(s)` : ''}.`);
  };
})();
