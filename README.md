# Sandhiya Purusothaman — Software Developer Portfolio

A dark neon, futuristic personal portfolio website built with pure **HTML5, CSS3, Vanilla JavaScript, and Three.js (r128)**. Engineered for **Sandhiya Purusothaman**, an MCA student at Knowledge Institute of Technology, Salem, targeting Software Developer / Full-Stack & Applied ML roles.

---

## 🚀 Live Preview & Quick Start

Open `index.html` directly in any web browser, or launch a local development server:

```bash
# Using Python
python -m http.server 8000

# Using Node (npx)
npx serve .
```

Then visit `http://localhost:8000` in your browser.

---

## 🎨 Design System & Palette (Dark Neon Futuristic)

Strictly limited to a dark neon palette with no purple gradients and no generic template aesthetics:

| Token | Hex / Value | Purpose |
| :--- | :--- | :--- |
| **Near-Black Background** | `#07090f`, `#0d121c`, `#121926` | Deep cyber canvas background and elevated surface cards |
| **Primary Accent** | `#00f0ff` (Neon Cyan) | Main accent, 3D wireframes, primary buttons, borders, highlights |
| **Secondary Accent** | `#b6ff3b` (Neon Lime) | Secondary accent, badges, status indicators, secondary wireframes |
| **Neutral Typography** | `#f1f5f9`, `#8ba0b5`, `#536980` | High-contrast headings, body typography, and metadata |

### Typography (Google Fonts)
- **Headings & Badges**: [`Space Grotesk`](https://fonts.google.com/specimen/Space+Grotesk) — Geometric, contemporary, technical.
- **Body Copy**: [`Inter`](https://fonts.google.com/specimen/Inter) — Clean, ergonomic, high legibility.
- **Code & Syntax**: [`Space Mono`](https://fonts.google.com/specimen/Space+Mono) — Clean monospaced display.

---

## 🧍‍♀️ Interactive Standing Avatar, Mouse Particle Trail & Hero Section

The hero section features a dedicated **interactive full-body standing avatar** (`assets/avatar.png`) alongside ambient **Three.js 3D wireframes** and a **cyber mouse movement animation**:

### 1. Interactive Cyber Cursor Sparkle Trail (Mouse Movement Animation)
- **Fluid Particle Emitter**: As the visitor moves their mouse across the page, an ultra-lightweight 2D canvas emitter spawns glowing diamond sparkles in neon cyan (`#00f0ff`) and neon lime (`#b6ff3b`).
- **Physics & Dissolve**: Sparkles float with randomized velocity, rotating gently, shrinking, and fading out smoothly within 500–600ms.
- **Performance & Battery Conscious**: Pauses automatically via the Page Visibility API when the tab is hidden, disabled on mobile/touch screens, and respects `prefers-reduced-motion`.

### 2. Avatar Action System
- **Idle Breathing Loop**: Subtle vertical translation (`translateY(0)` to `-7px`) and scale breathing (`scale(1.00)` to `scale(1.018, 1.025)`) using smooth CSS keyframes.
- **Page Load Wave**: On arrival, plays a friendly 1.4-second welcoming wave animation with a tilt sequence while presenting her speech bubble: `"Hi, I'm Sandhiya 👋"`.
- **3D Mouse Follow (Desktop)**: Cursor coordinates are mapped from `[-1, 1]` across the viewport and applied via CSS 3D transforms (`rotateX`, `rotateY`, `perspective(1000px)`) with smooth linear interpolation (lerp factor `0.08`) so the avatar gently turns toward the cursor without jitter.
- **Click Jump & Bounce**: Clicking the avatar triggers an elastic vertical jump bounce (`@keyframes avatarJump`) accompanied by an audio-visual feel and updates the speech bubble with a randomly chosen line from:
  - `"Let's build something!"`
  - `"Check out my projects"`
  - `"Open to internships and roles"`
- **Neon Speech Bubble**: Bordered in neon cyan with a directional pointing tail, glow drop-shadow, and automatic dialogue rotation every 5 seconds (paused when tab is hidden or when hovered).
- **Synchronized Ground Shadow**: Soft neon cyan/lime elliptical glow positioned under the avatar's feet, dynamically expanding/contracting in sync with breathing and jumping.
- **Mobile Responsive Layout**: On screens `< 768px`, the avatar moves gracefully above the hero typography, scales down cleanly, and disables mouse tracking to preserve battery and touch ergonomics.
- **Accessibility (`prefers-reduced-motion`)**: Completely disables looping translation, tilt, and jumps, rendering the avatar stably for users sensitive to motion.

---

## 🌌 Three.js 3D Wireframe Scene

The hero background renders real-time 3D wireframe geometries via Three.js (pinned CDN version `r128`):

1. **Companion Orbit Shapes**:
   - 4 small wireframe companions (Cyan Icosahedron, Lime Torus, Cyan Box, and Lime Octahedron) float gracefully around the standing avatar.
2. **Peripheral Shape Placement**:
   - Background geometric shapes are strategically pushed to the far outer edges (`x: -14.5` and `x: 14.5`), ensuring zero overlap with the hero typography or call-to-action buttons.
3. **Interactive Parallax**:
   - Smooth camera tilt via normalized cursor coordinates and linear interpolation (`0.04` lerp).
4. **Lifecycle & Tab Visibility Management**:
   - Automatically halts rendering loops via the **Page Visibility API** when the user leaves the tab, preventing GPU/CPU drain.
5. **Mobile & Device Optimization**:
   - Renders fewer companion meshes on mobile devices and limits the pixel ratio to `1.0` (desktop capped at `1.75`).

---

## 💻 Sections & Verified Technical Credentials

1. **About Section**:
   - **MCA**: Knowledge Institute of Technology, Salem — **CGPA: 8.73** (Aug 2025 – May 2027, present).
   - **B.Sc. Computer Science**: Jairam Arts and Science College, Salem — **74.3%** (Aug 2022 – May 2025).
   - **Higher Secondary (12th)**: Jayarani Girls Higher Secondary School, Salem — **75.5%** (Jun 2021 – May 2022).
   - **SSLC (10th)**: Jayarani Girls Higher Secondary School, Salem — **65%** (Jun 2019 – Apr 2020).

2. **Internship Experience**:
   - **Machine Learning Intern**, Wings Technocrats (Jun 2026): Applied data preprocessing, feature engineering, and model building using Python, Pandas, NumPy, and Scikit-learn.
   - **Python Programming Intern**, CodSoft (Online) (Jun 2025 – Jul 2025): Completed 5 Python applications (Calculator, To-Do List, Password Generator, Rock-Paper-Scissors, Contact Book) using OOP, file handling, and modular design.
   - **Web Development Intern**, Infinity Loop Solutions (Jun 2024 – Jul 2024): Built responsive web pages with HTML, CSS, and JavaScript; improved cross-browser compatibility and refactored front-end code for better load performance.

3. **Skills (Categorized & Verified)**:
   - **Languages**: Java, Python, JavaScript, C
   - **Frontend**: React, Next.js, Redux, HTML, CSS
   - **Backend & APIs**: Spring Boot, REST APIs, CRUD
   - **Databases**: MySQL (SQL), MongoDB (basics)
   - **Data & AI/ML**: Pandas, NumPy, Scikit-learn, Generative AI Fundamentals, Prompt Engineering
   - **Core CS & Tools**: OOP, Data Structures & Algorithms, Problem Solving, GitHub, VS Code

4. **Projects (with Vector Mockups, Real Screenshots & Live Simulators)**:
   - **Inventory Management System** (Java, Spring Boot, React, Redux, Jan–Apr 2026): Built a full-stack inventory app to replace manual stock tracking, with a Spring Boot REST backend and React frontend covering full CRUD, real-time stock tracking, and low-stock alerts. Features search, filter, and inline-edit workflows with Redux state.
   - **Eco-Watt - Smart Energy Monitor & Solar Advisor** (Hackathon Project CCL 2.0, Sept – 2026): Built a smart energy monitoring solution that also gives users solar energy advice, aligned with UN SDG 7 (Affordable and Clean Energy).
   - **Job Portal Website** (PHP, MySQL, HTML, CSS, JavaScript, AJAX, Dec 2024 – Mar 2025): Built a two-sided platform for candidates and employers with user authentication and role-based dashboards. Implemented resume upload, application tracking, employer job posting, and AJAX-based dynamic search and filtering.

5. **Certifications (Click-to-Zoom Lightbox Gallery & PDF Credentials)**:
   - **UI/UX Design**: NoviTech R&D Private Limited (30 Days MasterClass, Nov 04 – Dec 17, 2025, ID: NT_B15UIUXT169).
   - **Generative AI Fundamentals**: IBM SkillsBuild (Getting Started with Generative AI, Credly: ug3CMm4y, 29 MAR 2026).
   - **Foundations of Prompt Engineering**: AWS Training & Certification (Completed: May 06, 2026).
   - **Cloud Computing**: NPTEL • IIT Kharagpur (Elite Grade 75%, Jul–Oct 2026, Roll: NPTEL26CS150S585811031).

6. **Research Papers**:
   - **"Adaptive Interfaces in HCI"** (NCACI-26): National Conference on Advances in Computing and Informatics (2026).
   - **"Evaluation of Neural Networks for Predictive Data Analysis"** (MRIET 2026): Malla Reddy Institute of Engineering & Technology Conference (2026).

7. **NSS & Honors**:
   - **NSS Volunteer**: Led community environmental initiatives during a 7-day rural outreach camp.
   - **Best Academic Excellence Award**: Maintained a clean academic record with no backlogs (UG program at Jairam Arts and Science College).
   - **Conference Research Presentations**: Presented papers at NCACI-26 and MRIET 2026.

8. **Contact Channels**:
   - Email: [`sandhiyadavamani13@gmail.com`](mailto:sandhiyadavamani13@gmail.com)
   - Phone: `+91 63830 35794`
   - LinkedIn: [`linkedin.com/in/sandhiya-purusothaman`](https://linkedin.com/in/sandhiya-purusothaman)
   - GitHub: [`github.com/Sandhiya138`](https://github.com/Sandhiya138)

---

## 🚀 Live Deployment & GitHub Guide

To deploy this portfolio to your GitHub repository (**`sandhiya-potfolio`**) and host it live for free with **GitHub Pages**:

```bash
# 1. Verify your remote repository
git remote -v
# Output should be:
# origin  https://github.com/Sandhiya138/sandhiya-potfolio.git (fetch)
# origin  https://github.com/Sandhiya138/sandhiya-potfolio.git (push)

# 2. Push to GitHub main branch
git push -u origin main
```

### Enable Free 1-Click Hosting on GitHub Pages:
1. Go to your repository on GitHub: `https://github.com/Sandhiya138/sandhiya-potfolio`
2. Click **Settings** (top tab) &rarr; **Pages** (left sidebar).
3. Under **Branch**, select `main` and root `/ (root)`.
4. Click **Save**.
5. Within 60 seconds, your site is live at:  
   👉 **`https://sandhiya138.github.io/sandhiya-potfolio/`**

---

## 📂 Project Directory Structure

```text
Sandhiya-Portfolio/
├── index.html                   # Semantic HTML5 single-page application
├── css/
│   └── style.css                # Dark neon styling, horizontal carousel, cyber degrees terminal
├── js/
│   └── main.js                  # Avatar interactions, Three.js 3D scene, ambient particles & carousel
├── assets/
│   ├── avatar.png               # Standing transparent full-body avatar (Hero section)
│   ├── docs/
│   │   ├── Sandhiya_Purusothaman_Resume.pdf   # Verified downloadable resume
│   │   ├── cert-aws.pdf         # AWS Foundations of Prompt Engineering certificate
│   │   ├── cert-ibm.pdf         # IBM SkillsBuild Generative AI Fundamentals certificate
│   │   ├── cert-nptel.pdf       # NPTEL Cloud Computing Elite certificate
│   │   ├── cert-ncaci-research.pdf    # Placeholder/target for NCACI-26 certificate
│   │   ├── cert-mriet-research.pdf    # Placeholder/target for MRIET 2026 certificate
│   │   ├── cert-internship-wings.pdf  # Placeholder/target for Wings Technocrats certificate
│   │   ├── cert-internship-codsoft.pdf# Placeholder/target for CodSoft certificate
│   │   └── cert-internship-infinityloop.pdf # Placeholder/target for Infinity Loop certificate
│   └── images/
│       ├── sandhiya-avatar.png  # Profile avatar (About section)
│       ├── project-inventory.png# Real Inventory System dashboard screenshot
│       ├── project-ecowatt.svg  # Eco-Watt solar & energy monitor mockup
│       ├── project-jobportal.svg# Job Portal website recruitment dashboard mockup
│       ├── cert-novitech.png    # Real NoviTech UI/UX Design certificate image
│       ├── cert-ibm.svg         # IBM SkillsBuild certificate graphic
│       ├── cert-aws.svg         # AWS Training & Certification graphic
│       ├── cert-nptel.svg       # NPTEL Elite certificate graphic
│       ├── cert-ncaci-research.svg # NCACI-26 Research Presentation badge
│       ├── cert-mriet-research.svg # MRIET 2026 Research Presentation badge
│       ├── cert-internship-wings.svg # Wings Technocrats ML certificate badge
│       ├── cert-internship-codsoft.svg # CodSoft Python certificate badge
│       └── cert-internship-infinityloop.svg # Infinity Loop Web certificate badge
└── README.md                    # Project documentation & interview explanation guide
```
