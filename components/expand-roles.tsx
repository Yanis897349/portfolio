"use client";

import { useEffect, useState } from "react";

import type { Locale } from "@/lib/content";

export function ExpandRoles({ locale }: { locale: Locale }) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const list = document.getElementById("roles")!;
    function update() {
      setExpanded(!list.querySelector("details:not([open])"));
    }
    list.addEventListener("toggle", update, true);
    update();
    return () => list.removeEventListener("toggle", update, true);
  }, []);

  function toggle() {
    const roles = document.querySelectorAll<HTMLDetailsElement>("#roles details");
    const open = Array.from(roles).some(role => !role.open);
    roles.forEach(role => { role.open = open; });
    setExpanded(open);
  }

  return (
    <button className="expand-roles" type="button" onClick={toggle} aria-controls="roles" aria-expanded={expanded}>
      <span aria-hidden={expanded}>{locale === "en" ? "Expand all" : "Tout déplier"}</span>
      <span aria-hidden={!expanded}>{locale === "en" ? "Collapse all" : "Tout replier"}</span>
      <svg width="15" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
        <path d="m4.5 5.5 3.5-3.25 3.5 3.25" />
        <path d="m4.5 10.5 3.5 3.25 3.5-3.25" />
      </svg>
    </button>
  );
}
