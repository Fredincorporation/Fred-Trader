import { PageHero } from "@/features/terminal/components/page-hero";
import { SettingsPanels } from "@/features/terminal/components/settings-panels";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Settings"
        title="Tune the terminal before persistence lands"
        description="Provider preferences, theme defaults, auth readiness, and future sync behavior all sit behind this settings surface so later integrations remain drop-in."
        badge="Provider-aware"
      />
      <SettingsPanels />
    </div>
  );
}
