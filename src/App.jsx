import { useState, useEffect, useRef } from "react";
import * as THREE from "three";

const palette = {
  bg: "#FBF8F3",
  paper: "#FFFFFF",
  pearl: "#F5EBD9",
  ink: "#1A1717",
  gold: "#B89B5E",
  goldDeep: "#8B7340",
  goldGlow: "#E8D5A8",
  steel: "#5A7A9E",
  steelLight: "#E6EDF4",
  sage: "#7A8F71",
  sageLight: "#EDF1E8",
  rose: "#C49A8E",
  roseLight: "#F4EBE6",
  charcoal: "#3A3530",
  mid: "#8A827A",
};

// ---------- 3D SCENE ----------
function ThreeScene({ scrollProgress }) {
  const mountRef = useRef();
  const sceneRef = useRef({});

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const gemGeo = new THREE.IcosahedronGeometry(1.4, 0);
    const gemMat = new THREE.MeshStandardMaterial({ color: 0xc9a96e, metalness: 0.75, roughness: 0.22, flatShading: true });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    scene.add(gem);

    const edges = new THREE.EdgesGeometry(gemGeo);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xfaf3e0, transparent: true, opacity: 0.5 });
    gem.add(new THREE.LineSegments(edges, wireMat));

    const satGeo = new THREE.OctahedronGeometry(0.4, 0);
    const satMat = new THREE.MeshStandardMaterial({ color: 0xe8d5a8, metalness: 0.6, roughness: 0.3, flatShading: true });
    const satellite = new THREE.Mesh(satGeo, satMat);
    scene.add(satellite);

    const ringGeo = new THREE.TorusGeometry(0.6, 0.04, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xb89b5e, metalness: 0.85, roughness: 0.18 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(-3, 1, -1);
    scene.add(ring);

    const particles = [];
    const pearlGeo = new THREE.SphereGeometry(0.05, 12, 12);
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xb89b5e, metalness: 0.85, roughness: 0.15, emissive: 0x8b7340, emissiveIntensity: 0.15 });
    for (let i = 0; i < 22; i++) {
      const p = new THREE.Mesh(pearlGeo, pearlMat);
      p.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 3 - 1.5);
      p.userData = { baseX: p.position.x, baseY: p.position.y, speed: 0.2 + Math.random() * 0.5, offset: Math.random() * Math.PI * 2, amp: 0.2 + Math.random() * 0.5 };
      scene.add(p);
      particles.push(p);
    }

    scene.add(new THREE.HemisphereLight(0xfff4e0, 0xe0e6ec, 0.7));
    const keyLight = new THREE.DirectionalLight(0xfff0d6, 1.4); keyLight.position.set(3, 4, 5); scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xb8c8e0, 0.5); fillLight.position.set(-4, -2, 3); scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6); rimLight.position.set(0, -3, -5); scene.add(rimLight);

    sceneRef.current = { scene, camera, renderer, gem, satellite, ring, particles };

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    let frameId;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      gem.rotation.x = t * 0.12; gem.rotation.y = t * 0.16;
      satellite.rotation.x = t * 0.4; satellite.rotation.z = t * 0.3;
      ring.rotation.x = t * 0.25; ring.rotation.y = t * 0.4;
      particles.forEach(p => {
        p.position.y = p.userData.baseY + Math.sin(t * p.userData.speed + p.userData.offset) * p.userData.amp;
        p.position.x = p.userData.baseX + Math.cos(t * p.userData.speed * 0.7 + p.userData.offset) * p.userData.amp * 0.5;
        p.rotation.y = t * 0.4;
      });
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const { gem, satellite, ring, camera } = sceneRef.current;
    if (!gem || !satellite || !ring || !camera) return;
    const p = scrollProgress;
    gem.position.x = Math.sin(p * Math.PI * 1.8) * 2.8;
    gem.position.y = -p * 1.5 + 0.5;
    const s = 1 - Math.abs(Math.sin(p * Math.PI * 0.9)) * 0.25;
    gem.scale.set(s, s, s);
    satellite.position.x = -Math.sin(p * Math.PI * 2.2) * 3.2;
    satellite.position.y = -p * 1.8 + 1;
    ring.position.x = Math.cos(p * Math.PI * 1.5) * 2.5;
    ring.position.y = Math.sin(p * Math.PI * 2.5) * 1.5 + 0.5;
    camera.position.z = 6 - Math.sin(p * Math.PI) * 0.8;
    camera.position.x = -gem.position.x * 0.08;
  }, [scrollProgress]);

  return <div ref={mountRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

// ---------- ANIMATED COUNTER ----------
function Counter({ to, suffix = "", duration = 1400, prefix = "" }) {
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) setStarted(true); }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [started, to, duration]);

  return <span ref={ref}>{prefix}{value}{suffix}</span>;
}

function Reveal({ children, delay = 0, style = {} }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(40px)",
      transition: `opacity 0.9s ease ${delay}s, transform 0.9s cubic-bezier(.16,.84,.44,1) ${delay}s`,
      ...style,
    }}>{children}</div>
  );
}

function MagneticButton({ children, ...props }) {
  const ref = useRef();
  const [t, setT] = useState({ x: 0, y: 0 });
  return (
    <a {...props}
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        setT({ x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.25 });
      }}
      onMouseLeave={() => setT({ x: 0, y: 0 })}
      style={{ ...props.style, transform: `translate(${t.x}px, ${t.y}px)`, transition: "transform 0.25s cubic-bezier(.16,.84,.44,1)" }}>
      {children}
    </a>
  );
}

// ---------- DATA ----------
const TIMELINE = [
  { year: "2024", month: "Jan — May", title: "Lucid Motors", role: "Intern · Order Operations", location: "Riyadh", color: palette.rose },
  { year: "2024 — 2026", month: "Nov", title: "Maaden", role: "SRM Specialist", location: "Jubail · 2,000+ Suppliers", color: palette.steel },
  { year: "2026", month: "Present", title: "Maaden Rolling Co.", role: "Business Analyst · Business Performance", location: "Operations · Supply Chain · Sales", color: palette.gold, current: true },
];

// Current role — expanded scope
const NOW_BENTO = [
  { size: "large", title: "Enterprise KPI Framework", body: "I architect and govern the KPI structure that translates strategic priorities into operational performance measurement across Operations, Supply Chain, and Sales — the three commercial functions anchoring Maaden Rolling Company. Every metric leadership tracks ties back to a definition I've validated and aligned to a real business objective.", color: palette.gold, bg: palette.pearl, icon: "◈" },
  { size: "medium", title: "Executive Dashboard Governance", body: "Own the Power BI environment leadership uses to run the business in real time — from design through data integrity.", color: palette.steel, bg: palette.steelLight, icon: "⬡" },
  { size: "medium", title: "Performance Variance Analysis", body: "Diagnose the gap between plan and actual, identify root causes, recommend corrective action — before issues reach the executive committee.", color: palette.sage, bg: palette.sageLight, icon: "◎" },
  { size: "small", title: "Weekly Executive Reporting", body: "Author the cadence reports that anchor leadership reviews.", color: palette.rose, bg: palette.roseLight, icon: "◇" },
  { size: "small", title: "Strategic Initiative Tracking", body: "Monitor priority initiatives; flag delivery risk early.", color: palette.gold, bg: palette.pearl, icon: "⌬" },
  { size: "small", title: "Cross-Functional Alignment", body: "Focal point across operations, finance, and leadership.", color: palette.steel, bg: palette.steelLight, icon: "⊞" },
  { size: "small", title: "Continuous Improvement", body: "Identify process gaps and drive corrective action across functions.", color: palette.sage, bg: palette.sageLight, icon: "◆" },
];

// Prior SRM role — ALL deliveries from CV
const SRM_FLAGSHIP = [
  {
    tag: "Flagship Delivery",
    title: "SAP Ariba Enterprise Integration",
    subtitle: "Led end-to-end from the business side",
    body: "Defined and aligned supplier relationship management requirements with SAP Ariba capabilities. Owned configuration alignment, process compatibility, and stakeholder coordination from requirements gathering through go-live. The integration now governs every supplier-facing workflow at Maaden.",
    color: palette.gold,
  },
  {
    tag: "Flagship Delivery",
    title: "Oracle RPA — Supplier Registration",
    subtitle: "Eliminated the manual workflow",
    body: "Led the implementation of robotic process automation inside Oracle to automate supplier registration end-to-end. Compressed the review-and-registration cycle to a single business day per supplier — and registered over 2,000 suppliers in the first year under the new system.",
    color: palette.steel,
  },
];

const SRM_SUPPORTING = [
  { tag: "Performance Governance", title: "SRM KPI Framework", body: "Defined, calculated, and monitored the KPIs governing the SRM function — ensuring data accuracy, consistency, and alignment with departmental objectives.", color: palette.sage },
  { tag: "Reporting Infrastructure", title: "Power BI Performance Dashboards", body: "Built and maintained the dashboards tracking employee KPIs, workload distribution, turnaround times, and performance effectiveness.", color: palette.rose },
  { tag: "Operational Reporting", title: "Registration Performance Reports", body: "Developed and maintained reports monitoring registration volumes, processing time, bottlenecks, and compliance metrics.", color: palette.goldDeep },
  { tag: "Executive Cadence", title: "Weekly Management Reports", body: "Designed and delivered weekly reports highlighting SRM performance, supplier onboarding status, key trends, and action items for leadership review.", color: palette.steel },
  { tag: "Process Architecture", title: "As-Is → To-Be Process Design", body: "Mapped current-state and future-state workflows with technical and business teams; translated design into automation implementation.", color: palette.gold },
  { tag: "Operational Excellence", title: "Continuous Improvement", body: "Identified process gaps, surfaced operational insights, and drove corrective action recommendations across the function.", color: palette.sage },
  { tag: "Enablement", title: "Supplier Training Programs", body: "Delivered training sessions for suppliers on registration processes, system usage, and compliance requirements.", color: palette.rose },
  { tag: "Enablement", title: "Internal Maaden Training", body: "Delivered internal training for Maaden employees on SRM-related systems, reporting tools, and operational procedures.", color: palette.goldDeep },
  { tag: "Stakeholder Management", title: "Cross-Functional Focal Point", body: "Acted as the focal point between SRM, internal departments, and external stakeholders on registration, performance tracking, and reporting requirements.", color: palette.steel },
];

const SKILL_GROUPS = [
  { label: "Performance & Analytics", items: ["Power BI", "Tableau", "KPI Architecture", "Data Modeling", "Data Quality Validation", "Forecasting"] },
  { label: "Enterprise Systems", items: ["SAP Ariba", "SAP ERP", "Oracle", "Salesforce"] },
  { label: "Automation & Method", items: ["RPA Enablement", "Process Mapping", "Agile Delivery", "Python"] },
];

const MARQUEE = ["Business Performance", "Enterprise KPI Architecture", "SAP Ariba", "Oracle RPA", "Executive Reporting", "Power BI", "Variance Analysis", "Process Automation", "Stakeholder Alignment", "Strategic Execution"];

// ---------- MAIN ----------
export default function Portfolio() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
      setScrollY(window.scrollY);
    };
    const onMouse = (e) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener("scroll", onScroll);
    window.addEventListener("mousemove", onMouse);
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("mousemove", onMouse); };
  }, []);

  const eyebrow = (text, color = palette.goldDeep) => (
    <div style={{ fontSize: 10, letterSpacing: 5, color, textTransform: "uppercase", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{text}</div>
  );

  const cardGlass = (extra = {}) => ({
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderRadius: 24,
    border: "1px solid rgba(184,155,94,0.2)",
    boxShadow: "0 10px 40px rgba(0,0,0,0.05)",
    ...extra,
  });

  return (
    <div style={{ background: palette.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: palette.ink, overflowX: "hidden", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,700;1,9..144,400;1,9..144,500&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: ${palette.bg}; }
        @keyframes pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.4); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes marqueeScroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 0; }
        ::selection { background: ${palette.gold}33; }
      `}</style>

      <ThreeScene scrollProgress={scrollProgress} />

      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1, opacity: 0.4, mixBlendMode: "multiply", background: "radial-gradient(circle at 20% 30%, transparent 0%, rgba(184,155,94,0.06) 80%), radial-gradient(circle at 80% 70%, transparent 0%, rgba(122,143,113,0.04) 70%)" }} />

      <div style={{ position: "fixed", pointerEvents: "none", zIndex: 9999, width: 28, height: 28, borderRadius: "50%", background: `radial-gradient(circle, ${palette.goldGlow}aa, transparent 70%)`, left: cursor.x - 14, top: cursor.y - 14, transition: "left 0.1s, top 0.1s", mixBlendMode: "multiply" }} />

      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 2, zIndex: 100, background: "rgba(184,155,94,0.1)" }}>
        <div style={{ height: "100%", width: `${scrollProgress * 100}%`, background: `linear-gradient(90deg, ${palette.goldGlow}, ${palette.gold}, ${palette.goldDeep})`, transition: "width 0.1s linear" }} />
      </div>

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px clamp(20px, 5vw, 64px)", background: scrollY > 80 ? "rgba(251,248,243,0.85)" : "transparent", backdropFilter: scrollY > 80 ? "blur(24px)" : "none", borderBottom: scrollY > 80 ? `1px solid ${palette.gold}22` : "none", transition: "all 0.45s ease" }}>
        <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 500, fontSize: 22, color: palette.ink, fontStyle: "italic" }}>
          Dalal Albaijan<span style={{ color: palette.gold, marginLeft: 4 }}>·</span>
        </div>
        <MagneticButton href="mailto:Daalbaijan@outlook.com" style={{ padding: "11px 26px", borderRadius: 40, background: palette.ink, color: palette.bg, textDecoration: "none", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", display: "inline-block" }}>
          Get in Touch
        </MagneticButton>
      </nav>

      {/* ============ HERO ============ */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", padding: "140px clamp(20px, 8vw, 100px) 100px", position: "relative", zIndex: 2 }}>
        <div style={{ maxWidth: 920 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 40, opacity: 0, animation: "fadeUp 0.9s ease 0.1s forwards" }}>
            <div style={{ width: 32, height: 1, background: palette.gold }} />
            <span style={{ fontSize: 11, letterSpacing: 4, color: palette.goldDeep, textTransform: "uppercase", fontWeight: 600 }}>
              Maaden Rolling Company · Business Performance · 2026
            </span>
          </div>

          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(56px, 11vw, 132px)", fontWeight: 400, lineHeight: 0.95, color: palette.ink, letterSpacing: "-0.04em", marginBottom: 12, opacity: 0, animation: "fadeUp 1s ease 0.25s forwards" }}>
            Dalal
          </h1>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(56px, 11vw, 132px)", fontWeight: 500, fontStyle: "italic", lineHeight: 0.95, color: palette.gold, letterSpacing: "-0.04em", marginBottom: 48, opacity: 0, animation: "fadeUp 1.1s ease 0.4s forwards" }}>
            Albaijan.
          </h1>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 30, opacity: 0, animation: "fadeUp 1.1s ease 0.6s forwards", flexWrap: "wrap" }}>
            <div style={{ width: 48, height: 1.5, background: palette.ink, marginTop: 14, flexShrink: 0 }} />
            <p style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(18px, 2vw, 24px)", fontWeight: 400, lineHeight: 1.55, color: palette.charcoal, maxWidth: 660 }}>
              <em style={{ color: palette.gold, fontWeight: 500 }}>Business Analyst</em>, Business Performance — Maaden Rolling Company. I architect the KPI frameworks and executive dashboards spanning Operations, Supply Chain, and Sales. Previously SRM Specialist at Maaden, where I led the SAP Ariba integration and Oracle RPA rollout — onboarding 2,000+ suppliers and cutting registration to a one-day cycle.
            </p>
          </div>

          <div style={{ marginTop: 70, display: "flex", gap: 14, flexWrap: "wrap", opacity: 0, animation: "fadeUp 1.1s ease 0.85s forwards" }}>
            <MagneticButton href="#trajectory" onClick={(e) => { e.preventDefault(); document.getElementById("trajectory")?.scrollIntoView({ behavior: "smooth" }); }} style={{ padding: "17px 38px", borderRadius: 50, background: palette.ink, color: palette.bg, textDecoration: "none", fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", boxShadow: "0 12px 36px rgba(26,23,23,0.18)", display: "inline-block" }}>
              View Portfolio ↓
            </MagneticButton>
            <MagneticButton href="https://linkedin.com/in/dalal-albaijan" target="_blank" rel="noreferrer" style={{ padding: "17px 38px", borderRadius: 50, background: "rgba(255,255,255,0.6)", color: palette.ink, textDecoration: "none", fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", backdropFilter: "blur(12px)", border: `1px solid ${palette.gold}33`, display: "inline-block" }}>
              LinkedIn ↗
            </MagneticButton>
          </div>
        </div>

        <svg style={{ position: "absolute", right: "5%", top: "30%", width: 160, height: 160, opacity: 0.25, animation: "spin 30s linear infinite" }} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke={palette.gold} strokeWidth="0.5" strokeDasharray="2 2" />
          <circle cx="50" cy="50" r="35" fill="none" stroke={palette.gold} strokeWidth="0.5" />
          <polygon points="50,15 80,35 80,65 50,85 20,65 20,35" fill="none" stroke={palette.goldDeep} strokeWidth="0.5" />
        </svg>

        <div style={{ position: "absolute", bottom: 50, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, animation: "float 2.5s ease-in-out infinite", opacity: 0.6 }}>
          <span style={{ fontSize: 9, letterSpacing: 4, color: palette.goldDeep, textTransform: "uppercase", fontWeight: 600 }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: `linear-gradient(180deg, ${palette.gold}, transparent)` }} />
        </div>
      </section>

      {/* ============ STATS BAR ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "60px clamp(20px, 6vw, 80px)", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ ...cardGlass(), padding: "44px clamp(24px, 5vw, 60px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 32 }}>
            {[
              { value: <Counter to={2000} suffix="+" />, label: "Suppliers Onboarded · 12 Months" },
              { value: <Counter to={1} suffix=" Day" />, label: "Registration Cycle · Post-RPA" },
              { value: <Counter to={2} />, label: "Enterprise Systems · End-to-End" },
              { value: <Counter to={3} />, label: "Departments in Current Scope" },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 500, color: palette.gold, lineHeight: 1, marginBottom: 12, letterSpacing: "-0.04em" }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 10, letterSpacing: 2.5, color: palette.charcoal, textTransform: "uppercase", fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ============ TIMELINE ============ */}
      <section id="trajectory" style={{ position: "relative", zIndex: 2, padding: "80px clamp(20px, 6vw, 80px)", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          {eyebrow("Career Trajectory")}
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(40px, 7vw, 84px)", fontWeight: 400, color: palette.ink, lineHeight: 1, letterSpacing: "-0.03em", marginTop: 16 }}>
            Three roles. <em style={{ color: palette.gold, fontWeight: 500 }}>One trajectory.</em>
          </h2>
        </div>

        <Reveal>
          <div style={{ ...cardGlass(), padding: "60px clamp(24px, 5vw, 60px) 50px", position: "relative" }}>
            <svg style={{ position: "absolute", left: "8%", right: "8%", top: 100, height: 2, width: "84%" }} viewBox="0 0 100 1" preserveAspectRatio="none">
              <line x1="0" y1="0.5" x2="100" y2="0.5" stroke={`${palette.gold}55`} strokeWidth="0.3" strokeDasharray="2 1.5" />
            </svg>

            <div style={{ display: "grid", gridTemplateColumns: `repeat(${TIMELINE.length}, 1fr)`, gap: 20, position: "relative" }}>
              {TIMELINE.map((t, i) => (
                <Reveal key={i} delay={i * 0.15}>
                  <div style={{ textAlign: "center", position: "relative" }}>
                    <div style={{ width: 24, height: 24, margin: "0 auto 24px", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {t.current && <div style={{ position: "absolute", inset: -8, borderRadius: "50%", background: t.color, opacity: 0.3, animation: "pulse 1.8s ease-in-out infinite" }} />}
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: t.color, border: "3px solid #fff", boxShadow: `0 0 0 1px ${t.color}, 0 4px 14px ${t.color}55`, position: "relative", zIndex: 2 }} />
                    </div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 14, color: t.color, fontWeight: 500, marginBottom: 6 }}>
                      {t.month} {t.year}
                    </div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, color: palette.ink, fontWeight: 500, marginBottom: 6, letterSpacing: "-0.01em" }}>
                      {t.title}
                    </div>
                    <div style={{ fontSize: 12, color: palette.charcoal, lineHeight: 1.5, marginBottom: 4 }}>{t.role}</div>
                    <div style={{ fontSize: 10, letterSpacing: 1.5, color: palette.mid, textTransform: "uppercase", fontWeight: 600 }}>{t.location}</div>
                    {t.current && (
                      <div style={{ marginTop: 10, display: "inline-block", padding: "4px 10px", borderRadius: 20, background: t.color, color: "#fff", fontSize: 9, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
                        Current
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ CURRENT ROLE ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "80px clamp(20px, 6vw, 80px)", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ ...cardGlass({ background: `linear-gradient(135deg, rgba(255,255,255,0.96) 50%, ${palette.pearl}cc)`, border: `1.5px solid ${palette.gold}66`, boxShadow: `0 20px 80px ${palette.gold}30` }), padding: "clamp(40px, 6vw, 80px)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -20, bottom: -60, fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 280, color: palette.gold, opacity: 0.07, fontWeight: 500, lineHeight: 1, pointerEvents: "none", letterSpacing: "-0.05em" }}>26</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "clamp(30px, 4vw, 60px)", alignItems: "start", position: "relative", zIndex: 2 }} className="now-grid">
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 30, background: palette.gold, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 24, boxShadow: `0 6px 20px ${palette.gold}55` }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff", animation: "pulse 1.6s ease-in-out infinite" }} />
                  Current Mandate
                </div>
                <div style={{ fontSize: 11, letterSpacing: 3, color: palette.goldDeep, textTransform: "uppercase", marginBottom: 14, fontWeight: 700 }}>
                  2026 · Maaden
                </div>
                <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(32px, 4.5vw, 56px)", fontWeight: 500, color: palette.ink, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
                  Business <em style={{ color: palette.gold }}>Analyst.</em>
                </h3>
                <div style={{ marginTop: 16, fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 17, color: palette.charcoal }}>
                  Business Performance · Maaden Rolling Company
                </div>
              </div>
              <div>
                <p style={{ fontSize: 17, lineHeight: 1.85, color: palette.charcoal, marginBottom: 22 }}>
                  Performance management for Maaden Rolling Company — across Operations, Supply Chain, and Sales. I translate strategic priorities into KPI architecture, deliver the executive reporting cadence that anchors leadership decisions, and own the dashboards leadership uses to monitor the business in real time.
                </p>
                <p style={{ fontSize: 17, lineHeight: 1.85, color: palette.charcoal }}>
                  The remit is broader than supplier management — enterprise scope, faster cadence, and embedded directly in the strategy execution loop. Performance signals reach me before they reach the executive committee.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ CURRENT SCOPE — BENTO ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "20px clamp(20px, 6vw, 80px) 80px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            {eyebrow("Mandate Scope · Business Performance")}
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 400, color: palette.ink, marginTop: 14, letterSpacing: "-0.02em" }}>
              Where my work <em style={{ color: palette.gold, fontWeight: 500 }}>lives.</em>
            </h3>
          </div>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridAutoRows: "minmax(180px, auto)", gap: 16 }} className="bento-grid">
          {NOW_BENTO.map((item, i) => (
            <Reveal key={i} delay={i * 0.06} style={{ gridColumn: item.size === "large" ? "span 2" : item.size === "medium" ? "span 2" : "span 1", gridRow: item.size === "large" ? "span 2" : "span 1" }}>
              <div style={{ ...cardGlass({ background: `linear-gradient(135deg, rgba(255,255,255,0.95), ${item.bg}cc)`, border: `1px solid ${item.color}33` }), padding: item.size === "large" ? "32px 36px" : "24px 26px", height: "100%", position: "relative", overflow: "hidden", cursor: "default", transition: "transform 0.3s ease, box-shadow 0.3s" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${item.color}25`; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 40px rgba(0,0,0,0.05)"; }}>
                <div style={{ fontSize: item.size === "large" ? 36 : 24, color: item.color, marginBottom: 12 }}>{item.icon}</div>
                <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: item.size === "large" ? 24 : item.size === "medium" ? 18 : 16, fontWeight: 500, color: palette.ink, marginBottom: 10, letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: item.size === "large" ? 14.5 : 13, color: palette.charcoal, lineHeight: 1.65 }}>
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ PRIOR ROLE — INTRO ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "100px clamp(20px, 6vw, 80px) 60px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            {eyebrow("Prior Role · Maaden · 1+ Years", palette.steel)}
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(40px, 7vw, 84px)", fontWeight: 400, color: palette.ink, lineHeight: 1, letterSpacing: "-0.03em", marginTop: 16 }}>
              SRM <em style={{ color: palette.steel, fontWeight: 500 }}>Specialist.</em>
            </h2>
          </div>
        </Reveal>

        <Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(24px, 4vw, 60px)", alignItems: "stretch" }} className="prev-grid">
            <div style={{ ...cardGlass({ background: `linear-gradient(135deg, ${palette.steelLight}88, rgba(255,255,255,0.9))`, border: `1px solid ${palette.steel}33` }), padding: "clamp(36px, 4vw, 56px)", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 20, left: 30, fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 120, color: palette.steel, opacity: 0.18, lineHeight: 1, fontWeight: 500 }}>"</div>
              <p style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: "clamp(20px, 2.4vw, 28px)", lineHeight: 1.45, color: palette.charcoal, fontWeight: 400, position: "relative", zIndex: 2 }}>
                I owned the transformation of Maaden's supplier relationship management function. Two flagship enterprise system deliveries, the complete performance reporting infrastructure, and 2,000+ suppliers registered in one year under the new system.
              </p>
              <div style={{ marginTop: 32, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 36, height: 1.5, background: palette.steel }} />
                <span style={{ fontSize: 11, letterSpacing: 2.5, color: palette.steel, textTransform: "uppercase", fontWeight: 600 }}>Nov 2024 — 1+ Years</span>
              </div>
            </div>

            <div style={{ ...cardGlass(), padding: "clamp(32px, 4vw, 52px)", borderLeft: `4px solid ${palette.steel}` }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px", borderRadius: 30, background: palette.steelLight, color: palette.steel, fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 20 }}>
                Prior Mandate
              </div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(24px, 3vw, 32px)", fontWeight: 500, color: palette.ink, lineHeight: 1.15, letterSpacing: "-0.02em", marginBottom: 12 }}>
                Supplier Relationship Management
              </h3>
              <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 16, color: palette.steel, marginBottom: 24 }}>
                Maaden · Jubail
              </div>
              <p style={{ fontSize: 15.5, lineHeight: 1.8, color: palette.charcoal, marginBottom: 14 }}>
                End-to-end accountability for supplier relationship management at one of Saudi Arabia's largest industrial enterprises. The mandate: convert a manual, paper-heavy function into an integrated system, then govern it with measurable performance discipline.
              </p>
              <p style={{ fontSize: 15.5, lineHeight: 1.8, color: palette.charcoal }}>
                Delivered two flagship enterprise system implementations (<strong style={{ color: palette.ink }}>SAP Ariba</strong> and <strong style={{ color: palette.ink }}>Oracle RPA</strong>) plus the complete performance reporting infrastructure. <strong style={{ color: palette.ink }}>2,000+ suppliers registered in one year</strong>. Review-and-registration cycle compressed to a single business day.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ SRM DELIVERIES ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "20px clamp(20px, 6vw, 80px) 80px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            {eyebrow("Deliveries & Outcomes", palette.steel)}
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 400, color: palette.ink, marginTop: 14, letterSpacing: "-0.02em" }}>
              Two flagship systems. <em style={{ color: palette.steel, fontWeight: 500 }}>Full performance infrastructure.</em>
            </h3>
          </div>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }} className="srm-flagship">
          {SRM_FLAGSHIP.map((w, i) => (
            <Reveal key={i} delay={i * 0.12}>
              <div style={{ ...cardGlass({ background: `linear-gradient(135deg, rgba(255,255,255,0.95), ${w.color}15)`, border: `1px solid ${w.color}44` }), padding: "clamp(28px, 4vw, 44px)", height: "100%", position: "relative", overflow: "hidden", transition: "transform 0.35s, box-shadow 0.35s" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = `0 24px 60px ${w.color}33`; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 40px rgba(0,0,0,0.05)"; }}>
                <div style={{ fontSize: 10, letterSpacing: 3, color: w.color, textTransform: "uppercase", marginBottom: 16, fontWeight: 700 }}>
                  ◆ {w.tag}
                </div>
                <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(24px, 3vw, 34px)", fontWeight: 500, color: palette.ink, marginBottom: 10, letterSpacing: "-0.01em", lineHeight: 1.15 }}>
                  {w.title}
                </h4>
                <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: w.color, fontSize: 16, marginBottom: 18 }}>
                  {w.subtitle}
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: palette.charcoal }}>
                  {w.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {SRM_SUPPORTING.map((w, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{ ...cardGlass(), padding: "24px 26px", height: "100%", borderTop: `3px solid ${w.color}`, transition: "transform 0.3s ease" }}
                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                <div style={{ fontSize: 9, letterSpacing: 2.5, color: w.color, textTransform: "uppercase", marginBottom: 10, fontWeight: 700 }}>
                  {w.tag}
                </div>
                <h5 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 500, color: palette.ink, marginBottom: 8, letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                  {w.title}
                </h5>
                <p style={{ fontSize: 13, lineHeight: 1.65, color: palette.charcoal }}>
                  {w.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ LUCID ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "100px clamp(20px, 6vw, 80px)", maxWidth: 900, margin: "0 auto" }}>
        <Reveal>
          <div style={{ ...cardGlass({ background: `linear-gradient(135deg, ${palette.roseLight}77, rgba(255,255,255,0.9))`, border: `1px solid ${palette.rose}33` }), padding: "clamp(40px, 6vw, 80px)", textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -30, right: -30, fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 180, color: palette.rose, opacity: 0.1, fontWeight: 500, lineHeight: 1, pointerEvents: "none" }}>2024</div>
            {eyebrow("Foundational Experience", palette.rose)}
            <div style={{ fontSize: 11, letterSpacing: 2.5, color: palette.rose, marginTop: 14, marginBottom: 22, fontWeight: 600 }}>
              ⊙ Jan — May 2024 · Riyadh
            </div>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 500, color: palette.ink, lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: 16 }}>
              Lucid Motors.
            </h3>
            <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 18, color: palette.rose, marginBottom: 28 }}>
              Intern · Order Operations
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: palette.charcoal, maxWidth: 620, margin: "0 auto 16px" }}>
              Built BI dashboards in Tableau and Power BI across finance, sales, and inventory. Managed datasets and developed reporting tools using Python. Aligned procurement orders with government requests via Salesforce. Supported demand forecasting through data modeling for the Middle East market launch.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: palette.mid, maxWidth: 580, margin: "0 auto", fontStyle: "italic", fontFamily: "'Fraunces', serif" }}>
              Prepared documentation, presentations, and market education materials for upper management and the Middle East market on business maintenance strategies.
            </p>
            <div style={{ marginTop: 32, display: "inline-flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              {["Tableau", "Power BI", "Python", "Salesforce", "Forecasting"].map(t => (
                <span key={t} style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(255,255,255,0.6)", border: `1px solid ${palette.rose}44`, fontSize: 11, color: palette.charcoal, fontWeight: 500, letterSpacing: 0.3 }}>{t}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ MARQUEE ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "60px 0", overflow: "hidden", borderTop: `1px solid ${palette.gold}22`, borderBottom: `1px solid ${palette.gold}22`, background: "rgba(255,255,255,0.4)", backdropFilter: "blur(8px)" }}>
        <div style={{ display: "flex", animation: "marqueeScroll 36s linear infinite", whiteSpace: "nowrap", width: "fit-content" }}>
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 24, paddingRight: 48 }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 400, color: i % 2 === 0 ? palette.ink : palette.gold, letterSpacing: "-0.02em" }}>
                {m}
              </span>
              <span style={{ color: palette.gold, fontSize: 16 }}>◆</span>
            </span>
          ))}
        </div>
      </section>

      {/* ============ COMPETENCIES ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "100px clamp(20px, 6vw, 80px)", maxWidth: 1100, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            {eyebrow("Capabilities")}
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(40px, 7vw, 84px)", fontWeight: 400, color: palette.ink, lineHeight: 1, letterSpacing: "-0.03em", marginTop: 16 }}>
              Core <em style={{ color: palette.gold, fontWeight: 500 }}>competencies.</em>
            </h2>
          </div>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {SKILL_GROUPS.map((group, i) => (
            <Reveal key={i} delay={i * 0.12}>
              <div style={{ ...cardGlass(), padding: "32px 28px", height: "100%" }}>
                <div style={{ fontSize: 9, letterSpacing: 3, color: palette.goldDeep, textTransform: "uppercase", marginBottom: 14, fontWeight: 700 }}>
                  {String(i + 1).padStart(2, "0")} · Domain
                </div>
                <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 500, color: palette.ink, marginBottom: 18, letterSpacing: "-0.01em" }}>
                  {group.label}
                </h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {group.items.map(s => (
                    <span key={s} style={{ padding: "7px 14px", borderRadius: 20, background: palette.pearl, border: `1px solid ${palette.gold}33`, fontSize: 12, color: palette.charcoal, fontWeight: 500, transition: "all 0.25s", cursor: "default" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = palette.gold; e.currentTarget.style.color = "#fff"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = palette.pearl; e.currentTarget.style.color = palette.charcoal; }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ EDUCATION ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "60px clamp(20px, 6vw, 80px)", maxWidth: 1100, margin: "0 auto" }}>
        <Reveal>
          <div style={{ ...cardGlass(), padding: "56px clamp(32px, 5vw, 64px)", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 36, alignItems: "center" }} className="edu-grid">
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 56, color: palette.gold, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.04em" }}>2024</div>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 4, color: palette.goldDeep, textTransform: "uppercase", fontWeight: 700, marginBottom: 10 }}>Education</div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(22px, 2.6vw, 30px)", fontWeight: 500, color: palette.ink, marginBottom: 8, letterSpacing: "-0.01em" }}>
                B.Sc. Management Information Systems
              </h3>
              <p style={{ color: palette.mid, fontSize: 15 }}>Jubail University College · Saudi Arabia</p>
            </div>
            <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 32, color: palette.ink, opacity: 0.3, fontWeight: 400 }}>—</div>
          </div>
        </Reveal>
      </section>

      {/* ============ CTA ============ */}
      <section style={{ position: "relative", zIndex: 2, padding: "120px clamp(20px, 6vw, 80px) 80px", textAlign: "center" }}>
        <Reveal>
          {eyebrow("Contact")}
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(44px, 8vw, 96px)", fontWeight: 400, color: palette.ink, lineHeight: 1, letterSpacing: "-0.03em", marginTop: 24, marginBottom: 28, maxWidth: 900, marginLeft: "auto", marginRight: "auto" }}>
            Let's build something<br />
            <em style={{ color: palette.gold, fontWeight: 500 }}>worth measuring.</em>
          </h2>
          <p style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontSize: 18, color: palette.mid, maxWidth: 540, margin: "0 auto 48px", lineHeight: 1.6 }}>
            Open to conversations on enterprise performance, system implementations, and the cross-functional work that connects strategy to execution.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <MagneticButton href="mailto:Daalbaijan@outlook.com" style={{ padding: "18px 44px", borderRadius: 50, background: palette.ink, color: palette.bg, textDecoration: "none", fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", boxShadow: "0 16px 40px rgba(26,23,23,0.2)", display: "inline-block" }}>
              Email
            </MagneticButton>
            <MagneticButton href="https://linkedin.com/in/dalal-albaijan" target="_blank" rel="noreferrer" style={{ padding: "18px 44px", borderRadius: 50, background: "rgba(255,255,255,0.7)", color: palette.ink, textDecoration: "none", fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", backdropFilter: "blur(12px)", border: `1px solid ${palette.gold}44`, display: "inline-block" }}>
              LinkedIn ↗
            </MagneticButton>
          </div>
        </Reveal>
      </section>

      <footer style={{ position: "relative", zIndex: 2, padding: "40px clamp(20px, 6vw, 80px)", borderTop: `1px solid ${palette.gold}22`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontWeight: 500, color: palette.ink, fontSize: 20 }}>Dalal Albaijan</div>
        <div style={{ fontSize: 11, letterSpacing: 2, color: palette.mid, textTransform: "uppercase" }}>Business Analyst · Business Performance · Maaden Rolling Company</div>
        <div style={{ fontSize: 11, color: palette.mid, letterSpacing: 1.5 }}>Saudi Arabia · 2026</div>
      </footer>

      <style>{`
        @media (max-width: 800px) {
          .now-grid, .prev-grid, .srm-flagship, .edu-grid { grid-template-columns: 1fr !important; }
          .bento-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 520px) {
          .bento-grid { grid-template-columns: 1fr !important; }
          .bento-grid > div { grid-column: span 1 !important; grid-row: span 1 !important; }
        }
      `}</style>
    </div>
  );
}
