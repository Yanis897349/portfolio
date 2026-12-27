"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons";
import { email, links, type Locale } from "@/lib/content";

const messages = {
  en: { copy: "Copy email address", copied: "Email copied", selected: "Address selected. Use Copy to save it." },
  fr: { copy: "Copier l’adresse e-mail", copied: "Adresse copiée", selected: "Adresse sélectionnée. Utilisez la commande Copier." },
};

export function ContactEmail({ locale }: { locale: Locale }) {
  const link = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<"copied" | "selected" | null>(null);
  const labels = messages[locale];

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2400);
    return () => clearTimeout(timer);
  }, [status]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      if (link.current) {
        window.getSelection()?.selectAllChildren(link.current);
        setStatus("selected");
      }
    }
  }

  return (
    <div className="contact-email">
      <a href={links.email} ref={link}>{email}</a>
      <button type="button" aria-label={labels.copy} title={labels.copy} onClick={copyEmail} data-copied={status === "copied"}>
        <Icon name="copy" />
        <Icon name="check" />
      </button>
      <span role="status" className="copy-feedback">{status && <span>{labels[status]}</span>}</span>
    </div>
  );
}
