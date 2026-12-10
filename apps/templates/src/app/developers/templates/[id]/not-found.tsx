import Link from "next/link";
import { Button } from "@workspace/ui";
import { AppHero } from "@/components/app-hero";

export default function TemplateNotFound() {
  return (
    <div className="bg-nd-inverse text-nd-high-em-text">
      <AppHero title="Template Not Found" />
      <div className="p-6 text-center">
        <Button asChild>
          <Link href="/developers/templates">Back to templates</Link>
        </Button>
      </div>
    </div>
  );
}
