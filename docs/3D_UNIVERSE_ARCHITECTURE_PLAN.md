# 3D Universe Portfolio: Architecture Plan

| | |
|---|---|
| Last updated | 2026-12-25 |
| Branch | `motion-portfolio` (never commit directly to `main`) |
| Baseline analyzed | commit `fb663bc` |
| Current phase | Phases 1B and 2 built and tested. Next: owner approves the planet, then Phase 3 |

**Status labels used throughout**

| Label | Meaning |
|---|---|
| **[Existing]** | In the code at the baseline commit |
| **[Completed]** | Existing, and checked against this plan's acceptance criteria |
| **[Proposed]** | A design choice that still needs the owner's approval |
| **[Planned]** | Scheduled work, not started |

Nothing in this document is implemented unless it is labelled **[Existing]** or **[Completed]**.

---

## 1. Project vision and objectives

The landing page presents the portfolio as a planet floating in space. Each landmass is one section of the portfolio, and larger landmasses mean more important sections.

Objectives, in priority order when they conflict:

1. A recruiter learns who Pervej is and what he does within a few seconds, without touching the globe.
2. All content is reachable with no WebGL, no mouse, and reduced motion.
3. The first impression is cinematic and professional, not game-like.
4. The 3D layer can be changed or removed without touching content or routing.

## 2. Existing implementation

### 2.1 Stack [Existing]

| Concern | Technology |
|---|---|
| Framework | Next.js 14.2.35, App Router, React 18, TypeScript (strict) |
| Styling | Tailwind CSS 3.4, CSS variables, shadcn-style components on Radix |
| 3D | three 0.186.1, @react-three/fiber 8.18, @react-three/drei 9.122 |
| State | Zustand 5 (`useUniverseStore`) |
| Forms and email | react-hook-form, zod, EmailJS |
| Data | Local JSON and arrays. Blog posts in MongoDB through `/api/blogs` |
| Media | swiper (galleries), embla (carousels), `next/image` |
| Hosting | Vercel (`.vercel` folder present) |

React Three Fiber 9 requires React 19, so this plan stays on Fiber 8. No new runtime dependency is needed.

### 2.2 Routes [Existing]

| Route | Rendering | Content |
|---|---|---|
| `/` | Client component | Universe view, plus a "Classic View" toggle |
| `/about` | Static | Academics, bootcamps, gallery |
| `/experience` | Static | Four roles, gallery |
| `/blogs`, `/blogs/[slug]` | Dynamic | Articles from MongoDB |
| `/api/blogs`, `/api/blogs/[id]` | Dynamic | GET, POST, PUT |

`/projects`, `/skills`, `/education`, `/contact` and an activities route do not exist (they return 404).

### 2.3 Universe code [Existing]

| File | What it does today |
|---|---|
| `components/canvas/UniverseCanvas.tsx` | Canvas, lights, drei `Stars` (6,000 points), DPR capped at 1.5 |
| `components/canvas/EarthGlobe.tsx` | Plain dark sphere, wireframe overlay, flat rim shell, four pins with HTML labels, rotation |
| `components/canvas/CameraController.tsx` | drei `CameraControls`, zooms to the selected pin |
| `components/ui/UniverseHUD.tsx` | Overlay **and** full copies of four portfolio sections, about 31 KB |
| `store/useUniverseStore.ts` | Active section, zoom flag, marker position |
| `lib/geoUtils.ts` | Latitude and longitude to 3D position |

Not present: landmasses, oceans, textures, clouds, atmosphere shader, floating particles, shooting stars, hover descriptions, globe-to-route navigation.

### 2.4 Verified defects

The baseline was built and run in a separate copy, using a stand-in font and a stand-in blog API. Each row was observed, except where marked *(code)*, which was found by reading.

| # | Severity | Defect | Evidence |
|---|---|---|---|
| D1 | **Blocker** | Git tracks `components/home/about.tsx`, but `page.tsx` imports `home/About`. Windows hides this; a case-sensitive system such as Vercel's Linux build cannot resolve it. | Type-check fails with TS2307 when the file has the name git stores |
| D2 | **Critical** | The contact form in the universe view never sends. It waits 800 ms and shows "successfully delivered". | Submitted the form: success shown, zero network requests |
| D3 | **Critical** | "Classic View" never opens. `Blogs` is an async server component used inside a client page, so it refetches in a loop and the switch never finishes. | View unchanged after 12 s, with 7 to 23 blog requests |
| D4 | **Critical** | Without WebGL the whole page is replaced by "Application error". | Loaded with 3D APIs disabled |
| D5 | High | The homepage lost its introduction. `Banner.tsx` (name, role, résumé, LeetCode, HackerRank) was on `main` but is no longer imported anywhere. | Compared with `main`; no résumé or LeetCode link on the page |
| D6 | High | The server-rendered homepage has no portfolio content, only navigation and "Initializing Universe Engine...". `main` rendered all sections on the server. | Inspected the HTML |
| D7 | High | "Get in Touch" does nothing on `/`, because `#contact` exists only in Classic View. *(code)* | `Navbar.tsx` |
| D8 | High | `POST` and `PUT /api/blogs` have no authentication, and `PUT` writes any submitted field. Anyone can change articles. *(code)* | `api/blogs/[id]/route.ts` |
| D9 | Medium | The mobile menu's Home link goes to `/home`, which is a 404. | Requested the route |
| D10 | Medium | The status pill covers the logo. On mobile it also covers the menu button, and labels run off screen. | 1440 px and 390 px screenshots |
| D11 | Medium | Labels for pins behind the globe show through it and overlap others. | Screenshot |
| D12 | Medium | `MONGODB_URI` is listed in the `env` block of `next.config.mjs`, which would inline it into any client file that referenced it. It is **not** leaked today. | Searched the client bundle |
| D13 | Low | Flipped skill cards draw the bar at a fixed 43 for icon-based skills, whatever the percentage. *(code)* | `SkillTech.tsx` |

`npm audit` (production dependencies) reports 15 advisories, 4 of them critical: `next`, `mongodb`, `swiper` and `cross-spawn`. Swiper has a non-breaking fix. For `next` and `mongodb`, npm offers only major upgrades, so they should be a separate task.

### 2.5 Content that disagrees with itself

The universe view copied content instead of sharing it, so versions have drifted. These need the owner's answer. None will be resolved by guessing.

| Topic | Versions found |
|---|---|
| Role title | "Software & Data Engineer" (`Banner`), "Full-Stack Web Developer" (page metadata) |
| Current job | `Banner` names no employer. Cubix Technology is "2025 - Present" in the universe view and "2025" elsewhere |
| Location | "Shyamoli, Dhaka" (`Banner`), "North Badda, Dhaka" (contact) |
| JavaScript / TypeScript | 85% (`SkillSet`), 88% (universe) |
| PHP | 55% Elementary (`SkillSet`), 65% Intermediate (universe) |
| Java | 40% (`SkillSet`), 45% (universe) |
| React and Next.js | 82% and 85% (`SkillsCarousel`), 90% combined (universe) |
| Only in the universe view | GSAP, Three.js, React Three Fiber listed as skills |
| Experience bullets | Reworded more strongly in the universe view ("Engineered", "mission-critical") |
| British Council role | On `/experience`, missing from the universe view and homepage cards |

Two project descriptions also publish demo admin logins (Glass Shop, Hello-Sky).

### 2.6 Reuse

| Keep and reuse | Change | Retire once replaced |
|---|---|---|
| `components/ui/*`, `GalleryContent`, `CustomContainer`, `PageTitle` | `Navbar`, `MobileNavbar`, `Footer`, `SocialIcon`: one shared link source | Section copies inside `UniverseHUD.tsx` |
| `home/Contact.tsx` (working EmailJS form and validation) | `useUniverseStore`: smaller state | "Classic View" toggle |
| `ProjectModalContent`, `projectsData.json` | `CameraController`, `UniverseCanvas` | `EarthGlobe.tsx` pins and wireframe |
| `latLonToVector3` | `Banner` content becomes the homepage introduction | Floating-squares background on `/` |

### 2.7 Changes since the baseline [Completed]

Sections 2.1 to 2.6 describe the baseline. These items have since been built and tested in a production build (Chrome, software rendering).

| Defect | Result |
|---|---|
| D1 | Homepage imports a new file, `home/AboutSection.tsx`, so the filename-case conflict no longer matters |
| D2 | The fake form is gone. The EmailJS form reports success only after the service confirms, and keeps the text on failure |
| D3, D6 | Homepage is a server page again, with all sections in the HTML. The Classic View switch is removed because its content is always below the globe |
| D4 | Without WebGL, or after a graphics reset, a static planet image is shown and the page works |
| D5 | Name, role, résumé, GitHub, LeetCode and HackerRank are in the introduction |
| D7, D9 | "Get in Touch" and the mobile Home link work |
| D8 | Creating and editing articles needs `BLOG_ADMIN_TOKEN`. Likes use `POST /api/blogs/[id]/like`, which can only add one |
| D10, D11 | Gone with the old overlay and pins |
| D12 | `MONGODB_URI` removed from `next.config.mjs`. Server code still reads it from the environment |

Also done: the homepage and article pages survive a database outage, demo admin logins are removed from project descriptions, and headings clear the fixed menu.

Phase 2 files: `components/universe/*`, `content/modules.json`, `content/profile.ts`, `styles/universe.css`, `scripts/generate-planet.mjs`, `public/universe/*`.

**No longer used, safe to delete:** `components/canvas/*`, `components/ui/UniverseHUD.tsx`, `store/useUniverseStore.ts`, `lib/geoUtils.ts`, `components/home/About.tsx`, `styles/Banner.css`. Phase 3 creates a new, smaller store.

## 3. User experience and recruiter journey [Proposed]

| Time | What the recruiter sees |
|---|---|
| 0 s | Server-rendered name, role, one-line introduction, résumé button, navigation |
| About 1 to 3 s | The globe fades in beside the text, already rotating |
| Explore | Hover a landmass: it brightens, with its name and one line of description |
| Choose | Click: a short camera push toward the landmass, a fade, then the real page |
| Shortcut | Use the navigation or module list and never touch the globe |

Navigation and page order: Experience, Skills, Projects, Education, Activities, Contact, with About next to the introduction. Articles stay in the navigation because they are existing content, but do not get a landmass.

Copy uses plain labels ("Projects", "Contact"). The current "Transmission Terminal" and "Send Frequency Message" wording is removed because it reads as a game.

## 4. Universe and globe visualization [Completed]

| Layer | Technique | Approximate cost |
|---|---|---|
| Stars | One `Points` object, about 3,000 on desktop and 1,200 on mobile | 1 draw call |
| Dust particles | One `Points` object, about 200, slow drift in the vertex shader | 1 draw call |
| Shooting stars | Pool of 2 reused streaks, one every 6 to 14 s | Up to 2 draw calls |
| Planet surface | One sphere with a custom material: ocean, land relief, ocean highlight, day and night shading | 1 draw call |
| Atmosphere | Back-side sphere with a Fresnel shader, low intensity | 1 draw call |
| Clouds | Drawn inside the surface shader, with shadows, at every size | None extra |

Lighting is one directional "sun" plus weak ambient light. The night edge comes from surface shading, so no shadow map is needed. No bloom or other post-processing: it is costly and pushes the look toward excessive glow.

**Textures are generated once and committed as static files.** A script in `scripts/` produces them, so visitors download images and never generate them:

- surface color and height, 2048 x 1024 (1024 x 512 on mobile), WebP
- a module ID map, 1024 x 512, lossless, where each landmass has one flat value

## 5. Portfolio modules and continent mapping [Land built, interaction planned]

**Recommendation: an original planet with seven designed landmasses**, rendered with realistic materials.

| | Original planet (recommended) | Real Earth |
|---|---|---|
| Size matches importance | Exactly | Only roughly: continent sizes are fixed |
| Seven clickable regions | Placed for visibility | Antarctica is hard to see; Europe and Asia have no clear gap |
| Meaning | "My planet" | Continents carry unrelated meaning |
| Instant recognition | Reads as a planet, not as Earth | Strongest |

Layout, checked numerically for 38% land coverage (Earth is about 29%). The minimum gap between landmasses is 9 degrees, and at least two landmass centers are well inside the visible face at every rotation angle.

| Module | Route | Share of land | Center (lat, lon) | Angular radius |
|---|---|---|---|---|
| Professional Experience | `/experience` | 22% | 0, 0 | 34° |
| Projects | `/projects` | 22% | 0, 178 | 34° |
| Technical Skills | `/skills` | 16% | 0, -71 | 29° |
| About Me | `/about` | 14% | 0, 108 | 27° |
| Education | `/education` | 10% | 48, -126 | 22° |
| Extracurricular Activities | `/activities` | 9% | 36, 58 | 21° |
| Contact | `/contact` | 7% | -38, -124 | 19° |

These are starting positions. Coastlines will be irregular, and small islands with no module can soften the layout.

## 6. Module priority and visual hierarchy [Proposed]

Importance is carried by four signals, so size is never the only one:

1. **Area**, as in section 5.
2. **Position**: the four most important modules sit on the equator, the rest at higher latitudes.
3. **Label**: Experience, Projects, Skills and About show a label when facing the visitor. The others show one on hover, focus or tap.
4. **Opening view**: the globe starts with Experience facing the visitor.

Land tints vary slightly within one natural palette. Each module also has a text label, so color never carries meaning alone.

## 7. 3D rendering and interaction [Proposed]

**Picking.** The pointer ray hits one sphere. The hit's texture coordinate is looked up in the module ID map, giving the module or ocean. This needs one simple intersection test and follows irregular coastlines exactly.

**Highlight.** The same ID map is read in the surface shader. Changing one value brightens the hovered landmass and its coast, without extra meshes.

**Input**

| Input | Behavior |
|---|---|
| Hover | Highlight, pointer cursor, name and one-line description |
| Click | Select, transition, navigate |
| Drag | Rotate the globe. Movement over 6 px is a drag, not a click |
| Tap (touch) | First tap selects and shows an "Open" button; the button navigates |
| Scroll wheel | Scrolls the page. The globe never captures it |
| Keyboard focus on the module list | Globe turns to that landmass and highlights it |

**Labels** are ordinary HTML, hidden when their landmass faces away (fixes D11), at a minimum of 14 px, and not scaled with distance.

## 8. Camera and animation [Proposed]

| State | Camera | Globe |
|---|---|---|
| Idle | Very small drift following the pointer, under 2 degrees | One turn in about 90 s |
| Hover | Unchanged | Slows to a stop so the target does not move |
| Selected | Eased push of at most 700 ms | Turns the landmass to center |
| Reduced motion | Static, no push | Static, no shooting stars; navigation is immediate |

Drag rotation replaces free orbit and zoom, so the planet cannot be lost off screen. Animation values live in refs and the frame loop, never in React state.

## 9. Routing and navigation [Proposed]

Every module is a real Next.js page with its own URL, metadata and server-rendered content. This replaces today's overlay, which has no URL and does not work with the Back button.

| Route | Work | Content source |
|---|---|---|
| `/` | Rebuild as a server page with a client-only globe | `Banner`, module list |
| `/experience` | Refine | Existing page and homepage cards |
| `/projects` | New | `projectsData.json`, existing modal content |
| `/skills` | New | `SkillSet`, `SkillsCarousel` |
| `/about` | Refine, education moves out | `home/About`, gallery |
| `/education` | New | Academics and bootcamps from `/about` |
| `/activities` | New | See the note below |
| `/contact` | New | `home/Contact` |
| `/blogs`, `/blogs/[slug]` | Keep | Unchanged |

**Activities content already in the project:** sixth place in the 7th March Speech Competition, active member of Zinnat Non-Profit Foundation, department leadership and college programs, Programming Hero alumni membership and session. Nothing will be added that the owner has not supplied.

**Compatibility.** `/#contact` redirects in the browser to `/contact`, and `/home` redirects to `/`.

**Transition.** The destination is prefetched on hover, focus or selection. Navigation starts when the camera push ends, and always within 700 ms. Modified clicks (new tab) work because each module in the list is a normal link.

## 10. Social and contact hub [Proposed]

One `ContactHub` component reads one data file. On desktop it is a slim vertical bar at the screen edge, and on mobile one button that opens the existing drawer component. The footer uses the same data.

| Item | Value already in the project | Found in |
|---|---|---|
| LinkedIn | `linkedin.com/in/md-pervej-hossain` | `SocialIcon`, metadata |
| GitHub | `github.com/Pervej0` | `SocialIcon`, `Banner` |
| Facebook | `facebook.com/pervej0` | `SocialIcon`, metadata |
| Email | `mdpervejhossain0@gmail.com` | `home/Contact` |
| Phone | `+88 01685445764` | `home/Contact` |
| LeetCode | `leetcode.com/u/Pervej00` | `Banner` (not shown today) |
| HackerRank | `hackerrank.com/profile/Pervej0` | `Banner` (not shown today) |
| X | `x.com/Pervej00` | `SocialIcon` (kept, although not in the brief) |
| Résumé | Google Drive link | `Banner` (not shown today) |

Email uses `mailto:` and phone uses `tel:`. External links open in a new tab with `rel="noopener noreferrer"`. The street address is not repeated in the hub.

## 11. Component architecture [Proposed]

```
src/
  content/                 Portfolio facts only: no JSX, no 3D
    profile.ts  experience.ts  skills.ts  education.ts
    activities.ts  links.ts  modules.ts
  app/
    page.tsx               Server: introduction + module list + <UniverseIsland/>
    experience/ projects/ skills/ about/ education/ activities/ contact/
  components/
    universe/              Loaded only on "/"
      UniverseIsland.tsx   WebGL check, lazy load, error boundary, poster
      UniverseScene.tsx    Canvas, lights, quality tier
      Planet.tsx  Atmosphere.tsx  SpaceBackdrop.tsx
      ShootingStars.tsx  CameraRig.tsx  ModuleLabels.tsx
      useModulePicking.ts
    navigation/
      ModuleList.tsx  ContactHub.tsx
  store/useUniverseStore.ts
public/universe/           Generated textures and fallback poster
scripts/                   Texture generator, not shipped
```

Rules that keep the parts separate:

- `content/` imports nothing from `components/`.
- `components/universe/` receives modules as data and reports a selected module ID. It holds no portfolio text.
- Detail pages never import from `components/universe/`.

`projectsData.json` stays where it is.

## 12. State management [Proposed]

Keep Zustand, reduced to what the globe and the HTML list both need:

| Field | Purpose |
|---|---|
| `hoveredModule` | Shared highlight between globe and list |
| `selectedModule` | Drives the camera push |
| `phase` | `idle`, `selected`, `leaving` |

Content, routes, form state and world positions leave the store. The URL is the only record of which page is open. Components subscribe to single fields, so a hover does not re-render the scene.

## 13. Performance [Proposed]

Baseline measured from the production build:

| Metric | Today | Target |
|---|---|---|
| `/` first-load JS (Next.js report) | 208 kB, now 199 kB | 130 kB or less |
| `/` all JavaScript transferred, including 3D | 513 kB, now 486 kB | 430 kB or less |
| `/about` and `/experience` first-load JS | 143 kB | No increase |
| Globe images | None, now 225 kB on desktop | 700 kB desktop, 300 kB mobile, or less |
| Draw calls | Not measured | 15 or fewer |
| Frame rate | Not measured on real hardware | 60 fps on an integrated-GPU laptop, 30 fps or more on a mid-range phone |

Methods:

- Load the 3D code only on `/`, after the introduction has painted.
- Pick a quality tier from screen size and pointer type, then lower the pixel ratio if frames run slow.
- Stop rendering when the tab is hidden or the globe is off screen. Render on demand under reduced motion.
- Dispose of custom geometries, materials and textures on unmount, and check with `renderer.info`.
- Drop unused packages after confirming no use: `react-fast-marquee`, `lucide`, `dotenv`.
- Compress heavy media: `profession.jpeg` (1 MB) and three skill GIFs (2.8 MB together).

## 14. Responsive design [Proposed]

| Width | Layout |
|---|---|
| 1024 px and up | Introduction on the left, globe right of center, contact bar at the edge |
| 640 to 1023 px | Introduction above, globe below, contact button |
| Under 640 px | Compact introduction, whole globe visible, then the module list as large buttons |

On phones the camera distance is set from the aspect ratio, so the planet is never cropped (today it is). Horizontal drag rotates the globe and vertical drag scrolls the page. Layouts use `100svh` so browser toolbars do not cover content.

## 15. Accessibility [Proposed]

- The canvas is hidden from assistive technology. The module list is the accessible equivalent and is always in the page.
- Every module is a real link in a logical tab order, with a visible focus ring and a "Skip to content" link.
- `prefers-reduced-motion` is respected in the 3D scene, page transitions and CSS animations.
- Text contrast meets WCAG 2.2 AA, including text over the starfield.
- Touch targets are at least 44 x 44 px.
- Each page has one `h1`. Contact inputs each have a correctly linked label (today the email label points at the name field).

## 16. Error handling and fallback [Proposed]

| Situation | Result |
|---|---|
| JavaScript off or still loading | Introduction, module list and static planet image |
| WebGL unavailable | Same, with no error message |
| 3D code or texture fails to load | Error boundary shows the static planet |
| Graphics context lost | Try to restore once, then show the static planet |
| Blog database unavailable | Articles page says so; other pages are unaffected |
| Email fails to send | Clear error, message text kept, direct email link shown |

Success is shown only after EmailJS confirms delivery.

## 17. Implementation phases

| Phase | Scope | Status |
|---|---|---|
| 1. Analysis | Analysis, baseline build and test, this document | **[Completed]** |
| 1B. Stabilize | Fix D1 to D9 and D12 (section 2.7) | **[Completed]** |
| 2. Universe foundation | Texture script, planet, atmosphere, stars, particles, shooting stars, camera, fallback | **[Completed]**, except frame rate on real devices |
| 3. Interactive continents | Picking, highlight, labels, drag, route transition | **[Planned]** |
| 4. Portfolio pages | Five new pages, refined existing pages, single content source, metadata (D13) | **[Planned]** |
| 5. Navigation and contact hub | Shared navigation, contact hub, footer, redirects | **[Planned]** |
| 6. Optimization and testing | Section 18 checks, media compression, dependency cleanup | **[Planned]** |

Phase 1B was an addition to the original brief, because D1 blocked deployment and D2 silently lost recruiter messages.

Until Phase 4 creates the new pages, a landmass whose page does not exist links to the matching existing content, never to a 404.

**Gate after each phase:** type-check, lint and production build pass, the phase's checks in section 18 pass, this document is updated, and changes are committed to `motion-portfolio` in small commits.

**Status of the previous plan's checklist**

| Earlier item | Actual status |
|---|---|
| Fiber, drei, three and Zustand installed; canvas, store, camera, HUD | **[Existing]**, to be reworked |
| Star background | **[Existing]**, basic |
| Camera zoom with rotation pause, return to orbit | **[Existing]**, replaced by page navigation |
| Pixel ratio cap | **[Existing]** |
| Shooting stars, atmosphere, clouds, surface textures, fallback | **[Completed]** |
| Mobile gestures | **[Planned]**, Phase 3 |
| Asteroids, city pins (Tokyo, London, Silicon Valley, Dhaka) | Dropped: not in the current vision, and the pinned cities do not match the work locations in the project |
| Audio toggle | Dropped: not in the current vision |

## 18. Testing strategy [Planned]

The project has no automated tests today.

| Level | Coverage |
|---|---|
| Every phase | `tsc --noEmit`, `next lint`, `next build` on a **case-sensitive** file system |
| Unit | Module ID lookup, coordinate conversion, module and route data consistency |
| Browser (Playwright, development only) | Every route loads, module links, Back button, keyboard path, contact form success and failure, no-WebGL and reduced-motion modes |
| Visual | Screenshots at 390, 768, 1280 and 1920 px |
| Accessibility | axe scan on each page, plus a manual keyboard pass |
| Performance | Lighthouse, bundle size against section 13, frame rate on one laptop and one real phone |
| Browsers | Current Chrome, Edge, Firefox, Safari (macOS and iOS) |

Contact form tests intercept the EmailJS request, so they never send real mail.

## 19. Risks and acceptance criteria

### 19.1 Technical risks

| Risk | Mitigation |
|---|---|
| The planet looks artificial | Approve still images of the planet at the start of Phase 2, before building interaction |
| Visitors do not realize land is clickable | Labels on the four main modules, a one-time hint, and the module list |
| Slow phones | Quality tiers, adaptive pixel ratio, static fallback |
| Clicks land on a moving target | Rotation stops on hover, selection uses the press position |
| Warnings from three 0.186 with Fiber 8 (`THREE.Clock` is deprecated) | Harmless today. Pin exact versions and do not upgrade three separately |
| Content lost while moving it | Compare each page with the baseline before deleting any source |
| Windows hides filename case errors | Case-sensitive build check in every phase |
| Company logos and photos load from other sites | Host copies in the project, with the owner's approval |

### 19.2 Acceptance criteria

Met so far: the landing globe, particles and shooting stars, the page without WebGL. The rest are unmet until their phase is verified.

| Criterion | Phase |
|---|---|
| Landing page opens with an immersive globe in space | 2 |
| Globe rotates smoothly at the section 13 frame rates | 2, 6 |
| Particles and shooting stars add subtle movement | 2 |
| Seven identifiable, interactive landmasses | 3 |
| Important sections are more prominent | 3 |
| Hover clearly identifies each module | 3 |
| Clicking a module opens its page, and Back returns | 3, 4 |
| The whole portfolio is navigable without the globe | 1B, 3, 5 |
| Social and contact links are in one place | 5 |
| Works on desktop and mobile | 6 |
| Readable, accessible, and usable without WebGL | 2, 6 |
| Performance budgets met | 6 |
| All existing information and working features preserved | Every phase |

## 20. Decisions needed

| # | Decision | Recommendation |
|---|---|---|
| 1 | Original planet or real Earth? | Built as an original planet. Owner to approve the look before Phase 3 |
| 2 | What are the current role, employer, start date and location? | Owner to supply |
| 3 | Which skill levels are correct, and should percentages stay? | Group by proficiency without percentages, using `SkillSet` levels |
| 4 | Remove Classic View? | Done: its content is on the homepage |
| 5 | British Council invigilation: Experience or Activities? | Keep in Experience, as today |
| 6 | Fix the open blog API (D8) and the config entry (D12)? | Done. Owner sets `BLOG_ADMIN_TOKEN` to publish or edit articles |
| 7 | Remove the demo admin logins from project descriptions? | Done. They remain in git history, so change those passwords if the accounts matter |
