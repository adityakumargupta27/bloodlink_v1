import { api } from "../web/api";

type Session = { user: { id: string } };
type Listener = (event: string, session: Session | null) => void;
const listeners = new Set<Listener>();

export const supabase = {
  auth: {
    async getSession() {
      return { data: { session: await api<Session | null>("session") } };
    },
    onAuthStateChange(listener: Listener) {
      listeners.add(listener);
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
    },
    async signUp(input: { email: string; password: string; options: { data: object } }) {
      try {
        await api("register", "POST", {
          ...input.options.data,
          email: input.email,
          password: input.password,
        });
        return { error: null };
      } catch (err) {
        return { error: err as Error };
      }
    },
    async signInWithPassword(input: { email: string; password: string }) {
      try {
        const session = await api<Session>("login", "POST", input);
        listeners.forEach((listener) => listener("SIGNED_IN", session));
        return { error: null };
      } catch (err) {
        return { error: err as Error };
      }
    },
    async signOut() {
      await api("logout", "POST");
      listeners.forEach((listener) => listener("SIGNED_OUT", null));
    },
  },
};
