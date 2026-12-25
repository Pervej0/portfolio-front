import ContactHub from "@/components/navigation/ContactHub";
import UniverseIsland from "@/components/universe/UniverseIsland";
import { profile } from "@/content/profile";
import "@/styles/universe.css";

export default function Home() {
  return (
    <main className="universe-page">
      <UniverseIsland />
      <div className="identity">
        <h1>{profile.name}</h1>
        <p className="identity-role">{profile.role}</p>
        <p>{profile.company}</p>
        <p>{profile.place}</p>
      </div>
      <ContactHub />
      <noscript>
        <style>{`.universe[data-status="loading"] .land-labels { opacity: 1 !important; position: relative; }`}</style>
      </noscript>
    </main>
  );
}
