// biome-ignore lint/correctness/noUndeclaredDependencies: Next compiler alias, not an npm package
import "server-only";
import type { UserId } from "@/db/types";
import type { auth } from "@/lib/auth";

type ServerSession = typeof auth.$Infer.Session;

/**
 * The session record, with `id` re-branded. Better Auth infers a session's user
 * id from its own schema, so it arrives as `string`; the brand is restored at
 * this boundary and every consumer downstream is typed against `UserId`.
 */
export type User = Omit<ServerSession["user"], "id"> & { id: UserId };
