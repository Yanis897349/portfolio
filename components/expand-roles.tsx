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
    for (const role of document.querySelectorAll<HTMLDetailsElement>("#roles details")) {
      role.open = !expanded;
    }
  }

  return (
    <button className="expand-roles" type="button" onClick={toggle} aria-controls="roles">
      {locale === "en"
        ? (expanded ? "Collapse all" : "Expand all")
        : (expanded ? "Tout replier" : "Tout déplier")}
    </button>
  );
}
