function BirthdayPhoto(source, style, fallback, updateLabel) {
  const halftone = style === "halftone";
  const image = new Image();
  const canvas = document.createElement("canvas");
  canvas.className = "photo-render";
  canvas.hidden = true;
  canvas.setAttribute("role", "img");
  updateLabel(canvas);
  fallback.before(canvas);

  function showOriginal() {
    const original = document.createElement("img");
    original.className = "photo-render " + (halftone ? "photo-filter" : "photo-natural");
    original.src = source;
    updateLabel(original);
    canvas.replaceWith(original);
    fallback.hidden = true;
  }

  image.onload = () => {
    const width = 420;
    const height = 480;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) { showOriginal(); return; }
    const scale = Math.max(width / image.width, height / image.height);
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;
    context.fillStyle = "#f7c5f5";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, (width - scaledWidth) / 2, (height - scaledHeight) * 0.25,
      scaledWidth, scaledHeight);
    let photo;
    try {
      photo = context.getImageData(0, 0, width, height);
    } catch {
      showOriginal();
      return;
    }
    const shadows = [57, 74, 153];
    const highlights = [249, 224, 250];
    const tones = halftone ? new Float32Array(width * height) : null;
    const pixels = photo.data;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const light = (pixels[offset] * 0.213 + pixels[offset + 1] * 0.715 + pixels[offset + 2] * 0.072) / 255;
      if (tones) {
        const lifted = Math.pow(light, 0.62);
        tones[offset / 4] = lifted;
        for (let channel = 0; channel < 3; channel++) {
          pixels[offset + channel] = shadows[channel] + (highlights[channel] - shadows[channel]) * lifted;
        }
      } else {
        // Raise dark and midtone values without blowing out the bright background.
        const lift = (Math.pow(light, 0.53) - light) * 255;
        pixels[offset] += lift;
        pixels[offset + 1] += lift;
        pixels[offset + 2] += lift;
      }
    }
    context.putImageData(photo, 0, 0);
    if (tones) {
      context.fillStyle = "#2335a0";
      context.globalAlpha = 0.48;
      const step = 3.8;
      context.beginPath();
      for (let y = 2; y < height; y += step) {
        for (let x = 2 + (Math.floor(y / step) % 2) * step / 2; x < width; x += step) {
          const light = tones[Math.floor(y) * width + Math.floor(x)];
          const radius = Math.pow(1 - light, 0.85) * 1.7;
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, Math.PI * 2);
        }
      }
      context.fill();
      context.globalAlpha = 1;
    }
    canvas.hidden = false;
    fallback.hidden = true;
  };
  image.src = source;
}
