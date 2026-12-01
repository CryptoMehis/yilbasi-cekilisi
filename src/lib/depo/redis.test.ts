import { describe, it } from "vitest";
import { RedisDepo } from "./redis";
import { depoSozlesmesi } from "./sozlesme";

const url = process.env.TEST_REDIS_URL;
const token = process.env.TEST_REDIS_TOKEN;

if (url && token) {
  depoSozlesmesi("redis", () => new RedisDepo({ url, token }));
} else {
  describe.skip("Depo sözleşmesi: redis (TEST_REDIS_URL / TEST_REDIS_TOKEN yok)", () => {
    it("atlandı", () => {});
  });
}
