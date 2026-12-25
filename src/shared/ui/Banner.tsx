import Link from "next/link";
import UniverseIsland from "@/components/universe/UniverseIsland";
import { modules } from "@/content/modules";
import { profile } from "@/content/profile";
import "@/styles/universe.css";

const Banner = () => {
  return (
    <section id="home_section" className="universe-hero">
      <UniverseIsland />
      <div className="container universe-content">
        <div className="universe-intro">
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-tight leading-[1.05] text-white">
            {profile.name}
          </h1>
          <p className="mt-4 text-xl sm:text-2xl text-[#e9c88f]">{profile.role}</p>
          <p className="mt-1 text-base text-[#a9bccf]">{profile.place}</p>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#d3deea]">{profile.intro}</p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="universe-button">
              View résumé
            </a>
            {profile.codeProfiles.map(({ name, href }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="universe-link">
                {name}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Portfolio sections" className="universe-modules">
          <ul>
            {modules.map(({ id, name, summary, href }) =>
              href ? (
                <li key={id}>
                  <Link href={href}>
                    <span className="block font-semibold text-white">{name}</span>
                    <span className="block text-sm text-[#a9bccf]">{summary}</span>
                  </Link>
                </li>
              ) : null
            )}
          </ul>
        </nav>
      </div>
    </section>
  );
};

export default Banner;
