import { BellekDepo } from "./bellek";
import { depoSozlesmesi } from "./sozlesme";

depoSozlesmesi("bellek", () => new BellekDepo());
