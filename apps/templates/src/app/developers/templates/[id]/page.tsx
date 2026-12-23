import { TemplatesUiLayoutDetail } from "@/components/templates/templates-ui-layout-detail";
import { fetchTemplatesFromGitHub } from "@/lib/fetch-templates";
import { AppProviders } from "@/components/app-providers";
import { TemplatesProvider } from "@/lib/templates/templates-context";
import { BackgroundShapes } from "@/components/background-shapes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const revalidate = 3600;

export async function generateStaticParams() {
  const templates = await fetchTemplatesFromGitHub({ readme: false });
  return templates.map((template) => ({
    id: template.name,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const templates = await fetchTemplatesFromGitHub({ readme: false });
  const template = templates.find((t) => t.name === id);

  if (!template) {
    return { title: "Template Not Found" };
  }

  const displayName = template.displayName || template.name;
  const canonicalPath = `/developers/templates/${encodeURIComponent(
    template.name,
  )}`;

  return {
    title: `${displayName} - Solana Template`,
    description: template.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${displayName} - Solana Template`,
      description: template.description,
      type: "website",
      url: canonicalPath,
    },
    twitter: {
      card: "summary_large_image",
      title: `${displayName} - Solana Template`,
      description: template.description,
    },
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const templates = await fetchTemplatesFromGitHub({ readme: id });
  const template = templates.find((entry) => entry.name === id);

  if (!template) {
    notFound();
  }

  return (
    <div className="relative min-h-screen bg-nd-inverse text-nd-high-em-text">
      <BackgroundShapes />
      <AppProviders>
        <TemplatesProvider templates={templates}>
          <div className="relative z-10">
            <TemplatesUiLayoutDetail
              name={id}
              source={template.source.id}
              templates={templates}
            />
          </div>
        </TemplatesProvider>
      </AppProviders>
    </div>
  );
}
