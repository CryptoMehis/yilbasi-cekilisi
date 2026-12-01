import { DIL_CEREZI, dilBelirle } from "@/lib/dil";
import { sozluk } from "@/lib/metinler";
import { REKLAM_EPOSTA } from "@/lib/reklam";

function cerezOku(baslik: string | null, ad: string): string | undefined {
  return baslik
    ?.split(";")
    .map((c) => c.trim().split("="))
    .find(([k]) => k === ad)?.[1];
}

/** iframe içinde gösterilen reklam alanı: site düzeninden bağımsız, tek başına bir HTML sayfası. */
export async function GET(istek: Request) {
  const dil = dilBelirle(cerezOku(istek.headers.get("cookie"), DIL_CEREZI), istek.headers.get("accept-language"));
  const m = sozluk(dil).reklam;
  const html = `<!doctype html>
<html lang="${dil}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${m.iframeBaslik}</title>
<style>
  html, body { margin: 0; height: 100%; }
  body {
    display: flex; align-items: center; justify-content: center;
    background: #0c2a1e; color: #fff8ea;
    font: 15px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .kutu {
    box-sizing: border-box; width: 100%; height: 100%;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem;
    padding: 1rem; text-align: center;
    border: 2px dashed rgb(233 185 73 / 0.7); border-radius: 6px;
  }
  .etiket { font-size: 12px; color: rgb(255 248 234 / 0.6); }
  .metin { font-weight: 700; font-size: 16px; }
  a { color: #e9b949; font-weight: 700; }
  a:focus-visible { outline: 3px solid #e9b949; outline-offset: 2px; }
</style>
</head>
<body>
  <div class="kutu">
    <span class="etiket">${m.etiket}</span>
    <span class="metin">${m.metin}</span>
    <a href="mailto:${REKLAM_EPOSTA}" target="_blank" rel="noopener">${REKLAM_EPOSTA.replace("@", "@<wbr>")}</a>
  </div>
</body>
</html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "frame-ancestors 'self'",
      "Cache-Control": "public, max-age=300",
      Vary: "Cookie, Accept-Language",
    },
  });
}
