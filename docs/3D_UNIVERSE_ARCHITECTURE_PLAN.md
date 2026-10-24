# 3D Universe & Interactive Globe Navigation — Architecture Plan

## 1. Executive Summary
This architectural document outlines the redesign of the portfolio from a flat web layout to an interactive **3D Universe & Interactive Earth Globe Navigation** system using Next.js 14 (App Router), React Three Fiber (R3F), Drei, and CameraControls.

---

## 2. System Architecture Blueprint

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Next.js 14 Viewport                           │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ UniverseCanvas (Dynamic Client Component, ssr: false)            │  │
│  │  ├─ Background: Multi-layer Starfield & Dynamic Meteors          │  │
│  │  ├─ Orbit: Low-poly Floating Asteroids (Drei Float)              │  │
│  │  ├─ Camera: CameraControls (Smooth spherical lookAt easing)      │  │
│  │  └─ Central Hub: Interactive 3D Earth Globe                      │  │
│  │      ├─ PBR Earth Sphere (Diffuse, Normal, Specular)             │  │
│  │      ├─ Atmosphere Glow (Fresnel rim-light shader)               │  │
│  │      ├─ Rotating Cloud Mesh (Alpha transparency, delta speed)    │  │
│  │      └─ Geo-Markers (Lat/Lon Cartesian Section Pins)             │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ HTML Overlay & HUD Layer (Z-Index > Canvas)                      │  │
│  │  ├─ Orbit Status HUD & Audio/Controls toggle                     │  │
│  │  ├─ Floating "Back to Orbit" Navigation Action                   │  │
│  │  └─ Glassmorphism Detail Card Drawer (Skills, Exp, Projects)     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Mathematical Coordinate System (Lat/Lon to 3D Cartesian)

Geo-markers (Skills, Experience, Projects, Contact) are mapped onto the 3D sphere using spherical coordinate transformation:

$$\begin{aligned}
\phi &= (90 - \text{lat}) \times \frac{\pi}{180} \\
\theta &= (\text{lon} + 180) \times \frac{\pi}{180} \\
x &= -(R \cdot \sin\phi \cdot \cos\theta) \\
y &= R \cdot \cos\phi \\
z &= R \cdot \sin\phi \cdot \sin\theta
\end{aligned}$$

Where $R$ is the Earth radius (e.g., $R = 2.5$).

---

## 4. Phased Implementation Roadmap

### Phase 1: Core Universe Canvas & Camera Architecture (Current Focus)
- [x] Install R3F, Drei, Three, and Zustand.
- [x] Create Global Navigation State Store (`useUniverseStore.ts`).
- [x] Build `UniverseCanvas.tsx` with dynamic SSR bypass.
- [x] Implement `CameraController.tsx` using Drei's `CameraControls`.
- [x] Build placeholder central Earth Hub with initial test beacons.
- [x] Build persistent HUD with "Return to Orbit" action.

### Phase 2: Deep Space Galaxy & Dynamic Environment
- [ ] Multi-tier background twinkling stars via `<Stars />`.
- [ ] Custom GPU-accelerated Shooting Stars / Meteor Particle System.
- [ ] Low-poly floating asteroid meshes using `<Float />` with subtle rotational drift.

### Phase 3: Central Earth Hub & Spherical Geo-Markers
- [ ] 4K PBR Earth texture maps (Day, Night lights, Normal, Specular).
- [ ] Atmospheric Fresnel glow shader.
- [ ] Cloud sphere with offset angular velocity.
- [ ] Pulsating holographic beacon markers anchored to real-world coordinates:
  - **Skills**: Tokyo (35.6762° N, 139.6503° E)
  - **Experience**: London / Europe (51.5074° N, 0.1278° W)
  - **Projects**: San Francisco / Silicon Valley (37.7749° N, 122.4194° W)
  - **Contact**: Home Location / Dhaka (23.8103° N, 90.4125° E)

### Phase 4: Camera Zoom Choreography & Glassmorphism Detail Cards
- [ ] Camera zoom transition with auto-rotation damping on marker click.
- [ ] Glassmorphic slide-out drawer containing detailed portfolio content.
- [ ] Smooth transition back to wide orbit when clicking "Back".

### Phase 5: Mobile Gestures, Touch Controls & WebGL Performance
- [ ] DPR clamping (`[1, 1.5]`) and WebGL context loss recovery.
- [ ] Touch orbit controls and pinch-to-zoom limits for mobile screens.
- [ ] Graceful fallback mode for low-power mobile GPUs.
