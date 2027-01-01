import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { tweetMock, embeddedMock, getTweetMock } = vi.hoisted(() => ({
  tweetMock: vi.fn((_props: { id: string; apiUrl: string }) => null),
  embeddedMock: vi.fn((_props: { tweet: unknown }) => null),
  getTweetMock: vi.fn(),
}));

vi.mock("react-tweet", () => ({
  Tweet: tweetMock,
  TweetSkeleton: () => null,
  EmbeddedTweet: embeddedMock,
}));
vi.mock("react-tweet/api", () => ({ getTweet: getTweetMock }));

import { DocsTweet } from "@/components/docs/docs-tweet";
import { DocsTweetClient } from "@/components/docs/docs-tweet.client";
import { normalizeTweetId } from "@/lib/docs/tweet-id";

describe("docs Tweet MDX component", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads through the media posts API with a normalized id", () => {
    renderToStaticMarkup(
      React.createElement(DocsTweetClient, {
        id: " https://x.com/solana/status/2051767380880077062?s=46 ",
      }),
    );
    expect(tweetMock.mock.calls[0]?.[0]).toMatchObject({
      id: "2051767380880077062",
      apiUrl: "/api/posts/tweet/2051767380880077062",
    });
  });

  it("never fetches for invalid or lookalike values", () => {
    for (const id of [
      "https://x.com.example.com/solana/status/2051767380880077062",
      "javascript:alert(1)",
      "../2051767380880077062",
      "",
    ]) {
      renderToStaticMarkup(React.createElement(DocsTweetClient, { id }));
    }
    expect(tweetMock).not.toHaveBeenCalled();
    expect(normalizeTweetId("2051767380880077062")).toBe(
      "2051767380880077062",
    );
  });

  it("renders static HTML when the build-time fetch succeeds", async () => {
    getTweetMock.mockResolvedValue({ id_str: "1", entities: {} });
    renderToStaticMarkup(await DocsTweet({ id: "2051767380880077062" }));
    expect(embeddedMock).toHaveBeenCalled();
    expect(tweetMock).not.toHaveBeenCalled();
  });

  it("falls back to the client component when the fetch fails", async () => {
    getTweetMock.mockRejectedValue(new Error("down"));
    renderToStaticMarkup(await DocsTweet({ id: "2051767380880077063" }));
    expect(tweetMock).toHaveBeenCalled();
  });
});
