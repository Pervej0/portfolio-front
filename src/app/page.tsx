import ContactHub from "@/components/navigation/ContactHub";
import UniverseIsland from "@/components/universe/UniverseIsland";
import { profile } from "@/content/profile";
import "@/styles/universe.css";

export default function Home() {
  return (
    <main className="universe-page">
      {/* For search engines and screen readers. The visible page is only the globe. */}
      <h1 className="sr-only">
        {profile.name}, {profile.role}
      </h1>
      <UniverseIsland />
      <ContactHub />
      <noscript>
        <style>{`.universe[data-status="loading"] .land-labels { opacity: 1 !important; position: relative; }`}</style>
      </noscript>
    </main>
  );
}
