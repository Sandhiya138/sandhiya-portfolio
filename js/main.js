/**
 * ==============================================================================
 * CLIENT ENGINE - VANILLA JAVASCRIPT & THREE.JS
 * Candidate: Sandhiya Purusothaman (MCA)
 * Theme: Dark Neon & Futuristic Architecture
 * 
 * MODULES:
 * 1. Three.js Hero 3D Wireframe Scene (Floating Icosahedron, Torus, Cube + Parallax)
 * 2. Hero Typing Animation ("Learning. Building. Evolving.")
 * 3. Sticky Navbar & IntersectionObserver ScrollSpy
 * 4. Section Scroll-Reveal Engine
 * 5. Certificates Gallery Lightbox (Click-to-zoom with Keyboard Navigation)
 * 6. Interactive Project Live Demo Modals
 * 7. Research Paper Synopsis Modal
 * 8. Contact Form Validation & Clipboard Copy Utility
 * ==============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================================
  // GLOBAL PREFERENCE & SYSTEM CHECKS
  // ============================================================================
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic copyright year in footer
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  // ============================================================================
  // 1. THREE.JS HERO WIREFRAME 3D SCENE
  // 
  // INTERVIEW TALKING POINTS:
  // - Clean, performant 3D WebGL scene loaded via Three.js CDN (r128).
  // - Geometry wireframes (Icosahedron, Torus, Box) using neon cyan (#00f0ff) 
  //   and neon lime (#b6ff3b) colors.
  // - Gentle mouse parallax using smooth linear interpolation (lerp).
  // - Device-adaptive: mobile devices render fewer meshes with reduced pixel ratio.
  // - Lifecycle-aware: pauses animation loop via Page Visibility API when tab is hidden.
  // - Accessibility: respects prefers-reduced-motion by rendering a single static frame.
  // ============================================================================
  function initHeroThreeScene() {
    // Graceful exit if Three.js failed to load from CDN
    if (typeof THREE === 'undefined') {
      console.warn('Three.js library is not loaded. Hero canvas skipped.');
      return;
    }

    const canvas = document.getElementById('hero-three-canvas');
    if (!canvas) return;

    const heroSection = document.getElementById('hero');
    const isMobile = window.innerWidth < 768;

    // 1. Scene & Depth Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07090f, 0.035);

    // 2. Perspective Camera
    const camera = new THREE.PerspectiveCamera(
      55,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    camera.position.z = isMobile ? 22 : 18;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !isMobile, // Disable on mobile for performance
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    
    // Pixel ratio: 1.0 on mobile, capped at 1.75 on retina screens to prevent GPU strain
    const pixelRatio = isMobile ? 1.0 : Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(pixelRatio);

    // 4. Color Palette Materials (Neon Cyan & Neon Lime)
    const cyanWireframe = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.65
    });

    const limeWireframe = new THREE.MeshBasicMaterial({
      color: 0xb6ff3b,
      wireframe: true,
      transparent: true,
      opacity: 0.6
    });

    // 5. Floating Geometric Meshes
    // - 4 small wireframe shapes gently floating around the standing avatar
    // - Other atmospheric shapes placed at the FAR EDGES so they never overlap the hero text
    const floatingShapes = [];

    // Helper to register shapes with initial position, drift, and rotation speed
    function addShape(geometry, material, initialPos, rotSpeed, floatParams) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(initialPos.x, initialPos.y, initialPos.z);
      scene.add(mesh);

      floatingShapes.push({
        mesh,
        rotSpeed,
        floatParams,
        initialPos
      });
    }

    // --- SHAPES FLOATING AROUND THE STANDING AVATAR (RIGHT REGION) ---
    // Avatar Companion Shape 1: Small Cyan Wireframe Icosahedron (Upper-Right of avatar)
    addShape(
      new THREE.IcosahedronGeometry(isMobile ? 0.75 : 1.1, 0),
      cyanWireframe,
      { x: isMobile ? 3.6 : 9.2, y: isMobile ? 2.5 : 3.6, z: 0.5 },
      { x: 0.007, y: 0.009, z: 0.004 },
      { speed: 0.85, amp: 0.45, offset: 0.2 }
    );

    // Avatar Companion Shape 2: Small Lime Wireframe Torus (Lower-Right of avatar)
    addShape(
      new THREE.TorusGeometry(isMobile ? 0.85 : 1.25, isMobile ? 0.2 : 0.26, 8, 20),
      limeWireframe,
      { x: isMobile ? 3.4 : 9.6, y: isMobile ? -3.0 : -3.6, z: -0.8 },
      { x: 0.008, y: -0.007, z: 0.005 },
      { speed: 0.7, amp: 0.5, offset: 1.5 }
    );

    // Avatar Companion Shape 3: Small Cyan Wireframe Cube (Mid-Left of avatar)
    addShape(
      new THREE.BoxGeometry(isMobile ? 0.75 : 1.05, isMobile ? 0.75 : 1.05, isMobile ? 0.75 : 1.05),
      cyanWireframe,
      { x: isMobile ? -3.2 : 4.4, y: isMobile ? 0.4 : -0.6, z: -1.2 },
      { x: -0.006, y: 0.008, z: -0.005 },
      { speed: 0.9, amp: 0.4, offset: 2.8 }
    );

    // Avatar Companion Shape 4: Small Lime Wireframe Octahedron (Upper-Left of avatar)
    addShape(
      new THREE.OctahedronGeometry(isMobile ? 0.65 : 0.9, 0),
      limeWireframe,
      { x: isMobile ? -3.0 : 4.8, y: isMobile ? 2.8 : 4.2, z: -0.8 },
      { x: 0.009, y: 0.006, z: -0.007 },
      { speed: 0.75, amp: 0.55, offset: 4.1 }
    );

    // --- FAR EDGE 3D SHAPES (Kept strictly on peripheral bounds, never overlapping hero text) ---
    if (!isMobile) {
      // Far Top-Left Edge: Torus Ring (Well above & outside hero text)
      addShape(
        new THREE.TorusGeometry(1.8, 0.35, 8, 20),
        limeWireframe,
        { x: -14.5, y: 7.2, z: -5.0 },
        { x: 0.006, y: 0.007, z: -0.004 },
        { speed: 0.6, amp: 0.5, offset: 0.8 }
      );

      // Far Bottom-Left Edge: Wireframe Cube (Well below & outside hero text)
      addShape(
        new THREE.BoxGeometry(1.6, 1.6, 1.6),
        cyanWireframe,
        { x: -14.0, y: -6.8, z: -5.5 },
        { x: -0.007, y: 0.008, z: 0.005 },
        { speed: 0.8, amp: 0.45, offset: 2.2 }
      );

      // Far Top-Right Edge: Octahedron (Far peripheral beyond avatar)
      addShape(
        new THREE.OctahedronGeometry(1.5, 0),
        limeWireframe,
        { x: 14.5, y: 7.0, z: -6.0 },
        { x: 0.005, y: -0.007, z: 0.006 },
        { speed: 0.7, amp: 0.6, offset: 3.4 }
      );
    }

    // 6. Subtle Cyber Particle Starfield
    const particleCount = isMobile ? 50 : 120;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 45;
      particlePositions[i + 1] = (Math.random() - 0.5) * 35;
      particlePositions[i + 2] = (Math.random() - 0.5) * 25 - 5;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.14,
      transparent: true,
      opacity: 0.55
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 7. Mouse Movement Parallax Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetCamX = 0;
    let targetCamY = 0;

    window.addEventListener('mousemove', (event) => {
      // Normalize mouse coordinates to [-1, 1] range
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    // Touch movement parallax for mobile
    window.addEventListener('touchmove', (event) => {
      if (event.touches.length > 0) {
        mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
      }
    }, { passive: true });

    // 8. Static Fallback for prefers-reduced-motion
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
      return; // Stop here; do not launch continuous requestAnimationFrame loop
    }

    // 9. 60 FPS Render Loop with Visibility Management
    let animationFrameId = null;
    let isTabVisible = true;
    let clock = new THREE.Clock();

    function animate() {
      if (!isTabVisible) return;

      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Smooth camera parallax with linear interpolation (lerp factor: 0.04)
      targetCamX = mouseX * 2.2;
      targetCamY = mouseY * 1.5;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // Rotate and float each wireframe shape
      for (let i = 0; i < floatingShapes.length; i++) {
        const item = floatingShapes[i];
        
        // Continuous rotation
        item.mesh.rotation.x += item.rotSpeed.x;
        item.mesh.rotation.y += item.rotSpeed.y;
        item.mesh.rotation.z += item.rotSpeed.z;

        // Gentle sinusoidal floating oscillation
        const drift = Math.sin(elapsedTime * item.floatParams.speed + item.floatParams.offset) * item.floatParams.amp;
        item.mesh.position.y = item.initialPos.y + drift;
      }

      // Very slow particle rotation
      particles.rotation.y = elapsedTime * 0.015;

      renderer.render(scene, camera);
    }

    // Launch animation
    animate();

    // 10. Page Visibility API: Pause when tab is hidden to save CPU/battery
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isTabVisible = false;
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
      } else {
        isTabVisible = true;
        clock.start();
        animate();
      }
    });

    // 11. Responsive Resize Handler
    function handleResize() {
      if (!canvas || !heroSection) return;

      const width = heroSection.clientWidth;
      const height = heroSection.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
    }

    window.addEventListener('resize', handleResize, { passive: true });
  }

  // Initialize Three.js 3D Wireframe Scene
  initHeroThreeScene();


  // ============================================================================
  // 2. HERO STANDING AVATAR INTERACTIVE ENGINE
  //
  // ACTIONS & INTERVIEW TALKING POINTS:
  // - Idle: Gentle CSS keyframe breathing loop (subtle vertical translation & scale).
  // - On Page Load: 1.4s wave action (tilt animation) with "Hi, I'm Sandhiya 👋".
  // - Mouse Follow: Desktop cursor tracking with 3D perspective tilt & lerp damping.
  //   (Disabled on mobile screens and touch devices for ergonomic UX).
  // - Click: Avatar jumps once with an elastic bounce, and speech bubble changes
  //   to a random line from the required prompt pool.
  // - Speech Bubble: Neon-styled with pointing tail, auto-rotating dialogue every 5s.
  // - Ground Shadow: Soft neon glow ellipse that scales in sync with breathing/jumping.
  // - Accessibility: Respects prefers-reduced-motion by disabling continuous loops.
  // ============================================================================
  function initHeroAvatar() {
    const avatarStage = document.getElementById('avatar-stage');
    const avatarCharacter = document.getElementById('avatar-character');
    const speechBubble = document.getElementById('avatar-speech-bubble');
    const speechText = document.getElementById('avatar-speech-text');

    if (!avatarCharacter || !speechBubble || !speechText) return;

    // Required Click Dialogue Pool
    const clickDialoguePool = [
      "Let's build something!",
      "Check out my projects",
      "Open to internships and roles"
    ];

    // Complete 5-Second Auto-Rotation Dialogue Sequence
    const autoRotationPool = [
      "Hi, I'm Sandhiya 👋",
      "Let's build something!",
      "Check out my projects",
      "Open to internships and roles"
    ];

    let currentRotationIndex = 0;
    let autoRotateTimer = null;
    let isJumping = false;

    // 1. On Page Load Wave Action (1.4s), then transition into idle breathing
    if (!prefersReducedMotion) {
      setTimeout(() => {
        avatarCharacter.classList.remove('is-waving');
        avatarCharacter.classList.add('is-breathing');
      }, 1400);
    } else {
      avatarCharacter.classList.remove('is-waving');
    }

    // Helper: Safely update speech bubble with smooth fade transition
    function updateSpeechBubble(newText, isClickPop = false) {
      speechBubble.classList.add('fade-out');

      setTimeout(() => {
        speechText.textContent = newText;
        speechBubble.classList.remove('fade-out');

        if (isClickPop) {
          speechBubble.classList.add('pop-pulse');
          setTimeout(() => speechBubble.classList.remove('pop-pulse'), 450);
        }
      }, 200);
    }

    // 2. Click & Touch Interaction: Jump + 180° Spin Bounce + Dialogue Cycling
    function handleAvatarClick() {
      // Pick random line from the requested pool (avoiding repeating current text)
      const currentText = speechText.textContent.trim();
      const availableOptions = clickDialoguePool.filter(quote => quote !== currentText);
      const chosenLine = availableOptions[Math.floor(Math.random() * availableOptions.length)] || clickDialoguePool[0];

      if (isJumping || prefersReducedMotion) {
        updateSpeechBubble(chosenLine, true);
        return;
      }

      isJumping = true;
      avatarCharacter.classList.remove('is-breathing', 'is-waving');
      avatarCharacter.classList.add('is-jumping');

      updateSpeechBubble(chosenLine, true);

      // Reset auto-rotation timer so user has full 5 seconds to read
      restartAutoRotation();

      // Return to idle breathing loop after jump animation concludes (750ms)
      setTimeout(() => {
        avatarCharacter.classList.remove('is-jumping');
        avatarCharacter.classList.add('is-breathing');
        isJumping = false;
      }, 750);
    }

    // Attach click and touch triggers to both the avatar character and speech bubble
    function attachInteractiveTrigger(element) {
      if (!element) return;

      element.addEventListener('click', () => {
        handleAvatarClick();
      });

      element.addEventListener('touchstart', (e) => {
        // Prevent 300ms mobile tap delay and prevent synthetic duplicate click
        e.preventDefault();
        handleAvatarClick();
      }, { passive: false });

      // Keyboard accessibility: Enter or Space triggers avatar jump & speech
      element.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAvatarClick();
        }
      });
    }

    attachInteractiveTrigger(avatarCharacter);
    attachInteractiveTrigger(speechBubble);

    // 3. Speech Bubble Auto-Rotation Every 5 Seconds
    function startAutoRotation() {
      if (prefersReducedMotion) return;

      clearInterval(autoRotateTimer);
      autoRotateTimer = setInterval(() => {
        currentRotationIndex = (currentRotationIndex + 1) % autoRotationPool.length;
        const nextLine = autoRotationPool[currentRotationIndex];
        updateSpeechBubble(nextLine, false);
      }, 5000);
    }

    function restartAutoRotation() {
      clearInterval(autoRotateTimer);
      startAutoRotation();
    }

    startAutoRotation();

    // Pause auto-rotation when page is hidden to conserve resources
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearInterval(autoRotateTimer);
      } else {
        startAutoRotation();
      }
    });

    // 4. Mouse Move & Touch 180-Degree 3D Rotation System
    // Smoothly rotates the avatar up to 180 degrees horizontally (-90° to +90°) following mouse & touch motion
    if (!prefersReducedMotion && avatarStage) {
      let targetRotX = 0;
      let targetRotY = 0;
      let currentRotX = 0;
      let currentRotY = 0;
      let animationFrameId = null;

      function updatePointerOrientation(clientX, clientY) {
        const rect = avatarStage.getBoundingClientRect();
        const avatarCenterX = rect.left + rect.width / 2;
        const avatarCenterY = rect.top + rect.height / 2;

        // Normalized delta relative to avatar center (-1 at left edge, +1 at right edge)
        const deltaX = (clientX - avatarCenterX) / (window.innerWidth / 2);
        const deltaY = (clientY - avatarCenterY) / (window.innerHeight / 2);

        // Full 180-degree sweep (-90deg on far left to +90deg on far right = 180deg total range)
        targetRotY = Math.max(-90, Math.min(90, deltaX * 90));
        // Subtle vertical pitch tilt (-12deg to +12deg)
        targetRotX = Math.max(-12, Math.min(12, -deltaY * 12));
      }

      // Track desktop mouse motion
      window.addEventListener('mousemove', (e) => {
        updatePointerOrientation(e.clientX, e.clientY);
      }, { passive: true });

      // Track touch drag / swipe motion on touch devices
      window.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length > 0) {
          updatePointerOrientation(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      // Reset orientation smoothly to center when pointer leaves
      document.addEventListener('mouseleave', () => {
        targetRotX = 0;
        targetRotY = 0;
      });

      window.addEventListener('touchend', () => {
        targetRotX = 0;
        targetRotY = 0;
      }, { passive: true });

      // Smooth lerp loop for avatar 3D 180-degree rotation
      function animateAvatarTilt() {
        // Damping factor: 0.08 for smooth, natural responsive movement
        currentRotX += (targetRotX - currentRotX) * 0.08;
        currentRotY += (targetRotY - currentRotY) * 0.08;

        avatarStage.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

        animationFrameId = requestAnimationFrame(animateAvatarTilt);
      }

      animateAvatarTilt();

      // Pause tilt calculation when document is hidden to conserve CPU/battery
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
        } else {
          animateAvatarTilt();
        }
      });
    }
  }

  // Initialize Hero Standing Avatar Engine
  initHeroAvatar();


  // ============================================================================
  // 2B. FULL-PAGE GLOBAL AMBIENT CYBER PARTICLES BACKGROUND
  // Continuous floating neon cyan & lime particles drifting smoothly
  // behind all sections as the visitor scrolls through the portfolio
  // ============================================================================
  function initGlobalAmbientParticles() {
    if (prefersReducedMotion) return;

    let canvas = document.getElementById('ambient-particles-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ambient-particles-canvas';
      canvas.className = 'ambient-particles-canvas';
      document.body.prepend(canvas);
    }

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, { passive: true });

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 32 : 68;
    const colors = ['#00f0ff', '#b6ff3b', '#38bdf8', '#ffffff'];
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        baseAlpha: Math.random() * 0.45 + 0.25,
        alphaPhase: Math.random() * Math.PI * 2,
        vy: -(Math.random() * 0.35 + 0.12), // gentle upward floating drift
        vx: (Math.random() - 0.5) * 0.2,
        driftAmp: Math.random() * 0.3 + 0.1,
        driftSpeed: Math.random() * 0.02 + 0.01
      });
    }

    let isAnimActive = true;
    let animId = null;
    let time = 0;

    function renderAmbientParticles() {
      ctx.clearRect(0, 0, width, height);
      time += 0.015;

      // Draw faint constellation lines between nearby particles
      const maxConnectDist = isMobile ? 85 : 120;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxConnectDist) {
            const lineAlpha = (1 - dist / maxConnectDist) * 0.085;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 240, 255, ${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Render and update individual particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.y += p.vy;
        p.x += p.vx + Math.sin(time * p.driftSpeed + p.alphaPhase) * p.driftAmp;

        // Wrap around viewport edges
        if (p.y < -15) {
          p.y = height + 10;
          p.x = Math.random() * width;
        } else if (p.y > height + 15) {
          p.y = -10;
        }

        if (p.x < -15) p.x = width + 10;
        else if (p.x > width + 15) p.x = -10;

        const pulseAlpha = p.baseAlpha + Math.sin(time + p.alphaPhase) * 0.15;
        const currentAlpha = Math.max(0.08, Math.min(0.85, pulseAlpha));

        ctx.save();
        ctx.globalAlpha = currentAlpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.radius * 3.5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (isAnimActive) {
        animId = requestAnimationFrame(renderAmbientParticles);
      }
    }

    renderAmbientParticles();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isAnimActive = false;
        if (animId) cancelAnimationFrame(animId);
      } else {
        isAnimActive = true;
        renderAmbientParticles();
      }
    });
  }

  initGlobalAmbientParticles();


  // ============================================================================
  // 2B. INTERACTIVE CYBER CURSOR SPARKLE TRAIL
  // Spawns luminous neon cyan & lime diamond sparkles trailing mouse motion
  // Attracts visitors with responsive cyber visuals while honoring accessibility
  // ============================================================================
  function initCursorSparkleTrail() {
    if (prefersReducedMotion || window.innerWidth < 768) return;

    let canvas = document.getElementById('cursor-sparkle-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'cursor-sparkle-canvas';
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, { passive: true });

    const particles = [];
    const colors = ['#00f0ff', '#b6ff3b', '#ffffff'];
    let lastX = -100;
    let lastY = -100;

    window.addEventListener('mousemove', (e) => {
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      const dist = Math.hypot(mouseX - lastX, mouseY - lastY);
      if (dist > 7) {
        lastX = mouseX;
        lastY = mouseY;

        // Spawn 2 particles per mouse movement step
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: mouseX + (Math.random() - 0.5) * 8,
            y: mouseY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.35,
            size: Math.random() * 3 + 2.5,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1,
            decay: Math.random() * 0.035 + 0.025,
            rotation: Math.random() * Math.PI,
            rotSpeed: (Math.random() - 0.5) * 0.12
          });
        }
      }
    }, { passive: true });

    let isTrailActive = true;
    let animId = null;

    function renderSparkles() {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        p.rotation += p.rotSpeed;
        p.size *= 0.95;

        if (p.alpha <= 0 || p.size < 0.4) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        // Draw diamond spark
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (isTrailActive) {
        animId = requestAnimationFrame(renderSparkles);
      }
    }

    renderSparkles();

    // Respect tab visibility
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isTrailActive = false;
        if (animId) cancelAnimationFrame(animId);
      } else {
        isTrailActive = true;
        renderSparkles();
      }
    });
  }

  // Initialize interactive cursor sparkle trail
  initCursorSparkleTrail();


  // ============================================================================
  // 2. HERO TYPING ANIMATION
  // Types: "Learning. Building. Evolving." with realistic rhythm
  // ============================================================================
  const typingTextEl = document.getElementById('typing-text');
  const typingPhrases = [
    "Learning. Building. Evolving.",
    "Algorithmic Logic to Scalable Web Systems.",
    "MCA Student & Fullstack Developer."
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typeSpeed = 75;
  const deleteSpeed = 35;
  const pauseEnd = 2400;

  function runTypingLoop() {
    if (prefersReducedMotion) {
      if (typingTextEl) {
        typingTextEl.textContent = "Learning. Building. Evolving.";
      }
      return;
    }

    if (!typingTextEl) return;

    const currentPhrase = typingPhrases[phraseIndex];

    if (isDeleting) {
      typingTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? deleteSpeed : typeSpeed;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = pauseEnd;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % typingPhrases.length;
      delay = 400;
    }

    setTimeout(runTypingLoop, delay);
  }

  runTypingLoop();


  // ============================================================================
  // 3. STICKY NAVBAR & SCROLLSPY (INTERSECTION OBSERVER)
  // ============================================================================
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const sections = document.querySelectorAll('section[id]');

  // Mobile menu toggle
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen.toString());
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Navbar scrolled class
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // IntersectionObserver for active section highlight
  const navObserverOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${activeId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, navObserverOptions);

  sections.forEach(section => navObserver.observe(section));


  // ============================================================================
  // 4. SCROLL-REVEAL ENGINE
  // ============================================================================
  const revealItems = document.querySelectorAll('.reveal-item');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('revealed'));
  }


  // ============================================================================
  // 4B. SKILLS DOMAIN FILTERING SYSTEM
  // ============================================================================
  function initSkillsFilter() {
    const tabButtons = document.querySelectorAll('.skill-tab-btn');
    const skillCards = document.querySelectorAll('.skill-category-card');
    if (!tabButtons.length || !skillCards.length) return;

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-category');
        skillCards.forEach(card => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.style.display = '';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  initSkillsFilter();


  // ============================================================================
  // 4C. HORIZONTAL PROJECTS CAROUSEL SYSTEM
  // Handles slide navigation, dot indicators, touch drag, and slide counter
  // ============================================================================
  function initProjectsCarousel() {
    const track = document.getElementById('projects-carousel-track');
    const prevBtn = document.getElementById('project-prev-btn');
    const nextBtn = document.getElementById('project-next-btn');
    const dots = document.querySelectorAll('.carousel-dot');
    const currentSlideEl = document.getElementById('carousel-current-slide');
    const totalSlidesEl = document.getElementById('carousel-total-slides');
    const cards = document.querySelectorAll('.projects-carousel-track .project-card');

    if (!track || !cards.length) return;

    const totalCount = cards.length;
    if (totalSlidesEl) totalSlidesEl.textContent = `0${totalCount}`;

    let activeIndex = 0;

    function scrollToSlide(index) {
      if (index < 0) index = 0;
      if (index >= totalCount) index = totalCount - 1;
      
      const targetCard = cards[index];
      if (targetCard) {
        track.scrollTo({
          left: targetCard.offsetLeft - track.offsetLeft,
          behavior: 'smooth'
        });
      }
      updateActiveSlide(index);
    }

    function updateActiveSlide(index) {
      activeIndex = index;
      if (currentSlideEl) {
        currentSlideEl.textContent = `0${index + 1}`;
      }
      dots.forEach((dot, idx) => {
        const isActive = idx === index;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', isActive.toString());
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        scrollToSlide(activeIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        scrollToSlide(activeIndex + 1);
      });
    }

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        scrollToSlide(idx);
      });
    });

    // Detect scroll position to update counter & dots smoothly
    let scrollTimeout = null;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollLeft = track.scrollLeft;
        let closestIdx = 0;
        let minDiff = Infinity;

        cards.forEach((card, idx) => {
          const diff = Math.abs(card.offsetLeft - track.offsetLeft - scrollLeft);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });

        updateActiveSlide(closestIdx);
      }, 50);
    }, { passive: true });

    // Keyboard arrow accessibility on track
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToSlide(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToSlide(activeIndex + 1);
      }
    });
  }

  initProjectsCarousel();


  // ============================================================================
  // 5. CERTIFICATES GALLERY LIGHTBOX
  // ============================================================================
  const certData = [
    {
      title: "UI/UX Design MasterClass",
      issuer: "NoviTech R&D Private Limited",
      id: "ID: NT_B15UIUXT169",
      logo: "assets/images/logos/logo-novitech.svg",
      mediaType: "image",
      mediaUrl: "assets/images/cert-novitech.png",
      pdfUrl: "assets/images/cert-novitech.png",
      pdfText: "Open High-Res Certificate (PNG)",
      desc: "Successfully completed the 30 Days MasterClass in UI/UX Design from November 04th to December 17th 2025 conducted by NoviTech R&D Private Limited."
    },
    {
      title: "Generative AI Fundamentals",
      issuer: "IBM SkillsBuild",
      id: "Credly: ug3CMm4y • 29 MAR 2026",
      logo: "assets/images/logos/logo-ibm.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-ibm.pdf",
      pdfUrl: "assets/docs/cert-ibm.pdf",
      pdfText: "Open Official IBM Certificate (PDF)",
      desc: "Getting Started with Generative AI • Foundation models, LLM architectures, prompt conditioning, and ethical artificial intelligence."
    },
    {
      title: "Foundations of Prompt Engineering",
      issuer: "AWS Training & Certification",
      id: "Completed: May 06, 2026",
      logo: "assets/images/logos/logo-aws.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-aws.pdf",
      pdfUrl: "assets/docs/cert-aws.pdf",
      pdfText: "Open Official AWS Certificate (PDF)",
      desc: "AWS completion certificate awarded to Sandhiya Purusothaman for mastering prompt design principles, context conditioning, and Generative AI interactions."
    },
    {
      title: "Cloud Computing (Elite 75%)",
      issuer: "NPTEL • IIT Kharagpur (Funded by MoE, Govt. of India)",
      id: "Score: 75% (Elite) • Roll: NPTEL26CS150S585811031",
      logo: "assets/images/logos/logo-nptel.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-nptel.pdf",
      pdfUrl: "assets/docs/cert-nptel.pdf",
      pdfText: "Open Official NPTEL Elite Certificate (PDF)",
      desc: "Elite Grade (75% consolidated score) in the 12-week national examination in Cloud Computing (Jul–Oct 2026) covering virtualisation, cloud architectures, and distributed systems."
    },
    {
      title: "Machine Learning Intern",
      issuer: "Wings Technocrats",
      id: "Corporate ID: WT-ML-2026 • Jun 2026",
      logo: "assets/images/logos/logo-wings.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-internship-wings.pdf",
      pdfUrl: "assets/docs/cert-internship-wings.pdf",
      pdfText: "Open Wings Technocrats Certificate (PDF)",
      desc: "Industry internship certificate verifying data preprocessing, feature engineering, and predictive model training using Python, Pandas, NumPy, and Scikit-learn."
    },
    {
      title: "Python Programming Intern",
      issuer: "CodSoft",
      id: "Track: CS-PY-2025 • Jun–Jul 2025",
      logo: "assets/images/logos/logo-codsoft.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-internship-codsoft.pdf",
      pdfUrl: "assets/docs/cert-internship-codsoft.pdf",
      pdfText: "Open CodSoft Certificate (PDF)",
      desc: "Completed 5 modular Python software applications (Calculator, To-Do List, Password Generator, Rock-Paper-Scissors, Contact Book) with OOP & file handling."
    },
    {
      title: "Web Development Intern",
      issuer: "Infinity Loop Solutions",
      id: "Track: ILS-WEB-2024 • Jun–Jul 2024",
      logo: "assets/images/logos/logo-infinityloop.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-internship-infinityloop.pdf",
      pdfUrl: "assets/docs/cert-internship-infinityloop.pdf",
      pdfText: "Open Infinity Loop Solutions Certificate (PDF)",
      desc: "Engineered responsive web user interfaces with HTML, CSS, JavaScript; optimized load speed and cross-browser consistency."
    },
    {
      title: "Adaptive Interfaces in HCI",
      issuer: "NCACI-26 National Conference",
      id: "Presentation Credential • 2026",
      logo: "assets/images/logos/logo-ncaci.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-ncaci-research.pdf",
      pdfUrl: "assets/docs/cert-ncaci-research.pdf",
      pdfText: "Open NCACI-26 Presentation Certificate (PDF)",
      desc: "Official Certificate of Presentation for research on adaptive user interfaces in Human-Computer Interaction (HCI) at NCACI-26."
    },
    {
      title: "Neural Networks for Predictive Data Analysis",
      issuer: "MRIET 2026 Conference Proceedings",
      id: "Scientific Presentation • 2026",
      logo: "assets/images/logos/logo-mriet.svg",
      mediaType: "pdf",
      mediaUrl: "assets/docs/cert-mriet-research.pdf",
      pdfUrl: "assets/docs/cert-mriet-research.pdf",
      pdfText: "Open MRIET Presentation Certificate (PDF)",
      desc: "Certificate of Presentation for research evaluating neural network architectures on structured datasets at MRIET 2026."
    }
  ];

  const certCards = document.querySelectorAll('.cert-card');
  const certLightbox = document.getElementById('cert-lightbox');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxPdfFrame = document.getElementById('lightbox-pdf-frame');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxIssuer = document.getElementById('lightbox-issuer');
  const lightboxId = document.getElementById('lightbox-id');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxPdfLink = document.getElementById('lightbox-pdf-link');
  const lightboxPdfText = document.getElementById('lightbox-pdf-text');

  let activeCertIndex = 0;
  let lastFocusedElement = null;

  function openLightbox(index) {
    if (!certData[index]) return;
    
    lastFocusedElement = document.activeElement;
    activeCertIndex = index;
    updateLightboxContent();

    certLightbox.classList.add('open');
    certLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function updateLightboxContent() {
    const cert = certData[activeCertIndex];
    lightboxTitle.textContent = cert.title;
    lightboxIssuer.textContent = cert.issuer;
    lightboxId.textContent = cert.id;
    lightboxDesc.textContent = cert.desc;
    lightboxCounter.textContent = `${activeCertIndex + 1} of ${certData.length}`;

    const isPdf = cert.mediaType === 'pdf' || (cert.mediaUrl && cert.mediaUrl.toLowerCase().endsWith('.pdf'));

    if (isPdf && lightboxPdfFrame) {
      if (lightboxImg) {
        lightboxImg.style.display = 'none';
        lightboxImg.src = '';
      }
      lightboxPdfFrame.style.display = 'block';
      lightboxPdfFrame.src = cert.mediaUrl;
    } else if (lightboxImg) {
      if (lightboxPdfFrame) {
        lightboxPdfFrame.style.display = 'none';
        lightboxPdfFrame.src = '';
      }
      lightboxImg.style.display = 'block';
      lightboxImg.src = cert.mediaUrl || cert.image;
      lightboxImg.alt = `${cert.title} - ${cert.issuer}`;
    }

    if (lightboxPdfLink) {
      if (cert.pdfUrl) {
        lightboxPdfLink.href = cert.pdfUrl;
        lightboxPdfLink.style.display = 'inline-flex';
        if (lightboxPdfText) {
          lightboxPdfText.textContent = cert.pdfText || (isPdf ? "Open Official PDF" : "Open Certificate");
        }
      } else {
        lightboxPdfLink.style.display = 'none';
      }
    }
  }

  function closeLightbox() {
    certLightbox.classList.remove('open');
    certLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lightboxPdfFrame) {
      lightboxPdfFrame.src = '';
    }
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  function prevCert() {
    activeCertIndex = (activeCertIndex - 1 + certData.length) % certData.length;
    updateLightboxContent();
  }

  function nextCert() {
    activeCertIndex = (activeCertIndex + 1) % certData.length;
    updateLightboxContent();
  }

  certCards.forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.getAttribute('data-cert-index'), 10);
      openLightbox(idx);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const idx = parseInt(card.getAttribute('data-cert-index'), 10);
        openLightbox(idx);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevCert);
  if (lightboxNext) lightboxNext.addEventListener('click', nextCert);

  if (certLightbox) {
    certLightbox.addEventListener('click', (e) => {
      if (e.target === certLightbox) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!certLightbox || !certLightbox.classList.contains('open')) return;

    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      prevCert();
    } else if (e.key === 'ArrowRight') {
      nextCert();
    }
  });

  // Credential Category Filter Bar
  const certTabButtons = document.querySelectorAll('.cert-tab-btn');
  if (certTabButtons.length) {
    certTabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        certTabButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-cert-filter');
        const allCertCards = document.querySelectorAll('.cert-card');
        allCertCards.forEach(card => {
          const type = card.getAttribute('data-cert-type');
          if (filter === 'all' || type === filter) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // Direct certificate modal triggers from Internships & Research sections
  const certKeyMap = {
    'internship-wings': 4,
    'internship-codsoft': 5,
    'internship-infinityloop': 6,
    'research-ncaci': 7,
    'research-mriet': 8
  };

  const certModalTriggers = document.querySelectorAll('.cert-modal-trigger');
  certModalTriggers.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-cert-key');
      if (key && certKeyMap[key] !== undefined) {
        openLightbox(certKeyMap[key]);
      }
    });
  });


  // ============================================================================
  // 6. INTERACTIVE PROJECT LIVE DEMO MODALS
  // ============================================================================
  const demoModal = document.getElementById('demo-modal');
  const demoTitle = document.getElementById('demo-title');
  const demoContent = document.getElementById('demo-content');
  const demoClose = document.getElementById('demo-close');
  const demoTriggers = document.querySelectorAll('.demo-btn, .demo-trigger');

  const demoTemplates = {
    inventory: {
      title: "Inventory Management System (Java • Spring Boot • React • Redux)",
      render: () => `
        <p>This interactive demonstration simulates the backend REST logic and real-time stock alert workflows engineered into the <strong>Inventory Management System</strong> (Jan–Apr 2026).</p>
        
        <div style="background:#07090f; border:1px solid #172233; border-radius:8px; padding:1.25rem; margin:1.25rem 0;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong style="color:#f1f5f9; font-size:1.05rem;">Product: ESP32 IoT Microcontroller Board</strong>
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:#536980;">SKU-48192 &bull; Unit Price: ₹650</div>
            </div>
            <div id="demo-inv-badge" style="padding:0.25rem 0.65rem; border-radius:4px; font-size:0.75rem; font-weight:700; background:rgba(182,255,59,0.12); color:#b6ff3b; border:1px solid rgba(182,255,59,0.3);">
              ● Low Stock Warning (Threshold: 20 units)
            </div>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap:1rem; margin-bottom:1.25rem;">
            <div style="background:#0d121c; padding:0.75rem; border-radius:6px; border:1px solid #172233;">
              <span style="font-size:0.75rem; color:#536980; display:block;">Current Stock</span>
              <span id="demo-inv-qty" style="font-family:var(--font-heading); font-size:1.5rem; font-weight:700; color:#f1f5f9;">12</span>
            </div>
            <div style="background:#0d121c; padding:0.75rem; border-radius:6px; border:1px solid #172233;">
              <span style="font-size:0.75rem; color:#536980; display:block;">Category Valuation</span>
              <span id="demo-inv-val" style="font-family:var(--font-heading); font-size:1.5rem; font-weight:700; color:#00f0ff;">₹7,800</span>
            </div>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
            <button id="btn-dispatch" class="btn btn-sm btn-outline" style="border-color:#f87171; color:#f87171;">- Dispatch / Sell 5 Units</button>
            <button id="btn-restock" class="btn btn-sm btn-primary">+ Restock 25 Units</button>
            <button id="btn-audit" class="btn btn-sm btn-lime">Audit Verify</button>
          </div>

          <div id="demo-inv-log" style="font-family:var(--font-mono); font-size:0.75rem; color:#8ba0b5; margin-top:1rem; padding:0.6rem; background:#04060a; border-radius:4px; border:1px solid #172233;">
            [AUDIT LOG] Initialized SKU-48192 inventory monitor. Status: Monitoring thresholds.
          </div>
        </div>

        <h4 style="color:#00f0ff; margin-top:1rem;">Architectural Highlights:</h4>
        <ul style="list-style:disc; padding-left:1.25rem; font-size:0.875rem; line-height:1.6;">
          <li><strong>Spring Boot REST Backend:</strong> Full CRUD endpoints, real-time stock tracking, and low-stock alert triggers.</li>
          <li><strong>React &amp; Redux Frontend:</strong> Designed search, filter, and inline-edit workflows with centralized Redux state.</li>
          <li><strong>Stock Optimization:</strong> Replaced manual tracking with real-time automated threshold notifications.</li>
        </ul>
      `,
      init: () => {
        let stock = 12;
        const unitPrice = 650;
        const qtyEl = document.getElementById('demo-inv-qty');
        const valEl = document.getElementById('demo-inv-val');
        const badgeEl = document.getElementById('demo-inv-badge');
        const logEl = document.getElementById('demo-inv-log');
        const btnDispatch = document.getElementById('btn-dispatch');
        const btnRestock = document.getElementById('btn-restock');
        const btnAudit = document.getElementById('btn-audit');

        function updateUI(logMessage) {
          if (qtyEl) qtyEl.textContent = stock;
          if (valEl) valEl.textContent = `₹${(stock * unitPrice).toLocaleString('en-IN')}`;
          
          if (badgeEl) {
            if (stock <= 0) {
              badgeEl.textContent = "● Out of Stock (Urgent)";
              badgeEl.style.color = "#f87171";
              badgeEl.style.borderColor = "rgba(248,113,113,0.3)";
              badgeEl.style.background = "rgba(248,113,113,0.15)";
            } else if (stock <= 20) {
              badgeEl.textContent = "● Low Stock Warning (Threshold: 20)";
              badgeEl.style.color = "#b6ff3b";
              badgeEl.style.borderColor = "rgba(182,255,59,0.3)";
              badgeEl.style.background = "rgba(182,255,59,0.15)";
            } else {
              badgeEl.textContent = "● Optimal Stock Level";
              badgeEl.style.color = "#00f0ff";
              badgeEl.style.borderColor = "rgba(0,240,255,0.3)";
              badgeEl.style.background = "rgba(0,240,255,0.15)";
            }
          }

          if (logEl) {
            const time = new Date().toLocaleTimeString();
            logEl.textContent = `[AUDIT ${time}] ${logMessage}`;
          }
        }

        if (btnDispatch) {
          btnDispatch.addEventListener('click', () => {
            if (stock >= 5) {
              stock -= 5;
              updateUI(`Dispatched 5 units of SKU-48192. Remaining: ${stock} units.`);
            } else if (stock > 0) {
              const rem = stock;
              stock = 0;
              updateUI(`Dispatched remaining ${rem} units. SKU is now OUT OF STOCK!`);
            } else {
              updateUI(`Dispatch rejected: Insufficient stock (0 units).`);
            }
          });
        }

        if (btnRestock) {
          btnRestock.addEventListener('click', () => {
            stock += 25;
            updateUI(`Restocked 25 units from supplier batch. New balance: ${stock} units.`);
          });
        }

        if (btnAudit) {
          btnAudit.addEventListener('click', () => {
            updateUI(`Cryptographic checksum verified. Database count matches physical ledger (${stock} units).`);
          });
        }
      }
    },

    ecowatt: {
      title: "Eco-Watt - Smart Energy Monitor & Solar Advisor",
      render: () => `
        <p>Interactive telemetry simulation demonstrating real-time wattage calculations and solar energy guidance in <strong>Eco-Watt</strong> (Hackathon Project CCL 2.0, Sept 2026, SDG 7).</p>
        
        <div style="background:#07090f; border:1px solid #172233; border-radius:8px; padding:1.25rem; margin:1.25rem 0;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; flex-wrap:wrap; gap:0.5rem;">
            <strong style="color:#00f0ff; font-size:1.05rem;">Live Smart Energy Telemetry Stream</strong>
            <span style="font-family:var(--font-mono); font-size:0.75rem; color:#b6ff3b;">● Hackathon CCL 2.0 • SDG 7</span>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:1rem; margin-bottom:1.25rem;">
            <div style="background:#0d121c; padding:0.75rem; border-radius:6px; border:1px solid #172233;">
              <span style="font-size:0.75rem; color:#536980; display:block;">Active Load</span>
              <span id="demo-eco-watts" style="font-family:var(--font-heading); font-size:1.5rem; font-weight:700; color:#00f0ff;">1,480 W</span>
            </div>
            <div style="background:#0d121c; padding:0.75rem; border-radius:6px; border:1px solid #172233;">
              <span style="font-size:0.75rem; color:#536980; display:block;">Hourly Run Cost</span>
              <span id="demo-eco-cost" style="font-family:var(--font-heading); font-size:1.5rem; font-weight:700; color:#f1f5f9;">₹11.84/hr</span>
            </div>
            <div style="background:#0d121c; padding:0.75rem; border-radius:6px; border:1px solid #172233;">
              <span style="font-size:0.75rem; color:#536980; display:block;">Solar Energy Advice</span>
              <span id="demo-eco-co2" style="font-family:var(--font-heading); font-size:1.1rem; font-weight:700; color:#b6ff3b;">Solar Active</span>
            </div>
          </div>

          <p style="font-size:0.8125rem; color:#8ba0b5; margin-bottom:0.75rem;">Toggle circuits to view live telemetry responses:</p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
            <button id="btn-toggle-hvac" class="btn btn-sm btn-outline" style="border-color:#00f0ff; color:#00f0ff;">HVAC Unit (900W): ON</button>
            <button id="btn-toggle-server" class="btn btn-sm btn-outline" style="border-color:#00f0ff; color:#00f0ff;">Compute Server (450W): ON</button>
            <button id="btn-toggle-lights" class="btn btn-sm btn-outline" style="border-color:#00f0ff; color:#00f0ff;">Lighting Array (130W): ON</button>
          </div>

          <div id="demo-eco-advice" style="padding:0.75rem; background:rgba(0,240,255,0.06); border:1px solid rgba(0,240,255,0.25); border-radius:6px; font-size:0.8125rem; color:#00f0ff;">
            ☀️ Solar Advisor: Solar generation optimal. Off-peak storage active, advancing UN SDG 7 (Affordable and Clean Energy).
          </div>
        </div>

        <h4 style="color:#b6ff3b; margin-top:1rem;">Engineering Features:</h4>
        <ul style="list-style:disc; padding-left:1.25rem; font-size:0.875rem; line-height:1.6;">
          <li><strong>Smart Energy Monitoring:</strong> Real-time power telemetry and load visualization.</li>
          <li><strong>Solar Energy Advisor:</strong> Intelligent solar advisory analytics guiding users to sustainable energy choices.</li>
          <li><strong>UN SDG 7 Alignment:</strong> Built for affordable, reliable, and clean energy optimization.</li>
        </ul>
      `,
      init: () => {
        let hvacOn = true;
        let serverOn = true;
        let lightsOn = true;

        const wattsEl = document.getElementById('demo-eco-watts');
        const costEl = document.getElementById('demo-eco-cost');
        const co2El = document.getElementById('demo-eco-co2');
        const adviceEl = document.getElementById('demo-eco-advice');
        const btnHvac = document.getElementById('btn-toggle-hvac');
        const btnServer = document.getElementById('btn-toggle-server');
        const btnLights = document.getElementById('btn-toggle-lights');

        function recalculate() {
          let totalWatts = 0;
          if (hvacOn) totalWatts += 900;
          if (serverOn) totalWatts += 450;
          if (lightsOn) totalWatts += 130;

          const costPerHour = (totalWatts / 1000) * 8.0;

          if (wattsEl) wattsEl.textContent = `${totalWatts.toLocaleString()} W`;
          if (costEl) costEl.textContent = `₹${costPerHour.toFixed(2)}/hr`;
          if (co2El) co2El.textContent = totalWatts > 0 ? "Solar Active" : "Standby";

          if (adviceEl) {
            if (totalWatts > 1000) {
              adviceEl.textContent = `⚠️ High Load Warning: Power draw is ${totalWatts}W. Switch deferrable loads to solar battery storage to reduce grid dependence.`;
              adviceEl.style.color = "#b6ff3b";
              adviceEl.style.borderColor = "rgba(182,255,59,0.3)";
              adviceEl.style.background = "rgba(182,255,59,0.08)";
            } else if (totalWatts === 0) {
              adviceEl.textContent = `🟢 Standby Mode: Minimum draw. Stored solar reserves available for emergency load.`;
              adviceEl.style.color = "#00f0ff";
              adviceEl.style.borderColor = "rgba(0,240,255,0.3)";
              adviceEl.style.background = "rgba(0,240,255,0.08)";
            } else {
              adviceEl.textContent = `☀️ Solar Advisor: Current load is optimal (${totalWatts}W). Clean energy alignment satisfied (UN SDG 7).`;
              adviceEl.style.color = "#00f0ff";
              adviceEl.style.borderColor = "rgba(0,240,255,0.25)";
              adviceEl.style.background = "rgba(0,240,255,0.06)";
            }
          }
        }

        if (btnHvac) {
          btnHvac.addEventListener('click', () => {
            hvacOn = !hvacOn;
            btnHvac.textContent = `HVAC Unit (900W): ${hvacOn ? 'ON' : 'OFF'}`;
            btnHvac.style.borderColor = hvacOn ? '#00f0ff' : '#536980';
            btnHvac.style.color = hvacOn ? '#00f0ff' : '#536980';
            recalculate();
          });
        }

        if (btnServer) {
          btnServer.addEventListener('click', () => {
            serverOn = !serverOn;
            btnServer.textContent = `Compute Server (450W): ${serverOn ? 'ON' : 'OFF'}`;
            btnServer.style.borderColor = serverOn ? '#b6ff3b' : '#536980';
            btnServer.style.color = serverOn ? '#b6ff3b' : '#536980';
            recalculate();
          });
        }

        if (btnLights) {
          btnLights.addEventListener('click', () => {
            lightsOn = !lightsOn;
            btnLights.textContent = `Lighting Array (130W): ${lightsOn ? 'ON' : 'OFF'}`;
            btnLights.style.borderColor = lightsOn ? '#00f0ff' : '#536980';
            btnLights.style.color = lightsOn ? '#00f0ff' : '#536980';
            recalculate();
          });
        }
      }
    },

    jobportal: {
      title: "Job Portal Website (PHP • MySQL • HTML • CSS • JavaScript • AJAX)",
      render: () => `
        <p>Interactive simulation demonstrating candidate application workflows and recruiter pipeline transitions in the <strong>Job Portal Website</strong> (Dec 2024 – Mar 2025).</p>
        
        <div style="background:#07090f; border:1px solid #172233; border-radius:8px; padding:1.25rem; margin:1.25rem 0;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong style="color:#f1f5f9; font-size:1.05rem;">Role: Software Developer</strong>
              <div style="font-size:0.75rem; color:#536980;">Engineering Team &bull; PHP &amp; MySQL Backend &bull; AJAX Search</div>
            </div>
            <div id="demo-job-status" style="padding:0.25rem 0.65rem; border-radius:4px; font-size:0.75rem; font-weight:700; background:rgba(0,240,255,0.12); color:#00f0ff; border:1px solid rgba(0,240,255,0.3);">
              Stage 1: Application Received
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin:1.25rem 0; background:#0d121c; padding:0.75rem 1rem; border-radius:6px; border:1px solid #172233;">
            <div id="stage-dot-1" style="text-align:center;">
              <div style="width:24px; height:24px; border-radius:50%; background:#00f0ff; color:#07090f; font-weight:bold; font-size:0.75rem; display:flex; align-items:center; justify-content:center; margin:0 auto 0.25rem;">✓</div>
              <span style="font-size:0.7rem; color:#00f0ff;">Applied</span>
            </div>
            <div style="flex:1; height:2px; background:#00f0ff; margin:0 0.5rem;"></div>
            <div id="stage-dot-2" style="text-align:center;">
              <div id="dot-num-2" style="width:24px; height:24px; border-radius:50%; background:#172233; color:#8ba0b5; font-weight:bold; font-size:0.75rem; display:flex; align-items:center; justify-content:center; margin:0 auto 0.25rem;">2</div>
              <span id="dot-text-2" style="font-size:0.7rem; color:#536980;">Screening</span>
            </div>
            <div style="flex:1; height:2px; background:#172233; margin:0 0.5rem;"></div>
            <div id="stage-dot-3" style="text-align:center;">
              <div id="dot-num-3" style="width:24px; height:24px; border-radius:50%; background:#172233; color:#8ba0b5; font-weight:bold; font-size:0.75rem; display:flex; align-items:center; justify-content:center; margin:0 auto 0.25rem;">3</div>
              <span id="dot-text-3" style="font-size:0.7rem; color:#536980;">Interview</span>
            </div>
            <div style="flex:1; height:2px; background:#172233; margin:0 0.5rem;"></div>
            <div id="stage-dot-4" style="text-align:center;">
              <div id="dot-num-4" style="width:24px; height:24px; border-radius:50%; background:#172233; color:#8ba0b5; font-weight:bold; font-size:0.75rem; display:flex; align-items:center; justify-content:center; margin:0 auto 0.25rem;">4</div>
              <span id="dot-text-4" style="font-size:0.7rem; color:#536980;">Hired</span>
            </div>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
            <button id="btn-advance-pipeline" class="btn btn-sm btn-primary">Advance Candidate to Next Round &rarr;</button>
            <button id="btn-reset-pipeline" class="btn btn-sm btn-lime">Reset Application</button>
          </div>

          <div id="demo-job-log" style="font-family:var(--font-mono); font-size:0.75rem; color:#8ba0b5; margin-top:1rem; padding:0.6rem; background:#04060a; border-radius:4px; border:1px solid #172233;">
            Candidate Sandhiya Purusothaman submitted application & resume. Status: Received.
          </div>
        </div>

        <h4 style="color:#00f0ff; margin-top:1rem;">Architecture Highlights:</h4>
        <ul style="list-style:disc; padding-left:1.25rem; font-size:0.875rem; line-height:1.6;">
          <li><strong>Two-Sided Platform:</strong> Tailored portals for job seekers and employers with user authentication and role-based dashboards.</li>
          <li><strong>Application Tracking:</strong> End-to-end resume upload, application tracking, and employer job posting workflows.</li>
          <li><strong>AJAX Dynamic Search:</strong> Fast, responsive filtering and dynamic search queries powered by PHP and MySQL.</li>
        </ul>
      `,
      init: () => {
        let currentStage = 1;
        const statusEl = document.getElementById('demo-job-status');
        const logEl = document.getElementById('demo-job-log');
        const btnAdvance = document.getElementById('btn-advance-pipeline');
        const btnReset = document.getElementById('btn-reset-pipeline');

        function updatePipeline() {
          const dot2 = document.getElementById('dot-num-2');
          const dot3 = document.getElementById('dot-num-3');
          const dot4 = document.getElementById('dot-num-4');
          const txt2 = document.getElementById('dot-text-2');
          const txt3 = document.getElementById('dot-text-3');
          const txt4 = document.getElementById('dot-text-4');

          if (currentStage >= 2) {
            dot2.style.background = "#00f0ff";
            dot2.style.color = "#07090f";
            dot2.textContent = "✓";
            txt2.style.color = "#00f0ff";
          } else {
            dot2.style.background = "#172233";
            dot2.style.color = "#8ba0b5";
            dot2.textContent = "2";
            txt2.style.color = "#536980";
          }

          if (currentStage >= 3) {
            dot3.style.background = "#b6ff3b";
            dot3.style.color = "#07090f";
            dot3.textContent = "✓";
            txt3.style.color = "#b6ff3b";
          } else {
            dot3.style.background = "#172233";
            dot3.style.color = "#8ba0b5";
            dot3.textContent = "3";
            txt3.style.color = "#536980";
          }

          if (currentStage >= 4) {
            dot4.style.background = "#00f0ff";
            dot4.style.color = "#07090f";
            dot4.textContent = "✓";
            txt4.style.color = "#00f0ff";
          } else {
            dot4.style.background = "#172233";
            dot4.style.color = "#8ba0b5";
            dot4.textContent = "4";
            txt4.style.color = "#536980";
          }

          const stageNames = [
            "",
            "Stage 1: Application Received",
            "Stage 2: Resume Screened & Shortlisted",
            "Stage 3: Technical Interview Scheduled",
            "Stage 4: Formal Offer Extended!"
          ];

          const stageLogs = [
            "",
            "Candidate Sandhiya Purusothaman submitted application & resume. Automated skill score: 96% match.",
            "Recruiter marked candidate as 'Screened'. Sent technical quiz assessment invitation.",
            "Candidate passed technical challenge! Technical interview scheduled with Engineering Lead.",
            "Candidate cleared technical panel. Congratulations! Offer letter generated."
          ];

          if (statusEl) statusEl.textContent = stageNames[currentStage];
          if (logEl) logEl.textContent = `[PIPELINE STATUS] ${stageLogs[currentStage]}`;
        }

        if (btnAdvance) {
          btnAdvance.addEventListener('click', () => {
            if (currentStage < 4) {
              currentStage++;
              updatePipeline();
            } else {
              if (logEl) logEl.textContent = "[PIPELINE STATUS] Candidate has reached final stage (Offer Extended). Click 'Reset' to restart test.";
            }
          });
        }

        if (btnReset) {
          btnReset.addEventListener('click', () => {
            currentStage = 1;
            updatePipeline();
          });
        }
      }
    }
  };

  function openDemoModal(projectKey) {
    const config = demoTemplates[projectKey];
    if (!config) return;

    demoTitle.textContent = config.title;
    demoContent.innerHTML = config.render();
    if (config.init) config.init();

    demoModal.classList.add('open');
    demoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    demoClose.focus();
  }

  function closeDemoModal() {
    demoModal.classList.remove('open');
    demoModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  demoTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const projectKey = btn.getAttribute('data-project');
      openDemoModal(projectKey);
    });
  });

  if (demoClose) demoClose.addEventListener('click', closeDemoModal);

  if (demoModal) {
    demoModal.addEventListener('click', (e) => {
      if (e.target === demoModal) closeDemoModal();
    });
  }


  // ============================================================================
  // 7. RESEARCH PAPER SYNOPSIS MODAL
  // ============================================================================
  const paperModal = document.getElementById('paper-modal');
  const paperModalTitle = document.getElementById('paper-modal-title');
  const paperModalBadge = document.getElementById('paper-modal-badge');
  const paperModalContent = document.getElementById('paper-modal-content');
  const paperModalClose = document.getElementById('paper-close');
  const paperModalButtons = document.querySelectorAll('.paper-modal-btn');

  const paperDetails = {
    ncaci: {
      badge: "NCACI-26 • NATIONAL CONFERENCE PRESENTATION",
      title: "Adaptive Interfaces in HCI",
      html: `
        <div style="background:#07090f; border:1px solid #172233; border-radius:8px; padding:1.25rem; margin-bottom:1.5rem;">
          <div style="font-size:0.875rem; color:#8ba0b5; margin-bottom:0.5rem;">
            <strong style="color:#f1f5f9;">Conference:</strong> National Conference on Advances in Computing and Informatics (NCACI-26)
          </div>
          <div style="font-size:0.875rem; color:#8ba0b5; margin-bottom:0.5rem;">
            <strong style="color:#f1f5f9;">Author:</strong> Sandhiya Purusothaman
          </div>
          <div style="font-size:0.875rem; color:#8ba0b5;">
            <strong style="color:#f1f5f9;">Research Focus:</strong> Human-Computer Interaction (HCI), Adaptive User Interfaces, Responsive UI Systems
          </div>
        </div>

        <h4 style="color:#00f0ff; margin-top:1rem;">1. Research Context &amp; Objective</h4>
        <p>Investigates the design, implementation, and evaluation of adaptive user interfaces in Human-Computer Interaction (HCI). Examines how digital interfaces can dynamically adapt their layout, content density, and interaction mechanisms based on user behavior and context.</p>

        <h4 style="color:#00f0ff; margin-top:1rem;">2. Core Contributions</h4>
        <ul style="list-style:disc; padding-left:1.25rem; margin-top:0.5rem; line-height:1.6;">
          <li>Analyzed adaptive UI paradigms for improving task completion speed and minimizing user interaction friction.</li>
          <li>Explored user-centric responsive workflows that streamline navigation across complex software interfaces.</li>
          <li>Presented research findings at NCACI-26 to academic and industry peers.</li>
        </ul>
      `
    },

    mriet: {
      badge: "MRIET 2026 • CONFERENCE PRESENTATION",
      title: "Evaluation of Neural Networks for Predictive Data Analysis",
      html: `
        <div style="background:#07090f; border:1px solid #172233; border-radius:8px; padding:1.25rem; margin-bottom:1.5rem;">
          <div style="font-size:0.875rem; color:#8ba0b5; margin-bottom:0.5rem;">
            <strong style="color:#f1f5f9;">Conference:</strong> Malla Reddy Institute of Engineering &amp; Technology Conference (MRIET 2026)
          </div>
          <div style="font-size:0.875rem; color:#8ba0b5; margin-bottom:0.5rem;">
            <strong style="color:#f1f5f9;">Author:</strong> Sandhiya Purusothaman
          </div>
          <div style="font-size:0.875rem; color:#8ba0b5;">
            <strong style="color:#f1f5f9;">Research Focus:</strong> Neural Networks, Predictive Data Analysis, Machine Learning Model Evaluation
          </div>
        </div>

        <h4 style="color:#b6ff3b; margin-top:1rem;">1. Research Context &amp; Objective</h4>
        <p>Focuses on the comparative evaluation and benchmarking of neural network architectures for predictive data analysis. Analyzes data preprocessing techniques, feature selection strategies, and predictive performance across structured datasets.</p>

        <h4 style="color:#b6ff3b; margin-top:1rem;">2. Empirical Findings &amp; Methodology</h4>
        <ul style="list-style:disc; padding-left:1.25rem; margin-top:0.5rem; line-height:1.6;">
          <li>Evaluated model training accuracy, convergence speed, and generalization capacity using Python ML libraries (Pandas, NumPy, Scikit-learn).</li>
          <li>Assessed neural network efficacy compared with standard regression benchmarks for predictive modeling.</li>
          <li>Presented research insights at the MRIET 2026 conference.</li>
        </ul>
      `
    }
  };

  function openPaperModal(paperKey) {
    const paper = paperDetails[paperKey];
    if (!paper) return;

    paperModalBadge.textContent = paper.badge;
    paperModalTitle.textContent = paper.title;
    paperModalContent.innerHTML = paper.html;

    paperModal.classList.add('open');
    paperModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    paperModalClose.focus();
  }

  function closePaperModal() {
    paperModal.classList.remove('open');
    paperModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  paperModalButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const paperKey = btn.getAttribute('data-paper');
      openPaperModal(paperKey);
    });
  });

  if (paperModalClose) paperModalClose.addEventListener('click', closePaperModal);

  if (paperModal) {
    paperModal.addEventListener('click', (e) => {
      if (e.target === paperModal) closePaperModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (demoModal && demoModal.classList.contains('open')) closeDemoModal();
      if (paperModal && paperModal.classList.contains('open')) closePaperModal();
    }
  });


  // ============================================================================
  // 8. CONTACT FORM VALIDATION & CLIPBOARD UTILITY
  // ============================================================================
  const contactForm = document.getElementById('portfolio-contact-form');
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-label');
  const emailTextEl = document.getElementById('email-text');
  const formStatus = document.getElementById('form-status');

  // Copy email
  if (copyBtn && emailTextEl) {
    copyBtn.addEventListener('click', async () => {
      const email = emailTextEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        copyLabel.textContent = "Copied!";
        copyBtn.style.borderColor = "var(--neon-cyan)";
        copyBtn.style.color = "var(--neon-cyan)";
        
        setTimeout(() => {
          copyLabel.textContent = "Copy";
          copyBtn.style.borderColor = "";
          copyBtn.style.color = "";
        }, 2200);
      } catch (err) {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        copyLabel.textContent = "Copied!";
        setTimeout(() => { copyLabel.textContent = "Copy"; }, 2200);
      }
    });
  }

  // Contact form validation + mailto handoff (static GitHub Pages site has no server backend)
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const nameInput = document.getElementById('sender-name');
      const emailInput = document.getElementById('sender-email');
      const subjectInput = document.getElementById('sender-subject');
      const messageInput = document.getElementById('sender-message');

      document.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('has-error'));
      formStatus.className = 'form-status-banner';
      formStatus.textContent = '';

      if (!nameInput.value.trim()) {
        nameInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailInput.value.trim())) {
        emailInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      if (messageInput.value.trim().length < 10) {
        messageInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      if (!isValid) {
        formStatus.classList.add('error');
        formStatus.textContent = "Please correct the highlighted errors before submitting.";
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      const subjectLine = (subjectInput && subjectInput.value.trim())
        ? subjectInput.value.trim()
        : `Portfolio Inquiry from ${senderName}`;
      const bodyText = `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${messageInput.value.trim()}`;

      const mailtoUrl = `mailto:sandhiyadavamani13@gmail.com?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailtoUrl;

      formStatus.className = 'form-status-banner success';
      formStatus.textContent = '';
      const strongEl = document.createElement('strong');
      strongEl.textContent = `Ready to send, ${senderName}!`;
      formStatus.appendChild(strongEl);
      formStatus.appendChild(document.createTextNode(' Your email client should open to send directly to '));
      const emailLink = document.createElement('a');
      emailLink.href = 'mailto:sandhiyadavamani13@gmail.com';
      emailLink.textContent = 'sandhiyadavamani13@gmail.com';
      emailLink.style.color = 'var(--neon-cyan)';
      emailLink.style.textDecoration = 'underline';
      formStatus.appendChild(emailLink);
      formStatus.appendChild(document.createTextNode('.'));
    });
  }

});
