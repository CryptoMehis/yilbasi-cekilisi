export const REKLAM_EPOSTA = "cryptomehis@outlook.com";

/**
 * Reklam iframe'lerinin adresi. Varsayılan: sitenin kendi "/vitrin" sayfası (adında "reklam" geçen yollar reklam engelleyicilere takılır).
 * Gerçek bir reklam sağlayıcısına geçmek için Vercel'de REKLAM_URL tanımlanır.
 */
export function reklamAdresi(): string {
  return process.env.REKLAM_URL || "/vitrin";
}
