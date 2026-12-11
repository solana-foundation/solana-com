# /quantum readiness records

Every claim on `solana.com/quantum` comes from the records in this folder. The
page derives its labels from them, so one edit here updates the action summary,
role guidance, dashboard, directory and FAQ together.

| File         | Holds                                                                 |
| ------------ | --------------------------------------------------------------------- |
| `sources.ts` | Primary sources, with publication and last-verified dates             |
| `records.ts` | Milestones, directory entries, audience guidance, coverage, FAQ, feed |
| `derive.ts`  | Rules that turn evidence into labels (activation, review, freshness)  |
| `types.ts`   | The record model                                                      |
| `index.ts`   | Display labels and stage definitions                                  |

Page code lives in `apps/web/src/app/[locale]/quantum/`. Tests live in
`apps/web/src/__tests__/data/quantum.test.ts` and
`apps/web/src/__tests__/routes/quantum-page.test.tsx`.

## Ownership (decide before launch)

`QUANTUM_REVIEW_POLICY` in `records.ts` records these decisions. All three are
`null` until they are made:

- **Content maintainer**: collects sources and edits records.
- **Technical reviewer**: approves changes to security claims, deployment or
  activation status, milestone completion, target dates, and user instructions.
- **Re-verification cadence** (`reverifyAfterDays`): once set, records whose
  `lastVerified` is older than this show a "Re-verification due" marker. Until
  then, only records with `needsReverification: true` show it.

Josh Winer supplies the page brief. He is not assumed to be the maintainer or
reviewer unless he confirms it.

## Language scope

The security-sensitive guidance and readiness records are maintained in English.
Localized routes show an English-language notice, mark the page body as English,
and point their canonical metadata to `/quantum`. Internal links preserve the
visitor's locale when the destination supports it. Translating this page needs
review of the complete guidance and record labels for each locale; metadata
translation alone does not establish translated guidance.

## Updating a record

1. Add or update the primary source in `sources.ts`. Set `lastVerified` to the
   day you checked it.
2. Edit the canonical record in `records.ts`. Update `lastUpdated` when the
   public meaning changes, and `lastVerified` whenever you re-check it.
3. If the change alters what a reader should believe or do, add a dated entry to
   `QUANTUM_UPDATES` (set `correction: true` for corrections and target
   changes).
4. Open a PR. The technical reviewer approves it through normal code review when
   it touches security claims, status, targets or instructions.
5. Run `pnpm --filter solana-com test -- quantum` and check the page.

## Evidence rules

The derivation code enforces these rules; keep records consistent with them.

- **Unknown stays unknown.** Use `{ status: "unconfirmed", note }` for an owner,
  target, stage or next step that no source states. Never infer status from
  missing evidence.
- **Code** supports an implementation claim within the code's stated scope. An
  open or closed-unmerged pull request is still only a pull request; say so in
  `limitations`.
- **Test results** support only the named environment and conditions. Record
  limits (cluster size, workload) in `limitations`. A passing test never
  produces "Available to users".
- **Security reviews** need a URL and scope. Without one, the page shows "No
  security review published".
- **Mainnet activation** needs an `activation` evidence item with
  `environment: "mainnet"` and a dated source (`published`). Put the date it
  happened in `occurred`. A target date passing never confirms activation; the
  page shows "Target date passed. Activation not yet confirmed".
- **Independently verified deployment** needs `independentVerification` with the
  verifier, date, what was checked (for example program ID and cluster) and a
  link. A team announcement alone stays "Team-reported".
- **Available to users** needs `availability` for the capability's environment
  and matching `activation` evidence.
- **Conflicting sources**: add `conflict` with a note and both source ids. Do
  not pick the more advanced status; the page flags it for reconciliation.

## Changing audience guidance

Each audience in `QUANTUM_AUDIENCE_GUIDANCE` has **Action today**, **What to
prepare for** and **Official instructions**. When registration or migration
instructions are published, change `instructions` to:

```ts
instructions: {
  status: "published",
  links: [{ label: "Register post-quantum keys", url: "https://…" }],
},
```

and update `actionToday` with the verified action. The hero summary, role cards
and FAQ read the same records. Update the matching FAQ answers (`action-now`,
`missed-registration`, `open-questions`) in the same PR. Nothing on the page
changes holder instructions automatically by date.

## Adding a directory entry

Add a `DirectoryEntry` to `QUANTUM_DIRECTORY` with one `Capability` per distinct
feature. Readiness belongs to a capability in an environment, not to a company.
Set `companyId` when the team exists in `@workspace/ecosystem-data` so the
shared logo is used.

## Timeline, progress dots, countdown, videos and campaigns

- The roadmap timeline groups the milestones into phases: "Live now", one phase
  per target date, then "No date set". A milestone moves to "Live now" only
  through dated mainnet `activation` evidence. A date passing never moves it and
  never changes the holder guidance; the phase shows "Target date passed.
  Activation not yet confirmed". Change a target in `records.ts` with a dated
  `QUANTUM_UPDATES` correction entry.
- Each progress row fills a stage dot only when that stage has public evidence:
  `specification` (research), `code`, a passing `testResult`, a `securityReview`
  with scope, or dated mainnet `activation`. A later stage never fills an
  earlier one.
- The pulsing dot on a progress row marks the milestone's recorded `stage`. It
  is not derived from evidence, and a milestone that is live on mainnet has
  none.
- The hero's three.js countdown and the countdown in the sticky section bar use
  the asset-security target date. Both stop at zero and say activation is
  confirmed separately. The 23:59:59 UTC cutoff needs product confirmation; it
  does not change the canonical status or holder instructions.
- Add published videos to `QUANTUM_VIDEOS` and live hackathons or campaigns to
  `QUANTUM_CAMPAIGNS`. Each list only appears once it has an entry.
