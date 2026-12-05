export const config = {
  runtime: "nodejs",
};

/* ──────────────────────────────────────────────────────────────
 * Serves the résumé straight from Google Docs as a PDF, so edits
 * in the doc show up on the site without re-exporting the file.
 * Reached at /resume.pdf (see vercel.json). The doc must be shared
 * as "Anyone with the link → Viewer".
 * Uses only the plain Node response API so the Vite dev server can
 * call it too.
 * ────────────────────────────────────────────────────────────── */

const DOC_ID = process.env.RESUME_DOC_ID || "1LbN04t15DrzI0xknaN_EmXXLXkse9I_H";
const EXPORT_URL = `https://docs.google.com/document/d/${DOC_ID}/export?format=pdf`;
const FILENAME = "Adebiyi_Praise_Adedotun_Resume.pdf";

// Browsers always revalidate; Vercel's CDN keeps a copy for 10 minutes
// (and serves a stale one while refetching) so Google isn't hit per visit.
const CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=86400";

export default async function handler(_req: unknown, res: any) {
  try {
    const r = await fetch(EXPORT_URL, { redirect: "follow" });
    const type = r.headers.get("content-type") || "";
    // A private doc answers with a sign-in page, not a PDF
    if (!r.ok || !type.includes("application/pdf")) {
      throw new Error(`export failed: ${r.status} ${type}`);
    }
    const pdf = Buffer.from(await r.arrayBuffer());
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Length", String(pdf.length));
    res.setHeader("Content-Disposition", `inline; filename="${FILENAME}"`);
    res.setHeader("Cache-Control", CACHE);
    res.end(pdf);
  } catch (err) {
    console.error("Résumé export error:", err);
    // Fall back to Google's own export link rather than a broken page
    res.statusCode = 302;
    res.setHeader("Location", EXPORT_URL);
    res.setHeader("Cache-Control", "no-store");
    res.end();
  }
}
