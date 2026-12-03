// biome-ignore lint/correctness/noUndeclaredDependencies: Next compiler alias, not an npm package
import "server-only";
import type { auth } from "@/lib/auth";

type ServerSession = typeof auth.$Infer.Session;
export type User = ServerSession["user"];
