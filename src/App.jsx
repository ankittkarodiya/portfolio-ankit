import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Briefcase, Check, Copy, ExternalLink, Home as HomeIcon, Mail, MapPin, Moon, Sun, User } from "lucide-react";
import { profile, services, projects, skills, about } from "./data";

const PAGES = [["/", "Home"], ["/work", "Work"], ["/about", "About"], ["/contact", "Contact"]];
const TAB_ICONS = { "/": HomeIcon, "/work": Briefcase, "/about": User, "/contact": Mail };

/* ---------- shared class strings ---------- */
const wrap = "mx-auto w-full max-w-[1120px] px-5 md:px-7";
const kicker = "mb-4 text-sm font-bold tracking-wide text-accent";
const h1c = "text-[clamp(36px,11vw,48px)] md:text-[clamp(38px,6vw,72px)] font-extrabold leading-[1.04] tracking-[-0.04em]";
const h2c = "text-[28px] md:text-[clamp(28px,3.6vw,40px)] font-extrabold leading-[1.15] tracking-[-0.03em]";
const lede = "mt-[18px] mb-6 max-w-[52ch] text-[17px] md:mt-[22px] md:mb-8 md:text-[19px] text-mute";
const card = "rounded-[18px] border border-line bg-surface p-[22px] md:rounded-[20px] md:p-7";
const btn = "mag inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-line px-6 py-[15px] text-base font-bold transition-[transform,background-color,box-shadow] duration-200 cursor-pointer md:w-auto md:py-[13px]";
const solid = `${btn} border-accent bg-accent text-onaccent shadow-[0_8px_24px_-8px_var(--accent)]`;
const ghost = `${btn} bg-surface text-ink hover:bg-surface2`;
const block = "pt-[60px] md:pt-[88px]";
const loc = "mt-5 flex items-center gap-1.5 text-sm text-mute md:mt-7";

/* ---------- hooks & interactive pieces ---------- */
function useRoute() {
  const read = () => window.location.hash.replace(/^#/, "") || "/";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return PAGES.some(([p]) => p === route) ? route : "/";
}

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-700 ease-out ${on ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0 md:translate-y-6"}`}>
      {children}
    </div>
  );
}

function Tilt({ children, className = "" }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    ref.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  return (
    <div ref={ref} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")}
      className={`tilt relative overflow-hidden transition-[transform,border-color] duration-200 ease-out hover:border-accent/50 ${className}`}>
      {children}
    </div>
  );
}

function Magnetic({ as: Tag = "a", className = "", children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  };
  return <Tag ref={ref} className={className} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")} {...rest}>{children}</Tag>;
}

function Counter({ to }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let s = null;
      const step = (t) => { s ??= t; const p = Math.min((t - s) / 1000, 1); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{n}</span>;
}

function Rotator({ words }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % words.length), 2400); return () => clearInterval(t); }, [words]);
  return <span className="grad-text inline-block"><span key={i} className="inline-block animate-word">{words[i]}</span></span>;
}

/* ---------- navigation ---------- */
function Nav({ route, theme, setTheme }) {
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const links = useRef({});

  useLayoutEffect(() => {
    const place = () => { const el = links.current[route]; if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth }); };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [route]);

  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      setProgress(h > 0 ? scrollY / h : 0);
      setScrolled(scrollY > 12);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  const tap = () => { try { navigator.vibrate?.(8); } catch {} };
  const index = PAGES.findIndex(([p]) => p === route);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[linear-gradient(90deg,var(--accent),var(--accent2))]" style={{ transform: `scaleX(${progress})` }} />

      <header className={`fixed left-1/2 top-[calc(8px+env(safe-area-inset-top))] z-50 flex w-[calc(100%-24px)] -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border py-2 pl-2.5 pr-2 transition-[background-color,border-color,box-shadow] duration-300 md:top-3.5 md:w-[min(1120px,calc(100%-32px))] md:rounded-[18px] md:py-2.5 md:pl-4 md:pr-3 ${
        scrolled ? "border-line bg-surface/80 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur-xl" : "border-line bg-surface/80 backdrop-blur-xl md:border-transparent md:bg-transparent md:backdrop-blur-none"}`}>
        <a href="#/" aria-label="Home" className="flex items-center">
          <span className="grid h-[34px] w-[62px] place-items-center rounded-[10px] bg-[linear-gradient(135deg,var(--accent),var(--accent2))] font-extrabold text-onaccent">ANKIT</span>
        </a>

        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 rounded-full border border-line bg-surface2/80 p-1 md:flex">
          <span className="absolute bottom-1 left-0 top-1 rounded-full border border-line bg-surface shadow-md transition-[transform,width] duration-500 ease-[cubic-bezier(.3,1.3,.5,1)]"
            style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
          {PAGES.map(([path, label]) => (
            <a key={path} href={`#${path}`} ref={(el) => (links.current[path] = el)}
              className={`relative z-10 rounded-full px-[18px] py-2 text-[15px] font-semibold transition-colors ${route === path ? "text-ink" : "text-mute hover:text-ink"}`}>{label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {profile.available && (
            <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-mute md:text-[13px]">
              <i className="size-2 animate-pulse2 rounded-full bg-[#2fd47a]" /> Available
            </span>
          )}
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch theme"
            className="grid size-[42px] cursor-pointer place-items-center rounded-xl border border-line bg-surface text-ink transition-transform hover:rotate-12 md:size-[38px]">
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      {/* phone tab bar */}
      <nav aria-label="Main" className="fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-50 grid h-[66px] grid-cols-4 rounded-3xl border border-line bg-surface/80 p-[5px] shadow-[0_18px_40px_-14px_rgba(0,0,0,.55)] backdrop-blur-xl md:hidden">
        <span className="absolute bottom-[5px] left-[5px] top-[5px] w-[calc((100%-10px)/4)] rounded-[19px] border border-accent/40 bg-accent/20 transition-transform duration-500 ease-[cubic-bezier(.3,1.35,.5,1)]"
          style={{ transform: `translateX(${index * 100}%)` }} />
        {PAGES.map(([path, label]) => {
          const Icon = TAB_ICONS[path];
          return (
            <a key={path} href={`#${path}`} onClick={tap} aria-current={route === path ? "page" : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-[3px] text-[11px] font-bold transition-[color,transform] active:scale-90 ${route === path ? "text-ink" : "text-mute"}`}>
              <Icon size={21} /><span>{label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
}

/* ---------- shared blocks ---------- */
function ProjectCard({ p }) {
  return (
    <Tilt className={`${card} flex h-full flex-col gap-1.5`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[22px] font-bold md:text-[26px]">{p.name}</h3>
        <span className="inline-flex items-center gap-[7px] rounded-full bg-surface2 px-3 py-1 text-[13px] font-bold text-mute">
          {p.status ? <><i className="size-2 animate-pulse2 rounded-full bg-[#2fd47a]" /> {p.status}</> : p.kind}
        </span>
      </div>
      <p className="mt-2.5 text-mute">{p.text}</p>
      <ul className="mb-[18px] mt-4 flex flex-wrap gap-2">
        {p.tags.map((t) => <li key={t} className="rounded-lg bg-surface2 px-3 py-1 text-[13px] font-semibold text-mute">{t}</li>)}
      </ul>
      {p.link && <a className="mt-auto inline-flex items-center gap-1.5 font-bold text-accent" href={p.link} target="_blank" rel="noreferrer">Visit live site <ExternalLink size={14} /></a>}
    </Tilt>
  );
}

function CopyEmail() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
  };
  return <button className={ghost} onClick={copy}>{done ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy email</>}</button>;
}

function ContactBand() {
  return (
    <Reveal>
      <section className="mb-6 mt-[60px] rounded-3xl border border-line bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_22%,var(--surface)),color-mix(in_srgb,var(--accent2)_14%,var(--surface)))] px-[22px] py-11 text-center md:mt-[88px] md:rounded-[28px] md:px-8 md:py-16">
        <h2 className={h2c}>Have a project in mind?</h2>
        <p className="mb-[26px] mt-2.5 text-mute">Tell me what you're building and I'll reply with next steps.</p>
        <div className="flex justify-center">
          <Magnetic className={solid} href="#/contact">Get in touch <ArrowUpRight size={16} /></Magnetic>
        </div>
      </section>
    </Reveal>
  );
}

/* ---------- pages ---------- */
const floatBase = "grid shrink-0 basis-[74%] snap-start gap-0.5 rounded-[18px] border border-line bg-surface/80 px-[22px] py-[18px] shadow-[0_20px_40px_-20px_rgba(0,0,0,.5)] backdrop-blur-xl min-[381px]:basis-[74%] max-[380px]:basis-[84%] md:absolute md:basis-auto md:animate-bob";

function Home() {
  const live = projects.filter((p) => p.status).length;
  const stats = [[projects.length, "Projects built"], [live, "Live product"], [skills.length, "Technologies"], [services.length, "Services offered"]];
  const featured = projects.find((p) => p.status);
  const hero = useRef(null);
  const onMove = (e) => {
    const r = hero.current.getBoundingClientRect();
    hero.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  return (
    <>
      <section ref={hero} onMouseMove={onMove} className={`${wrap} grid items-center gap-7 pb-2 pt-3 [--px:0] [--py:0] md:min-h-[calc(100vh-96px)] md:grid-cols-[1.15fr_.85fr] md:gap-10 md:pb-10 md:pt-0`}>
        <div>
          <p className={kicker}>Freelance full-stack developer</p>
          <h1 className={h1c}>{profile.headline} <Rotator words={profile.rotating} /></h1>
          <p className={lede}>{profile.intro}</p>
          <div className="flex flex-wrap gap-3">
            <Magnetic className={solid} href="#/contact">Start a project <ArrowUpRight size={16} /></Magnetic>
            <Magnetic className={ghost} href="#/work">View my work</Magnetic>
          </div>
          <p className={loc}><MapPin size={14} /> {profile.location}</p>
        </div>

        <div aria-hidden="true" className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2.5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:relative md:mx-0 md:block md:h-[440px] md:overflow-visible md:px-0 md:pb-0">
          <div className="absolute inset-[12%] hidden animate-spin-slow rounded-full bg-[conic-gradient(from_180deg,var(--accent),var(--accent2),var(--accent))] opacity-35 blur-[70px] md:block md:[transform:translate(calc(var(--px)*-24px),calc(var(--py)*-24px))]" />
          <div className={`${floatBase} md:left-[4%] md:top-[6%] md:[transform:translate(calc(var(--px)*22px),calc(var(--py)*22px))]`}>
            <small className="text-xs font-semibold text-mute">Live product</small><b className="text-xl">Dinora</b><span className="text-sm text-mute">Restaurant SaaS</span>
          </div>
          <div className={`${floatBase} md:right-0 md:top-[38%] md:[animation-delay:-2s] md:[transform:translate(calc(var(--px)*-34px),calc(var(--py)*-30px))]`}>
            <small className="text-xs font-semibold text-mute">Stack</small><b className="text-xl">React · Node.js</b><span className="text-sm text-mute">Express · MongoDB</span>
          </div>
          <div className={`${floatBase} md:bottom-[4%] md:left-[14%] md:[animation-delay:-4s] md:[transform:translate(calc(var(--px)*40px),calc(var(--py)*18px))]`}>
            <small className="text-xs font-semibold text-mute">Payments</small><b className="text-xl">Razorpay</b><span className="text-sm text-mute">Orders &amp; subscriptions</span>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid grid-cols-2 gap-x-5 pb-6 pt-3 md:grid-cols-4 md:gap-4 md:pt-6`}>
        {stats.map(([n, l], i) => (
          <Reveal key={l} delay={i * 80}>
            <div className="border-t border-line py-4 md:py-[22px]">
              <b className="block text-4xl font-bold leading-[1.1] tracking-[-0.03em] max-[380px]:text-3xl md:text-[44px]"><Counter to={n} /></b>
              <span className="text-[15px] text-mute">{l}</span>
            </div>
          </Reveal>
        ))}
      </section>

      <section className={`${wrap} ${block}`}>
        <Reveal><h2 className={h2c}>What I can build for you</h2><p className="mt-2 text-mute">From a single page to a full platform.</p></Reveal>
        <div className="mt-[22px] grid gap-3.5 md:mt-8 md:grid-cols-3 md:gap-[18px]">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 90}>
              <Tilt className={`${card} h-full`}><h3 className="text-xl font-bold">{s.title}</h3><p className="mt-2.5 text-mute">{s.text}</p></Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {featured && (
        <section className={`${wrap} ${block}`}>
          <Reveal><h2 className={`${h2c} mb-6`}>Featured work</h2></Reveal>
          <Reveal><ProjectCard p={featured} /></Reveal>
          <Reveal><a className="mt-6 inline-flex items-center gap-1.5 font-bold text-accent" href="#/work">See all projects <ArrowUpRight size={16} /></a></Reveal>
        </section>
      )}

      <section aria-label="Technologies" className="mt-[60px] overflow-hidden border-y border-line py-[22px] [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] md:mt-[88px]">
        <div className="flex w-max animate-slide gap-3.5 hover:[animation-play-state:paused]">
          {[...skills, ...skills].map((s, i) => <span key={i} className="whitespace-nowrap rounded-full border border-line bg-surface px-[22px] py-2 text-lg font-bold">{s}</span>)}
        </div>
      </section>

      <div className={wrap}><ContactBand /></div>
    </>
  );
}

function Work() {
  const kinds = useMemo(() => ["All", ...new Set(projects.map((p) => p.kind))], []);
  const [kind, setKind] = useState("All");
  const [q, setQ] = useState("");
  const list = projects.filter((p) => (kind === "All" || p.kind === kind) && (p.name + p.text + p.tags.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <section className={`${wrap} pb-6 pt-8 md:pb-10 md:pt-16`}>
        <p className={kicker}>Selected work</p>
        <h1 className={`${h1c} max-w-[16ch]`}>Projects</h1>
        <p className={lede}>Products and applications I've built end to end.</p>
      </section>
      <section className={wrap}>
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {kinds.map((k) => (
              <button key={k} onClick={() => setKind(k)}
                className={`shrink-0 cursor-pointer rounded-full border px-[18px] py-2.5 text-[15px] font-semibold transition md:py-2 ${kind === k ? "border-accent bg-accent text-onaccent" : "border-line bg-surface text-mute hover:text-ink"}`}>{k}</button>
            ))}
          </div>
          <input type="search" placeholder="Search projects or technology" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects"
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink md:w-[280px] md:py-2.5" />
        </div>
        <div className="grid gap-3.5 md:grid-cols-2 md:gap-[18px]" key={kind + q}>
          {list.map((p, i) => (
            <div key={p.name} className={`animate-pop ${p.status ? "md:col-span-2" : ""}`} style={{ animationDelay: `${i * 70}ms` }}><ProjectCard p={p} /></div>
          ))}
          {!list.length && <p className="text-mute md:col-span-2">No projects match. Clear the search or choose “All”.</p>}
        </div>
      </section>
      <div className={wrap}><ContactBand /></div>
    </>
  );
}

function About() {
  return (
    <>
      <section className={`${wrap} pb-6 pt-8 md:pb-10 md:pt-16`}>
        <p className={kicker}>About</p>
        <h1 className={`${h1c} max-w-[16ch]`}>Curious by nature. Builder by choice.</h1>
      </section>
      <section className={`${wrap} grid items-start gap-6 md:grid-cols-[1.4fr_1fr] md:gap-14`}>
        <div>{about.paragraphs.map((t, i) => <Reveal key={i} delay={i * 80}><p className="mb-5 max-w-[58ch] text-[17px] text-mute md:text-lg">{t}</p></Reveal>)}</div>
        <Reveal>
          <dl className={`${card} py-3 md:py-3`}>
            {about.facts.map((f) => (
              <div key={f.label} className="border-b border-line py-4 last:border-0">
                <dt className="text-[13px] font-semibold text-mute">{f.label}</dt><dd className="text-lg font-bold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>
      <section className={`${wrap} ${block}`}>
        <Reveal><h2 className={h2c}>Toolkit</h2></Reveal>
        <div className="mt-7 flex flex-wrap gap-3">
          {skills.map((s, i) => (
            <Reveal key={s} delay={(i % 5) * 50}>
              <span className="inline-block rounded-xl border border-line bg-surface px-4 py-2 text-[15px] font-bold transition hover:-translate-y-[3px] hover:border-accent md:px-5 md:py-2.5 md:text-base">{s}</span>
            </Reveal>
          ))}
        </div>
      </section>
      <div className={wrap}><ContactBand /></div>
    </>
  );
}

function Contact() {
  const wa = `https://wa.me/${profile.phone}?text=${encodeURIComponent("Hi Ankit, I'm interested in discussing a project.")}`;
  return (
    <section className={`${wrap} pb-10 pt-8 md:min-h-[70vh] md:pt-16`}>
      <p className={kicker}>Contact</p>
      <h1 className={`${h1c} max-w-[14ch]`}>Let's build something together.</h1>
      <p className={lede}>Send me a short note about your idea, timeline and budget. I'll get back to you with next steps.</p>
      <div className={`${card} max-w-[640px] !p-6 md:!p-9`}>
        <span className="text-[13px] font-bold text-mute">Email</span>
        <a className="grad-text mb-6 mt-1.5 block break-all text-[clamp(22px,4vw,34px)] font-extrabold tracking-[-0.02em]" href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className="flex flex-wrap gap-3">
          <Magnetic className={solid} href={wa} target="_blank" rel="noreferrer">WhatsApp me <ArrowUpRight size={16} /></Magnetic>
          <Magnetic className={ghost} href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}>Send an email <Mail size={16} /></Magnetic>
          <CopyEmail />
        </div>
        <p className={loc}><MapPin size={14} /> {profile.location}</p>
      </div>
    </section>
  );
}

/* ---------- app ---------- */
export default function App() {
  const route = useRoute();
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("theme") || "dark"; } catch { return "dark"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch {}
  }, [theme]);
  useEffect(() => {
    const on = (e) => { document.documentElement.style.setProperty("--gx", `${e.clientX}px`); document.documentElement.style.setProperty("--gy", `${e.clientY}px`); };
    addEventListener("mousemove", on);
    return () => removeEventListener("mousemove", on);
  }, []);
  const Page = { "/": Home, "/work": Work, "/about": About, "/contact": Contact }[route];
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(520px_circle_at_var(--gx,50%)_var(--gy,20%),var(--glow),transparent_70%)]" />
      <Nav route={route} theme={theme} setTheme={setTheme} />
      <main key={route} className="relative z-[1] animate-pagein pt-[calc(78px+env(safe-area-inset-top))] md:pt-24"><Page /></main>
      <footer className={`${wrap} relative z-[1] mt-10 border-t border-line pb-[calc(110px+env(safe-area-inset-bottom))] pt-12 text-sm text-mute md:pb-9`}>
        © {new Date().getFullYear()} {profile.name}. All rights reserved.
      </footer>
    </>
  );
}







































// import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// import { ArrowUpRight, Briefcase, Check, Copy, ExternalLink, Home as HomeIcon, Mail, MapPin, Moon, Sun, User } from "lucide-react";
// import { profile, services, projects, skills, about } from "./data";
// import "./App.css";

// const PAGES = [["/", "Home"], ["/work", "Work"], ["/about", "About"], ["/contact", "Contact"]];
// const TAB_ICONS = { "/": HomeIcon, "/work": Briefcase, "/about": User, "/contact": Mail };

// /* ---------- hooks & small interactive pieces ---------- */
// function useRoute() {
//   const read = () => window.location.hash.replace(/^#/, "") || "/";
//   const [route, setRoute] = useState(read);
//   useEffect(() => {
//     const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
//     window.addEventListener("hashchange", on);
//     return () => window.removeEventListener("hashchange", on);
//   }, []);
//   return PAGES.some(([p]) => p === route) ? route : "/";
// }

// function Reveal({ children, delay = 0, className = "" }) {
//   const ref = useRef(null);
//   const [on, setOn] = useState(false);
//   useEffect(() => {
//     const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
//     io.observe(ref.current);
//     return () => io.disconnect();
//   }, []);
//   return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
// }

// function Tilt({ children, className = "" }) {
//   const ref = useRef(null);
//   const move = (e) => {
//     const r = ref.current.getBoundingClientRect();
//     const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
//     ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
//     ref.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
//     ref.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
//   };
//   return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")}>{children}</div>;
// }

// function Magnetic({ as: Tag = "a", className = "", children, ...rest }) {
//   const ref = useRef(null);
//   const move = (e) => {
//     const r = ref.current.getBoundingClientRect();
//     ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
//   };
//   return <Tag ref={ref} className={className} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")} {...rest}>{children}</Tag>;
// }

// function Counter({ to }) {
//   const ref = useRef(null);
//   const [n, setN] = useState(0);
//   useEffect(() => {
//     const io = new IntersectionObserver(([e]) => {
//       if (!e.isIntersecting) return;
//       io.disconnect();
//       let s = null;
//       const step = (t) => { s ??= t; const p = Math.min((t - s) / 1000, 1); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(step); };
//       requestAnimationFrame(step);
//     });
//     io.observe(ref.current);
//     return () => io.disconnect();
//   }, [to]);
//   return <span ref={ref}>{n}</span>;
// }

// function Rotator({ words }) {
//   const [i, setI] = useState(0);
//   useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % words.length), 2400); return () => clearInterval(t); }, [words]);
//   return <span className="rot"><span key={i}>{words[i]}</span></span>;
// }

// /* ---------- navigation ---------- */
// function Nav({ route, theme, setTheme }) {
//   const [pill, setPill] = useState({ left: 0, width: 0 });
//   const [progress, setProgress] = useState(0);
//   const [scrolled, setScrolled] = useState(false);
//   const links = useRef({});

//   useLayoutEffect(() => {
//     const place = () => { const el = links.current[route]; if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth }); };
//     place();
//     window.addEventListener("resize", place);
//     return () => window.removeEventListener("resize", place);
//   }, [route]);

//   useEffect(() => {
//     const on = () => {
//       const h = document.documentElement.scrollHeight - innerHeight;
//       setProgress(h > 0 ? scrollY / h : 0);
//       setScrolled(scrollY > 12);
//     };
//     on();
//     addEventListener("scroll", on, { passive: true });
//     return () => removeEventListener("scroll", on);
//   }, []);

//   const tap = () => { try { navigator.vibrate?.(8); } catch {} };
//   const index = PAGES.findIndex(([p]) => p === route);

//   return (
//     <>
//       <div className="progress" style={{ transform: `scaleX(${progress})` }} />
//       <header className={`nav ${scrolled ? "scrolled" : ""}`}>
//         <a className="brand" href="#/" aria-label="Home">
//           <span className="mark">ANKIT</span>
//         </a>

//         <nav className="pills" aria-label="Main">
//           <span className="pill-bg" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
//           {PAGES.map(([path, label]) => (
//             <a key={path} href={`#${path}`} ref={(el) => (links.current[path] = el)} className={route === path ? "active" : ""}>{label}</a>
//           ))}
//         </nav>

//         <div className="nav-right">
//           {profile.available && <span className="status"><i /> Available</span>}
//           <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch theme">
//             {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
//           </button>
//         </div>
//       </header>

//       <nav className="tabbar" aria-label="Main">
//         <span className="tab-bg" style={{ transform: `translateX(${index * 100}%)` }} />
//         {PAGES.map(([path, label]) => {
//           const Icon = TAB_ICONS[path];
//           return (
//             <a key={path} href={`#${path}`} onClick={tap} className={route === path ? "active" : ""} aria-current={route === path ? "page" : undefined}>
//               <Icon size={21} /><span>{label}</span>
//             </a>
//           );
//         })}
//       </nav>
//     </>
//   );
// }

// /* ---------- shared blocks ---------- */
// function ProjectCard({ p }) {
//   return (
//     <Tilt className={`card project ${p.status ? "wide" : ""}`}>
//       <div className="project-top">
//         <h3>{p.name}</h3>
//         <span className="badge">{p.status ? <><i className="dot" /> {p.status}</> : p.kind}</span>
//       </div>
//       <p>{p.text}</p>
//       <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
//       {p.link && <a className="link" href={p.link} target="_blank" rel="noreferrer">Visit live site <ExternalLink size={14} /></a>}
//     </Tilt>
//   );
// }

// function CopyEmail({ className = "" }) {
//   const [done, setDone] = useState(false);
//   const copy = async () => {
//     try { await navigator.clipboard.writeText(profile.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
//   };
//   return <button className={`btn ghost ${className}`} onClick={copy}>{done ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy email</>}</button>;
// }

// function ContactBand() {
//   return (
//     <Reveal>
//       <section className="band">
//         <h2>Have a project in mind?</h2>
//         <p>Tell me what you're building and I'll reply with next steps.</p>
//         <div className="actions">
//           <Magnetic className="btn solid" href="#/contact">Get in touch <ArrowUpRight size={16} /></Magnetic>
//         </div>
//       </section>
//     </Reveal>
//   );
// }

// /* ---------- pages ---------- */
// function Home() {
//   const live = projects.filter((p) => p.status).length;
//   const stats = [[projects.length, "Projects built"], [live, "Live product"], [skills.length, "Technologies"], [services.length, "Services offered"]];
//   const featured = projects.find((p) => p.status);
//   const hero = useRef(null);
//   const onMove = (e) => {
//     const r = hero.current.getBoundingClientRect();
//     hero.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
//     hero.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
//   };
//   return (
//     <>
//       <section className="hero wrap" ref={hero} onMouseMove={onMove}>
//         <div className="hero-copy">
//           <p className="kicker">Freelance full-stack developer</p>
//           <h1>{profile.headline} <Rotator words={profile.rotating} /></h1>
//           <p className="lede">{profile.intro}</p>
//           <div className="actions">
//             <Magnetic className="btn solid" href="#/contact">Start a project <ArrowUpRight size={16} /></Magnetic>
//             <Magnetic className="btn ghost" href="#/work">View my work</Magnetic>
//           </div>
//           <p className="loc"><MapPin size={14} /> {profile.location}</p>
//         </div>
//         <div className="hero-art" aria-hidden="true">
//           <div className="float f1"><small>Live product</small><b>Dinora</b><span>Restaurant SaaS</span></div>
//           <div className="float f2"><small>Stack</small><b>React · Node.js</b><span>Express · MongoDB</span></div>
//           <div className="float f3"><small>Payments</small><b>Razorpay</b><span>Orders &amp; subscriptions</span></div>
//           <div className="orb" />
//         </div>
//       </section>

//       <section className="wrap stats">
//         {stats.map(([n, l], i) => (
//           <Reveal key={l} delay={i * 80}><div className="stat"><b><Counter to={n} /></b><span>{l}</span></div></Reveal>
//         ))}
//       </section>

//       <section className="wrap block">
//         <Reveal><h2>What I can build for you</h2><p className="sub">From a single page to a full platform.</p></Reveal>
//         <div className="grid3">
//           {services.map((s, i) => (
//             <Reveal key={s.title} delay={(i % 3) * 90}>
//               <Tilt className="card service"><h3>{s.title}</h3><p>{s.text}</p></Tilt>
//             </Reveal>
//           ))}
//         </div>
//       </section>

//       {featured && (
//         <section className="wrap block">
//           <Reveal><h2>Featured work</h2></Reveal>
//           <Reveal><ProjectCard p={featured} /></Reveal>
//           <Reveal><a className="link big" href="#/work">See all projects <ArrowUpRight size={16} /></a></Reveal>
//         </section>
//       )}

//       <section className="marquee" aria-label="Technologies">
//         <div className="track">{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div>
//       </section>

//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function Work() {
//   const kinds = useMemo(() => ["All", ...new Set(projects.map((p) => p.kind))], []);
//   const [kind, setKind] = useState("All");
//   const [q, setQ] = useState("");
//   const list = projects.filter((p) => (kind === "All" || p.kind === kind) && (p.name + p.text + p.tags.join(" ")).toLowerCase().includes(q.toLowerCase()));
//   return (
//     <>
//       <section className="wrap page-head">
//         <p className="kicker">Selected work</p>
//         <h1>Projects</h1>
//         <p className="lede">Products and applications I've built end to end.</p>
//       </section>
//       <section className="wrap">
//         <div className="tools">
//           <div className="chips">{kinds.map((k) => <button key={k} className={`chip ${kind === k ? "on" : ""}`} onClick={() => setKind(k)}>{k}</button>)}</div>
//           <input type="search" placeholder="Search projects or technology" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
//         </div>
//         <div className="grid2" key={kind + q}>
//           {list.map((p, i) => <div className="pop" style={{ animationDelay: `${i * 70}ms` }} key={p.name}><ProjectCard p={p} /></div>)}
//           {!list.length && <p className="empty">No projects match. Clear the search or choose “All”.</p>}
//         </div>
//       </section>
//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function About() {
//   return (
//     <>
//       <section className="wrap page-head">
//         <p className="kicker">About</p>
//         <h1>Curious by nature. Builder by choice.</h1>
//       </section>
//       <section className="wrap about">
//         <div>{about.paragraphs.map((t, i) => <Reveal key={i} delay={i * 80}><p>{t}</p></Reveal>)}</div>
//         <Reveal><dl className="card facts">{about.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl></Reveal>
//       </section>
//       <section className="wrap block">
//         <Reveal><h2>Toolkit</h2></Reveal>
//         <div className="skill-grid">{skills.map((s, i) => <Reveal key={s} delay={(i % 5) * 50}><span className="skill">{s}</span></Reveal>)}</div>
//       </section>
//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function Contact() {
//   const wa = `https://wa.me/${profile.phone}?text=${encodeURIComponent("Hi Ankit, I'm interested in discussing a project.")}`;
//   return (
//     <section className="wrap contact">
//       <p className="kicker">Contact</p>
//       <h1>Let's build something together.</h1>
//       <p className="lede">Send me a short note about your idea, timeline and budget. I'll get back to you with next steps.</p>
//       <div className="contact-card card">
//         <span className="label">Email</span>
//         <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
//         <div className="actions">
//           <Magnetic className="btn solid" href={wa} target="_blank" rel="noreferrer">WhatsApp me <ArrowUpRight size={16} /></Magnetic>
//           <Magnetic className="btn ghost" href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}>Send an email <Mail size={16} /></Magnetic>
//           <CopyEmail />
//         </div>
//         <p className="loc"><MapPin size={14} /> {profile.location}</p>
//       </div>
//     </section>
//   );
// }

// /* ---------- app ---------- */
// export default function App() {
//   const route = useRoute();
//   const [theme, setTheme] = useState(() => {
//     try { return localStorage.getItem("theme") || "dark"; } catch { return "dark"; }
//   });
//   useEffect(() => {
//     document.documentElement.dataset.theme = theme;
//     try { localStorage.setItem("theme", theme); } catch {}
//   }, [theme]);
//   useEffect(() => {
//     const on = (e) => { document.documentElement.style.setProperty("--gx", `${e.clientX}px`); document.documentElement.style.setProperty("--gy", `${e.clientY}px`); };
//     addEventListener("mousemove", on);
//     return () => removeEventListener("mousemove", on);
//   }, []);
//   const Page = { "/": Home, "/work": Work, "/about": About, "/contact": Contact }[route];
//   return (
//     <>
//       <div className="glow" aria-hidden="true" />
//       <Nav route={route} theme={theme} setTheme={setTheme} />
//       <main key={route} className="page"><Page /></main>
//       <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}. All rights reserved.</footer>
//     </>
//   );
// }









































// import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// import { ArrowUpRight, Check, Copy, ExternalLink, Mail, MapPin, Menu, Moon, Sun, X } from "lucide-react";
// import { profile, services, projects, skills, about } from "./data";
// import "./App.css";

// const PAGES = [["/", "Home"], ["/work", "Work"], ["/about", "About"], ["/contact", "Contact"]];

// /* ---------- hooks & small interactive pieces ---------- */
// function useRoute() {
//   const read = () => window.location.hash.replace(/^#/, "") || "/";
//   const [route, setRoute] = useState(read);
//   useEffect(() => {
//     const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
//     window.addEventListener("hashchange", on);
//     return () => window.removeEventListener("hashchange", on);
//   }, []);
//   return PAGES.some(([p]) => p === route) ? route : "/";
// }

// function Reveal({ children, delay = 0, className = "" }) {
//   const ref = useRef(null);
//   const [on, setOn] = useState(false);
//   useEffect(() => {
//     const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
//     io.observe(ref.current);
//     return () => io.disconnect();
//   }, []);
//   return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
// }

// function Tilt({ children, className = "" }) {
//   const ref = useRef(null);
//   const move = (e) => {
//     const r = ref.current.getBoundingClientRect();
//     const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
//     ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
//     ref.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
//     ref.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
//   };
//   return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")}>{children}</div>;
// }

// function Magnetic({ as: Tag = "a", className = "", children, ...rest }) {
//   const ref = useRef(null);
//   const move = (e) => {
//     const r = ref.current.getBoundingClientRect();
//     ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
//   };
//   return <Tag ref={ref} className={className} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")} {...rest}>{children}</Tag>;
// }

// function Counter({ to }) {
//   const ref = useRef(null);
//   const [n, setN] = useState(0);
//   useEffect(() => {
//     const io = new IntersectionObserver(([e]) => {
//       if (!e.isIntersecting) return;
//       io.disconnect();
//       let s = null;
//       const step = (t) => { s ??= t; const p = Math.min((t - s) / 1000, 1); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(step); };
//       requestAnimationFrame(step);
//     });
//     io.observe(ref.current);
//     return () => io.disconnect();
//   }, [to]);
//   return <span ref={ref}>{n}</span>;
// }

// function Rotator({ words }) {
//   const [i, setI] = useState(0);
//   useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % words.length), 2400); return () => clearInterval(t); }, [words]);
//   return <span className="rot"><span key={i}>{words[i]}</span></span>;
// }

// /* ---------- navigation ---------- */
// function Nav({ route, theme, setTheme }) {
//   const [open, setOpen] = useState(false);
//   const [pill, setPill] = useState({ left: 0, width: 0 });
//   const [progress, setProgress] = useState(0);
//   const [scrolled, setScrolled] = useState(false);
//   const links = useRef({});

//   useLayoutEffect(() => {
//     const place = () => { const el = links.current[route]; if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth }); };
//     place();
//     window.addEventListener("resize", place);
//     return () => window.removeEventListener("resize", place);
//   }, [route]);

//   useEffect(() => {
//     const on = () => {
//       const h = document.documentElement.scrollHeight - innerHeight;
//       setProgress(h > 0 ? scrollY / h : 0);
//       setScrolled(scrollY > 12);
//     };
//     on();
//     addEventListener("scroll", on, { passive: true });
//     return () => removeEventListener("scroll", on);
//   }, []);

//   useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
//   useEffect(() => setOpen(false), [route]);

//   return (
//     <>
//       <div className="progress" style={{ transform: `scaleX(${progress})` }} />
//       <header className={`nav ${scrolled ? "scrolled" : ""}`}>
//         <a className="brand" href="#/" aria-label="Home">
//           <span className="mark">ANKIT</span>
//           {/* <span className="brand-name">{profile.name}</span> */}
//         </a>

//         <nav className="pills" aria-label="Main">
//           <span className="pill-bg" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
//           {PAGES.map(([path, label]) => (
//             <a key={path} href={`#${path}`} ref={(el) => (links.current[path] = el)} className={route === path ? "active" : ""}>{label}</a>
//           ))}
//         </nav>

//         <div className="nav-right">
//           {profile.available && <span className="status"><i /> Available</span>}
//           <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch theme">
//             {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
//           </button>
//           <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
//             {open ? <X size={19} /> : <Menu size={19} />}
//           </button>
//         </div>
//       </header>

//       <div className={`sheet ${open ? "open" : ""}`}>
//         {PAGES.map(([path, label], i) => (
//           <a key={path} href={`#${path}`} style={{ transitionDelay: open ? `${80 + i * 70}ms` : "0ms" }} className={route === path ? "active" : ""}>{label}</a>
//         ))}
//       </div>
//     </>
//   );
// }

// /* ---------- shared blocks ---------- */
// function ProjectCard({ p }) {
//   return (
//     <Tilt className={`card project ${p.status ? "wide" : ""}`}>
//       <div className="project-top">
//         <h3>{p.name}</h3>
//         <span className="badge">{p.status ? <><i className="dot" /> {p.status}</> : p.kind}</span>
//       </div>
//       <p>{p.text}</p>
//       <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
//       {p.link && <a className="link" href={p.link} target="_blank" rel="noreferrer">Visit live site <ExternalLink size={14} /></a>}
//     </Tilt>
//   );
// }

// function CopyEmail({ className = "" }) {
//   const [done, setDone] = useState(false);
//   const copy = async () => {
//     try { await navigator.clipboard.writeText(profile.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
//   };
//   return <button className={`btn ghost ${className}`} onClick={copy}>{done ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy email</>}</button>;
// }

// function ContactBand() {
//   return (
//     <Reveal>
//       <section className="band">
//         <h2>Have a project in mind?</h2>
//         <p>Tell me what you're building and I'll reply with next steps.</p>
//         <div className="actions">
//           <Magnetic className="btn solid" href="#/contact">Get in touch <ArrowUpRight size={16} /></Magnetic>
//         </div>
//       </section>
//     </Reveal>
//   );
// }

// /* ---------- pages ---------- */
// function Home() {
//   const live = projects.filter((p) => p.status).length;
//   const stats = [[projects.length, "Projects built"], [live, "Live product"], [skills.length, "Technologies"], [services.length, "Services offered"]];
//   const featured = projects.find((p) => p.status);
//   const hero = useRef(null);
//   const onMove = (e) => {
//     const r = hero.current.getBoundingClientRect();
//     hero.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
//     hero.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
//   };
//   return (
//     <>
//       <section className="hero wrap" ref={hero} onMouseMove={onMove}>
//         <div className="hero-copy">
//           <p className="kicker">Freelance full-stack developer</p>
//           <h1>{profile.headline} <Rotator words={profile.rotating} /></h1>
//           <p className="lede">{profile.intro}</p>
//           <div className="actions">
//             <Magnetic className="btn solid" href="#/contact">Start a project <ArrowUpRight size={16} /></Magnetic>
//             <Magnetic className="btn ghost" href="#/work">View my work</Magnetic>
//           </div>
//           <p className="loc"><MapPin size={14} /> {profile.location}</p>
//         </div>
//         <div className="hero-art" aria-hidden="true">
//           <div className="float f1"><small>Live product</small><b>Dinora</b><span>Restaurant SaaS</span></div>
//           <div className="float f2"><small>Stack</small><b>React · Node.js</b><span>Express · MongoDB</span></div>
//           <div className="float f3"><small>Payments</small><b>Razorpay</b><span>Orders &amp; subscriptions</span></div>
//           <div className="orb" />
//         </div>
//       </section>

//       <section className="wrap stats">
//         {stats.map(([n, l], i) => (
//           <Reveal key={l} delay={i * 80}><div className="stat"><b><Counter to={n} /></b><span>{l}</span></div></Reveal>
//         ))}
//       </section>

//       <section className="wrap block">
//         <Reveal><h2>What I can build for you</h2><p className="sub">From a single page to a full platform.</p></Reveal>
//         <div className="grid3">
//           {services.map((s, i) => (
//             <Reveal key={s.title} delay={(i % 3) * 90}>
//               <Tilt className="card service"><h3>{s.title}</h3><p>{s.text}</p></Tilt>
//             </Reveal>
//           ))}
//         </div>
//       </section>

//       {featured && (
//         <section className="wrap block">
//           <Reveal><h2>Featured work</h2></Reveal>
//           <Reveal><ProjectCard p={featured} /></Reveal>
//           <Reveal><a className="link big" href="#/work">See all projects <ArrowUpRight size={16} /></a></Reveal>
//         </section>
//       )}

//       <section className="marquee" aria-label="Technologies">
//         <div className="track">{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div>
//       </section>

//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function Work() {
//   const kinds = useMemo(() => ["All", ...new Set(projects.map((p) => p.kind))], []);
//   const [kind, setKind] = useState("All");
//   const [q, setQ] = useState("");
//   const list = projects.filter((p) => (kind === "All" || p.kind === kind) && (p.name + p.text + p.tags.join(" ")).toLowerCase().includes(q.toLowerCase()));
//   return (
//     <>
//       <section className="wrap page-head">
//         <p className="kicker">Selected work</p>
//         <h1>Projects</h1>
//         <p className="lede">Products and applications I've built end to end.</p>
//       </section>
//       <section className="wrap">
//         <div className="tools">
//           <div className="chips">{kinds.map((k) => <button key={k} className={`chip ${kind === k ? "on" : ""}`} onClick={() => setKind(k)}>{k}</button>)}</div>
//           <input type="search" placeholder="Search projects or technology" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
//         </div>
//         <div className="grid2" key={kind + q}>
//           {list.map((p, i) => <div className="pop" style={{ animationDelay: `${i * 70}ms` }} key={p.name}><ProjectCard p={p} /></div>)}
//           {!list.length && <p className="empty">No projects match. Clear the search or choose “All”.</p>}
//         </div>
//       </section>
//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function About() {
//   return (
//     <>
//       <section className="wrap page-head">
//         <p className="kicker">About</p>
//         <h1>Curious by nature. Builder by choice.</h1>
//       </section>
//       <section className="wrap about">
//         <div>{about.paragraphs.map((t, i) => <Reveal key={i} delay={i * 80}><p>{t}</p></Reveal>)}</div>
//         <Reveal><dl className="card facts">{about.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl></Reveal>
//       </section>
//       <section className="wrap block">
//         <Reveal><h2>Toolkit</h2></Reveal>
//         <div className="skill-grid">{skills.map((s, i) => <Reveal key={s} delay={(i % 5) * 50}><span className="skill">{s}</span></Reveal>)}</div>
//       </section>
//       <div className="wrap"><ContactBand /></div>
//     </>
//   );
// }

// function Contact() {
//   return (
//     <section className="wrap contact">
//       <p className="kicker">Contact</p>
//       <h1>Let's build something together.</h1>
//       <p className="lede">Send me a short note about your idea, timeline and budget. I'll get back to you with next steps.</p>
//       <div className="contact-card card">
//         <span className="label">Email</span>
//         <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>


//         {/* <div className="actions">
//           <Magnetic className="btn solid" href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}>Send an email <Mail size={16} /></Magnetic>
//           <CopyEmail />
//         </div> */}

//         {/* new */}
//         <div className="actions">
//   <Magnetic
//     className="btn solid"
//     href={`https://wa.me/${profile.phone}?text=${encodeURIComponent("Hi Ankit, I'm interested in discussing a project.")}`}
//     target="_blank"
//     rel="noreferrer"
//   >
//     WhatsApp me <ArrowUpRight size={16} />
//   </Magnetic>

//   <Magnetic
//     className="btn ghost"
//     href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}
//   >
//     Send an email <Mail size={16} />
//   </Magnetic>

//   <CopyEmail />
// </div>



//         <p className="loc"><MapPin size={14} /> {profile.location}</p>
//       </div>
//     </section>
//   );
// }

// /* ---------- app ---------- */
// export default function App() {
//   const route = useRoute();
//   const [theme, setTheme] = useState(() => {
//     try { return localStorage.getItem("theme") || "dark"; } catch { return "dark"; }
//   });
//   useEffect(() => {
//     document.documentElement.dataset.theme = theme;
//     try { localStorage.setItem("theme", theme); } catch {}
//   }, [theme]);
//   useEffect(() => {
//     const on = (e) => { document.documentElement.style.setProperty("--gx", `${e.clientX}px`); document.documentElement.style.setProperty("--gy", `${e.clientY}px`); };
//     addEventListener("mousemove", on);
//     return () => removeEventListener("mousemove", on);
//   }, []);
//   const Page = { "/": Home, "/work": Work, "/about": About, "/contact": Contact }[route];
//   return (
//     <>
//       <div className="glow" aria-hidden="true" />
//       <Nav route={route} theme={theme} setTheme={setTheme} />
//       <main key={route} className="page"><Page /></main>
//       <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}. All rights reserved.</footer>
//     </>
//   );
// }