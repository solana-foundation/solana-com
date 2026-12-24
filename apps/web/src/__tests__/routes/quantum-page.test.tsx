import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { QuantumPage } from "@/app/[locale]/quantum/quantum-page";
import { mergeUpdateLinks } from "@/app/[locale]/quantum/quantum-learn";
import { NextIntlClientProvider } from "next-intl";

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

const renderAt = (iso: string, locale = "en") =>
  render(
    <NextIntlClientProvider locale={locale} messages={{}}>
      <QuantumPage
        now={new Date(`${iso}T12:00:00Z`)}
        logos={{}}
        locale={locale}
      />
    </NextIntlClientProvider>,
  );

describe("/quantum", () => {
  it("keeps dated corrections visible when Media has the same link", () => {
    const url = "/news/solana-is-going-post-quantum";
    const merged = mergeUpdateLinks(
      [{ id: "media", title: "Original", url, date: "2026-12-03" }],
      [],
      [
        {
          id: "correction",
          title: "Target date corrected",
          url,
          date: "2026-12-09",
          correction: true,
        },
      ],
    );
    expect(merged.links).toHaveLength(1);
    expect(merged.links[0]).toMatchObject({
      title: "Target date corrected",
      correction: true,
    });
  });

  it("puts targets and progress directly under the hero, before guidance", () => {
    renderAt("2026-12-07");
    const today = screen.getByRole("heading", {
      name: "What should I do today?",
    });
    const milestones = screen.getByRole("heading", {
      name: "Targets and progress",
    });
    expect(
      milestones.compareDocumentPosition(today) &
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
    expect(
      screen.getByRole("article", { name: /Falcon-512 signing/ }),
    ).toHaveTextContent("Squads");
  });

  it("gives every capability its own directory tile", () => {
    renderAt("2026-12-07");
    const directory = screen.getByRole("region", {
      name: "Ecosystem post-quantum readiness",
    });
    expect(
      within(directory).getAllByRole("link", { name: /Blueshift/ }),
    ).toHaveLength(3);
    expect(within(directory).getAllByRole("article")).toHaveLength(4);
  });

  it.each([
    ["2026-12-11", "110 days left"],
    ["2027-03-30", "1 day left"],
    ["2027-03-31", "Target date is today"],
  ])(
    "shows the day countdown and verified progress on %s",
    (date, daysLeft) => {
      renderAt(date);
      const targetCard = screen.getByRole("group", {
        name: "Asset security target",
      });
      expect(
        within(targetCard).getByText("March 31, 2027"),
      ).toBeInTheDocument();
      expect(within(targetCard).getByText(daysLeft)).toBeInTheDocument();
      expect(
        within(targetCard).getByText("Not yet live on mainnet"),
      ).toBeInTheDocument();
    },
  );

  it("keeps activation unconfirmed after the target date", () => {
    renderAt("2027-04-02");
    const targetCard = screen.getByRole("group", {
      name: "Asset security target",
    });
    expect(
      within(targetCard).getByText(/Target date passed/),
    ).toBeInTheDocument();
    expect(within(targetCard).queryByText(/Live on mainnet/)).toBeNull();
    expect(within(targetCard).queryByText(/days? left/)).toBeNull();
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

  it("marks each unfinished workstream's current stage", () => {
    renderAt("2026-12-07");
    expect(
      within(
        screen.getByRole("article", { name: "Post-quantum signatures" }),
      ).getByText(/Testing: evidence published \(current stage\)/),
    ).toBeInTheDocument();
    // Live on mainnet is finished work, so no stage is marked current.
    expect(
      within(
        screen.getByRole("article", { name: "Larger transactions" }),
      ).queryByText(/current stage/),
    ).toBeNull();
  });

  it("groups the workstreams into one roadmap timeline", () => {
    renderAt("2026-12-07");
    const roadmap = screen.getByRole("list", { name: "Post-quantum roadmap" });
    expect(
      within(roadmap)
        .getAllByRole("heading")
        .map((heading) => heading.textContent),
    ).toEqual(["Live now", "March 31, 2027", "End of 2027", "No date set"]);
    expect(
      within(roadmap).getByRole("link", { name: "Larger transactions" }),
    ).toHaveAttribute("href", "#milestone-transaction-v1");
    expect(
      within(roadmap).getByText("Live since Sep 15, 2026"),
    ).toBeInTheDocument();
    // A narrower target than the phase date stays visible.
    expect(
      within(roadmap).getByText(/Target: Q1 2027 for SIMD-0579/),
    ).toBeInTheDocument();
  });

  it("never moves a workstream to Live now because its date passed", () => {
    renderAt("2027-04-02");
    const roadmap = screen.getByRole("list", { name: "Post-quantum roadmap" });
    const live = within(roadmap).getByRole("heading", { name: "Live now" })
      .parentElement!.parentElement!;
    expect(within(live).getAllByRole("link")).toHaveLength(1);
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
      <NextIntlClientProvider locale="en" messages={{}}>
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
        />
      </NextIntlClientProvider>,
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
    // Ordinary recorded updates only stand in when Media returns no links.
    expect(within(updates).queryByText(/Ed25519-PoKoS/)).toBeNull();
  });

  it("preserves the selected locale in links to Media", () => {
    renderAt("2026-12-07", "fr");
    expect(
      screen.getAllByRole("link", { name: /Get readiness updates/ })[0],
    ).toHaveAttribute("href", "/fr/news");
    const holders = screen.getByRole("tabpanel", { name: "Holders" });
    fireEvent.click(within(holders).getByRole("button", { name: /Sources?/ }));
    expect(
      screen.getByRole("link", {
        name: /Solana Is Going Post-Quantum: Lands on Mainnet by March 2027/,
      }),
    ).toHaveAttribute("href", "/fr/news/solana-is-going-post-quantum");
    expect(
      screen.getByText(/currently available in English/),
    ).toBeInTheDocument();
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
