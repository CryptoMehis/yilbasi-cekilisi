import { describe, expect, it } from "vitest";
import yapilandirma from "../../../next.config";
import { GET } from "./route";

function istek(baslik: Record<string, string> = {}) {
  return new Request("http://localhost/vitrin", { headers: baslik });
}

describe("/vitrin", () => {
  it("Türkçe reklam iletişim metni ve e-posta bağlantısı", async () => {
    const r = await GET(istek({ "accept-language": "tr-TR" }));
    expect(r.headers.get("content-type")).toContain("text/html");
    const html = await r.text();
    expect(html).toContain("Reklam için lütfen iletişime geçiniz");
    expect(html).toContain('href="mailto:cryptomehis@outlook.com"');
    expect(html).toContain('lang="tr"');
  });

  it("dil çerezi İngilizceyse İngilizce", async () => {
    const html = await (await GET(istek({ cookie: "dil=en", "accept-language": "tr-TR" }))).text();
    expect(html).toContain("For advertising, please contact");
    expect(html).toContain("cryptomehis@outlook.com");
    expect(html).toContain('lang="en"');
  });

  it("yalnızca kendi sitemizde iframe içine alınabilir", async () => {
    const r = await GET(istek());
    expect(r.headers.get("content-security-policy")).toContain("frame-ancestors 'self'");
  });
});

describe("next.config başlıkları", () => {
  it("/vitrin için DENY'ı SAMEORIGIN ile ezen kural genel kuraldan sonra gelir", async () => {
    const kurallar = await yapilandirma.headers!();
    const genel = kurallar.findIndex((k) => k.source === "/:path*");
    const reklam = kurallar.findIndex((k) => k.source === "/vitrin");
    expect(genel).toBeGreaterThanOrEqual(0);
    expect(reklam).toBeGreaterThan(genel);
    expect(kurallar[reklam].headers).toContainEqual({ key: "X-Frame-Options", value: "SAMEORIGIN" });
  });
});
