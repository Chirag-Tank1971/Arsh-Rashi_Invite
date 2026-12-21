"use client";

import { useState } from "react";
import { isPlaceholder } from "@/lib/invite";

type Props = {
  whatsapp: string;
  replyBy: string;
  couple: string;
  eventNames: string[];
};

/** Builds the reply as a message and opens WhatsApp; the guest presses send there. */
export default function Rsvp({ whatsapp, replyBy, couple, eventNames }: Props) {
  const [attending, setAttending] = useState(true);
  const [msg, setMsg] = useState<{ text: string; error?: boolean }>({ text: "" });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim();
    if (!name) {
      setMsg({ text: "Add your name so the family knows who is replying.", error: true });
      form.querySelector<HTMLInputElement>('[name="name"]')?.focus();
      return;
    }
    if (isPlaceholder(whatsapp)) {
      setMsg({ text: "RSVP is not set up yet: add the WhatsApp number in src/config/wedding.ts.", error: true });
      return;
    }
    const lines = [
      `RSVP for ${couple}'s wedding`,
      `Name: ${name}`,
      attending ? `Attending: Yes, ${f.get("guests") || 1} guest(s)` : "Attending: Sorry, can't make it",
    ];
    if (attending) lines.push(`Celebrations: ${f.getAll("events").join(", ") || "None selected"}`);
    const note = String(f.get("note") ?? "").trim();
    if (note) lines.push(`Note: ${note}`);
    const num = whatsapp.replace(/\D/g, "");
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    setMsg({ text: "WhatsApp is opening with your reply. Press send there to finish." });
  }

  return (
    <>
      {replyBy && <p className="rsvp-by">Kindly reply by {replyBy}</p>}
      <form className="rsvp-form" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span>Your name</span>
          <input name="name" autoComplete="name" required />
        </label>
        <fieldset className="field choice">
          <legend>Will you attend?</legend>
          <label>
            <input type="radio" name="attending" checked={attending} onChange={() => setAttending(true)} /> Joyfully
            accept
          </label>
          <label>
            <input type="radio" name="attending" checked={!attending} onChange={() => setAttending(false)} />{" "}
            Regretfully decline
          </label>
        </fieldset>
        {attending && (
          <>
            <label className="field">
              <span>Number of guests, including you</span>
              <input name="guests" type="number" min={1} max={20} defaultValue={1} inputMode="numeric" />
            </label>
            <fieldset className="field choice">
              <legend>Which celebrations?</legend>
              {eventNames.map((n) => (
                <label key={n}>
                  <input type="checkbox" name="events" value={n} defaultChecked /> {n}
                </label>
              ))}
            </fieldset>
          </>
        )}
        <label className="field">
          <span>A note for the couple (optional)</span>
          <textarea name="note" rows={3} />
        </label>
        <p className={`form-msg${msg.error ? " err" : ""}`} role="status">
          {msg.text}
        </p>
        <button className="btn btn-solid" type="submit">
          Send RSVP on WhatsApp
        </button>
      </form>
    </>
  );
}
