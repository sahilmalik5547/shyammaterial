const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector(".site-header");
const loader = document.getElementById("pageLoader");
const scrollProgress = document.getElementById("scrollProgress");
const cursorGlow = document.getElementById("cursorGlow");

window.addEventListener("load", () => {
  window.setTimeout(() => loader.classList.add("is-hidden"), 700);
});

function updateScrollState() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;

  if (header) {
    header.classList.toggle("is-scrolled", window.scrollY > Math.max(window.innerHeight * 0.55, 180));
  }
}

window.addEventListener("scroll", updateScrollState);
updateScrollState();

if (!prefersReducedMotion) {
  window.addEventListener("mousemove", (event) => {
    cursorGlow.style.opacity = "1";
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });
}

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = contactForm.querySelector("button");
    const original = button.textContent;
    button.textContent = "Inquiry Sent";
    button.disabled = true;

    window.setTimeout(() => {
      button.textContent = original;
      button.disabled = false;
      contactForm.reset();
    }, 1800);
  });
}

function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!("IntersectionObserver" in window)) {
    counters.forEach((counter) => {
      counter.textContent = `${counter.dataset.count}+`;
    });
    return;
  }

  const animateCounter = (element) => {
    const target = Number(element.dataset.count);
    const duration = 1800;
    const startTime = performance.now();

    const tick = (timestamp) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const current = Math.floor(progress * target);
      element.textContent = `${current}+`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = `${target}+`;
      }
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function initParallax() {
  const elements = document.querySelectorAll(".parallax");

  if (prefersReducedMotion || elements.length === 0) {
    return;
  }

  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    elements.forEach((element) => {
      const speed = Number(element.dataset.speed || 0.1);
      element.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
    });
  });
}

function initGsap() {
  if (typeof gsap === "undefined") {
    document.querySelectorAll(".reveal").forEach((element) => {
      element.style.opacity = "1";
      element.style.transform = "translateY(0)";
    });
    return;
  }

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  const hasScrollTrigger = typeof ScrollTrigger !== "undefined";

  gsap.to(".ambient--one", {
    y: -35,
    x: 20,
    duration: 7,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(".ambient--two", {
    y: 30,
    x: -15,
    duration: 9,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(".ambient--three", {
    y: -18,
    duration: 8,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  document.querySelectorAll(".reveal").forEach((element) => {
    const animationConfig = {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
    };

    if (hasScrollTrigger) {
      animationConfig.scrollTrigger = {
        trigger: element,
        start: "top 86%",
      };
    }

    gsap.to(element, animationConfig);
  });

  gsap.from(".material-card", {
    y: 50,
    opacity: 0,
    duration: 1.1,
    stagger: 0.12,
    ease: "power3.out",
    delay: 0.4,
  });

  gsap.from(".warehouse-panel", {
    y: 40,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    delay: 0.7,
  });
}

function initThreeScene() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || typeof THREE === "undefined") {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 14;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const group = new THREE.Group();
  scene.add(group);

  const material = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.35,
    roughness: 0.25,
  });

  const slateMaterial = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.4,
    roughness: 0.3,
  });

  const geometryList = [
    new THREE.BoxGeometry(1.4, 1.4, 1.4),
    new THREE.TorusGeometry(0.8, 0.26, 16, 60),
    new THREE.CylinderGeometry(0.5, 0.5, 2.6, 32),
    new THREE.OctahedronGeometry(1),
  ];

  geometryList.forEach((geometry, index) => {
    const mesh = new THREE.Mesh(geometry, index % 2 === 0 ? material : slateMaterial);
    mesh.position.set((index - 1.5) * 2.8, index % 2 === 0 ? 1.2 : -1.2, -index * 0.6);
    mesh.rotation.set(index * 0.3, index * 0.4, 0);
    group.add(mesh);
  });

  const pointsGeometry = new THREE.BufferGeometry();
  const pointsCount = 180;
  const positions = new Float32Array(pointsCount * 3);

  for (let i = 0; i < pointsCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 28;
    positions[i + 1] = (Math.random() - 0.5) * 16;
    positions[i + 2] = (Math.random() - 0.5) * 14;
  }

  pointsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const points = new THREE.Points(
    pointsGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.06,
      transparent: true,
      opacity: 0.65,
    })
  );
  scene.add(points);

  const light = new THREE.PointLight(0xffffff, 1.3);
  light.position.set(8, 8, 10);
  scene.add(light);

  const amberLight = new THREE.PointLight(0xf59e0b, 1.2);
  amberLight.position.set(-7, -3, 9);
  scene.add(amberLight);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  let pointerX = 0;
  let pointerY = 0;

  if (!prefersReducedMotion) {
    window.addEventListener("mousemove", (event) => {
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(event.clientY / window.innerHeight) * 2 + 1;
    });
  }

  const animate = () => {
    requestAnimationFrame(animate);

    group.rotation.y += 0.0025;
    group.rotation.x += 0.0015;
    group.position.x += (pointerX * 0.8 - group.position.x) * 0.04;
    group.position.y += (pointerY * 0.6 - group.position.y) * 0.04;
    points.rotation.y += 0.0008;
    renderer.render(scene, camera);
  };

  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

initCounters();
initParallax();
initGsap();
initThreeScene();
