import { cookies, headers } from "next/headers";
import { DIL_CEREZI, dilBelirle, type Dil } from "./dil";

/** İsteğin dili: kullanıcının seçtiği (çerez) ya da tarayıcının dili. */
export async function aktifDil(): Promise<Dil> {
  const [c, h] = await Promise.all([cookies(), headers()]);
  return dilBelirle(c.get(DIL_CEREZI)?.value, h.get("accept-language"));
}
