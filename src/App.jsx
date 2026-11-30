import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, ExternalLink, Mail, MapPin, Menu, Moon, Sun, X } from "lucide-react";
import { profile, services, projects, skills, about } from "./data";
import "./App.css";

const PAGES = [["/", "Home"], ["/work", "Work"], ["/about", "About"], ["/contact", "Contact"]];

/* ---------- hooks & small interactive pieces ---------- */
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

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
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
  return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")}>{children}</div>;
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
  return <span className="rot"><span key={i}>{words[i]}</span></span>;
}

/* ---------- navigation ---------- */
function Nav({ route, theme, setTheme }) {
  const [open, setOpen] = useState(false);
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

  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  useEffect(() => setOpen(false), [route]);

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />
      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <a className="brand" href="#/" aria-label="Home">
          <span className="mark">ANKIT</span>
          {/* <span className="brand-name">{profile.name}</span> */}
        </a>

        <nav className="pills" aria-label="Main">
          <span className="pill-bg" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
          {PAGES.map(([path, label]) => (
            <a key={path} href={`#${path}`} ref={(el) => (links.current[path] = el)} className={route === path ? "active" : ""}>{label}</a>
          ))}
        </nav>

        <div className="nav-right">
          {profile.available && <span className="status"><i /> Available</span>}
          <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch theme">
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <div className={`sheet ${open ? "open" : ""}`}>
        {PAGES.map(([path, label], i) => (
          <a key={path} href={`#${path}`} style={{ transitionDelay: open ? `${80 + i * 70}ms` : "0ms" }} className={route === path ? "active" : ""}>{label}</a>
        ))}
      </div>
    </>
  );
}

/* ---------- shared blocks ---------- */
function ProjectCard({ p }) {
  return (
    <Tilt className={`card project ${p.status ? "wide" : ""}`}>
      <div className="project-top">
        <h3>{p.name}</h3>
        <span className="badge">{p.status ? <><i className="dot" /> {p.status}</> : p.kind}</span>
      </div>
      <p>{p.text}</p>
      <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      {p.link && <a className="link" href={p.link} target="_blank" rel="noreferrer">Visit live site <ExternalLink size={14} /></a>}
    </Tilt>
  );
}

function CopyEmail({ className = "" }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
  };
  return <button className={`btn ghost ${className}`} onClick={copy}>{done ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy email</>}</button>;
}

function ContactBand() {
  return (
    <Reveal>
      <section className="band">
        <h2>Have a project in mind?</h2>
        <p>Tell me what you're building and I'll reply with next steps.</p>
        <div className="actions">
          <Magnetic className="btn solid" href="#/contact">Get in touch <ArrowUpRight size={16} /></Magnetic>
        </div>
      </section>
    </Reveal>
  );
}

/* ---------- pages ---------- */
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
      <section className="hero wrap" ref={hero} onMouseMove={onMove}>
        <div className="hero-copy">
          <p className="kicker">Freelance full-stack developer</p>
          <h1>{profile.headline} <Rotator words={profile.rotating} /></h1>
          <p className="lede">{profile.intro}</p>
          <div className="actions">
            <Magnetic className="btn solid" href="#/contact">Start a project <ArrowUpRight size={16} /></Magnetic>
            <Magnetic className="btn ghost" href="#/work">View my work</Magnetic>
          </div>
          <p className="loc"><MapPin size={14} /> {profile.location}</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="float f1"><small>Live product</small><b>Dinora</b><span>Restaurant SaaS</span></div>
          <div className="float f2"><small>Stack</small><b>React · Node.js</b><span>Express · MongoDB</span></div>
          <div className="float f3"><small>Payments</small><b>Razorpay</b><span>Orders &amp; subscriptions</span></div>
          <div className="orb" />
        </div>
      </section>

      <section className="wrap stats">
        {stats.map(([n, l], i) => (
          <Reveal key={l} delay={i * 80}><div className="stat"><b><Counter to={n} /></b><span>{l}</span></div></Reveal>
        ))}
      </section>

      <section className="wrap block">
        <Reveal><h2>What I can build for you</h2><p className="sub">From a single page to a full platform.</p></Reveal>
        <div className="grid3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 90}>
              <Tilt className="card service"><h3>{s.title}</h3><p>{s.text}</p></Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {featured && (
        <section className="wrap block">
          <Reveal><h2>Featured work</h2></Reveal>
          <Reveal><ProjectCard p={featured} /></Reveal>
          <Reveal><a className="link big" href="#/work">See all projects <ArrowUpRight size={16} /></a></Reveal>
        </section>
      )}

      <section className="marquee" aria-label="Technologies">
        <div className="track">{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div>
      </section>

      <div className="wrap"><ContactBand /></div>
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
      <section className="wrap page-head">
        <p className="kicker">Selected work</p>
        <h1>Projects</h1>
        <p className="lede">Products and applications I've built end to end.</p>
      </section>
      <section className="wrap">
        <div className="tools">
          <div className="chips">{kinds.map((k) => <button key={k} className={`chip ${kind === k ? "on" : ""}`} onClick={() => setKind(k)}>{k}</button>)}</div>
          <input type="search" placeholder="Search projects or technology" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
        </div>
        <div className="grid2" key={kind + q}>
          {list.map((p, i) => <div className="pop" style={{ animationDelay: `${i * 70}ms` }} key={p.name}><ProjectCard p={p} /></div>)}
          {!list.length && <p className="empty">No projects match. Clear the search or choose “All”.</p>}
        </div>
      </section>
      <div className="wrap"><ContactBand /></div>
    </>
  );
}

function About() {
  return (
    <>
      <section className="wrap page-head">
        <p className="kicker">About</p>
        <h1>Curious by nature. Builder by choice.</h1>
      </section>
      <section className="wrap about">
        <div>{about.paragraphs.map((t, i) => <Reveal key={i} delay={i * 80}><p>{t}</p></Reveal>)}</div>
        <Reveal><dl className="card facts">{about.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl></Reveal>
      </section>
      <section className="wrap block">
        <Reveal><h2>Toolkit</h2></Reveal>
        <div className="skill-grid">{skills.map((s, i) => <Reveal key={s} delay={(i % 5) * 50}><span className="skill">{s}</span></Reveal>)}</div>
      </section>
      <div className="wrap"><ContactBand /></div>
    </>
  );
}

function Contact() {
  return (
    <section className="wrap contact">
      <p className="kicker">Contact</p>
      <h1>Let's build something together.</h1>
      <p className="lede">Send me a short note about your idea, timeline and budget. I'll get back to you with next steps.</p>
      <div className="contact-card card">
        <span className="label">Email</span>
        <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>


        {/* <div className="actions">
          <Magnetic className="btn solid" href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}>Send an email <Mail size={16} /></Magnetic>
          <CopyEmail />
        </div> */}

        {/* new */}
        <div className="actions">
  <Magnetic
    className="btn solid"
    href={`https://wa.me/${profile.phone}?text=${encodeURIComponent("Hi Ankit, I'm interested in discussing a project.")}`}
    target="_blank"
    rel="noreferrer"
  >
    WhatsApp me <ArrowUpRight size={16} />
  </Magnetic>

  <Magnetic
    className="btn ghost"
    href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}
  >
    Send an email <Mail size={16} />
  </Magnetic>

  <CopyEmail />
</div>



        <p className="loc"><MapPin size={14} /> {profile.location}</p>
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
      <div className="glow" aria-hidden="true" />
      <Nav route={route} theme={theme} setTheme={setTheme} />
      <main key={route} className="page"><Page /></main>
      <footer className="wrap foot">© {new Date().getFullYear()} {profile.name}. All rights reserved.</footer>
    </>
  );
}






































// import { useEffect, useMemo, useState } from "react";
// import { ArrowUpRight, ExternalLink, Code2, Mail, Moon, Sun, Check } from "lucide-react";
// import { profile, services, projects, skills, about } from "./data";
// import "./App.css";

// const LinkedinIcon = ({ size = 18 }) => (
//   <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
//     <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.25H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V21h-4V9.75Z" />
//   </svg>
// );

// const NAV = [["services", "Services"], ["work", "Work"], ["about", "About"], ["order", "Start a project"]];
// const TIMELINES = ["Within a month", "1–3 months", "Flexible"];

// function useActiveSection(ids) {
//   const [active, setActive] = useState(ids[0]);
//   useEffect(() => {
//     const io = new IntersectionObserver(
//       (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
//       { rootMargin: "-40% 0px -55% 0px" }
//     );
//     ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)));
//     return () => io.disconnect();
//   }, [ids]);
//   return active;
// }

// function Ticket() {
//   const lines = useMemo(
//     () => [["Idea", "discussed"], ["Design & plan", "agreed"], ["Frontend", "built"], ["Backend & database", "built"], ["Payments & auth", "integrated"], ["Deployed", "live"]],
//     []
//   );
//   const [shown, setShown] = useState(0);
//   useEffect(() => {
//     if (shown >= lines.length) return;
//     const t = setTimeout(() => setShown((s) => s + 1), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
//     return () => clearTimeout(t);
//   }, [shown, lines.length]);
//   return (
//     <div className="ticket" aria-label="Project ticket from idea to launch">
//       <div className="ticket-head"><b>Order #{new Date().getFullYear()}</b><span>Table: your idea</span></div>
//       <ul>
//         {lines.slice(0, shown).map(([a, b]) => (
//           <li key={a}><span>{a}</span><i /><em>{b}</em></li>
//         ))}
//       </ul>
//       <div className="ticket-foot">{shown >= lines.length ? "Ready to serve" : "Printing…"}</div>
//     </div>
//   );
// }

// export default function App() {
//   const [theme, setTheme] = useState(() => {
//     try { return localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
//     catch { return "light"; }
//   });
//   useEffect(() => {
//     document.documentElement.dataset.theme = theme;
//     try { localStorage.setItem("theme", theme); } catch {}
//   }, [theme]);

//   const active = useActiveSection(NAV.map(([id]) => id));
//   const [picked, setPicked] = useState([]);
//   const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

//   const allTags = useMemo(() => ["All", ...new Set(projects.map((p) => p.kind))], []);
//   const [filter, setFilter] = useState("All");
//   const [query, setQuery] = useState("");
//   const visible = projects.filter(
//     (p) => (filter === "All" || p.kind === filter) &&
//       (p.name + p.text + p.tags.join(" ")).toLowerCase().includes(query.toLowerCase())
//   );

//   const [form, setForm] = useState({ name: "", timeline: TIMELINES[0], note: "" });
//   const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
//   const chosen = services.filter((s) => picked.includes(s.id));
//   const body = `Hi Ankit,\n\nI'm ${form.name || "(name)"}.\nI need: ${chosen.map((s) => s.title).join(", ") || "(not selected)"}\nTimeline: ${form.timeline}\n\n${form.note}`;
//   const mailto = `mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(body)}`;

//   return (
//     <>
//       <header className="bar">
//         <a className="logo" href="#top">{profile.name.split(" ")[0].toLowerCase()}</a>
//         <nav>
//           {NAV.map(([id, label]) => (
//             <a key={id} href={`#${id}`} className={active === id ? "on" : ""}>{label}</a>
//           ))}
//         </nav>
//         <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch colour theme">
//           {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
//         </button>
//       </header>

//       <main id="top">
//         <section className="hero wrap">
//           <div>
//             {profile.available && <p className="avail"><span /> Taking on freelance projects</p>}
//             <h1>{profile.headline}</h1>
//             <p className="lede">{profile.intro}</p>
//             <div className="actions">
//               <a className="btn solid" href="#order">Start a project <ArrowUpRight size={16} /></a>
//               <a className="btn" href="#work">See my work</a>
//             </div>
//             <p className="meta">{profile.location}</p>
//           </div>
//           <Ticket />
//         </section>

//         <section id="services" className="wrap block">
//           <h2>What can I build for you?</h2>
//           <p className="sub">Tap the services you need — they're added to your project request below.</p>
//           <div className="menu">
//             {services.map((s) => {
//               const on = picked.includes(s.id);
//               return (
//                 <button key={s.id} className={`dish ${on ? "on" : ""}`} onClick={() => toggle(s.id)} aria-pressed={on}>
//                   <span><b>{s.title}</b><small>{s.text}</small></span>
//                   <em>{on ? <Check size={16} /> : "Add"}</em>
//                 </button>
//               );
//             })}
//           </div>
//         </section>

//         <section id="work" className="wrap block">
//           <h2>Things I've built</h2>
//           <div className="tools">
//             <div className="chips">
//               {allTags.map((t) => (
//                 <button key={t} className={filter === t ? "chip on" : "chip"} onClick={() => setFilter(t)}>{t}</button>
//               ))}
//             </div>
//             <input type="search" placeholder="Search by name or tech…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search projects" />
//           </div>
//           <div className="projects">
//             {visible.map((p) => (
//               <article key={p.name} className={p.status ? "proj hero-proj" : "proj"}>
//                 <header><h3>{p.name}</h3><span>{p.status ? <><i className="live" /> {p.status}</> : p.kind}</span></header>
//                 <p>{p.text}</p>
//                 <ul>{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
//                 {p.link && <a href={p.link} target="_blank" rel="noreferrer">Visit {p.name.toLowerCase()}.in <ExternalLink size={14} /></a>}
//               </article>
//             ))}
//             {!visible.length && <p className="empty">No projects match. Clear the search or pick “All”.</p>}
//           </div>
//         </section>

//         <section id="about" className="wrap block about">
//           <div>
//             <h2>About me</h2>
//             {about.paragraphs.map((t) => <p key={t}>{t}</p>)}
//             <div className="skills">{skills.map((s) => <span key={s}>{s}</span>)}</div>
//           </div>
//           <dl>
//             {about.facts.map((f) => (<div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>))}
//           </dl>
//         </section>

//         <section id="order" className="wrap block">
//           <h2>Start a project</h2>
//           <p className="sub">Fill this in and your email app opens with the request ready to send.</p>
//           <div className="order">
//             <div className="fields">
//               <label>Your name<input value={form.name} onChange={set("name")} autoComplete="name" /></label>
//               <label>Timeline
//                 <select value={form.timeline} onChange={set("timeline")}>{TIMELINES.map((t) => <option key={t}>{t}</option>)}</select>
//               </label>
//               <label>What are you building?<textarea rows={5} value={form.note} onChange={set("note")} /></label>
//             </div>
//             <div className="ticket slip">
//               <div className="ticket-head"><b>Your request</b><span>{form.timeline}</span></div>
//               <ul>
//                 {chosen.length ? chosen.map((s) => <li key={s.id}><span>{s.title}</span><i /><button onClick={() => toggle(s.id)} aria-label={`Remove ${s.title}`}>×</button></li>)
//                   : <li className="faint">Nothing selected yet. Pick services above.</li>}
//               </ul>
//               <a className="btn solid full" href={mailto}>Send by email <Mail size={16} /></a>
//               <a className="alt" href={profile.formUrl} target="_blank" rel="noreferrer">Or use the Google Form</a>
//             </div>
//           </div>
//         </section>
//       </main>

//       <footer className="wrap foot">
//         <span>© {new Date().getFullYear()} {profile.name}</span>
//         <span className="soc">
//           <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer"><Code2 size={18} /></a>
//           <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><LinkedinIcon size={18} /></a>
//           <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={18} /></a>
//         </span>
//       </footer>
//     </>
//   );
// }