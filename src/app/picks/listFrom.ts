import { piecesFrom } from "@/content/library";
import { LIMITS } from "@/lib/validate";

// The pieces in the address of a shortlist, /picks?p=<id>,<id>. Whatever can't be part of an id only separates them, so a
// link that picked up a full stop, a space or a capital letter on its way through a message still shows the whole list.
export const listFrom = (p: string | string[] = "") => piecesFrom(String(p).toLowerCase().split(/[^a-z0-9-]+/)).slice(0, LIMITS.pieces);
