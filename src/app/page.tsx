import ContactHub from "@/components/navigation/ContactHub";
import IntroDeck from "@/components/universe/IntroDeck";
import UniverseIsland from "@/components/universe/UniverseIsland";
import "@/styles/universe.css";

export default function Home() {
  return (
    <main className="universe-page">
      <UniverseIsland />
      <IntroDeck />
      <ContactHub />
      <noscript>
        <style>{`.universe[data-status="loading"] .land-labels { opacity: 1 !important; position: relative; }`}</style>
      </noscript>
    </main>
  );
}
