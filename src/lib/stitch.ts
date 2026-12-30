/** SVG path of one cross-stitch in a cell of the given size. */
export const cross = (x: number, y: number, size: number, inset: number) => {
  const a = (v: number) => Number(v.toFixed(1));
  const [l, t, r, b] = [a(x + inset), a(y + inset), a(x + size - inset), a(y + size - inset)];
  return `M${l} ${b}L${r} ${t}M${l} ${t}L${r} ${b}`;
};

/** SVG path of an empty hole in the fabric. */
export const hole = (x: number, y: number, size: number) =>
  `M${Number((x + size / 2).toFixed(1))} ${Number((y + size / 2).toFixed(1))}h.01`;

/** A block of cells, row by row. `sewn(i)` decides whether cell i is a stitch or a hole. */
export function grid(count: number, columns: number, size: number, inset: number, sewn: (i: number) => boolean) {
  let stitches = '';
  let holes = '';
  for (let i = 0; i < count; i++) {
    const x = (i % columns) * size;
    const y = Math.floor(i / columns) * size;
    if (sewn(i)) stitches += cross(x, y, size, inset);
    else holes += hole(x, y, size);
  }
  return { stitches, holes, width: columns * size, height: Math.ceil(count / columns) * size };
}
