function BirthdayHalftone(source, fallback, updateLabel) {
  const image = new Image();
  const canvas = document.createElement("canvas");
  canvas.className = "photo-render";
  canvas.hidden = true;
  canvas.setAttribute("role", "img");
  updateLabel(canvas);
  fallback.before(canvas);
  image.onload = () => {
    const width = 420;
    const height = 480;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const scale = Math.max(width / image.width, height / image.height);
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;
    context.fillStyle = "#f7c5f5";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, (width - scaledWidth) / 2, (height - scaledHeight) * 0.25,
      scaledWidth, scaledHeight);
    let pixels;
    try {
      pixels = context.getImageData(0, 0, width, height).data;
    } catch {
      const original = document.createElement("img");
      original.className = "photo-render photo-filter";
      original.src = source;
      updateLabel(original);
      canvas.replaceWith(original);
      fallback.hidden = true;
      return;
    }
    context.fillStyle = "#f3d0f7";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#2335a0";
    const step = 3.8;
    context.beginPath();
    for (let y = 2; y < height; y += step) {
      for (let x = 2 + (Math.floor(y / step) % 2) * step / 2; x < width; x += step) {
        const i = (Math.floor(y) * width + Math.floor(x)) * 4;
        const light = (pixels[i] * 0.213 + pixels[i + 1] * 0.715 + pixels[i + 2] * 0.072) / 255;
        const radius = 0.25 + Math.pow(1 - light, 0.7) * 2.65;
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
    }
    context.fill();
    canvas.hidden = false;
    fallback.hidden = true;
  };
  image.src = source;
}
