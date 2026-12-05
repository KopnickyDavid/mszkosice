"use client";
import { Send } from "lucide-react";
import { useActionState } from "react";
import { submitContactForm, type ContactFormState } from "./actions";
import { CONTACT_LIMITS } from "../lib/contactForm";

const initialState: ContactFormState = { status: "idle", message: "" };

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactForm, initialState);
  const fields = state.fields;

  return (
    <form className="space-y-6 relative z-10" action={formAction}>
      {/* Honeypot for spam bots: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="website">Web</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label
            htmlFor="name"
            className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1"
          >
            Meno a priezvisko
          </label>
          <input
            id="name"
            required
            type="text"
            placeholder="Ján Hrach"
            name="name"
            defaultValue={fields?.name}
            maxLength={CONTACT_LIMITS.name}
            autoComplete="name"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/20 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy transition-all"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1"
          >
            Váš e-mail
          </label>
          <input
            id="email"
            required
            type="email"
            placeholder="jan@priklad.sk"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/20 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy transition-all"
            name="email"
            defaultValue={fields?.email}
            maxLength={CONTACT_LIMITS.email}
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="subject"
          className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1"
        >
          Predmet
        </label>
        <input
          id="subject"
          required
          type="text"
          placeholder="Podnet na zlepšenie dopravy"
          className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/20 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy transition-all"
          name="subject"
          defaultValue={fields?.subject}
          maxLength={CONTACT_LIMITS.subject}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="message"
          className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1"
        >
          Správa
        </label>
        <textarea
          id="message"
          required
          rows={5}
          placeholder="Tu napíšte detaily vášho nápadu alebo otázku..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/20 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy transition-all resize-none"
          name="message"
          defaultValue={fields?.message}
          maxLength={CONTACT_LIMITS.message}
        ></textarea>
      </div>

      {state.status !== "idle" && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={`rounded-xl border px-5 py-4 text-sm ${state.status === "success" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-red-500/10 border-red-500/30 text-red-300"}`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="disabled:opacity-60 disabled:cursor-wait w-full py-5 bg-kosice-yellow text-kosice-navy font-black rounded-xl hover:bg-yellow-400 transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(255,204,0,0.2)] hover:scale-[1.02] active:scale-95 uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
      >
        <Send size={20} /> {pending ? "Odosielam…" : "Odoslať správu"}
      </button>
    </form>
  );
}
