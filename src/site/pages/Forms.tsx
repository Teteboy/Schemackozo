import { FormEvent, ReactNode, useState } from "react";
import api from "@/services/api";
import { useSite } from "../lang";
import { Btn } from "../ui";

export const fieldCls = "mt-1.5 w-full rounded-lg border border-trait-fort bg-white px-4 py-3 text-encre-900 placeholder:text-encre-300 focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/20";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-encre-900">{label}{children}</label>;
}

/** Envoie une demande vers l'API des prospects. */
export function useLead() {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const send = async (payload: Record<string, string | undefined>) => {
    setState("loading");
    try {
      await api.post("/leads", payload);
      setState("ok");
      return true;
    } catch {
      setState("error");
      return false;
    }
  };
  return { state, send, reset: () => setState("idle") };
}

export function Feedback({ state }: { state: "idle" | "loading" | "ok" | "error" }) {
  const { tr } = useSite();
  if (state === "ok") return <p role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{tr({ fr: "Merci, votre demande est bien reçue. Nous revenons vers vous sous un jour ouvré.", en: "Thank you, your request was received. We will reply within one business day." })}</p>;
  if (state === "error") return <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{tr({ fr: "L'envoi a échoué. Réessayez ou écrivez-nous à info@schemackozo.com.", en: "Sending failed. Try again or write to info@schemackozo.com." })}</p>;
  return null;
}

export function SubmitBtn({ loading, children }: { loading: boolean; children: ReactNode }) {
  return <Btn type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">{loading ? "…" : children}</Btn>;
}

export type { FormEvent };
