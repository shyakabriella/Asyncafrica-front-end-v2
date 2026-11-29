import { createHash, randomBytes } from "node:crypto";

const lifetime = 8 * 60 * 60;
const limit = 5000;
const key = (id: string) => createHash("sha256").update(id).digest("hex");
type Session = { token: string; userId: string; expiresAt: number };
export type SessionStore = ReturnType<typeof createSessionStore>;

export function createSessionStore(now = Date.now) {
  const sessions = new Map<string, Session>();
  return {
    create(token: string, userId: string) {
      const timestamp = now();
      for (const [name, session] of sessions) if (session.expiresAt <= timestamp) sessions.delete(name);
      if (sessions.size >= limit) throw Error("Session capacity reached");
      const id = randomBytes(32).toString("base64url");
      sessions.set(key(id), { token, userId, expiresAt: timestamp + lifetime * 1000 });
      return { id, maxAge: lifetime };
    },
    read(id: string | undefined) {
      if (!id || !/^[A-Za-z0-9_-]{43}$/.test(id)) return undefined;
      const name = key(id);
      const session = sessions.get(name);
      if (session && session.expiresAt <= now()) {
        sessions.delete(name);
        return undefined;
      }
      return session;
    },
    remove(id: string | undefined) {
      if (id && /^[A-Za-z0-9_-]{43}$/.test(id)) sessions.delete(key(id));
    },
  };
}
