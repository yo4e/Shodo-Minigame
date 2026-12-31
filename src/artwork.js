// Prepare the clean image once per submission. Clicking Share must be able
// to call the platform share sheet immediately, within the user's gesture.
export async function artwork(drawInk, paperTile, seal) {
  // 12 pixels/mm (305 ppi). Replay the actual paths at print scale instead
  // of enlarging the screen bitmap. Only allocate this surface on submission.
  const paper = document.createElement("canvas");
  paper.width = 243 * 12;
  paper.height = 334 * 12;
  const ctx = paper.getContext("2d", { alpha: false });
  // A solid warm base compresses cleanly. Add sparse washi fibres on top.
  ctx.fillStyle = "#fdfaf2";
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.save();
  ctx.scale(3, 3);
  ctx.fillStyle = ctx.createPattern(paperTile, "repeat");
  ctx.fillRect(0, 0, paper.width / 3, paper.height / 3);
  ctx.restore();
  ctx.save();
  ctx.translate(0, (paper.height - paper.width) / 2);
  ctx.scale(paper.width / 1000, paper.width / 1000);
  drawInk(ctx);
  ctx.restore();
  if (seal) {
    if (!seal.naturalWidth) await seal.decode();
    const size = paper.width * .078;
    ctx.translate(paper.width * .116, paper.height * .885);
    ctx.rotate(-.054);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(seal, -size / 2, -size / 2, size, size);
  }
  const blob = await new Promise(resolve => paper.toBlob(resolve, "image/png"));
  paper.width = paper.height = 0;
  if (!blob) throw new Error("PNG export failed");
  const data = URL.createObjectURL(blob);
  return {
    data,
    dispose() { URL.revokeObjectURL(data); },
    download(name) {
      const link = document.createElement("a");
      link.download = name;
      link.href = data;
      link.click();
    },
    async share(name) {
      try {
        const files = [new File([blob], name, { type: blob.type })];
        if (!navigator.share || !navigator.canShare?.({ files })) return false;
        await navigator.share({ files });
        return true;
      } catch (error) {
        return error.name === "AbortError";
      }
    },
    copy() {
      return navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    }
  };
}
