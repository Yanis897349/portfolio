"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";

type ListProps = {
  as?: "ol" | "ul";
  id?: string;
  className: string;
  children: ReactNode;
};

/** A single wash of color travels between adjacent rows. Keyboard focus stays immediate. */
export function InteractiveList({ as: List = "ul", id, children, className }: ListProps) {
  const active = useRef<HTMLElement | null>(null);

  function clear(list: HTMLElement) {
    active.current = null;
    delete list.dataset.tracking;
  }

  function track(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const list = event.currentTarget;
    const row = (event.target as Element).closest<HTMLElement>("[data-row]");
    if (row === active.current || event.target === list) return;
    if (!row) return clear(list);

    // Read geometry only when the pointer changes rows, never on pointermove.
    const rect = row.getBoundingClientRect();
    const top = rect.top - list.getBoundingClientRect().top;
    list.style.setProperty("--row-top", `${top}px`);
    list.style.setProperty("--row-height", `${rect.height}px`);
    list.dataset.tracking = active.current ? "move" : "enter";
    active.current = row;
  }

  return (
    <List
      id={id}
      className={`interactive-list ${className}`}
      onPointerOver={track}
      onPointerLeave={event => clear(event.currentTarget)}
    >
      {children}
    </List>
  );
}
