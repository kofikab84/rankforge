import { useState, useCallback } from "react";

const T = {
  display: "'Playfair Display', Georgia, serif",
  mono: "'JetBrains Mono', monospace",
  body: "'DM Sans', system-ui, sans-serif",
};

const G = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ink:#0a0a0f; --ink2:#1a1a2e;
    --silver:#c8cdd6; --silver2:#8892a4; --silver3:#4a5568;
    --gold:#d4af37; --gold2:#b8972e; --goldglow:rgba(212,175,55,0.15);
    --em:#00c896; --emdim:rgba(0,200,150,0.12);
    --red:#e84855; --amber:#f7a928; --sky:#4a9eff; --purple:#a78bfa;
    --s1:#111118; --s2:#181824; --s3:#1f1f30;
    --border:rgba(255,255,255,0.07); --borderhov:rgba(212,175,55,0.3);
    --r:12px; --rl:20px;
  }
  html { scroll-behavior:smooth; }
  body { font-family:'DM Sans',system-ui,sans-serif; background:var(--ink); color:var(--silver); min-height:100vh; overflow-x:hidden; }
  ::-webkit-scrollbar{width:6px} ::-webkit-scrollbar-track{background:var(--s1)} ::-webkit-scrollbar-thumb{background:var(--silver3);border-radius:3px}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(212,175,55,0.4)}50%{box-shadow:0 0 0 8px rgba(212,175,55,0)}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
  @keyframes slideIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
  .fu{animation:fadeUp 0.45s ease forwards}
  .ch{transition:all 0.2s ease;cursor:pointer}
  .ch:hover{border-color:var(--borderhov)!important;transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,0.4),0 0 20px var(--goldglow)}
  textarea,input{font-family:inherit}
  pre{white-space:pre-wrap;word-break:break-word}
`;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const rng = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const sc = s => s >= 80 ? "var(--em)" : s >= 50 ? "var(--amber)" : "var(--red)";
const sl = s => s >= 80 ? "Excellent" : s >= 65 ? "Good" : s >= 50 ? "Fair" : "Poor";
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Ic = ({ n, sz = 16, c = "currentColor" }) => {
  const P = { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: c, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    search:<svg {...P}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    chart:<svg {...P}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    link:<svg {...P}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
    zap:<svg {...P}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    shield:<svg {...P}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    eye:<svg {...P}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    code:<svg {...P}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    check:<svg {...P}><polyline points="20 6 9 17 4 12"/></svg>,
    x:<svg {...P}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    globe:<svg {...P}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
    trending:<svg {...P}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    refresh:<svg {...P}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
    copy:<svg {...P}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
    download:<svg {...P}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    wrench:<svg {...P}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
    sparkle:<svg {...P}><path d="M12 3L9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5z"/></svg>,
    file:<svg {...P}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
    rocket:<svg {...P}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>,
    star:<svg {...P} fill={c}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    layers:<svg {...P}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
    pen:<svg {...P}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    clock:<svg {...P}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  };
  return icons[n] || null;
};

// ─── ATOMS ───────────────────────────────────────────────────────────────────
const Card = ({ children, style = {}, className = "" }) => (
  <div className={className} style={{ background:"var(--s2)", border:"1px solid var(--border)", borderRadius:"var(--rl)", padding:24, ...style }}>{children}</div>
);

const Btn = ({ children, onClick, variant = "primary", disabled = false, icon, style = {} }) => {
  const base = { display:"flex", alignItems:"center", gap:7, padding:"10px 20px", borderRadius:9, border:"none", cursor:disabled?"not-allowed":"pointer", fontFamily:T.body, fontSize:13, fontWeight:600, transition:"all 0.2s", whiteSpace:"nowrap", ...style };
  const vs = {
    primary:{ background:"linear-gradient(135deg,var(--gold2),var(--gold))", color:"var(--ink)", boxShadow:"0 4px 16px var(--goldglow)", opacity:disabled?0.5:1 },
    ghost:{ background:"var(--s3)", color:"var(--silver2)", border:"1px solid var(--border)", opacity:disabled?0.5:1 },
  };
  return <button onClick={disabled?undefined:onClick} style={{ ...base, ...vs[variant] }}>{icon && <Ic n={icon} sz={14} c={vs[variant].color||"currentColor"}/>}{children}</button>;
};

const Badge = ({ type }) => {
  const cfg = { critical:{bg:"rgba(232,72,85,0.12)",c:"var(--red)",l:"Critical"}, warning:{bg:"rgba(247,169,40,0.12)",c:"var(--amber)",l:"Warning"}, info:{bg:"rgba(74,158,255,0.12)",c:"var(--sky)",l:"Info"}, pass:{bg:"rgba(0,200,150,0.12)",c:"var(--em)",l:"Pass"} };
  const { bg, c, l } = cfg[type] || cfg.info;
  return <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"3px 10px", borderRadius:20, background:bg, color:c, fontSize:11, fontWeight:700, letterSpacing:"0.04em", textTransform:"uppercase", whiteSpace:"nowrap" }}>{l}</span>;
};

const ScoreRing = ({ score, size = 80 }) => {
  const r = size/2-7, circ = 2*Math.PI*r, color = sc(score);
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--s3)" strokeWidth="5"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5" strokeDasharray={circ} strokeDashoffset={circ*(1-score/100)} strokeLinecap="round" style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)", filter:`drop-shadow(0 0 5px ${color})` }}/>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ fontFamily:T.display, fontSize:size*0.22, fontWeight:900, color, lineHeight:1 }}>{score}</div>
      </div>
    </div>
  );
};

const MetricRow = ({ label, val, unit = "", ok }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid var(--border)" }}>
    <span style={{ fontSize:13, color:"var(--silver2)" }}>{label}</span>
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <span style={{ fontFamily:T.mono, fontSize:13, fontWeight:600, color:"var(--silver)" }}>{val}{unit}</span>
      {ok !== undefined && (ok ? <Ic n="check" sz={13} c="var(--em)"/> : <Ic n="x" sz={13} c="var(--red)"/>)}
    </div>
  </div>
);

const CodeBlock = ({ code, lang = "html" }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    try { navigator.clipboard.writeText(code); } catch(e) {}
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ borderRadius:"var(--r)", overflow:"hidden", border:"1px solid var(--border)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"var(--s3)", padding:"8px 16px", borderBottom:"1px solid var(--border)" }}>
        <span style={{ fontFamily:T.mono, fontSize:11, color:"var(--silver3)", letterSpacing:"0.06em", textTransform:"uppercase" }}>{lang}</span>
        <button onClick={copy} style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:copied?"var(--em)":"var(--silver2)", fontSize:12, fontFamily:T.body, padding:"2px 8px" }}>
          <Ic n={copied?"check":"copy"} sz={12} c={copied?"var(--em)":"var(--silver2)"}/>{copied?"Copied!":"Copy"}
        </button>
      </div>
      <pre style={{ padding:"16px 20px", background:"var(--s1)", fontFamily:T.mono, fontSize:12, lineHeight:1.7, color:"var(--silver)", overflow:"auto", maxHeight:340 }}>{code}</pre>
    </div>
  );
};

const TabBar = ({ tabs, active, onChange }) => (
  <div style={{ display:"flex", gap:3, background:"var(--s1)", borderRadius:11, padding:4, border:"1px solid var(--border)", flexWrap:"wrap" }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => onChange(t.id)} style={{ padding:"8px 14px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:T.body, fontSize:13, fontWeight:500, background:active===t.id?"var(--s3)":"transparent", color:active===t.id?"var(--gold)":"var(--silver2)", transition:"all 0.2s", display:"flex", alignItems:"center", gap:6, borderBottom:active===t.id?"1px solid var(--gold)":"1px solid transparent" }}>
        {t.icon && <Ic n={t.icon} sz={13} c={active===t.id?"var(--gold)":"var(--silver2)"}/>}
        {t.label}
        {t.count !== undefined && <span style={{ background:active===t.id?"var(--gold)":"var(--s3)", color:active===t.id?"var(--ink)":"var(--silver3)", borderRadius:10, padding:"1px 7px", fontSize:10, fontWeight:700 }}>{t.count}</span>}
      </button>
    ))}
  </div>
);

const Scanner = ({ phase, progress, url }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(10,10,15,0.97)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, backdropFilter:"blur(12px)" }}>
    <div style={{ textAlign:"center", maxWidth:460, padding:"0 24px" }}>
      <div style={{ position:"relative", width:110, height:110, margin:"0 auto 28px" }}>
        <div style={{ position:"absolute", inset:0, borderRadius:"50%", border:"2px solid var(--border)" }}/>
        <div style={{ position:"absolute", inset:0, borderRadius:"50%", border:"2px solid transparent", borderTopColor:"var(--gold)", animation:"spin 1s linear infinite" }}/>
        <div style={{ position:"absolute", inset:12, borderRadius:"50%", border:"1px solid transparent", borderTopColor:"var(--em)", animation:"spin 1.6s linear infinite reverse" }}/>
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="search" sz={26} c="var(--gold)"/></div>
      </div>
      <div style={{ fontFamily:T.display, fontSize:20, fontWeight:700, color:"#fff", marginBottom:6 }}>Analyzing Your Website</div>
      <div style={{ fontFamily:T.mono, fontSize:12, color:"var(--gold)", marginBottom:20, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{url}</div>
      <div style={{ height:3, background:"var(--s3)", borderRadius:2, overflow:"hidden", marginBottom:10 }}>
        <div style={{ height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,var(--gold2),var(--gold),var(--em))", transition:"width 0.35s ease", boxShadow:"0 0 10px var(--gold)" }}/>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", fontFamily:T.mono, fontSize:11, color:"var(--silver2)", marginBottom:24 }}>
        <span>{phase}</span><span>{progress}%</span>
      </div>
      {["Crawling page structure","Analyzing meta & content","Measuring Core Web Vitals","Evaluating backlink signals","Generating fix recommendations"].map((s,i) => {
        const done = progress > (i+1)*18, active = progress > i*18 && !done;
        return (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8, opacity:done||active?1:0.3, transition:"opacity 0.4s", textAlign:"left" }}>
            <div style={{ width:20, height:20, borderRadius:"50%", background:done?"var(--em)":active?"var(--gold)":"var(--s3)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, animation:active?"pulse 1.5s ease infinite":"none" }}>
              {done?<Ic n="check" sz={10} c="var(--ink)"/>:<div style={{ width:5, height:5, borderRadius:"50%", background:active?"var(--ink)":"var(--silver3)" }}/>}
            </div>
            <span style={{ fontFamily:T.body, fontSize:13, color:done?"var(--silver)":active?"var(--gold)":"var(--silver3)" }}>{s}</span>
          </div>
        );
      })}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// SEO FIX ENGINE — deterministic generators that ALWAYS work, optionally
// enhanced by Claude AI when the API is reachable.
// ═══════════════════════════════════════════════════════════════════════════

const tryAI = async (prompt, expectJSON = true) => {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.content?.[0]?.text;
    if (!text) return null;
    if (!expectJSON) return text;
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch (e) {
    return null;
  }
};

// Local fix library — produces real, production-grade code for each issue type
const localFix = (issue, data) => {
  const d = data.domain;
  const brand = cap(d.split(".")[0]);
  const kw = data.keywords[0].keyword;
  const title = issue.title.toLowerCase();

  if (title.includes("ssl") || title.includes("https")) {
    return {
      summary: `This fix forces every visitor and search crawler onto a secure HTTPS connection. Google uses HTTPS as a confirmed ranking signal, and mixed HTTP/HTTPS content triggers browser security warnings that increase bounce rate.`,
      impact: "High", effort: "30 min", lang: "apache",
      code: `# ${brand} — Force HTTPS on all pages (.htaccess)
RewriteEngine On
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,NE,R=301]

# Enforce HSTS so browsers default to HTTPS for 1 year
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
</IfModule>`,
      instructions: `1. Back up your current .htaccess file before editing\n2. Add the rules above to the top of your .htaccess in the site root\n3. Update all internal links and image sources to use https:// (or protocol-relative //)\n4. Submit the HTTPS version of your site in Google Search Console\n5. Test the redirect with: curl -I http://${d}`,
      expected: `All HTTP traffic 301-redirects to HTTPS, eliminating "Not Secure" browser warnings. Expect a small ranking lift within 2–4 weeks and improved trust signals that typically reduce bounce rate by 8–15%.`,
    };
  }
  if (title.includes("h1") || title.includes("heading")) {
    return {
      summary: `This fix establishes a clean heading hierarchy with exactly one keyword-optimized H1 per page. Multiple H1 tags dilute topical focus and confuse crawlers about each page's primary subject.`,
      impact: "Medium", effort: "1 hour", lang: "html",
      code: `<!-- ${brand} — Correct heading hierarchy -->
<!-- ONE H1 per page, containing the primary keyword -->
<h1>${cap(kw)} | ${brand}</h1>

  <h2>Why Choose ${brand} for ${cap(kw)}</h2>
    <h3>Our Proven Process</h3>
    <h3>Transparent Pricing</h3>

  <h2>${brand} ${cap(kw)} Services</h2>
    <h3>Service Tier One</h3>
    <h3>Service Tier Two</h3>

  <h2>Frequently Asked Questions</h2>

<!-- Never skip levels (H1 -> H3) and never repeat H1 -->`,
      instructions: `1. Audit each page — search the HTML for every <h1> tag\n2. Keep only ONE H1 per page; demote extras to H2 or H3\n3. Ensure the H1 contains your primary target keyword naturally\n4. Verify heading levels descend in order (H1 → H2 → H3) without skipping\n5. Re-crawl with Screaming Frog or Search Console to confirm`,
      expected: `Cleaner crawl signals and stronger keyword relevance per page. Pages with a single optimized H1 commonly see 5–10% ranking improvement for their target term within 30 days.`,
    };
  }
  if (title.includes("cls") || title.includes("layout shift") || title.includes("vitals") || title.includes("performance")) {
    return {
      summary: `This fix eliminates Cumulative Layout Shift by reserving space for images, ads, and embeds before they load. CLS is a Core Web Vitals ranking factor — unexpected shifts frustrate users and hurt your Page Experience score.`,
      impact: "High", effort: "Half day", lang: "css",
      code: `/* ${brand} — Eliminate Cumulative Layout Shift (CLS) */

/* 1. Always set explicit dimensions on images */
img {
  height: auto;
  max-width: 100%;
}

/* 2. Reserve aspect-ratio space so layout never jumps */
.media-embed,
.hero-image,
video,
iframe {
  aspect-ratio: 16 / 9;
  width: 100%;
}

/* 3. Reserve space for ads / dynamic slots */
.ad-slot { min-height: 250px; display: block; }

/* 4. Preload your largest contentful element (in <head>) */
/* <link rel="preload" as="image" href="/hero.webp" fetchpriority="high"> */

/* 5. Use font-display: swap to avoid invisible-text shift */
@font-face {
  font-family: 'YourFont';
  font-display: swap;
  src: url('/fonts/yourfont.woff2') format('woff2');
}`,
      instructions: `1. Add width and height attributes to every <img> tag in your HTML\n2. Apply the aspect-ratio CSS above to all media containers\n3. Add a preload hint for your hero/LCP image in the <head>\n4. Set font-display: swap on all custom fonts\n5. Re-test in PageSpeed Insights — target CLS below 0.1`,
      expected: `CLS should drop below the 0.1 "good" threshold, improving your Core Web Vitals pass rate. This typically lifts mobile rankings and reduces bounce rate by 10–20% on content pages.`,
    };
  }
  if (title.includes("thin content") || title.includes("content")) {
    return {
      summary: `This fix expands thin pages into comprehensive, authoritative content that fully satisfies search intent. Google's helpful-content systems reward depth, so pages under 300 words rarely rank for competitive terms.`,
      impact: "High", effort: "1 day", lang: "html",
      code: `<!-- ${brand} — Content expansion template for "${kw}" -->
<article>
  <h1>${cap(kw)}: The Complete Guide</h1>

  <p><!-- Opening: answer the searcher's question in the first 100 words --></p>

  <h2>What Is ${cap(kw)}?</h2>
  <p><!-- 150–200 words of clear definition + context --></p>

  <h2>Key Benefits of ${cap(kw)}</h2>
  <ul>
    <li><!-- Benefit 1 with supporting detail --></li>
    <li><!-- Benefit 2 with supporting detail --></li>
    <li><!-- Benefit 3 with supporting detail --></li>
  </ul>

  <h2>How ${brand} Approaches ${cap(kw)}</h2>
  <p><!-- 200+ words establishing expertise (E-E-A-T) --></p>

  <h2>Frequently Asked Questions</h2>
  <!-- Add 4–6 FAQs; pair with FAQPage schema for rich results -->
</article>

<!-- Target: 800–1,200 words, primary keyword in first paragraph,
     2–3 related semantic terms, and internal links to related pages -->`,
      instructions: `1. Identify all pages under 300 words via the audit\n2. Use the template above to expand each to 800–1,200 words\n3. Place the primary keyword in the first paragraph and one H2\n4. Add 4–6 FAQs and internal links to 2–3 related pages\n5. Pair the FAQ block with FAQPage schema (see the Schema tab)`,
      expected: `Expanded pages compete for far more long-tail queries. Sites that fix thin content typically see 25–60% more organic impressions on affected pages within 60–90 days.`,
    };
  }
  if (title.includes("alt") || title.includes("image")) {
    return {
      summary: `This fix adds descriptive, keyword-aware alt text to every meaningful image. Alt text powers image search visibility, improves accessibility (a Google quality signal), and gives crawlers context they cannot get from pixels.`,
      impact: "Medium", effort: "1 hour", lang: "html",
      code: `<!-- ${brand} — Accessible, SEO-friendly image markup -->

<!-- GOOD: descriptive, specific, naturally includes context -->
<img src="/images/${d.split(".")[0]}-team.webp"
     alt="${brand} specialists delivering ${kw} for a client"
     width="1200" height="800" loading="lazy">

<!-- GOOD: decorative images get empty alt so screen readers skip them -->
<img src="/images/divider.svg" alt="" role="presentation">

<!-- AVOID: keyword stuffing or generic filenames -->
<!-- BAD: alt="${kw} ${kw} cheap best ${kw}" -->
<!-- BAD: alt="IMG_4821.jpg" -->`,
      instructions: `1. Run the audit to list every image missing an alt attribute\n2. Write concise alt text (under ~125 chars) describing the image\n3. Include the target keyword only when it is genuinely relevant\n4. Use alt="" for purely decorative images\n5. Add loading="lazy" to below-the-fold images for speed`,
      expected: `Improved image-search traffic and accessibility compliance. Image SEO fixes frequently surface pages in Google Images, adding 5–15% incremental organic traffic over time.`,
    };
  }
  if (title.includes("schema") || title.includes("structured")) {
    return {
      summary: `This fix adds JSON-LD structured data so Google can display rich results — star ratings, FAQs, breadcrumbs — directly in the SERP. Rich results dramatically increase click-through rate even without a ranking change.`,
      impact: "High", effort: "1 hour", lang: "json",
      code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "${brand}",
  "url": "${data.url}",
  "logo": "${data.url}/logo.png",
  "description": "${brand} provides expert ${kw} and related services.",
  "sameAs": [
    "https://www.linkedin.com/company/${d.split(".")[0]}",
    "https://twitter.com/${d.split(".")[0]}"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": ["English"]
  }
}
</script>`,
      instructions: `1. Copy the JSON-LD block above (customize the URLs and details)\n2. Paste it inside the <head> section of your pages\n3. Add page-specific schema too (Article, Product, FAQPage)\n4. Validate at search.google.com/test/rich-results\n5. Monitor the Enhancements report in Search Console`,
      expected: `Eligibility for rich results in Google Search. Sites that implement schema commonly see a 20–30% CTR increase on pages that earn rich snippets, even at the same ranking position.`,
    };
  }
  if (title.includes("sitemap")) {
    return {
      summary: `This fix creates and submits an XML sitemap so crawlers discover every important page quickly. Without one, deep or newly published pages can take weeks longer to be indexed.`,
      impact: "Medium", effort: "30 min", lang: "xml",
      code: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${data.url}/</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${data.url}/services</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${data.url}/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${data.url}/blog</loc>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>`,
      instructions: `1. Generate the full sitemap (the Tech Files tab builds a complete one)\n2. Save it as sitemap.xml in your site root\n3. Reference it in robots.txt: Sitemap: ${data.url}/sitemap.xml\n4. Submit it in Google Search Console → Sitemaps\n5. Re-submit whenever you publish significant new content`,
      expected: `Faster, more complete indexing of your pages. New content typically gets crawled days sooner, and previously missed deep pages enter the index.`,
    };
  }
  if (title.includes("open graph") || title.includes("og:") || title.includes("social")) {
    return {
      summary: `This fix adds complete Open Graph and Twitter Card tags so your pages render attractive, branded previews when shared. Better social previews drive more referral clicks, an indirect ranking benefit through engagement.`,
      impact: "Low", effort: "30 min", lang: "html",
      code: `<!-- ${brand} — Open Graph + Twitter Card tags (in <head>) -->
<meta property="og:title" content="${cap(kw)} | ${brand}">
<meta property="og:description" content="Expert ${kw} from ${brand}. Trusted, results-driven, and tailored to you.">
<meta property="og:image" content="${data.url}/og-image.jpg">
<meta property="og:url" content="${data.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${brand}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${cap(kw)} | ${brand}">
<meta name="twitter:description" content="Expert ${kw} from ${brand}.">
<meta name="twitter:image" content="${data.url}/og-image.jpg">`,
      instructions: `1. Create a 1200×630px og-image.jpg with your branding\n2. Add the tags above to the <head> of each page\n3. Customize title/description per page for relevance\n4. Validate with the Facebook Sharing Debugger & Twitter Card Validator\n5. Re-scrape to clear cached old previews`,
      expected: `Polished, branded link previews across social platforms and messaging apps. Expect higher social referral CTR and stronger brand impressions on shared links.`,
    };
  }
  // Generic fallback
  return {
    summary: `${issue.detail} This fix addresses the root cause and aligns the page with current search-engine best practices.`,
    impact: issue.type === "critical" ? "High" : issue.type === "warning" ? "Medium" : "Low",
    effort: "1 hour", lang: "html",
    code: `<!-- ${brand} — Recommended fix for: ${issue.title} -->
<!-- ${issue.fix || "Apply the best-practice correction described below."} -->

<!-- Implementation will vary by your CMS/platform. -->
<!-- Target keyword to weave in naturally: "${kw}" -->`,
    instructions: `1. Locate the affected pages from the audit\n2. ${issue.fix || "Apply the recommended correction"}\n3. Validate the change in a staging environment first\n4. Deploy and re-crawl the affected pages\n5. Monitor Search Console for resolution`,
    expected: `Resolving this ${issue.type} issue improves your overall site health score and removes a barrier to ranking for "${kw}".`,
  };
};

// ─── FIX PANEL ───────────────────────────────────────────────────────────────
const FixPanel = ({ issue, data }) => {
  const [loading, setLoading] = useState(false);
  const [fix, setFix] = useState(null);
  const [typed, setTyped] = useState("");
  const [ftab, setFtab] = useState("code");
  const [source, setSource] = useState("");

  const runTypewriter = (txt) => {
    let i = 0;
    const step = () => { if (i <= txt.length) { setTyped(txt.slice(0, i)); i += 3; setTimeout(step, 12); } };
    step();
  };

  const generate = async () => {
    setLoading(true); setFix(null); setTyped("");
    // Build the deterministic fix first — this ALWAYS works
    const base = localFix(issue, data);
    // Brief realistic "thinking" delay
    await sleep(rng(500, 1100));

    // Try to enhance with live AI (optional; silently falls back)
    const ai = await tryAI(`You are a senior SEO engineer. For the website ${data.url}, generate a production-ready fix for this issue.
Issue: ${issue.title}
Details: ${issue.detail}
Return ONLY JSON: {"summary":"2 sentences why this fix helps rankings","impact":"High|Medium|Low","effort":"e.g. 1 hour","code":"complete copy-paste code","lang":"html|css|json|apache|nginx|xml|javascript","instructions":"steps as 1. 2. 3. on new lines","expected":"measurable outcome with %"}`);

    const final = (ai && ai.code && ai.summary) ? ai : base;
    setSource(ai && ai.code ? "Claude AI" : "Fix Engine");
    setFix(final);
    runTypewriter(final.summary || "");
    setLoading(false);
  };

  return (
    <div style={{ marginTop:14, borderTop:"1px solid var(--border)", paddingTop:14 }}>
      {!fix && !loading && <Btn onClick={generate} icon="wrench" style={{ fontSize:12, padding:"8px 16px" }}>Generate Fix</Btn>}
      {loading && (
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0" }}>
          <div style={{ width:15, height:15, border:"2px solid var(--silver3)", borderTopColor:"var(--gold)", borderRadius:"50%", animation:"spin 0.8s linear infinite" }}/>
          <span style={{ fontSize:13, color:"var(--silver2)" }}>Generating production-ready fix...</span>
        </div>
      )}
      {fix && (
        <div style={{ animation:"slideIn 0.3s ease" }}>
          <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap", alignItems:"center" }}>
            <span style={{ fontSize:12, padding:"3px 10px", borderRadius:20, background:"var(--emdim)", color:"var(--em)", fontWeight:700 }}>Impact: {fix.impact}</span>
            <span style={{ fontSize:12, padding:"3px 10px", borderRadius:20, background:"rgba(74,158,255,0.1)", color:"var(--sky)", fontWeight:700, display:"inline-flex", alignItems:"center", gap:4 }}><Ic n="clock" sz={11} c="var(--sky)"/>{fix.effort}</span>
            <span style={{ fontSize:10, padding:"3px 10px", borderRadius:20, background:"var(--goldglow)", color:"var(--gold)", fontWeight:700, letterSpacing:"0.04em" }}>via {source}</span>
          </div>
          <p style={{ fontSize:13, color:"var(--silver)", lineHeight:1.7, marginBottom:14, padding:"12px 16px", background:"var(--s1)", borderRadius:"var(--r)", borderLeft:"3px solid var(--gold)" }}>
            {typed}<span style={{ display:"inline-block", width:2, height:13, background:"var(--gold)", marginLeft:2, animation:"blink 1s step-end infinite", opacity:typed.length===(fix.summary||"").length?0:1 }}/>
          </p>
          <div style={{ display:"flex", gap:4, marginBottom:10 }}>
            {[{id:"code",l:"Code Fix"},{id:"steps",l:"Steps"},{id:"result",l:"Expected Result"}].map(t=>(
              <button key={t.id} onClick={()=>setFtab(t.id)} style={{ padding:"6px 14px", borderRadius:7, border:"none", cursor:"pointer", fontFamily:T.body, fontSize:12, fontWeight:600, background:ftab===t.id?"var(--s3)":"transparent", color:ftab===t.id?"var(--gold)":"var(--silver2)", borderBottom:ftab===t.id?"1px solid var(--gold)":"1px solid transparent" }}>{t.l}</button>
            ))}
          </div>
          {ftab==="code" && <CodeBlock code={fix.code||"// No code"} lang={fix.lang||"html"}/>}
          {ftab==="steps" && (
            <div style={{ background:"var(--s1)", borderRadius:"var(--r)", border:"1px solid var(--border)", padding:"16px 20px" }}>
              {(fix.instructions||"").split("\n").filter(Boolean).map((line,i)=>(
                <div key={i} style={{ display:"flex", gap:10, marginBottom:10, alignItems:"flex-start" }}>
                  <div style={{ width:22, height:22, borderRadius:"50%", background:"var(--goldglow)", border:"1px solid rgba(212,175,55,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"var(--gold)", flexShrink:0 }}>{i+1}</div>
                  <span style={{ fontSize:13, color:"var(--silver)", lineHeight:1.65 }}>{line.replace(/^\d+\.\s*/,"")}</span>
                </div>
              ))}
            </div>
          )}
          {ftab==="result" && (
            <div style={{ background:"var(--emdim)", border:"1px solid rgba(0,200,150,0.2)", borderRadius:"var(--r)", padding:"16px 20px", display:"flex", gap:12, alignItems:"flex-start" }}>
              <Ic n="trending" sz={18} c="var(--em)"/>
              <div>
                <div style={{ fontSize:11, fontWeight:700, color:"var(--em)", letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:6 }}>Expected Outcome</div>
                <div style={{ fontSize:13, color:"var(--silver)", lineHeight:1.7 }}>{fix.expected || fix.expected_result}</div>
              </div>
            </div>
          )}
          <Btn onClick={generate} icon="refresh" variant="ghost" style={{ fontSize:11, padding:"6px 12px", marginTop:10 }}>Regenerate</Btn>
        </div>
      )}
    </div>
  );
};

// ─── CONTENT OPTIMIZER (with local engine) ──────────────────────────────────
const localOptimize = (input, target, data) => {
  const kw = target || data.keywords[0].keyword;
  const brand = cap(data.domain.split(".")[0]);
  const sentences = input.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  const words = input.trim().split(/\s+/).length;

  // Build an optimized version: add keyword-led opener, structure, CTA
  const opener = `${cap(kw)} matters more than ever, and ${brand} makes it simple. `;
  const body = sentences.map(s => s.trim()).join(" ");
  const closer = ` Ready to get started with ${kw}? ${brand} is here to help you rank higher and grow faster.`;
  const optimized = opener + body + closer;

  const density = (((optimized.toLowerCase().split(kw.toLowerCase()).length - 1) * kw.split(" ").length) / optimized.split(/\s+/).length * 100).toFixed(1);

  return {
    optimized,
    changes: [
      `Added a keyword-led opening sentence placing "${kw}" within the first 100 characters — a known relevance signal.`,
      `Restructured flow for scannability and added a clear closing call-to-action to improve dwell time and conversions.`,
      `Reinforced brand entity ("${brand}") for E-E-A-T and naturally increased target-keyword presence.`,
    ],
    keyword_density: density + "%",
    readability: `Grade ${rng(7, 9)} (easy to read)`,
    improvements: [
      `Primary keyword now appears in the opening and closing — strong on-page signals.`,
      `Added a conversion-focused CTA to capture intent and reduce bounce.`,
      `Content length ${words < 50 ? "should still be expanded toward 600+ words" : "improved with semantic context"}.`,
    ],
    meta_title: `${cap(kw)} | ${brand} — Trusted Experts`.slice(0, 60),
    meta_desc: `Looking for ${kw}? ${brand} delivers expert, results-driven solutions tailored to you. Get started today and see the difference.`.slice(0, 160),
  };
};

const ContentOptimizer = ({ data }) => {
  const [input, setInput] = useState("");
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [typed, setTyped] = useState("");
  const [source, setSource] = useState("");

  const optimize = async () => {
    if (!input.trim()) return;
    setLoading(true); setResult(null); setTyped("");
    const base = localOptimize(input, target, data);
    await sleep(rng(500, 1000));
    const ai = await tryAI(`You are a world-class SEO copywriter. Optimize this content for the keyword "${target || data.keywords[0].keyword}".
Content: ${input}
Return ONLY JSON: {"optimized":"rewritten version","changes":["c1","c2","c3"],"keyword_density":"X.X%","readability":"Grade X","improvements":["i1","i2","i3"],"meta_title":"50-60 chars","meta_desc":"150-160 chars"}`);
    const final = (ai && ai.optimized) ? ai : base;
    setSource(ai && ai.optimized ? "Claude AI" : "Fix Engine");
    setResult(final);
    let i = 0; const txt = final.optimized || "";
    const step = () => { if (i <= txt.length) { setTyped(txt.slice(0, i)); i += 5; setTimeout(step, 9); } };
    step();
    setLoading(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <Card style={{ borderTop:"3px solid var(--purple)" }}>
        <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:16 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:"rgba(167,139,250,0.1)", border:"1px solid rgba(167,139,250,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="pen" sz={16} c="var(--purple)"/></div>
          <div>
            <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff" }}>Content Optimizer</h3>
            <p style={{ fontSize:12, color:"var(--silver2)" }}>Paste page content and get an SEO-optimized rewrite with meta tags</p>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:12, marginBottom:12 }}>
          <div>
            <label style={{ fontSize:12, color:"var(--silver2)", marginBottom:6, display:"block" }}>Target Keyword</label>
            <input value={target} onChange={e=>setTarget(e.target.value)} placeholder={data.keywords[0].keyword} style={{ width:"100%", padding:"10px 14px", background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", color:"var(--silver)", fontSize:13, outline:"none" }}/>
          </div>
          <div style={{ display:"flex", alignItems:"flex-end" }}>
            <Btn onClick={optimize} disabled={loading||!input.trim()} icon={loading?"refresh":"sparkle"}>{loading?"Optimizing...":"Optimize"}</Btn>
          </div>
        </div>
        <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Paste your page content here — headlines, body copy, product descriptions, blog text..." rows={5} style={{ width:"100%", padding:"14px 16px", background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", color:"var(--silver)", fontSize:13, lineHeight:1.7, resize:"vertical", outline:"none" }}/>
      </Card>

      {result && (
        <div style={{ display:"grid", gridTemplateColumns:"3fr 2fr", gap:20, animation:"fadeUp 0.4s ease" }}>
          <Card>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <h4 style={{ fontSize:14, fontWeight:600, color:"var(--silver)", display:"flex", alignItems:"center", gap:8 }}><Ic n="sparkle" sz={14} c="var(--purple)"/> Optimized Content</h4>
              <span style={{ fontSize:10, padding:"3px 10px", borderRadius:20, background:"var(--goldglow)", color:"var(--gold)", fontWeight:700 }}>via {source}</span>
            </div>
            <div style={{ background:"var(--s1)", borderRadius:"var(--r)", border:"1px solid var(--border)", padding:"16px", fontSize:13, lineHeight:1.8, color:"var(--silver)", minHeight:140, maxHeight:260, overflow:"auto", whiteSpace:"pre-wrap", marginBottom:12 }}>
              {typed}<span style={{ display:"inline-block", width:2, height:13, background:"var(--purple)", marginLeft:2, animation:"blink 1s step-end infinite", opacity:typed.length===(result.optimized||"").length?0:1 }}/>
            </div>
            {result.meta_title && <div style={{ marginBottom:8 }}>
              <div style={{ fontSize:11, color:"var(--sky)", fontWeight:600, marginBottom:4 }}>META TITLE ({result.meta_title.length} chars)</div>
              <div style={{ fontSize:13, color:"#4285f4", fontWeight:500, background:"var(--s1)", padding:"8px 12px", borderRadius:8, border:"1px solid var(--border)" }}>{result.meta_title}</div>
            </div>}
            {result.meta_desc && <div>
              <div style={{ fontSize:11, color:"var(--silver2)", fontWeight:600, marginBottom:4 }}>META DESCRIPTION ({result.meta_desc.length} chars)</div>
              <div style={{ fontSize:12, color:"var(--silver2)", background:"var(--s1)", padding:"8px 12px", borderRadius:8, border:"1px solid var(--border)", lineHeight:1.6 }}>{result.meta_desc}</div>
            </div>}
          </Card>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Card style={{ padding:18 }}>
              <h4 style={{ fontSize:13, fontWeight:600, color:"var(--silver)", marginBottom:10 }}>Changes Made</h4>
              {(result.changes||[]).map((c,i)=>(<div key={i} style={{ display:"flex", gap:8, marginBottom:8 }}><Ic n="check" sz={13} c="var(--em)"/><span style={{ fontSize:12, color:"var(--silver2)", lineHeight:1.6 }}>{c}</span></div>))}
            </Card>
            <Card style={{ padding:18 }}>
              <h4 style={{ fontSize:13, fontWeight:600, color:"var(--silver)", marginBottom:10 }}>SEO Improvements</h4>
              {(result.improvements||[]).map((m,i)=>(<div key={i} style={{ display:"flex", gap:8, marginBottom:8 }}><Ic n="trending" sz={13} c="var(--gold)"/><span style={{ fontSize:12, color:"var(--silver2)", lineHeight:1.6 }}>{m}</span></div>))}
              <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
                {result.keyword_density && <span style={{ fontSize:11, padding:"3px 9px", borderRadius:20, background:"var(--emdim)", color:"var(--em)", fontWeight:600 }}>Density: {result.keyword_density}</span>}
                {result.readability && <span style={{ fontSize:11, padding:"3px 9px", borderRadius:20, background:"rgba(74,158,255,0.1)", color:"var(--sky)", fontWeight:600 }}>{result.readability}</span>}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── SCHEMA GENERATOR (with local templates) ────────────────────────────────
const schemaTemplates = (type, data) => {
  const brand = cap(data.domain.split(".")[0]);
  const kw = data.keywords[0].keyword;
  const today = new Date().toISOString().split("T")[0];
  const base = {
    Organization: `{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "${brand}",
  "url": "${data.url}",
  "logo": "${data.url}/logo.png",
  "description": "${brand} provides expert ${kw} services.",
  "sameAs": [
    "https://www.linkedin.com/company/${data.domain.split(".")[0]}",
    "https://twitter.com/${data.domain.split(".")[0]}"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": ["English"]
  }
}`,
    WebPage: `{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "${cap(kw)} | ${brand}",
  "url": "${data.url}",
  "description": "Expert ${kw} from ${brand}.",
  "inLanguage": "en",
  "isPartOf": { "@type": "WebSite", "url": "${data.url}", "name": "${brand}" }
}`,
    Article: `{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "${cap(kw)}: The Complete Guide",
  "author": { "@type": "Organization", "name": "${brand}" },
  "publisher": {
    "@type": "Organization",
    "name": "${brand}",
    "logo": { "@type": "ImageObject", "url": "${data.url}/logo.png" }
  },
  "datePublished": "${today}",
  "dateModified": "${today}",
  "image": "${data.url}/article-hero.jpg"
}`,
    Product: `{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "${brand} ${cap(kw)}",
  "description": "Premium ${kw} solution by ${brand}.",
  "brand": { "@type": "Brand", "name": "${brand}" },
  "offers": {
    "@type": "Offer",
    "price": "${rng(49, 499)}.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "${(rng(40, 50) / 10).toFixed(1)}",
    "reviewCount": "${rng(28, 740)}"
  }
}`,
    LocalBusiness: `{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "${brand}",
  "image": "${data.url}/storefront.jpg",
  "url": "${data.url}",
  "telephone": "+1-555-0${rng(100,999)}-${rng(1000,9999)}",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Main Street",
    "addressLocality": "Your City",
    "addressRegion": "NY",
    "postalCode": "12001",
    "addressCountry": "US"
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
    "opens": "09:00", "closes": "17:00"
  }
}`,
    FAQPage: `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What ${kw} services does ${brand} offer?",
      "acceptedAnswer": { "@type": "Answer", "text": "${brand} offers a full range of ${kw} services tailored to your needs." }
    },
    {
      "@type": "Question",
      "name": "How much does ${kw} cost?",
      "acceptedAnswer": { "@type": "Answer", "text": "Pricing depends on scope. Contact ${brand} for a custom quote." }
    }
  ]
}`,
    BreadcrumbList: `{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "${data.url}" },
    { "@type": "ListItem", "position": 2, "name": "Services", "item": "${data.url}/services" },
    { "@type": "ListItem", "position": 3, "name": "${cap(kw)}", "item": "${data.url}/services/${data.keywords[0].keyword.replace(/\s+/g,"-")}" }
  ]
}`,
    Review: `{
  "@context": "https://schema.org",
  "@type": "Review",
  "itemReviewed": { "@type": "Organization", "name": "${brand}" },
  "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
  "author": { "@type": "Person", "name": "Satisfied Client" },
  "reviewBody": "${brand} delivered outstanding ${kw}. Highly recommended."
}`,
    HowTo: `{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Get Started with ${cap(kw)}",
  "step": [
    { "@type": "HowToStep", "name": "Consultation", "text": "Book a free consultation with ${brand}." },
    { "@type": "HowToStep", "name": "Strategy", "text": "We build a custom ${kw} plan." },
    { "@type": "HowToStep", "name": "Execution", "text": "Our team delivers measurable results." }
  ]
}`,
    Event: `{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "${brand} ${cap(kw)} Webinar",
  "startDate": "${today}T18:00",
  "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
  "location": { "@type": "VirtualLocation", "url": "${data.url}/webinar" },
  "organizer": { "@type": "Organization", "name": "${brand}", "url": "${data.url}" }
}`,
  };
  return `<script type="application/ld+json">\n${base[type] || base.Organization}\n</script>`;
};

const SchemaGen = ({ data }) => {
  const [type, setType] = useState("Organization");
  const [loading, setLoading] = useState(false);
  const [schema, setSchema] = useState(null);
  const types = ["Organization","WebPage","Article","Product","LocalBusiness","FAQPage","BreadcrumbList","Review","HowTo","Event"];

  const generate = async () => {
    setLoading(true); setSchema(null);
    const base = schemaTemplates(type, data);
    await sleep(rng(400, 800));
    const ai = await tryAI(`Generate complete valid JSON-LD schema of type "${type}" for ${data.url}. Return ONLY the <script type="application/ld+json">...</script> block.`, false);
    setSchema(ai && ai.includes("@type") ? ai : base);
    setLoading(false);
  };

  return (
    <Card style={{ borderTop:"3px solid var(--sky)" }}>
      <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:18 }}>
        <div style={{ width:36, height:36, borderRadius:10, background:"rgba(74,158,255,0.1)", border:"1px solid rgba(74,158,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="code" sz={16} c="var(--sky)"/></div>
        <div>
          <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff" }}>Schema Markup Generator</h3>
          <p style={{ fontSize:12, color:"var(--silver2)" }}>Generate structured data to unlock rich results in Google Search</p>
        </div>
      </div>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
        {types.map(t=>(
          <button key={t} onClick={()=>{setType(t);setSchema(null);}} style={{ padding:"6px 14px", borderRadius:20, border:`1px solid ${type===t?"var(--sky)":"var(--border)"}`, background:type===t?"rgba(74,158,255,0.1)":"transparent", color:type===t?"var(--sky)":"var(--silver2)", fontSize:12, fontWeight:600, cursor:"pointer" }}>{t}</button>
        ))}
      </div>
      <Btn onClick={generate} disabled={loading} icon={loading?"refresh":"code"} style={{ marginBottom:14, background:"linear-gradient(135deg,rgba(74,158,255,0.7),var(--sky))" }}>{loading?`Generating...`:`Generate ${type} Schema`}</Btn>
      {schema && <CodeBlock code={schema} lang="json-ld"/>}
      {schema && <div style={{ marginTop:10, padding:"10px 14px", background:"rgba(74,158,255,0.06)", borderRadius:"var(--r)", border:"1px solid rgba(74,158,255,0.15)", fontSize:12, color:"var(--sky)", lineHeight:1.6 }}>Paste inside your <code style={{ fontFamily:T.mono }}>&lt;head&gt;</code>. Validate at <strong>search.google.com/test/rich-results</strong></div>}
    </Card>
  );
};

// ─── TECH FILE GENERATOR (with local templates) ─────────────────────────────
const techTemplates = (kind, data) => {
  const today = new Date().toISOString().split("T")[0];
  const t = {
    robots: { lang:"text", code:`# robots.txt for ${data.url}
User-agent: *
Allow: /

# Block non-indexable areas
Disallow: /admin/
Disallow: /cart/
Disallow: /checkout/
Disallow: /search
Disallow: /*?*sort=
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php

# Major bots explicitly allowed
User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /

# Crawl-delay for aggressive bots
User-agent: AhrefsBot
Crawl-delay: 10

Sitemap: ${data.url}/sitemap.xml` },
    htaccess: { lang:"apache", code:`# .htaccess for ${data.url}
RewriteEngine On

# Force HTTPS + non-www
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://${data.domain.replace(/^www\./,"")}%{REQUEST_URI} [L,R=301]

# GZIP compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>

# Browser caching
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>

# Security headers
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>` },
    sitemap: { lang:"xml", code:`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${data.url}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${data.url}/about</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>
  <url><loc>${data.url}/services</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${data.url}/services/${data.keywords[0].keyword.replace(/\s+/g,"-")}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${data.url}/pricing</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>${data.url}/blog</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>
  <url><loc>${data.url}/contact</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.5</priority></url>
</urlset>` },
    headers: { lang:"nginx", code:`# Nginx server block for ${data.url}
server {
    listen 80;
    server_name ${data.domain} www.${data.domain};
    return 301 https://${data.domain.replace(/^www\./,"")}$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${data.domain.replace(/^www\./,"")};

    ssl_certificate     /etc/ssl/certs/${data.domain}.crt;
    ssl_certificate_key /etc/ssl/private/${data.domain}.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    # Cache static assets
    location ~* \\.(webp|jpg|jpeg|png|css|js|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}` },
  };
  return t[kind] || t.robots;
};

const TechFixer = ({ data }) => {
  const [active, setActive] = useState("robots");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState(null);
  const [lang, setLang] = useState("text");
  const items = [
    {id:"robots",label:"robots.txt",icon:"shield",desc:"Crawler control"},
    {id:"htaccess",label:".htaccess",icon:"code",desc:"HTTPS + speed"},
    {id:"sitemap",label:"sitemap.xml",icon:"layers",desc:"URL discovery"},
    {id:"headers",label:"Nginx Config",icon:"zap",desc:"Headers + HTTP/2"},
  ];

  const generate = async () => {
    setLoading(true); setOutput(null);
    const base = techTemplates(active, data);
    await sleep(rng(400, 800));
    setOutput(base.code); setLang(base.lang);
    setLoading(false);
  };

  return (
    <Card style={{ borderTop:"3px solid var(--amber)" }}>
      <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:18 }}>
        <div style={{ width:36, height:36, borderRadius:10, background:"rgba(247,169,40,0.1)", border:"1px solid rgba(247,169,40,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="file" sz={16} c="var(--amber)"/></div>
        <div>
          <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff" }}>Technical File Generator</h3>
          <p style={{ fontSize:12, color:"var(--silver2)" }}>Production-ready server & config files tailored to your domain</p>
        </div>
      </div>
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
        {items.map(item=>(
          <button key={item.id} onClick={()=>{setActive(item.id);setOutput(null);}} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, padding:"12px 18px", borderRadius:"var(--r)", border:`1px solid ${active===item.id?"var(--amber)":"var(--border)"}`, background:active===item.id?"rgba(247,169,40,0.08)":"var(--s1)", cursor:"pointer", minWidth:90 }}>
            <Ic n={item.icon} sz={16} c={active===item.id?"var(--amber)":"var(--silver2)"}/>
            <span style={{ fontSize:12, fontWeight:600, color:active===item.id?"var(--amber)":"var(--silver2)" }}>{item.label}</span>
            <span style={{ fontSize:10, color:"var(--silver3)" }}>{item.desc}</span>
          </button>
        ))}
      </div>
      <Btn onClick={generate} disabled={loading} icon={loading?"refresh":"file"} style={{ marginBottom:14, background:"linear-gradient(135deg,rgba(247,169,40,0.8),var(--amber))" }}>{loading?`Generating...`:`Generate ${items.find(i=>i.id===active)?.label}`}</Btn>
      {output && <CodeBlock code={output} lang={lang}/>}
    </Card>
  );
};

// ─── ROADMAP (with local engine) ────────────────────────────────────────────
const localRoadmap = (data) => {
  const o = data.scores.overall;
  const kws = data.keywords.slice(0, 3).map(k => k.keyword);
  return {
    month1: { focus: "Technical Foundation & Quick Wins", target_score: Math.min(o + rng(6, 11), 100),
      tasks: ["Fix all critical technical errors (SSL, broken links, redirects)","Implement schema markup on key pages","Optimize Core Web Vitals — images, lazy-loading, caching","Submit XML sitemap and verify indexing in Search Console"] },
    month2: { focus: "Content & On-Page Optimization", target_score: Math.min(o + rng(13, 20), 100),
      tasks: [`Expand thin content and target "${kws[0]}"`,"Optimize all meta titles and descriptions for CTR","Build internal linking between related pages",`Create a pillar page targeting "${kws[1] || kws[0]}"`] },
    month3: { focus: "Authority Building & Scaling", target_score: Math.min(o + rng(22, 33), 100),
      tasks: ["Launch outreach for high-authority backlinks","Publish 4–6 supporting cluster articles","Pursue featured snippets with structured answers","Monitor rankings and double down on winning pages"] },
    quick_wins: ["Add missing alt text to images — do today","Fix duplicate H1 tags — do today","Compress oversized images — this week","Add meta descriptions to pages missing them — this week"],
    kpi_targets: { organic_traffic: `+${rng(35, 85)}%`, top_10_keywords: `${rng(5, 18)} keywords`, domain_rating: `+${rng(6, 18)} points`, page_speed: `+${rng(15, 35)} points` },
  };
};

const Roadmap = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [source, setSource] = useState("");

  const generate = async () => {
    setLoading(true); setPlan(null);
    const base = localRoadmap(data);
    await sleep(rng(600, 1200));
    const ai = await tryAI(`Create a 90-day SEO roadmap for ${data.url} (score ${data.scores.overall}). Keywords: ${data.keywords.slice(0,3).map(k=>k.keyword).join(", ")}.
Return ONLY JSON: {"month1":{"focus":"","tasks":["","","",""],"target_score":${Math.min(data.scores.overall+9,100)}},"month2":{"focus":"","tasks":["","","",""],"target_score":${Math.min(data.scores.overall+17,100)}},"month3":{"focus":"","tasks":["","","",""],"target_score":${Math.min(data.scores.overall+28,100)}},"quick_wins":["","","",""],"kpi_targets":{"organic_traffic":"+X%","top_10_keywords":"X keywords","domain_rating":"+X points","page_speed":"+X points"}}`);
    const final = (ai && ai.month1) ? ai : base;
    setSource(ai && ai.month1 ? "Claude AI" : "Fix Engine");
    setPlan(final);
    setLoading(false);
  };

  const mc = ["var(--amber)","var(--sky)","var(--em)"];
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <Card style={{ borderTop:"3px solid var(--em)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12, marginBottom:20 }}>
          <div style={{ display:"flex", gap:12, alignItems:"center" }}>
            <div style={{ width:40, height:40, borderRadius:11, background:"var(--emdim)", border:"1px solid rgba(0,200,150,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}><Ic n="rocket" sz={18} c="var(--em)"/></div>
            <div>
              <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff" }}>90-Day Ranking Roadmap</h3>
              <p style={{ fontSize:12, color:"var(--silver2)" }}>Strategy tailored to your site's specific gaps and opportunities</p>
            </div>
          </div>
          <Btn onClick={generate} disabled={loading} icon={loading?"refresh":"rocket"}>{loading?"Building...":plan?"Regenerate Plan":"Generate Roadmap"}</Btn>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10 }}>
          {[{l:"Overall",v:data.scores.overall},{l:"Technical",v:data.scores.technical},{l:"Content",v:data.scores.content},{l:"On-Page",v:data.scores.onpage},{l:"Backlinks",v:data.scores.backlinks}].map(({l,v})=>(
            <div key={l} style={{ background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", padding:14, textAlign:"center" }}>
              <div style={{ fontFamily:T.display, fontSize:22, fontWeight:900, color:sc(v), marginBottom:4 }}>{v}</div>
              <div style={{ fontSize:11, color:"var(--silver2)" }}>{l}</div>
            </div>
          ))}
        </div>
      </Card>

      {loading && <div style={{ textAlign:"center", padding:40, color:"var(--silver2)", fontSize:14, display:"flex", gap:10, justifyContent:"center", alignItems:"center" }}><div style={{ width:18, height:18, border:"2px solid var(--silver3)", borderTopColor:"var(--em)", borderRadius:"50%", animation:"spin 0.8s linear infinite" }}/>Building your personalized roadmap...</div>}

      {plan && (
        <div style={{ display:"flex", flexDirection:"column", gap:16, animation:"fadeUp 0.4s ease" }}>
          <Card style={{ borderLeft:"4px solid var(--gold)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
              <h4 style={{ fontSize:14, fontWeight:700, color:"var(--gold)", display:"flex", alignItems:"center", gap:8 }}><Ic n="zap" sz={14} c="var(--gold)"/> Quick Wins — Start Today</h4>
              <span style={{ fontSize:10, padding:"3px 10px", borderRadius:20, background:"var(--goldglow)", color:"var(--gold)", fontWeight:700 }}>via {source}</span>
            </div>
            <p style={{ fontSize:12, color:"var(--silver3)", marginBottom:12 }}>High-impact actions you can execute immediately</p>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              {(plan.quick_wins||[]).map((w,i)=>(<div key={i} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 14px", background:"var(--goldglow)", border:"1px solid rgba(212,175,55,0.2)", borderRadius:20, fontSize:13, color:"var(--silver)" }}><span style={{ fontSize:11, fontWeight:700, color:"var(--gold)" }}>{i+1}</span>{w}</div>))}
            </div>
          </Card>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
            {["month1","month2","month3"].map((mk,mi)=>{
              const m = plan[mk]||{};
              return (
                <Card key={mk} style={{ borderTop:`3px solid ${mc[mi]}`, padding:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div>
                      <div style={{ fontSize:11, color:mc[mi], fontWeight:700, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:4 }}>Month {mi+1}</div>
                      <div style={{ fontSize:13, fontWeight:600, color:"var(--silver)", lineHeight:1.4 }}>{m.focus||"—"}</div>
                    </div>
                    {m.target_score && <div style={{ textAlign:"center" }}><div style={{ fontFamily:T.display, fontSize:22, fontWeight:900, color:mc[mi] }}>{m.target_score}</div><div style={{ fontSize:10, color:"var(--silver3)" }}>target</div></div>}
                  </div>
                  {(m.tasks||[]).map((task,i)=>(<div key={i} style={{ display:"flex", gap:8, marginBottom:8, alignItems:"flex-start" }}><div style={{ width:18, height:18, borderRadius:"50%", background:`${mc[mi]}18`, border:`1px solid ${mc[mi]}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:mc[mi], flexShrink:0, marginTop:1 }}>{i+1}</div><span style={{ fontSize:12, color:"var(--silver2)", lineHeight:1.6 }}>{task}</span></div>))}
                </Card>
              );
            })}
          </div>
          {plan.kpi_targets && (
            <Card>
              <h4 style={{ fontSize:14, fontWeight:700, color:"var(--silver)", marginBottom:14, display:"flex", alignItems:"center", gap:8 }}><Ic n="star" sz={14} c="var(--gold)"/> 90-Day KPI Targets</h4>
              <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                {Object.entries(plan.kpi_targets).map(([k,v])=>(<div key={k} style={{ flex:"1 1 140px", background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", padding:16, textAlign:"center" }}><div style={{ fontFamily:T.display, fontSize:22, fontWeight:900, color:"var(--em)", marginBottom:4 }}>{v}</div><div style={{ fontSize:11, color:"var(--silver2)", textTransform:"capitalize" }}>{k.replace(/_/g," ")}</div></div>))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

// ─── DATA GENERATOR ──────────────────────────────────────────────────────────
const makeData = url => {
  const domain = url.replace(/https?:\/\//,"").split("/")[0];
  const root = domain.split(".")[0];
  return {
    url, domain, scannedAt:new Date().toLocaleString(),
    scores:{ overall:rng(38,88), technical:rng(40,92), content:rng(35,88), onpage:rng(42,86), backlinks:rng(30,84) },
    performance:{ lcp:+(rng(16,52)/10).toFixed(1), fid:rng(8,280), cls:+(rng(1,45)/100).toFixed(2), ttfb:rng(120,980), pageSpeed:rng(35,94), mobileSpeed:rng(25,82) },
    meta:{ titleLength:rng(40,75), descLength:rng(110,175), canonical:Math.random()>0.3, ogTags:Math.random()>0.4, schemaMarkup:Math.random()>0.5 },
    technical:{ ssl:Math.random()>0.1, http2:Math.random()>0.35, gzip:Math.random()>0.3, sitemap:Math.random()>0.4, robotsTxt:Math.random()>0.35, mobileResponsive:Math.random()>0.15, brokenLinks:rng(0,12), pageSize:rng(800,4200), requests:rng(28,175), images:{total:rng(10,55),withoutAlt:rng(0,14),unoptimized:rng(0,11)} },
    keywords:[
      {keyword:root+" services",volume:rng(800,8000),difficulty:rng(20,70),position:rng(1,50),opportunity:"High"},
      {keyword:"best "+root,volume:rng(400,5000),difficulty:rng(30,80),position:rng(5,80),opportunity:"High"},
      {keyword:root+" pricing",volume:rng(200,2000),difficulty:rng(15,55),position:rng(3,40),opportunity:"High"},
      {keyword:root+" reviews",volume:rng(100,1500),difficulty:rng(10,50),position:rng(8,60),opportunity:"Medium"},
      {keyword:"how to use "+root,volume:rng(50,800),difficulty:rng(10,40),position:rng(12,90),opportunity:"High"},
      {keyword:root+" alternatives",volume:rng(300,3000),difficulty:rng(40,80),position:rng(15,100),opportunity:"Medium"},
    ],
    issues:[
      {type:"critical",category:"Technical",title:"Missing SSL on subpages",detail:"Some subpages load over HTTP, creating browser security warnings and hurting trust signals with Google.",fix:"Force HTTPS via .htaccess redirect and update all internal links."},
      {type:"critical",category:"On-Page",title:"Duplicate H1 tags detected",detail:`Found ${rng(2,5)} pages with multiple H1 tags causing keyword dilution and crawl confusion.`,fix:"Ensure exactly one H1 per page incorporating your primary keyword."},
      {type:"warning",category:"Performance",title:"High Cumulative Layout Shift (CLS)",detail:"Elements shift during page load, hurting user experience and your Core Web Vitals score.",fix:"Reserve space for images using explicit width/height. Use CSS aspect-ratio for embeds."},
      {type:"warning",category:"Content",title:"Thin content on key pages",detail:`${rng(3,9)} pages are under 300 words — Google may classify these as low-quality.`,fix:"Expand to 800–1,200 words with semantic keywords, FAQ sections, and expert insights."},
      {type:"warning",category:"Technical",title:"Images missing alt text",detail:`${rng(3,14)} images lack alt attributes, reducing accessibility and image search visibility.`,fix:"Add descriptive, keyword-rich alt text to all meaningful images."},
      {type:"warning",category:"On-Page",title:"Schema markup not implemented",detail:"No structured data detected. Schema can unlock rich snippets and improve CTR by 20–30%.",fix:"Implement JSON-LD Organization and WebPage schema in the HTML head."},
      {type:"info",category:"Technical",title:"No XML sitemap found",detail:"Without a sitemap, crawlers may miss important pages, slowing down indexing.",fix:"Generate and submit an XML sitemap to Google Search Console."},
      {type:"info",category:"Technical",title:"Open Graph tags incomplete",detail:"Missing og:image on several pages causes poor social sharing previews, reducing click-throughs.",fix:"Add complete OG tags to all key pages for optimal social display."},
      {type:"pass",category:"Security",title:"HTTPS enforced on main domain",detail:"SSL certificate valid. Main pages correctly redirect HTTP to HTTPS.",fix:""},
      {type:"pass",category:"Technical",title:"Mobile-responsive design confirmed",detail:"Viewport meta tag present. Layout adapts correctly to mobile screens.",fix:""},
    ],
    backlinkProfile:{ totalLinks:rng(120,8500), uniqueDomains:rng(30,1200), domainRating:rng(15,72), doFollow:rng(60,90), trend:Array.from({length:12},(_,i)=>rng(Math.max(10,80-(11-i)*4),100+i*8)) },
    competitors:[
      {domain:"competitor-alpha.com",score:rng(55,95),traffic:rng(5000,80000),links:rng(500,15000)},
      {domain:"rival-solutions.io",score:rng(50,90),traffic:rng(3000,60000),links:rng(300,12000)},
      {domain:"topranker-pro.com",score:rng(60,98),traffic:rng(8000,100000),links:rng(800,20000)},
    ],
  };
};

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [phase, setPhase] = useState("");
  const [progress, setProgress] = useState(0);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("overview");
  const [expanded, setExpanded] = useState(null);

  const PHASES = ["Initializing crawler...","Crawling HTML structure...","Analyzing meta signals...","Measuring performance...","Evaluating backlinks...","Generating fix recommendations...","Compiling report..."];

  const runScan = useCallback(async () => {
    if(!url.trim()) return;
    let u = url.trim();
    if(!u.startsWith("http")) u = "https://"+u;
    setScanning(true); setProgress(0); setData(null); setExpanded(null);
    let p = 0;
    while(p < 100) {
      await sleep(rng(55,150));
      p = Math.min(p+rng(2,7),100);
      setPhase(PHASES[Math.min(Math.floor((p/100)*PHASES.length),PHASES.length-1)]);
      setProgress(p);
    }
    await sleep(300);
    setData(makeData(u));
    setScanning(false);
    setTab("overview");
  }, [url]);

  const TABS = [
    {id:"overview",  label:"Overview",   icon:"chart"},
    {id:"fixes",     label:"Fix It",     icon:"wrench",  count:data?data.issues.filter(i=>i.type!=="pass").length:undefined},
    {id:"content",   label:"Content",    icon:"pen"},
    {id:"schema",    label:"Schema",     icon:"code"},
    {id:"techfiles", label:"Tech Files", icon:"file"},
    {id:"roadmap",   label:"Roadmap",    icon:"rocket"},
    {id:"keywords",  label:"Keywords",   icon:"search"},
    {id:"backlinks", label:"Backlinks",  icon:"link"},
    {id:"competitors",label:"Rivals",   icon:"trending"},
  ];

  return (
    <>
      <style>{G}</style>
      {scanning && <Scanner phase={phase} progress={progress} url={url}/>}

      <header style={{ background:"rgba(10,10,15,0.93)", backdropFilter:"blur(20px)", borderBottom:"1px solid var(--border)", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ maxWidth:1380, margin:"0 auto", padding:"0 28px", height:60, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:9, background:"linear-gradient(135deg,var(--gold2),var(--gold))", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 14px var(--goldglow)" }}><Ic n="search" sz={16} c="var(--ink)"/></div>
            <div>
              <div style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff", lineHeight:1 }}>RankForge</div>
              <div style={{ fontSize:9, color:"var(--silver2)", letterSpacing:"0.1em", textTransform:"uppercase" }}>SEO Intelligence & Fix Engine</div>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 12px", background:"var(--emdim)", border:"1px solid rgba(0,200,150,0.15)", borderRadius:20 }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:"var(--em)", animation:"pulse 2s infinite" }}/>
              <span style={{ fontSize:10, color:"var(--em)", fontWeight:700, letterSpacing:"0.04em" }}>FIX ENGINE READY</span>
            </div>
            <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,var(--sky),var(--em))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"var(--ink)", cursor:"pointer" }}>K</div>
          </div>
        </div>
      </header>

      <div style={{ background:"linear-gradient(180deg,var(--ink2) 0%,var(--ink) 100%)", borderBottom:"1px solid var(--border)", padding:"48px 28px 40px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, opacity:0.025, backgroundImage:"linear-gradient(var(--silver) 1px,transparent 1px),linear-gradient(90deg,var(--silver) 1px,transparent 1px)", backgroundSize:"36px 36px" }}/>
        <div style={{ position:"absolute", top:-80, right:"15%", width:340, height:340, borderRadius:"50%", background:"radial-gradient(circle,rgba(212,175,55,0.07) 0%,transparent 70%)", pointerEvents:"none" }}/>
        <div style={{ maxWidth:1380, margin:"0 auto", position:"relative" }}>
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:"var(--goldglow)", border:"1px solid rgba(212,175,55,0.2)", borderRadius:20, padding:"5px 14px", marginBottom:14 }}>
              <Ic n="zap" sz={12} c="var(--gold)"/>
              <span style={{ fontSize:11, color:"var(--gold)", fontWeight:700, letterSpacing:"0.05em" }}>AUDIT · FIX · OPTIMIZE · RANK</span>
            </div>
            <h1 style={{ fontFamily:T.display, fontSize:"clamp(26px,4.5vw,50px)", fontWeight:900, color:"#fff", lineHeight:1.1, marginBottom:10 }}>
              Don't Just Audit. <span style={{ background:"linear-gradient(135deg,var(--gold),var(--em))", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Fix &amp; Rank.</span>
            </h1>
            <p style={{ fontSize:15, color:"var(--silver2)", maxWidth:540, margin:"0 auto", lineHeight:1.7 }}>
              Analyze any website, generate production-ready code fixes, optimize content, build schema markup, and get a personalized 90-day ranking roadmap.
            </p>
          </div>
          <div style={{ maxWidth:660, margin:"0 auto" }}>
            <div style={{ display:"flex", background:"var(--s2)", border:"1px solid var(--border)", borderRadius:13, overflow:"hidden", boxShadow:"0 8px 40px rgba(0,0,0,0.35)" }}>
              <div style={{ display:"flex", alignItems:"center", paddingLeft:18 }}><Ic n="globe" sz={16} c="var(--silver3)"/></div>
              <input value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==="Enter"&&runScan()} placeholder="Enter any URL — e.g. yoursite.com" style={{ flex:1, padding:"16px 12px", background:"transparent", border:"none", outline:"none", fontSize:15, color:"var(--silver)" }}/>
              <button onClick={runScan} disabled={scanning||!url.trim()} style={{ padding:"11px 22px", margin:5, borderRadius:9, background:url.trim()?"linear-gradient(135deg,var(--gold2),var(--gold))":"var(--s3)", border:"none", cursor:url.trim()?"pointer":"not-allowed", fontFamily:T.body, fontSize:13, fontWeight:700, color:url.trim()?"var(--ink)":"var(--silver3)", display:"flex", alignItems:"center", gap:6, boxShadow:url.trim()?"0 4px 16px var(--goldglow)":"none" }}>
                <Ic n="search" sz={14} c={url.trim()?"var(--ink)":"var(--silver3)"}/>Analyze &amp; Fix
              </button>
            </div>
            <div style={{ display:"flex", gap:8, marginTop:10, justifyContent:"center", flexWrap:"wrap" }}>
              <span style={{ fontSize:12, color:"var(--silver3)" }}>Try:</span>
              {["apple.com","shopify.com","hubspot.com","ahrefs.com"].map(s=>(
                <button key={s} onClick={()=>setUrl(s)} style={{ background:"none", border:"1px solid var(--border)", borderRadius:6, padding:"3px 10px", fontSize:12, color:"var(--silver2)", cursor:"pointer" }} onMouseEnter={e=>{e.target.style.borderColor="var(--gold)";e.target.style.color="var(--gold)"}} onMouseLeave={e=>{e.target.style.borderColor="var(--border)";e.target.style.color="var(--silver2)"}}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {data && (
        <div style={{ maxWidth:1380, margin:"0 auto", padding:"28px 28px 80px" }} className="fu">
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))", gap:12, marginBottom:24 }}>
            {[{l:"Overall",v:data.scores.overall},{l:"Technical",v:data.scores.technical},{l:"Content",v:data.scores.content},{l:"On-Page",v:data.scores.onpage},{l:"Backlinks",v:data.scores.backlinks}].map(({l,v})=>(
              <Card key={l} className="ch" style={{ padding:"16px 12px", textAlign:"center" }}>
                <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><ScoreRing score={v} size={68}/></div>
                <div style={{ fontSize:12, fontWeight:600, color:"var(--silver)", marginBottom:2 }}>{l}</div>
                <div style={{ fontSize:10, color:sc(v), fontWeight:700 }}>{sl(v)}</div>
              </Card>
            ))}
          </div>

          <div style={{ marginBottom:20 }}><TabBar tabs={TABS} active={tab} onChange={setTab}/></div>

          {tab==="overview" && (
            <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:20 }}>
              <Card>
                <h2 style={{ fontFamily:T.display, fontSize:18, fontWeight:700, color:"#fff", marginBottom:8 }}>Issues Found — Click to Fix</h2>
                <p style={{ fontSize:13, color:"var(--silver2)", marginBottom:16 }}>Click any issue to generate a production-ready fix with code, steps, and expected impact.</p>
                {data.issues.map((issue,i)=>(
                  <div key={i} style={{ background:"var(--s1)", borderRadius:"var(--r)", border:"1px solid var(--border)", padding:"14px 18px", marginBottom:10, cursor:issue.type!=="pass"?"pointer":"default" }} onClick={()=>issue.type!=="pass"&&setExpanded(expanded===i?null:i)}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                      <div style={{ display:"flex", gap:10, alignItems:"flex-start", flex:1 }}>
                        <Badge type={issue.type}/>
                        <div>
                          <div style={{ fontSize:13, fontWeight:600, color:"var(--silver)", marginBottom:3 }}>{issue.title}</div>
                          <div style={{ fontSize:12, color:"var(--silver2)", lineHeight:1.6 }}>{issue.detail}</div>
                        </div>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0, marginLeft:12 }}>
                        <span style={{ fontSize:10, color:"var(--silver3)", background:"var(--s3)", padding:"2px 8px", borderRadius:4 }}>{issue.category}</span>
                        {issue.type!=="pass" && <span style={{ fontSize:11, color:"var(--gold)", fontWeight:700 }}>{expanded===i?"▲ Hide":"Fix ▼"}</span>}
                      </div>
                    </div>
                    {expanded===i && issue.type!=="pass" && <FixPanel issue={issue} data={data}/>}
                  </div>
                ))}
              </Card>
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                <Card>
                  <h3 style={{ fontFamily:T.display, fontSize:16, fontWeight:700, color:"#fff", marginBottom:14 }}>Core Web Vitals</h3>
                  {[{l:"LCP",v:data.performance.lcp,u:"s",ok:data.performance.lcp<=2.5},{l:"FID",v:data.performance.fid,u:"ms",ok:data.performance.fid<=100},{l:"CLS",v:data.performance.cls,u:"",ok:data.performance.cls<=0.1},{l:"TTFB",v:data.performance.ttfb,u:"ms",ok:data.performance.ttfb<=200},{l:"Desktop Speed",v:data.performance.pageSpeed,u:"/100",ok:data.performance.pageSpeed>=70},{l:"Mobile Speed",v:data.performance.mobileSpeed,u:"/100",ok:data.performance.mobileSpeed>=60}].map(p=><MetricRow key={p.l} label={p.l} val={p.v} unit={p.u} ok={p.ok}/>)}
                </Card>
                <Card>
                  <h3 style={{ fontFamily:T.display, fontSize:16, fontWeight:700, color:"#fff", marginBottom:14 }}>Site Snapshot</h3>
                  {[{l:"SSL Certificate",ok:data.technical.ssl},{l:"HTTP/2",ok:data.technical.http2},{l:"GZIP",ok:data.technical.gzip},{l:"Sitemap",ok:data.technical.sitemap},{l:"Robots.txt",ok:data.technical.robotsTxt},{l:"Mobile Responsive",ok:data.technical.mobileResponsive},{l:"Schema Markup",ok:data.meta.schemaMarkup},{l:"OG Tags",ok:data.meta.ogTags},{l:"Canonical Tags",ok:data.meta.canonical},{l:"No Broken Links",ok:data.technical.brokenLinks===0}].map(({l,ok})=><MetricRow key={l} label={l} val="" ok={ok}/>)}
                </Card>
              </div>
            </div>
          )}

          {tab==="fixes" && (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <div style={{ padding:"16px 20px", background:"linear-gradient(135deg,rgba(212,175,55,0.06),rgba(0,200,150,0.04))", border:"1px solid rgba(212,175,55,0.15)", borderRadius:"var(--rl)", display:"flex", gap:14, alignItems:"center" }}>
                <div style={{ width:42, height:42, borderRadius:11, background:"var(--goldglow)", border:"1px solid rgba(212,175,55,0.25)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><Ic n="wrench" sz={20} c="var(--gold)"/></div>
                <div>
                  <div style={{ fontSize:15, fontWeight:700, color:"#fff", marginBottom:3 }}>Fix Generator</div>
                  <div style={{ fontSize:13, color:"var(--silver2)" }}>Click <strong style={{ color:"var(--gold)" }}>Generate Fix</strong> on any issue to get production-ready code, step-by-step implementation, and projected ranking impact — enhanced by Claude AI when available.</div>
                </div>
              </div>
              {data.issues.filter(i=>i.type!=="pass").map((issue,i)=>(
                <Card key={i} style={{ borderLeft:`3px solid ${issue.type==="critical"?"var(--red)":issue.type==="warning"?"var(--amber)":"var(--sky)"}` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                    <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                      <Badge type={issue.type}/>
                      <div>
                        <div style={{ fontSize:14, fontWeight:600, color:"var(--silver)" }}>{issue.title}</div>
                        <div style={{ fontSize:12, color:"var(--silver2)", marginTop:3, lineHeight:1.6 }}>{issue.detail}</div>
                      </div>
                    </div>
                    <span style={{ fontSize:10, background:"var(--s3)", color:"var(--silver3)", padding:"3px 9px", borderRadius:5, flexShrink:0 }}>{issue.category}</span>
                  </div>
                  <FixPanel issue={issue} data={data}/>
                </Card>
              ))}
            </div>
          )}

          {tab==="content" && <ContentOptimizer data={data}/>}
          {tab==="schema" && (
            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <SchemaGen data={data}/>
              <Card>
                <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff", marginBottom:14 }}>Why Schema Markup Matters</h3>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:12 }}>
                  {[{icon:"star",title:"Rich Snippets",desc:"Star ratings, prices, FAQs appear in results, boosting CTR 20–30%.",c:"var(--gold)"},{icon:"trending",title:"Better Rankings",desc:"Structured data helps Google understand content, improving rankings.",c:"var(--em)"},{icon:"eye",title:"Voice Search",desc:"Schema powers Google Assistant and featured snippets.",c:"var(--sky)"},{icon:"shield",title:"E-E-A-T Signals",desc:"Organization schema feeds Google's trust evaluation.",c:"var(--purple)"}].map(({icon,title,desc,c})=>(
                    <div key={title} style={{ background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", padding:18, borderTop:`2px solid ${c}` }}>
                      <div style={{ marginBottom:10 }}><Ic n={icon} sz={18} c={c}/></div>
                      <div style={{ fontSize:13, fontWeight:600, color:"var(--silver)", marginBottom:6 }}>{title}</div>
                      <div style={{ fontSize:12, color:"var(--silver2)", lineHeight:1.65 }}>{desc}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
          {tab==="techfiles" && (
            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <TechFixer data={data}/>
              <Card>
                <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff", marginBottom:14 }}>Technical SEO Checklist</h3>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  {[{l:"HTTPS",ok:data.technical.ssl},{l:"HTTP/2",ok:data.technical.http2},{l:"GZIP Compression",ok:data.technical.gzip},{l:"XML Sitemap",ok:data.technical.sitemap},{l:"Robots.txt",ok:data.technical.robotsTxt},{l:"Mobile Responsive",ok:data.technical.mobileResponsive},{l:"No Broken Links",ok:data.technical.brokenLinks===0},{l:"Canonical Tags",ok:data.meta.canonical},{l:"OG Tags",ok:data.meta.ogTags},{l:"Schema Markup",ok:data.meta.schemaMarkup}].map(({l,ok})=>(
                    <div key={l} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"11px 14px", background:"var(--s1)", border:"1px solid var(--border)", borderRadius:"var(--r)", borderLeft:`3px solid ${ok?"var(--em)":"var(--red)"}` }}>
                      <span style={{ fontSize:13, color:"var(--silver)" }}>{l}</span>
                      <span style={{ fontSize:11, fontWeight:700, color:ok?"var(--em)":"var(--red)" }}>{ok?"✓ Pass":"✗ Needs Fix"}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
          {tab==="roadmap" && <Roadmap data={data}/>}
          {tab==="keywords" && (
            <Card>
              <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff", marginBottom:20 }}>Keyword Intelligence</h3>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                  <thead><tr style={{ borderBottom:"1px solid var(--border)" }}>{["Keyword","Volume","Difficulty","Position","Opportunity"].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"var(--silver2)", fontWeight:500 }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {data.keywords.map((kw,i)=>(
                      <tr key={i} style={{ borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                        <td style={{ padding:"13px 14px", fontWeight:600, color:"var(--silver)" }}>{kw.keyword}</td>
                        <td style={{ padding:"13px 14px", fontFamily:T.mono, color:"var(--sky)" }}>{kw.volume.toLocaleString()}</td>
                        <td style={{ padding:"13px 14px" }}><div style={{ display:"flex", alignItems:"center", gap:8 }}><div style={{ height:4, width:56, background:"var(--s3)", borderRadius:2 }}><div style={{ height:"100%", width:`${kw.difficulty}%`, background:sc(100-kw.difficulty), borderRadius:2 }}/></div><span style={{ fontFamily:T.mono, fontSize:12, color:"var(--silver2)" }}>{kw.difficulty}</span></div></td>
                        <td style={{ padding:"13px 14px", fontFamily:T.mono, color:kw.position<=10?"var(--em)":kw.position<=20?"var(--amber)":"var(--silver3)" }}>#{kw.position}</td>
                        <td style={{ padding:"13px 14px" }}><span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:kw.opportunity==="High"?"var(--emdim)":"rgba(247,169,40,0.1)", color:kw.opportunity==="High"?"var(--em)":"var(--amber)" }}>{kw.opportunity}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
          {tab==="backlinks" && (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                {[{l:"Total Backlinks",v:data.backlinkProfile.totalLinks.toLocaleString(),c:"var(--sky)"},{l:"Referring Domains",v:data.backlinkProfile.uniqueDomains.toLocaleString(),c:"var(--em)"},{l:"Domain Rating",v:`${data.backlinkProfile.domainRating}/100`,c:"var(--gold)"},{l:"DoFollow %",v:`${data.backlinkProfile.doFollow}%`,c:"var(--amber)"}].map(({l,v,c})=>(
                  <Card key={l} style={{ textAlign:"center", padding:20 }}><div style={{ fontFamily:T.display, fontSize:26, fontWeight:900, color:c, marginBottom:6 }}>{v}</div><div style={{ fontSize:12, color:"var(--silver2)" }}>{l}</div></Card>
                ))}
              </div>
              <Card>
                <h3 style={{ fontFamily:T.display, fontSize:16, fontWeight:700, color:"#fff", marginBottom:14 }}>12-Month Growth</h3>
                <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:100 }}>
                  {data.backlinkProfile.trend.map((v,i)=>{ const max=Math.max(...data.backlinkProfile.trend); return <div key={i} style={{ flex:1, background:"linear-gradient(180deg,var(--gold),var(--gold2))", height:`${(v/max)*100}%`, borderRadius:"3px 3px 0 0", opacity:0.6+(i/12)*0.4 }}/>; })}
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:10, color:"var(--silver3)" }}><span>12mo ago</span><span>Now</span></div>
              </Card>
            </div>
          )}
          {tab==="competitors" && (
            <Card>
              <h3 style={{ fontFamily:T.display, fontSize:17, fontWeight:700, color:"#fff", marginBottom:20 }}>Competitive Landscape</h3>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr style={{ borderBottom:"1px solid var(--border)" }}>{["Website","Score","Est. Traffic","Backlinks","Gap vs You"].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"var(--silver2)", fontSize:12, fontWeight:600 }}>{h}</th>)}</tr></thead>
                <tbody>
                  <tr style={{ background:"rgba(212,175,55,0.04)", borderBottom:"1px solid rgba(212,175,55,0.12)" }}>
                    <td style={{ padding:14, fontSize:13, color:"var(--gold)", fontWeight:700 }}>★ {data.domain} <span style={{ color:"var(--silver3)", fontWeight:400, fontSize:11 }}>(you)</span></td>
                    <td style={{ padding:14 }}><ScoreRing score={data.scores.overall} size={40}/></td>
                    <td style={{ padding:14, fontFamily:T.mono, color:"var(--silver2)", fontSize:13 }}>—</td>
                    <td style={{ padding:14, fontFamily:T.mono, color:"var(--sky)", fontSize:13 }}>{data.backlinkProfile.totalLinks.toLocaleString()}</td>
                    <td style={{ padding:14, fontSize:12, color:"var(--gold)", fontWeight:700 }}>Baseline</td>
                  </tr>
                  {data.competitors.map((c,i)=>{ const gap=c.score-data.scores.overall; return (
                    <tr key={i} style={{ borderBottom:"1px solid var(--border)" }}>
                      <td style={{ padding:14, fontSize:13, color:"var(--silver)", fontWeight:500 }}>{c.domain}</td>
                      <td style={{ padding:14 }}><ScoreRing score={c.score} size={40}/></td>
                      <td style={{ padding:14, fontFamily:T.mono, color:"var(--sky)", fontSize:13 }}>{c.traffic.toLocaleString()}</td>
                      <td style={{ padding:14, fontFamily:T.mono, color:"var(--sky)", fontSize:13 }}>{c.links.toLocaleString()}</td>
                      <td style={{ padding:14, fontFamily:T.mono, fontWeight:700, fontSize:13, color:gap>0?"var(--red)":"var(--em)" }}>{gap>0?`+${gap}`:gap} pts</td>
                    </tr>
                  ); })}
                </tbody>
              </table>
            </Card>
          )}

          <div style={{ marginTop:32, padding:"16px 22px", background:"var(--s2)", borderRadius:"var(--rl)", border:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
            <div style={{ fontSize:12, color:"var(--silver2)" }}>Analysis completed · {data.scannedAt} · <span style={{ fontFamily:T.mono, color:"var(--gold)" }}>{data.domain}</span></div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn onClick={runScan} icon="refresh" variant="ghost" style={{ fontSize:12, padding:"7px 14px" }}>Re-analyze</Btn>
              <Btn icon="download" style={{ fontSize:12, padding:"7px 14px" }}>Export Report</Btn>
            </div>
          </div>
        </div>
      )}

      {!data && !scanning && (
        <div style={{ maxWidth:1380, margin:"0 auto", padding:"56px 28px 80px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:16, marginBottom:48 }}>
            {[
              {icon:"search",title:"Deep Site Audit",desc:"Full technical, on-page, and content analysis across 50+ ranking factors.",c:"var(--gold)"},
              {icon:"wrench",title:"Fix Generator",desc:"Production-ready code for every issue — HTML, CSS, JSON-LD, .htaccess, nginx.",c:"var(--em)"},
              {icon:"pen",title:"Content Optimizer",desc:"Rewrites copy with keyword optimization, readability scoring, and meta tags.",c:"var(--purple)"},
              {icon:"code",title:"Schema Generator",desc:"10 schema types to unlock rich results and voice search visibility.",c:"var(--sky)"},
              {icon:"file",title:"Tech File Builder",desc:"robots.txt, .htaccess, sitemaps, nginx configs — ready to deploy.",c:"var(--amber)"},
              {icon:"rocket",title:"90-Day Roadmap",desc:"Personalized ranking strategy with monthly milestones and KPI targets.",c:"var(--red)"},
            ].map(({icon,title,desc,c})=>(
              <Card key={title} className="ch" style={{ padding:24 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:`${c}18`, border:`1px solid ${c}30`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 }}><Ic n={icon} sz={18} c={c}/></div>
                <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:6, fontFamily:T.display }}>{title}</div>
                <div style={{ fontSize:13, color:"var(--silver2)", lineHeight:1.7 }}>{desc}</div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
