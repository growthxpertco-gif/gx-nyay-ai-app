// Case summary as a PDF, made on the phone. Text is drawn on a canvas first, so Hindi and Bengali print correctly
// without bundling fonts; each page is then packed into a PDF as an image. No network, no libraries.
const PAGE = { w: 1240, h: 1754, margin: 110 }; // A4 at 150 dpi
const STYLE = {
  title: ["700 56px", 1.3, 30], h: ["700 38px", 1.3, 22], p: ["400 31px", 1.5, 8], small: ["400 26px", 1.4, 8],
};
const FONT = '"Noto Sans Devanagari","Noto Sans Bengali","Nirmala UI",system-ui,sans-serif';

/** blocks: [{ kind: "title" | "h" | "p" | "small", text }]. Returns an array of canvases. */
function drawPages(blocks, footer) {
  const pages = [];
  let ctx, y;
  const fresh = () => {
    const c = document.createElement("canvas");
    c.width = PAGE.w; c.height = PAGE.h;
    ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#111"; ctx.textBaseline = "top";
    y = PAGE.margin; pages.push(c);
  };
  fresh();
  const room = PAGE.w - 2 * PAGE.margin;
  for (const b of blocks) {
    const [font, lead, gap] = STYLE[b.kind];
    ctx.font = `${font} ${FONT}`;
    const size = parseInt(font.split(" ")[1], 10), line = Math.round(size * lead);
    const rows = [];
    for (const para of String(b.text).split("\n")) {
      let row = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const next = row ? row + " " + word : word;
        if (ctx.measureText(next).width <= room || !row) row = next; else { rows.push(row); row = word; }
      }
      rows.push(row);
    }
    // Keep a heading with the line that follows it.
    const need = (b.kind === "h" ? 2 : 1) * line;
    if (y + need > PAGE.h - PAGE.margin - 40) fresh();
    ctx.font = `${font} ${FONT}`; ctx.fillStyle = b.kind === "small" ? "#444" : "#111";
    for (const r of rows) {
      if (y + line > PAGE.h - PAGE.margin - 40) { fresh(); ctx.font = `${font} ${FONT}`; ctx.fillStyle = b.kind === "small" ? "#444" : "#111"; }
      ctx.fillText(r, PAGE.margin, y); y += line;
    }
    y += gap;
  }
  pages.forEach((c, i) => {
    const g = c.getContext("2d");
    g.font = `400 22px ${FONT}`; g.fillStyle = "#555"; g.textBaseline = "top";
    g.fillText(footer(i + 1, pages.length), PAGE.margin, PAGE.h - PAGE.margin + 10);
  });
  return pages;
}

async function pdfFromCanvases(canvases) {
  const jpegs = await Promise.all(canvases.map((c) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("jpeg"))), "image/jpeg", 0.9)).then((b) => b.arrayBuffer()).then((a) => new Uint8Array(a))));
  const enc = new TextEncoder(), chunks = [], at = [];
  let size = 0;
  const add = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; chunks.push(b); size += b.length; };
  const obj = (id, ...body) => { at[id] = size; add(`${id} 0 obj\n`); body.forEach(add); add("\nendobj\n"); };
  const n = canvases.length;
  add("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${n} /Kids [${canvases.map((_, i) => `${3 + 3 * i} 0 R`).join(" ")}] >>`);
  canvases.forEach((c, i) => {
    const p = 3 + 3 * i, draw = "q 595 0 0 842 0 0 cm /Im0 Do Q";
    obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`);
    obj(p + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    obj(p + 2, `<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegs[i].length} >>\nstream\n`, jpegs[i], "\nendstream");
  });
  const total = 3 * n + 3, xref = size;
  add(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let id = 1; id < total; id++) add(String(at[id]).padStart(10, "0") + " 00000 n \n");
  add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}
