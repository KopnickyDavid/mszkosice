"use client";
import { Send } from "lucide-react";
import sendMail from "../lib/sendEmail";
export default function ContactForm() {
  return (
    <form
      className="space-y-6 relative z-10"
      action={async (formData: FormData) => {
        const name = formData.get("name")?.toString();
        const email = formData.get("email")?.toString();
        const subject = formData.get("subject")?.toString();
        const message = formData.get("message")?.toString();

        if (!name || !email || !subject || !message) {
          throw new Error("Všetky polia sú povinné.");
        }

        await sendMail({
          email,
          sendTo: "msz.kosice@gmail.com",
          subject,
          text: message,
          html: `<p>Správa od ${name} (${email}):</p><p>${message}</p>`,
        });
      }}
    >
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
        ></textarea>
      </div>

      <button
        type="submit"
        className="w-full py-5 bg-kosice-yellow text-kosice-navy font-black rounded-xl hover:bg-yellow-400 transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(255,204,0,0.2)] hover:scale-[1.02] active:scale-95 uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
      >
        <Send size={20} /> Odoslať správu
      </button>
    </form>
  );
}
