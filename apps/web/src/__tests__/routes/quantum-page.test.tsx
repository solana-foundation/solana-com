import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { QuantumPage } from "@/app/[locale]/quantum/quantum-page";

afterEach(cleanup);

// Radix Popover measures its arrow; jsdom has no ResizeObserver.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const renderAt = (iso: string) =>
  render(<QuantumPage now={new Date(`${iso}T12:00:00Z`)} logos={{}} />);

describe("/quantum", () => {
  it("puts current guidance before the milestone targets", () => {
    renderAt("2026-12-07");
    const today = screen.getByRole("heading", {
      name: "What should I do today?",
    });
    const milestones = screen.getByRole("heading", {
      name: "Countdown to March 31, 2027",
    });
    expect(
      today.compareDocumentPosition(milestones) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("gives holders the three action fields without the roadmap", () => {
    renderAt("2026-12-07");
    const holders = screen.getByRole("tabpanel", { name: "Holders" });
    expect(within(holders).getByText("Action today")).toBeInTheDocument();
    expect(
      within(holders).getByText("What to prepare for"),
    ).toBeInTheDocument();
    expect(
      within(holders).getByText("Official instructions"),
    ).toBeInTheDocument();
    expect(
      within(holders).getByText(/Wallet instructions are not published/),
    ).toBeInTheDocument();
  });

  it("switches guidance by role", () => {
    renderAt("2026-12-07");
    const validators = screen.getByRole("tab", { name: "Validators" });
    fireEvent.mouseDown(validators);
    fireEvent.click(validators);
    const panel = screen.getByRole("tabpanel", { name: "Validators" });
    expect(
      within(panel).getByText(
        /Testing and upgrade instructions are not published/,
      ),
    ).toBeInTheDocument();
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

  it("counts days to the target without inventing a cutoff time", () => {
    renderAt("2027-03-30");
    let countdown = screen.getByRole("group", {
      name: "Asset security target",
    });
    expect(within(countdown).getByText("1")).toBeInTheDocument();
    expect(within(countdown).getByText("day")).toBeInTheDocument();
    expect(
      within(countdown).getByText("Not yet live on mainnet"),
    ).toBeInTheDocument();
    cleanup();

    renderAt("2027-03-31");
    countdown = screen.getByRole("group", { name: "Asset security target" });
    expect(within(countdown).getByText("0")).toBeInTheDocument();
  });

  it("stops the countdown after the target and never shows success", () => {
    renderAt("2027-04-02");
    expect(
      screen.getByRole("heading", { name: "Target: March 31, 2027" }),
    ).toBeInTheDocument();
    const countdown = screen.getByRole("group", {
      name: "Asset security target",
    });
    expect(
      within(countdown).getByText(/Target date passed/),
    ).toBeInTheDocument();
    expect(within(countdown).queryByText(/^\d+$/)).toBeNull();
    expect(within(countdown).queryByText(/Live on mainnet/)).toBeNull();
  });

  it("shows stage dots only for stages with public evidence", () => {
    renderAt("2026-12-07");
    const row = screen.getByRole("article", { name: "Larger transactions" });
    expect(
      within(row).getByText(/Mainnet activation: evidence published/),
    ).toBeInTheDocument();
    // Activation does not fill in the missing security review.
    expect(
      within(row).getByText(/Security review: no public evidence/),
    ).toBeInTheDocument();
  });

  it("lists both planned changes with their targets", () => {
    renderAt("2026-12-07");
    expect(
      screen.getByRole("heading", { name: "Recovery keys" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Quantumglow" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Target: End of 2027")).toBeInTheDocument();
  });

  it("lists each claim's sources in a popover behind an info button", () => {
    renderAt("2026-12-07");
    const holders = screen.getByRole("tabpanel", { name: "Holders" });
    expect(within(holders).queryByRole("link", { name: /Dec 3, 2026/ })).toBe(
      null,
    );
    fireEvent.click(within(holders).getByRole("button", { name: /Sources?/ }));
    expect(
      screen.getByRole("link", {
        name: /Solana Is Going Post-Quantum: Lands on Mainnet by March 2027/,
      }),
    ).toHaveAttribute("href", "/news/solana-is-going-post-quantum");
  });

  it("shows Media posts and links tagged quantum in the updates section", () => {
    render(
      <QuantumPage
        now={new Date("2026-12-07T12:00:00Z")}
        logos={{}}
        news={{
          posts: [
            {
              id: "solana-is-going-post-quantum",
              published: "December 3, 2026",
              publishedAt: "2026-12-03T07:17:28.000Z",
              title: "Solana Is Going Post-Quantum",
              tags: ["Quantum"],
              categories: ["Developers"],
              url: "/news/solana-is-going-post-quantum",
              description: "Core developers are targeting March 31, 2027.",
              heroImage:
                "/uploads/posts/solana-is-going-post-quantum/heroImage.webp",
              author: { name: "Solana Foundation", avatar: null },
            },
          ],
          links: [
            {
              id: "anza-publishes-quantumglow",
              title: "Anza publishes Quantumglow",
              url: "https://www.anza.xyz/blog/quantumglow",
              date: "2026-07-30T12:00:00.000Z",
              source: "Anza",
              linkType: "article",
            },
          ],
        }}
      />,
    );
    const updates = screen.getByRole("region", {
      name: "Latest work on post-quantum Solana",
    });
    expect(
      within(updates).getByRole("link", {
        name: /Solana Is Going Post-Quantum/,
      }),
    ).toHaveAttribute("href", "/news/solana-is-going-post-quantum");
    expect(
      within(updates).getByRole("link", { name: /Anza publishes Quantumglow/ }),
    ).toHaveAttribute("href", "https://www.anza.xyz/blog/quantumglow");
    expect(within(updates).getByText(/Anza, Jul 30, 2026/)).toBeInTheDocument();
    // Recorded updates only stand in when Media returns no links.
    expect(within(updates).queryByText(/Ed25519-PoKoS/)).toBeNull();
  });

  it("falls back to the recorded updates when Media returns nothing", () => {
    renderAt("2026-12-07");
    const updates = screen.getByRole("region", {
      name: "Latest work on post-quantum Solana",
    });
    expect(
      within(updates).getByRole("link", { name: /Ed25519-PoKoS/ }),
    ).toBeInTheDocument();
  });
});
