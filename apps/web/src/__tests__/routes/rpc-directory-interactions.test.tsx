import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { RpcProviderDirectory } from "@/app/[locale]/rpc/RpcProviderDirectory";
import { deepMergeMessages } from "@workspace/i18n/messages";
import english from "../../../../../packages/i18n/messages/web/en/common.json";
import spanish from "../../../../../packages/i18n/messages/web/es/common.json";

vi.mock("@workspace/i18n/routing", () => ({
  Link: ({ children, ...props }: React.ComponentProps<"a">) => (
    <a {...props}>{children}</a>
  ),
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("RPC comparison", () => {
  it("keeps focus on a remaining removal control, then returns it to results", async () => {
    window.history.replaceState(null, "", "/rpc?pin=alchemy,helius,quicknode");
    render(<RpcProviderDirectory copy={english.rpc.directory} logos={{}} />);
    const comparison = await screen.findByRole("heading", {
      name: english.rpc.directory.compareSelected,
    });
    const section = comparison.closest("#rpc-compare") as HTMLElement;
    const removeHelius = within(section).getByRole("button", {
      name: /Remove Helius/,
    });
    removeHelius.focus();
    fireEvent.click(removeHelius);
    await waitFor(() =>
      expect(
        within(section).getByRole("button", { name: /Remove Quicknode/ }),
      ).toHaveFocus(),
    );
    fireEvent.click(document.activeElement!);
    await waitFor(() =>
      expect(
        within(section).getByRole("button", { name: /Remove Alchemy/ }),
      ).toHaveFocus(),
    );
    fireEvent.click(document.activeElement!);
    await waitFor(() =>
      expect(document.getElementById("rpc-results")).toHaveFocus(),
    );
    expect(document.getElementById("rpc-compare")).not.toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).has("pin")).toBe(false);
  });

  it("renders translated plan restrictions in comparison, cards, and table tooltips", async () => {
    window.history.replaceState(null, "", "/rpc?pin=helius");
    render(
      <RpcProviderDirectory
        copy={deepMergeMessages(english.rpc.directory, spanish.rpc.directory)}
        logos={{}}
      />,
    );
    const note = spanish.rpc.directory.featureNotes.helius.grpc;
    expect(await screen.findByText(note)).toBeVisible();
    expect(
      screen.queryByText(english.rpc.directory.featureNotes.helius.grpc),
    ).not.toBeInTheDocument();
    expect(document.querySelector(`article a[title="${note}"]`)).not.toBeNull();
    fireEvent.click(
      screen.getAllByRole("button", {
        name: spanish.rpc.directory.viewTable,
      })[0],
    );
    await waitFor(() =>
      expect(document.querySelector(`table a[title="${note}"]`)).not.toBeNull(),
    );
  });
});
