// Two small, deterministic texture tiles. Both are generated locally once.
let surfaces;
export function texture() {
  if (surfaces) return surfaces;
  let seed = 6;
  function noise() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const side = 384;
  const tile = document.createElement("canvas");
  tile.width = tile.height = side;
  const ctx = tile.getContext("2d");
  let printTile;
  function grain(cloth) {
    const pixels = ctx.createImageData(side, side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const n = 4 * (x + side * y);
        const weave = cloth ? ((x % 3 === 0 ? .13 : 0) + (y % 3 === 0 ? .09 : 0) - .11) : 0;
        const h = noise() + weave;
        const tint = h > .5 ? 255 : 0;
        pixels.data.set([tint,tint,tint, Math.abs(h - .5) * (cloth ? 33 : 19)], n);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    if (!cloth) {
      // Keep the export light enough for a mobile share sheet. Retain the
      // long paper fibres, leaving out the screen's high-frequency noise.
      printTile = document.createElement("canvas");
      printTile.width = printTile.height = side;
      const fibres = printTile.getContext("2d");
      for (let i = 0; i < 3300; i++) {
        const x = noise() * side, y = noise() * side;
        const dx = (noise() - .5) * 18, dy = (noise() - .5) * 11;
        const bend = noise() * 3, width = .2 + noise() * .95;
        const light = noise() > .5;
        for (const dest of [ctx, fibres]) {
          dest.beginPath();
          dest.moveTo(x,y);
          dest.quadraticCurveTo(x + dx * .45, y + dy * .55 + bend, x + dx, y + dy);
          dest.lineWidth = width;
          dest.strokeStyle = light ? "#fffefa9e" : "#6c502812";
          dest.stroke();
        }
      }
    }
    return "url(" + tile.toDataURL() + ")";
  }
  surfaces = { felt: grain(true), paper: grain(false), paperTile: printTile };
  return surfaces;
}
