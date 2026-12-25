# 3D Universe Portfolio: Architecture Plan

| | |
|---|---|
| Last updated | 2026-12-25 |
| Branch | `motion-portfolio` (never commit directly to `main`) |
| Current state | Phases 1 to 5 built. Phase 6 (real devices, final tuning) is open |

**Status labels**

| Label | Meaning |
|---|---|
| **[Existing]** | Was in the project before the redesign and is still used |
| **[Completed]** | Built and tested in a production build |
| **[Planned]** | Not started |

Tests so far ran in desktop Chrome with software rendering. Nothing has been measured on a real graphics card or phone yet.

---

## 1. Vision and objectives

**The index page is a globe moving through space, with a short line-up of who Pervej is.** A recruiter who opens the portfolio feels they are looking at a planet from space. That planet is Pervej's professional identity, and its lands are the sections of his portfolio.

Rules for the index page:

1. No header, no footer and no scrolling.
2. The top corner states name, current role, company and location, so a recruiter knows at once whose portfolio this is. The full introduction stays behind the spaceship icon until asked for.
3. The module names are written on the lands. A one-line description appears while a land is pointed at.
4. Personal links are one group of icons.
5. The planet, stars, dust, rocks and shooting stars are always in motion.

Rules for every other page: readable first, professional, no 3D.

## 2. Recruiter journey [Completed]

| Step | What happens |
|---|---|
| Arrive | The camera flies in from far away. Name, current role, company and location are readable at once. The globe floats in front of the Milky Way. Experience and Projects face the visitor, with Contact Us above them |
| Watch | The globe turns once in about 75 seconds. Technical Skills, About Me, then Education and Activities come into view |
| Introduce | Click the spaceship on the left: it flies across the screen and uncovers the full introduction, while the globe moves aside |
| Explore | Scroll or pinch to zoom, move the mouse to look around, drag to turn the globe. Point at a land: it stops, its coast lights up and its description appears |
| Choose | Click a land: the camera flies toward it and its page opens |
| Read | The page opens under a close view of the same land. "Next" leads to the next module, and the logo leads back to the globe |

## 3. Modules and lands [Completed]

The modules follow the order in which a recruiter evaluates a software engineer. Land size follows importance.

| Order | Land | Route | Share of land | Center (lat, lon) |
|---|---|---|---|---|
| 1 | Experience | `/experience` | 22% | 0, 0 |
| 2 | Projects | `/projects` | 22% | 0, -80 |
| 3 | Technical Skills | `/skills` | 16% | 0, -153 |
| 4 | About Me | `/about` | 14% | 0, 142 |
| 5 | Education | `/education` | 10% | 26, 76 |
| 6 | Extracurricular Activities | `/activities` | 9% | -26, 74 |
| 7 | Contact Us | `/contact` | 7% | 50, -40 |

Importance is also carried by position (the four main lands lie on the equator), by the size of the name, and by the opening view.

The planet is original, not Earth. Earth's continents have fixed sizes that do not match these priorities, and Antarctica is hard to see or click.

`src/content/modules.json` is the single source for names, order, routes, sizes and positions. After changing a size or position, run `node scripts/generate-planet.mjs`, and re-capture the still images (section 5).

## 4. Universe and globe visualization [Completed]

| Layer | Technique |
|---|---|
| Milky Way | One generated image on a far sphere, always crossing diagonally behind the globe |
| Stars | 5,200 points on desktop, 2,200 on small screens, slowly turning |
| Dust | 320 or 140 points streaming past, so the globe appears to travel |
| Rocks | 34 or 16 small asteroids on a tilted ring, one instanced mesh |
| Shooting stars | Pool of three reused streaks, each crossing every 7 to 15 seconds |
| Planet | One sphere and one shader: relief, ocean glint, clouds with shadows, sunset tint, night lights, land highlight |
| Atmosphere | One shader sphere whose light depends on height above the surface and on the sun |

No shadow maps and no post-processing effects.

## 5. Generated images [Completed]

`scripts/generate-planet.mjs` creates the textures in `public/universe`. Visitors only download them.

| File | Content |
|---|---|
| `planet-color`, `planet-height` (`-sm` for small screens) | Surface color and relief |
| `planet-clouds`, `planet-lights` | Clouds, night-side settlements |
| `planet-coast` | Distance to the coast, for a smooth highlighted shoreline |
| `planet-modules.png` | Which module owns each point, and whether it is land. Lossless |
| `sky` | Milky Way |

Screenshots of the finished scene, not made by the script: `planet-poster.webp` (still globe) and `land-<module>.webp` (page headers).

## 6. Interaction [Completed]

**Finding the land under the pointer:** one ray meets one sphere, and that point is looked up in `planet-modules.png`. This follows the real coastline and needs no extra meshes.

| Input | Result |
|---|---|
| Hover | Globe stops, land lights up, description appears |
| Click or tap on a land | Flight to the land, then its page |
| Ctrl or Cmd + click | Page opens in a new tab |
| Drag | Turns the globe, with a short glide on release. Movement under 6 px still counts as a click |
| Scroll wheel, trackpad or two-finger pinch | Flies closer or further away, between 0.65 and 2.1 times the normal size. Keys `+`, `-` and `0` do the same |
| Mouse move | Turns the view. The range is limited, so the globe never leaves the screen |
| Spaceship | Opens and closes the introduction. Escape closes it |
| Tab key | Globe turns to each module in order. Enter opens it |

**Names** are HTML links placed over the lands. They fade out on the far side, and near the edge they slide toward the visible part of their land. The pointer passes through them to the land, so names can also be dragged.

## 7. Camera and animation [Completed]

| State | Behavior |
|---|---|
| Idle | Globe turns and floats gently. The view follows the mouse |
| Arriving | The globe grows from 0.4 to full size in about 2 seconds |
| Introduction open | Globe moves beside the text, or below it on phones, and shrinks only if space is short |
| Travelling | Land turns to the center, the camera flies in to 2.3 times the size, screen fades. The page opens after 850 ms |
| Reduced motion | Still scene, no shooting stars, pages open immediately |

Animation values live in refs inside the frame loop, never in React state. CSS decides where the planet sits (`.planet-slot`), and the camera lines up with it.

## 8. Routing and navigation [Completed]

- Every module is a real page with its own URL, title, description and server-rendered content.
- `SiteChrome` hides the header and footer on `/` only.
- All other pages have a header with every module, a mobile menu, and links to the next module and back to the globe. Recruiters never depend on the globe.
- Articles (`/blogs`) stay in the header. They have no land because they are not one of the seven modules.
- `/home` redirects to `/`, and `/#contact` to `/contact`.

## 9. Contact hub [Completed]

One icon group on the index page: right edge on desktop, bottom row on phones. Labels appear on hover or focus.

LinkedIn, GitHub, LeetCode, HackerRank, Facebook, email, phone, résumé.

The footer and the Contact page show the same links plus X. All of them come from `src/content/links.ts`, with values that were already in the project.

## 10. Component architecture [Completed]

```
src/
  content/                 Facts only: modules, profile, experience, skills,
                           education, activities, links, navigation
  app/
    page.tsx               Index: globe and contact hub
    experience/ projects/ skills/ about/ education/ activities/ contact/
    blogs/ api/blogs/
  components/
    universe/              Used only by the index
      UniverseIsland.tsx   WebGL check, loading, fallback, names, navigation
      UniverseScene.tsx    Canvas, light, quality
      Globe.tsx            Planet, interaction, camera, name placement
      SpaceBackdrop.tsx    Milky Way, stars, dust
      Asteroids.tsx  ShootingStars.tsx
      IntroDeck.tsx  Spaceship.tsx   Identity block, introduction, ship
      moduleMap.ts  usePlanetTextures.ts  shaders.ts
    navigation/            ContactHub, ModulePage, SiteChrome, LinkIcon
  store/useGlobeStore.ts
  styles/                  universe.css (index), module.css (pages)
scripts/generate-planet.mjs
```

`content/` contains no 3D code, module pages never load the 3D code, and `projectsData.json` stays in `asset/`.

## 11. State management [Completed]

Zustand holds four values shared by the scene and the HTML: `hovered`, `focused`, `selected`, `intro`. The open page is never stored, because the URL already says it.

## 12. Technology [Existing]

Next.js 14.2 (App Router), React 18, TypeScript, Tailwind CSS 3.4, Radix components, three 0.186, React Three Fiber 8, drei 9, Zustand 5, react-hook-form, zod, EmailJS, MongoDB for articles, Vercel.

The redesign added no dependencies. Fiber 9 needs React 19, so Fiber 8 stays.

## 13. Performance

| Metric | Before | Now | Target |
|---|---|---|---|
| Index, first-load JavaScript | 208 kB | 101 kB | 130 kB or less |
| Index, all JavaScript including 3D | 513 kB | 460 kB | 430 kB or less |
| Globe images, desktop | None | 305 kB | 700 kB or less |
| Frame rate | Not measured | Not measured | 60 fps on a laptop, 30 fps on a mid-range phone |

- **[Completed]** 3D loads after the page, smaller images and fewer particles on small screens, pixel ratio drops when frames run slow, GPU memory released on leaving.
- **[Planned]** Compress `profession.jpeg` and the GIFs. Remove unused packages: `react-fast-marquee`, `lucide`, `dotenv`.

## 14. Responsive design [Completed]

| Screen | Globe | Links |
|---|---|---|
| Landscape | 80% of the height, centered | Right edge |
| Portrait phone and tablet | Up to 94% of the width | Bottom row |

Names stay at 15 px or more before perspective scaling.

## 15. Accessibility

- **[Completed]** Module names are real links in recruiter order. Visible focus, reduced motion, labelled icons and form fields, one main heading per page.
- **[Planned]** Automated axe scan and a screen reader pass.

## 16. Errors and fallback [Completed]

| Situation | Result |
|---|---|
| Loading | Still image of the globe in the same place |
| No WebGL, failed download or crash | Still globe with the seven modules as a list, and the contact hub |
| Graphics reset | Still version until the scene recovers |
| Article database down | Message on the articles page. Everything else works |
| Message not sent | Clear error, and the visitor's text is kept |

## 17. Security [Completed]

- Creating or editing articles needs `BLOG_ADMIN_TOKEN` in the environment. Without it, all writes are refused.
- The public like button can only add one like.
- `MONGODB_URI` is no longer listed in `next.config.mjs`.
- Demo admin logins are removed from project descriptions. They remain in git history.

## 18. Implementation phases

| Phase | Scope | Status |
|---|---|---|
| 1. Analysis | Baseline review and this document | **[Completed]** |
| 1B. Stabilize | Contact form, build blocker, API security, crash without WebGL | **[Completed]** |
| 2. Universe foundation | Planet, sky, particles, shooting stars, camera | **[Completed]** |
| 3. Interactive lands | Names, hover, drag, click, travel | **[Completed]** |
| 4. Module pages | Seven pages from existing content | **[Completed]** |
| 5. Navigation and contact hub | Header, mobile menu, footer, hub, redirects | **[Completed]** |
| 6. Optimization and testing | Real devices, Safari and Firefox, axe, media compression, cleanup | **[Planned]** |

An earlier version of Phase 2 placed an introduction beside the globe and the old sections below it. The owner rejected it on 2026-12-25 in favor of the globe-only index described here, and then asked for the short identity block.

**No longer used, waiting for the owner's approval to delete:** `components/canvas/*`, `components/ui/UniverseHUD.tsx`, `store/useUniverseStore.ts`, `lib/geoUtils.ts`, `styles/Banner.css`, `shared/ui/Banner.tsx`, `shared/ui/SocialIcon.tsx`, `shared/ui/CustomContainer.tsx`, `components/about/education.tsx`, and in `components/home/`: `About.tsx`, `AboutSection.tsx`, `skills/*`, `professionalExperiences/*`, `blogs/blogs.tsx`, `projects/Projects.tsx`, `projects/ProjectShowcase.tsx`.

## 19. Testing

| Check | Status |
|---|---|
| Type-check, lint, production build on a case-sensitive system | **[Completed]** |
| Hover, click, drag, tap, keyboard, Back, old links, no WebGL | **[Completed]** by scripted browser runs |
| All pages on desktop and 390 px, no sideways scrolling | **[Completed]** |
| Contact form | **[Completed]** with a simulated email service. A real message is still to be sent |
| Automated tests kept in the project | **[Planned]** |

## 20. Risks

| Risk | Mitigation |
|---|---|
| Four modules are hidden at first sight | Rotation brings all of them round, dragging is immediate, and every page has a full menu |
| Weak phones | Lighter scene on small screens, automatic resolution drop, still fallback |
| Windows hides filename case errors | Build on a case-sensitive system before release |
| Photos and logos load from other sites | Host copies in the project |
| Old `three` warning (`THREE.Clock`) | Harmless. Do not upgrade three separately from Fiber |

## 21. Acceptance criteria

| Criterion | Status |
|---|---|
| Index is a full-screen moving globe with no header or footer | Met |
| Name, current role, company and location visible at first sight | Met |
| Shooting stars and particles move around it | Met |
| Seven named lands, sized by importance | Met |
| Hover identifies a land, click opens its page | Met |
| Personal links in one place | Met |
| Zoom, free mouse view with the globe always visible | Met |
| Introduction opens from the spaceship icon | Met |
| Whole portfolio reachable without the globe | Met |
| Works on desktop and mobile | Met in emulation. Real devices open |
| Smooth on real hardware | Open |

## 22. Open decisions

| # | Decision | Current choice |
|---|---|---|
| 1 | Be Data Solutions: start date and responsibilities | Listed as the current role, without a date or duties until the owner supplies them |
| 2 | Skill levels | Three groups based on the levels in the old skill cards, without percentages |
| 3 | Star self-ratings on the old About section | Not carried over. Their texts are kept |
| 4 | British Council work | Under Experience |
| 5 | Delete the unused files in section 18 | Waiting for approval |
