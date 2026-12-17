(() => {
  const originalFillText = CanvasRenderingContext2D.prototype.fillText;

  CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
    const raw = String(text ?? '');
    const circle = raw.includes('[[') || raw.includes(']]');
    const value = raw.replace(/\[\[|\]\]|__/g, '');
    if (!value) return;

    if (circle) {
      const width = this.measureText(value).width;
      const fontSize = parseFloat(this.font.match(/(\d+(?:\.\d+)?)px/)?.[1] || '40');
      this.save();
      this.strokeStyle = this.fillStyle;
      this.lineWidth = Math.max(1.5, fontSize * 0.022);
      this.lineCap = 'round';
      this.lineJoin = 'round';
      this.beginPath();
      this.ellipse(x + width / 2, y + fontSize * 0.48, width / 2 + fontSize * 0.16, fontSize * 0.62 + fontSize * 0.12, -0.025, Math.PI * 1.08, Math.PI * 2.88);
      this.stroke();
      this.restore();
    }

    if (typeof maxWidth === 'number') originalFillText.call(this, value, x, y, maxWidth);
    else originalFillText.call(this, value, x, y);
  };
})();
