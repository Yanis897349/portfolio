import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProjectShowcase } from "@/components/project-showcase";
import { projects } from "@/lib/content";

describe("ProjectShowcase", () => {
  it("renders every project as a descriptive GitHub link", () => {
    render(<ProjectShowcase projects={projects} />);

    for (const project of projects) {
      const link = screen.getByRole("link", { name: new RegExp(`^${project.name}:`) });
      expect(link).toHaveAttribute("href", project.url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(screen.getByText(project.description.en, { exact: false })).toBeVisible();
    }
  });

  it("shows the matching visual preview on pointer intent", async () => {
    render(<ProjectShowcase projects={projects} />);
    const atlas = screen.getByRole("link", { name: /^Atlas:/ });

    fireEvent.pointerEnter(atlas, {
      pointerType: "mouse",
      clientX: 420,
      clientY: 320,
    });

    const preview = await screen.findByTestId("project-preview");
    expect(preview).toHaveTextContent("Atlas");
    expect(preview).toHaveTextContent("Morning brief");
    expect(atlas).toHaveAttribute("data-active", "true");
  });

  it("supports focus previews and dismisses them on blur", async () => {
    render(<ProjectShowcase projects={projects} />);
    const boundary = screen.getByRole("link", { name: /^Boundary:/ });

    fireEvent.focus(boundary);
    expect(await screen.findByTestId("project-preview")).toHaveTextContent("Boundary");

    fireEvent.blur(boundary);
    await waitFor(() => {
      expect(screen.queryByTestId("project-preview")).not.toBeInTheDocument();
    });
  });

  it("keeps the new preview when the previous link scrolls out in the same frame", () => {
    render(<ProjectShowcase projects={projects} />);
    const atlas = screen.getByRole("link", { name: /^Atlas:/ });
    const trace = screen.getByRole("link", { name: /^Trace:/ });
    fireEvent.pointerEnter(atlas, { pointerType: "mouse" });
    expect(screen.getByTestId("project-preview")).toHaveTextContent("Atlas");

    act(() => {
      fireEvent.pointerEnter(trace, { pointerType: "mouse" });
      fireEvent.scroll(window);
    });

    expect(screen.getByTestId("project-preview")).toHaveTextContent("Trace");
  });
});
