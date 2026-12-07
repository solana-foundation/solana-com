import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { QuantumPage } from "@/app/[locale]/quantum/quantum-page";

afterEach(cleanup);

const renderAt = (iso: string) =>
  render(<QuantumPage now={new Date(`${iso}T12:00:00Z`)} logos={{}} />);

describe("/quantum", () => {
  it("puts current guidance before the milestone targets", () => {
    renderAt("2026-12-07");
    const today = screen.getByRole("heading", {
      name: "What should I do today?",
    });
    const milestones = screen.getByRole("heading", {
      name: "Milestones and what each one protects",
    });
    expect(
      today.compareDocumentPosition(milestones) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("gives holders the three action fields without the roadmap", () => {
    renderAt("2026-12-07");
    const holders = screen.getByRole("article", { name: "Asset holders" });
    expect(within(holders).getByText("Action today")).toBeInTheDocument();
    expect(
      within(holders).getByText("What to prepare for"),
    ).toBeInTheDocument();
    expect(
      within(holders).getByText("Official instructions"),
    ).toBeInTheDocument();
    expect(within(holders).getByText("Not published")).toBeInTheDocument();
  });

  it("links readiness updates from the action and updates sections", () => {
    renderAt("2026-12-07");
    const links = screen.getAllByRole("link", {
      name: /Get readiness updates/,
    });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/news");
  });

  it("promotes Blueshift's qday address checker", () => {
    renderAt("2026-12-07");
    const section = screen.getByRole("region", {
      name: "Check any address with qday",
    });
    expect(
      within(section).getByRole("link", { name: /Check an address on qday/ }),
    ).toHaveAttribute("href", "https://quantum.blueshift.gg/");
  });

  it("asks for nothing but a search query", () => {
    renderAt("2026-12-07");
    expect(screen.getAllByRole("searchbox")).toHaveLength(1);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText(/connect (your )?wallet/i)).toBeNull();
  });

  it("explains an empty search without implying a team is unready", () => {
    renderAt("2026-12-07");
    const search = screen.getByRole("searchbox", {
      name: "Search teams and products",
    });
    fireEvent.change(search, { target: { value: "phantom" } });
    expect(screen.getByText("No matching entries")).toBeInTheDocument();
    expect(screen.getByText(/may still be preparing/)).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "squads" } });
    expect(screen.getByRole("heading", { name: /Squads/ })).toBeInTheDocument();
  });

  it("keeps a passed target unverified and never shows success", () => {
    renderAt("2027-04-02");
    // The target card comes first; the dashboard card repeats the title.
    const [target] = screen.getAllByRole("article", {
      name: "Post-quantum asset security on mainnet",
    });
    expect(within(target).getByText(/Target date passed/)).toBeInTheDocument();
    expect(within(target).queryByText(/Active on mainnet/)).toBeNull();
  });

  it("shows a not-yet-active target before the date", () => {
    renderAt("2027-03-31");
    // The target card comes first; the dashboard card repeats the title.
    const [target] = screen.getAllByRole("article", {
      name: "Post-quantum asset security on mainnet",
    });
    expect(
      within(target).getByText("Not yet active on mainnet"),
    ).toBeInTheDocument();
  });
});
