import React, { cache } from "react";
import { EmbeddedTweet } from "react-tweet";
import { getTweet, type Tweet } from "react-tweet/api";
import { normalizeTweetId } from "@/lib/docs/tweet-id";
import { DocsTweetClient } from "./docs-tweet.client";

type DocsTweetProps = { id: string };

// Syndication payloads occasionally omit entity arrays react-tweet expects
// (same normalization apps/media's tweet API route applies).
function normalizeTweet<T extends { entities?: Tweet["entities"]; parent?: Tweet["parent"]; quoted_tweet?: Tweet["quoted_tweet"] }>(tweet: T): T {
  const entities = tweet.entities ?? ({} as Tweet["entities"]);
  return {
    ...tweet,
    entities: {
      hashtags: entities.hashtags ?? [],
      urls: entities.urls ?? [],
      user_mentions: entities.user_mentions ?? [],
      symbols: entities.symbols ?? [],
      ...(entities.media ? { media: entities.media } : {}),
    },
    parent: tweet.parent ? normalizeTweet(tweet.parent) : tweet.parent,
    quoted_tweet: tweet.quoted_tweet
      ? normalizeTweet(tweet.quoted_tweet)
      : tweet.quoted_tweet,
  };
}

const loadTweet = cache(async (id: string) => {
  try {
    const tweet = await getTweet(id);
    return tweet ? normalizeTweet(tweet) : undefined;
  } catch {
    return undefined;
  }
});

/**
 * MDX usage: <Tweet id="2051767380880077062" /> or a full x.com status URL.
 *
 * Primary path is static: docs pages are force-static, so the tweet is
 * fetched at build time and rendered as plain HTML (indexable, no JS, no
 * client request to X). Theme follows the docs .light/.dark class via
 * react-tweet's theme CSS. Only if the build-time fetch fails (deleted
 * tweet, syndication outage) does the client component retry through the
 * media posts API. Invalid values render nothing and never fetch.
 */
export async function DocsTweet({ id }: DocsTweetProps) {
  const tweetId = typeof id === "string" ? normalizeTweetId(id) : null;
  if (!tweetId) return null;

  const tweet = await loadTweet(tweetId);
  if (!tweet) return <DocsTweetClient id={tweetId} />;

  return (
    <div>
      <EmbeddedTweet tweet={tweet} />
    </div>
  );
}
