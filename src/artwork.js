// Prepare the clean image once per submission. Clicking Share must be able
// to call the platform share sheet immediately, within the user's gesture.
export async function artwork(pad, paperTile) {
  const paper = document.createElement("canvas");
  paper.width = pad.width;
  paper.height = pad.height;
  const ctx = paper.getContext("2d");
  ctx.fillStyle = "#faf7eb";
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.save();
  ctx.scale(2.4, 2.4);
  ctx.fillStyle = ctx.createPattern(paperTile, "repeat");
  ctx.fillRect(0, 0, paper.width / 2.4, paper.height / 2.4);
  ctx.restore();
  ctx.drawImage(pad, 0, 0);
  const blob = await new Promise(resolve => paper.toBlob(resolve, "image/png"));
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
