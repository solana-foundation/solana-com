import {
  config,
  collection,
  singleton,
  fields,
  type LocalConfig,
  type GitHubConfig,
} from "@keystatic/core";
import {
  postComponentBlocks,
  upgradeComponentBlocks,
} from "./lib/keystatic/components";

// Keep local filesystem mode for local development only.
// On Vercel, always use GitHub mode so /keystatic can bootstrap GitHub App setup.
const isVercel = process.env.VERCEL === "1";
const keystaticLocalFlag = (process.env.NEXT_PUBLIC_KEYSTATIC_LOCAL ?? "")
  .trim()
  .toLowerCase();
const isLocal = keystaticLocalFlag === "true" && !isVercel;

// Storage configuration
const localStorage: LocalConfig["storage"] = {
  kind: "local",
};

export const githubStorage: GitHubConfig["storage"] = {
  kind: "github",
  repo: {
    owner: "solana-foundation",
    name: "solana-com",
  },
  // Keep content work isolated to one branch per article or content batch.
  // Keystatic prepends this value when creating a branch and only lists
  // matching branches (plus the repository's default branch).
  branchPrefix: "staging-",
  pathPrefix: "apps/media",
};

const DEFAULT_AUTHOR = "solana-foundation";

/**
 * The SIMDs behind an upgrade article, or the ones in a protocol version
 * that no article covers. /upgrades lists them behind a disclosure, so the
 * page reads in plain language and the proposals stay one click away.
 */
function simdsField(label: string, description: string) {
  return fields.array(
    fields.object({
      number: fields.text({
        label: "Number",
        description: 'Zero-padded, e.g. "SIMD-0326".',
        validation: {
          isRequired: true,
          pattern: { regex: /^SIMD-\d{4}$/, message: "Use SIMD-0000" },
        },
      }),
      title: fields.text({
        label: "Title",
        description: "The proposal's title, shortened if needed.",
        validation: { isRequired: true },
      }),
      url: fields.text({
        label: "Link",
        description: "The proposal, or its pull request while it is open.",
      }),
    }),
    {
      label,
      description,
      itemLabel: (props) =>
        [props.fields.number.value, props.fields.title.value]
          .filter(Boolean)
          .join(": ") || "SIMD",
    },
  );
}

const defaultAuthorRelationship = () => {
  const author = fields.relationship({
    label: "Author",
    collection: "authors",
    validation: { isRequired: true },
  });

  return {
    ...author,
    defaultValue: () => DEFAULT_AUTHOR,
  };
};

const upgradeStageOptions = [
  { label: "Planned", value: "planned" },
  { label: "In Development", value: "in_development" },
  { label: "Pending Feature Activation", value: "pending_activation" },
  { label: "Partially Activated", value: "partially_active" },
  { label: "Live on Mainnet", value: "live" },
] as const;

// Background options for section blocks (exported for use in components)
export const backgroundOptions = [
  { label: "Default", value: "bg-default" },
  { label: "White", value: "bg-white/80" },
  { label: "Gray", value: "bg-gray-50/80" },
  { label: "Zinc", value: "bg-zinc-50" },
  { label: "Black", value: "bg-black/80" },
  { label: "Red", value: "bg-red-50/80" },
  { label: "Orange", value: "bg-orange-50/80" },
  { label: "Yellow", value: "bg-yellow-50/80" },
  { label: "Green", value: "bg-green-50/80" },
  { label: "Lime", value: "bg-lime-50/80" },
  { label: "Emerald", value: "bg-emerald-50/80" },
  { label: "Teal", value: "bg-teal-50/80" },
  { label: "Cyan", value: "bg-cyan-50/80" },
  { label: "Blue", value: "bg-blue-50/80" },
  { label: "Sky", value: "bg-sky-50/80" },
  { label: "Indigo", value: "bg-indigo-50/80" },
  { label: "Violet", value: "bg-violet-50/80" },
  { label: "Purple", value: "bg-purple-50/80" },
  { label: "Fuchsia", value: "bg-fuchsia-50/80" },
  { label: "Pink", value: "bg-pink-50/80" },
  { label: "Rose", value: "bg-rose-50/80" },
] as const;

export default config({
  storage: isLocal ? localStorage : githubStorage,
  ui: {
    brand: {
      name: "Solana Media",
    },
  },
  collections: {
    posts: collection({
      label: "Posts",
      slugField: "title",
      path: "content/posts/*",
      format: { contentField: "body" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Draft", value: "draft" },
            { label: "Published", value: "published" },
          ],
          defaultValue: "draft",
        }),
        heroImage: fields.image({
          label: "Hero Image",
          description: "Used as og:image and twitter:image",
          directory: "public/uploads/posts",
          publicPath: "/uploads/posts",
        }),
        description: fields.text({
          label: "Description",
          description:
            "Required for SEO. Used as meta description, og:description, and twitter:description",
          multiline: true,
        }),
        author: defaultAuthorRelationship(),
        publishedAt: fields.datetime({
          label: "Publish Date",
          description:
            "Date and time in UTC when the post becomes visible on the site and in APIs. The picker value is stored as UTC.",
          validation: { isRequired: true },
        }),
        categories: fields.array(
          fields.object({
            category: fields.relationship({
              label: "Category",
              collection: "categories",
            }),
          }),
          {
            label: "Categories",
            itemLabel: (props) => props.fields.category.value || "Category",
          },
        ),
        tags: fields.array(
          fields.object({
            tag: fields.relationship({
              label: "Tag",
              collection: "tags",
            }),
          }),
          {
            label: "Tags",
            itemLabel: (props) => props.fields.tag.value || "Tag",
          },
        ),
        body: fields.mdx({
          label: "Body",
          options: {
            table: true,
            image: {
              directory: "public/uploads/posts",
              publicPath: "/uploads/posts",
            },
          },
          components: postComponentBlocks,
        }),
        cta: fields.relationship({
          label: "CTA",
          collection: "ctas",
        }),
        switchback: fields.relationship({
          label: "Switchback",
          collection: "switchbacks",
        }),
        report: fields.relationship({
          label: "Report Promotion",
          collection: "reports",
        }),
      },
    }),

    upgrades: collection({
      label: "Upgrades",
      slugField: "title",
      path: "content/upgrades/*",
      format: { contentField: "body" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Draft", value: "draft" },
            { label: "Published", value: "published" },
          ],
          defaultValue: "draft",
        }),
        description: fields.text({
          label: "Description",
          description: "Used as meta description for SEO",
          multiline: true,
        }),
        subtitle: fields.text({
          label: "Subtitle",
          description: "Displayed below the title in the hero section",
        }),
        stage: fields.select({
          label: "Stage",
          description:
            "Standardized rollout stage shown as the upgrade's badge.",
          options: upgradeStageOptions,
          defaultValue: "in_development",
        }),
        metrics: fields.array(
          fields.object({
            value: fields.text({
              label: "Value",
              validation: { isRequired: true },
            }),
            label: fields.text({
              label: "Label",
              validation: { isRequired: true },
            }),
          }),
          {
            label: "Key Metrics",
            itemLabel: (props) => props.fields.value.value || "Metric",
          },
        ),
        simds: simdsField(
          "SIMDs",
          "The proposals this article covers. /upgrades lists them under All SIMDs at the end of the version, each linking to this article. Link each one in the article body as well.",
        ),
        additionalResources: fields.array(
          fields.object({
            label: fields.text({
              label: "Label",
              validation: { isRequired: true },
            }),
            url: fields.text({
              label: "Link",
              description: "A relative Solana.com path or an absolute URL.",
              validation: { isRequired: true },
            }),
          }),
          {
            label: "Additional Resources",
            description:
              "Optional links to deep dives, announcements, and related material.",
            itemLabel: (props) => props.fields.label.value || "Resource",
          },
        ),
        author: defaultAuthorRelationship(),
        publishedAt: fields.datetime({
          label: "Publish Date",
          description:
            "Date and time in UTC when the upgrade becomes visible on the site.",
          validation: { isRequired: true },
        }),
        release: fields.relationship({
          label: "Protocol Version",
          collection: "releases",
          description:
            "The protocol version this upgrade ships in. Leave unset for Unscheduled.",
        }),
        order: fields.integer({
          label: "Order",
          description:
            "Manual sort position within this upgrade's release. Lower numbers appear first; leave blank to sort by publish date.",
        }),
        phases: fields.array(
          fields.object({
            release: fields.relationship({
              label: "Protocol Version",
              collection: "releases",
              validation: { isRequired: true },
            }),
            stage: fields.select({
              label: "Stage",
              options: upgradeStageOptions,
              defaultValue: "in_development",
            }),
            subtitle: fields.text({
              label: "Subtitle",
              description:
                "What this phase delivers, shown in its row. Leave blank to use the upgrade's subtitle.",
            }),
            metric: fields.object(
              {
                value: fields.text({ label: "Value" }),
                label: fields.text({ label: "Label" }),
              },
              {
                label: "Metric",
                description:
                  "The number shown in this phase's row, for this phase only. Leave blank to show none: the upgrade's own metrics describe the whole rollout.",
              },
            ),
          }),
          {
            label: "Rollout Phases",
            description:
              "For an upgrade that rolls out across protocol versions. Each phase is its own row on /upgrades, under its version, linking to this article. When set, the phases replace the single row placed by Protocol Version and Stage.",
            itemLabel: (props) => props.fields.release.value || "Phase",
          },
        ),
        categories: fields.array(
          fields.object({
            category: fields.relationship({
              label: "Category",
              collection: "categories",
            }),
          }),
          {
            label: "Categories",
            itemLabel: (props) => props.fields.category.value || "Category",
          },
        ),
        tags: fields.array(
          fields.object({
            tag: fields.relationship({
              label: "Tag",
              collection: "tags",
            }),
          }),
          {
            label: "Tags",
            itemLabel: (props) => props.fields.tag.value || "Tag",
          },
        ),
        body: fields.mdx({
          label: "Body",
          options: {
            table: true,
            image: {
              directory: "public/uploads/upgrades",
              publicPath: "/uploads/upgrades",
            },
          },
          components: upgradeComponentBlocks,
        }),
      },
    }),

    releases: collection({
      label: "Protocol Versions",
      slugField: "name",
      path: "content/releases/*",
      format: { contentField: "description" },
      schema: {
        name: fields.slug({
          name: {
            label: "Name",
            description: 'The protocol version, e.g. "Solana 1.0".',
            validation: { isRequired: true },
          },
        }),
        kind: fields.select({
          label: "Kind",
          description:
            "Protocol versions group upgrades by the set of feature activations every client supports. Client releases are the Agave releases that predate Solana 1.0.",
          options: [
            { label: "Protocol version", value: "protocol" },
            { label: "Client release (legacy)", value: "client" },
          ],
          defaultValue: "protocol",
        }),
        clients: fields.array(
          fields.object({
            name: fields.text({
              label: "Client",
              description:
                'The validator client, e.g. "Agave" or "Firedancer".',
              validation: { isRequired: true },
            }),
            version: fields.text({
              label: "Version",
              description:
                'The first client release that supports this protocol version, e.g. "v4.4". Leave blank while it is not yet known.',
            }),
            url: fields.text({
              label: "Release Notes",
              description:
                "Optional link to the client's release notes or schedule. A relative Solana.com path or an absolute URL.",
            }),
          }),
          {
            label: "Supported Clients",
            description:
              "Client releases that support this protocol version. Shown in the protocol version's overview.",
            itemLabel: (props) =>
              [props.fields.name.value, props.fields.version.value]
                .filter(Boolean)
                .join(" ") || "Client",
          },
        ),
        expectedDate: fields.date({
          label: "Expected Date",
          description: "When this release is expected to ship, or shipped.",
          validation: { isRequired: true },
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Planned", value: "planned" },
            { label: "Shipped", value: "shipped" },
          ],
          defaultValue: "planned",
        }),
        tentative: fields.checkbox({
          label: "To Be Decided",
          description:
            "Check while the version's scope is still undecided. /upgrades dims the whole version and labels it To be decided.",
          defaultValue: false,
        }),
        simds: simdsField(
          "Other SIMDs",
          "SIMDs in this version that no upgrade article covers. /upgrades lists them, with every article's SIMDs, under All SIMDs at the end of the version.",
        ),
        overview: fields.relationship({
          label: "Overview Article",
          collection: "upgrades",
          description:
            "The upgrade article featured as this protocol version's overview.",
        }),
        description: fields.mdx({ label: "Description" }),
      },
    }),

    podcasts: collection({
      label: "Podcasts",
      slugField: "title",
      path: "content/podcasts/*",
      format: { contentField: "description" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        description: fields.mdx({
          label: "Description",
          options: {
            bold: true,
            italic: true,
            link: true,
          },
        }),
        coverImage: fields.image({
          label: "Cover Image",
          directory: "public/uploads/podcasts",
          publicPath: "/uploads/podcasts",
          validation: { isRequired: true },
        }),
        riversideProjectId: fields.text({
          label: "Riverside Project ID",
          description:
            "Optional: The project ID from Riverside API (used as 'projectId' query parameter in API v2 calls). Not required for podcasts hosted externally.",
        }),
        riversideStudioId: fields.text({
          label: "Riverside Studio ID",
          description:
            "Optional: Studio ID from Riverside (used as 'studioId' query parameter to filter recordings)",
        }),
        category: fields.relationship({
          label: "Category",
          collection: "categories",
          description: "Select a category for this podcast",
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          description: "Tags for this podcast (e.g., 'featured')",
          itemLabel: (props) => props.value || "Tag",
        }),
        featured: fields.checkbox({
          label: "Featured",
          description:
            "Display this podcast in the featured section (deprecated: use tags instead)",
        }),
        displayOrder: fields.number({
          label: "Display Order",
          description: "Lower numbers appear first (0 = highest priority)",
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Active", value: "active" },
            { label: "Archived", value: "archived" },
            { label: "Coming Soon", value: "coming-soon" },
          ],
          defaultValue: "active",
        }),
        hosts: fields.array(
          fields.object({
            host: fields.relationship({
              label: "Host",
              collection: "authors",
            }),
          }),
          {
            label: "Hosts",
            itemLabel: (props) => props.fields.host.value || "Host",
          },
        ),
        applePodcastsUrl: fields.text({
          label: "Apple Podcasts URL",
          description: "Link to this podcast on Apple Podcasts",
        }),
        spotifyUrl: fields.text({
          label: "Spotify URL",
          description: "Link to this podcast on Spotify",
        }),
        youtubeUrl: fields.text({
          label: "YouTube URL",
          description: "Link to this podcast on YouTube",
        }),
        rssFeedUrl: fields.text({
          label: "RSS Feed URL",
          description: "RSS feed URL for this podcast",
        }),
        releaseFrequency: fields.text({
          label: "Release Frequency",
          description: "e.g., Weekly, Bi-weekly, Monthly",
        }),
        firstEpisodeDate: fields.text({
          label: "First Episode Date",
          description: "ISO date string for first episode",
        }),
      },
    }),

    authors: collection({
      label: "Authors",
      slugField: "name",
      path: "content/authors/*",
      format: { contentField: "bio" },
      entryLayout: "content",
      schema: {
        name: fields.slug({
          name: { label: "Name", validation: { isRequired: true } },
        }),
        avatar: fields.image({
          label: "Avatar",
          directory: "public/uploads/authors",
          publicPath: "/uploads/authors",
        }),
        twitterUrl: fields.text({
          label: "Twitter / X URL",
          description: "Public profile URL for this author on X",
        }),
        bio: fields.mdx({
          label: "Bio",
          options: {
            bold: true,
            italic: true,
            link: true,
          },
        }),
      },
    }),

    categories: collection({
      label: "Categories",
      slugField: "name",
      path: "content/categories/*",
      format: { contentField: "description" },
      schema: {
        name: fields.slug({
          name: { label: "Name", validation: { isRequired: true } },
        }),
        description: fields.mdx({ label: "Description" }),
      },
    }),

    tags: collection({
      label: "Tags",
      slugField: "name",
      path: "content/tags/*",
      format: { contentField: "description" },
      schema: {
        name: fields.slug({
          name: { label: "Name", validation: { isRequired: true } },
        }),
        description: fields.mdx({ label: "Description" }),
      },
    }),

    ctas: collection({
      label: "CTAs",
      slugField: "title",
      path: "content/ctas/*",
      format: { contentField: "body" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        eyebrow: fields.text({ label: "Eyebrow" }),
        headline: fields.text({ label: "Headline" }),
        description: fields.text({ label: "Description", multiline: true }),
        button: fields.object(
          {
            label: fields.text({
              label: "Label",
              validation: { isRequired: true },
            }),
            url: fields.text({
              label: "URL",
              validation: { isRequired: true },
            }),
          },
          { label: "Button" },
        ),
        className: fields.text({ label: "Class Name" }),
        body: fields.mdx({
          label: "Body",
          options: {
            bold: true,
            italic: true,
            link: true,
          },
        }),
      },
    }),

    switchbacks: collection({
      label: "Switchbacks",
      slugField: "title",
      path: "content/switchbacks/*",
      format: { contentField: "body" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        image: fields.object(
          {
            src: fields.image({
              label: "Source",
              directory: "public/uploads/switchbacks",
              publicPath: "/uploads/switchbacks",
            }),
            alt: fields.text({ label: "Alt" }),
          },
          { label: "Image" },
        ),
        eyebrow: fields.text({ label: "Eyebrow" }),
        headline: fields.text({ label: "Headline" }),
        body: fields.mdx({
          label: "Body",
          options: {
            bold: true,
            italic: true,
            link: true,
          },
        }),
        buttons: fields.array(
          fields.object({
            label: fields.text({ label: "Label" }),
            url: fields.text({ label: "URL" }),
          }),
          {
            label: "Buttons",
            itemLabel: (props) => props.fields.label.value || "Button",
          },
        ),
      },
    }),

    reports: collection({
      label: "Reports",
      slugField: "title",
      path: "content/reports/*",
      format: { contentField: "body" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Draft", value: "draft" },
            { label: "Published", value: "published" },
          ],
          defaultValue: "draft",
        }),
        publishedAt: fields.datetime({
          label: "Publish Date",
          description:
            "Date and time in UTC when the report becomes visible on the site and in APIs. The picker value is stored as UTC.",
          validation: { isRequired: true },
        }),
        description: fields.text({
          label: "Description",
          description: "Used for SEO and report previews",
          multiline: true,
          validation: { isRequired: true },
        }),
        image: fields.object(
          {
            src: fields.image({
              label: "Source",
              directory: "public/uploads/reports",
              publicPath: "/uploads/reports",
            }),
            alt: fields.text({ label: "Alt" }),
          },
          { label: "Cover Image" },
        ),
        eyebrow: fields.text({ label: "Eyebrow" }),
        headline: fields.text({ label: "Headline" }),
        pdfUrl: fields.text({
          label: "PDF URL",
          description:
            "Use the Manage report PDFs button to upload or copy a Vercel Blob PDF URL.",
        }),
        hubspotForm: fields.object(
          {
            buttonLabel: fields.text({ label: "Button Label" }),
            portalId: fields.text({
              label: "Portal ID",
              description:
                "Copy the numeric `portalId` value from the HubSpot form embed code (for example, 9409604).",
            }),
            formId: fields.text({
              label: "Form ID",
              description:
                "Copy the UUID `formId` value from the HubSpot form embed code.",
            }),
            formUrl: fields.text({
              label: "Form URL",
              description:
                "Optional. Use the HubSpot share URL when query parameters are needed.",
            }),
          },
          { label: "HubSpot Form CTA" },
        ),
        categories: fields.array(
          fields.object({
            category: fields.relationship({
              label: "Category",
              collection: "categories",
            }),
          }),
          {
            label: "Categories",
            itemLabel: (props) => props.fields.category.value || "Category",
          },
        ),
        tags: fields.array(
          fields.object({
            tag: fields.relationship({ label: "Tag", collection: "tags" }),
          }),
          {
            label: "Tags",
            itemLabel: (props) => props.fields.tag.value || "Tag",
          },
        ),
        body: fields.mdx({
          label: "Body",
          options: { bold: true, italic: true, link: true },
        }),
        buttons: fields.array(
          fields.object({
            label: fields.text({ label: "Label" }),
            url: fields.text({ label: "URL" }),
          }),
          {
            label: "Buttons",
            itemLabel: (props) => props.fields.label.value || "Button",
          },
        ),
      },
    }),

    links: collection({
      label: "Links",
      slugField: "title",
      path: "content/links/*",
      format: { contentField: "description" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: {
            label: "Title",
            validation: { isRequired: true },
            description: "Title of the linked content",
          },
        }),
        url: fields.text({
          label: "URL",
          validation: { isRequired: true },
          description: "The external URL this link points to",
        }),
        linkType: fields.select({
          label: "Link Type",
          options: [
            { label: "Article", value: "article" },
            { label: "Tweet/X Post", value: "tweet" },
            { label: "Video", value: "video" },
            { label: "Podcast", value: "podcast" },
            { label: "GitHub", value: "github" },
            { label: "Other", value: "other" },
          ],
          defaultValue: "article",
          description: "Type of external content",
        }),
        description: fields.mdx({
          label: "Description",
          options: {
            bold: true,
            italic: true,
          },
          description: "Brief description or excerpt of the linked content",
        }),
        thumbnailImage: fields.image({
          label: "Thumbnail Image",
          directory: "public/uploads/links",
          publicPath: "/uploads/links",
          description:
            "Preview image for the link (auto-fetched from Open Graph or manually uploaded)",
        }),
        source: fields.text({
          label: "Source",
          description: "Name of the source (e.g., Twitter, YouTube, Medium)",
        }),
        publishedAt: fields.datetime({
          label: "Published Date",
          description: "When this link was added/published",
        }),
        categories: fields.array(
          fields.object({
            category: fields.relationship({
              label: "Category",
              collection: "categories",
            }),
          }),
          {
            label: "Categories",
            itemLabel: (props) => props.fields.category.value || "Category",
          },
        ),
        tags: fields.array(
          fields.object({
            tag: fields.relationship({
              label: "Tag",
              collection: "tags",
            }),
          }),
          {
            label: "Tags",
            itemLabel: (props) => props.fields.tag.value || "Tag",
          },
        ),
        featured: fields.checkbox({
          label: "Featured",
          description: "Display this link in the featured section",
        }),
      },
    }),
  },

  singletons: {
    global: singleton({
      label: "Global Settings",
      path: "content/global/index",
      format: { data: "json" },
      schema: {
        theme: fields.object(
          {
            color: fields.text({ label: "Primary Color" }),
            darkMode: fields.select({
              label: "Dark Mode",
              options: [
                { label: "System", value: "system" },
                { label: "Light", value: "light" },
                { label: "Dark", value: "dark" },
              ],
              defaultValue: "system",
            }),
          },
          { label: "Theme" },
        ),
      },
    }),
  },
});
