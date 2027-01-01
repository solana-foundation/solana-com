"use client";

import React from "react";
import { Tweet, TweetSkeleton } from "react-tweet";
import { normalizeTweetId } from "@/lib/docs/tweet-id";

type DocsTweetProps = {
  id: string;
};

// Client fallback only: server DocsTweet renders static HTML first.
// solana.com routes /api/posts/* requests to the separately deployed media
// app, the same endpoint apps/media SafeTweet uses.
function getTweetApiUrl(tweetId: string) {
  return `/api/posts/tweet/${tweetId}`;
}

/**
 * MDX usage: <Tweet id="2051767380880077062" /> or a full x.com status URL.
 * Invalid values render nothing and never fetch.
 */
export function DocsTweetClient({ id }: DocsTweetProps) {
  const tweetId = typeof id === "string" ? normalizeTweetId(id) : null;

  if (!tweetId) {
    return null;
  }

  return (
    <div>
      <Tweet
        id={tweetId}
        apiUrl={getTweetApiUrl(tweetId)}
        fallback={<TweetSkeleton />}
      />
    </div>
  );
}
