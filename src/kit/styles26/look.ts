import type { RelayLook } from "../relay";
import type { HostId } from "../quadFit";
import { AhuSpeech, ahuScene, AhuWorld } from "./ahu";
import { AlicjaSpeech, alicjaScene, AlicjaWorld } from "./alicja";
import { AysyluSpeech, aysyluHost, aysyluScene, AysyluWorld } from "./aysylu";
import { ChulpanSpeech, chulpanScene, ChulpanWorld } from "./chulpan";
import { KamilyaSpeech, kamilyaScene, KamilyaWorld } from "./kamilya";

/** Style-2026 looks of the hosts for relay reels (RelayReel cfg.look): her world behind her scenes, her scene
 *  transition, her speech; entrances stay the preset ones except Aysylu (comes into focus through fluted glass). */
export const STYLE26_LOOK: Record<HostId, RelayLook> = {
  ahu: { Bg: AhuWorld, scene: ahuScene, speech: AhuSpeech },
  alicja: { Bg: AlicjaWorld, scene: alicjaScene, speech: AlicjaSpeech },
  kamilya: { Bg: KamilyaWorld, scene: kamilyaScene, speech: KamilyaSpeech },
  aysylu: { Bg: AysyluWorld, scene: aysyluScene, speech: AysyluSpeech, host: aysyluHost },
  chulpan: { Bg: ChulpanWorld, scene: chulpanScene, speech: ChulpanSpeech },
};
