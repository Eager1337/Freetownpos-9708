import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown, ArrowRight, Boxes, ChartNoAxesColumnIncreasing, ChevronLeft, ChevronRight,
  CircleHelp, Layers3, Monitor, ReceiptText, ScanLine, ShoppingCart, Wallet, WifiOff,
} from "lucide-react";
import { Link } from "wouter";
import { getToken } from "../lib/session";
import "./home-showcase.css";

const images = "/images/showcase";
const chapters = [
  { key: "checkout", tag: "CHECKOUT", icon: ShoppingCart, title: "Find it. Ring it up.", text: "Scan a barcode or search by name or SKU. Take cash, record a mobile-money payment, or put the sale on a customer's tab.", image: "checkout.webp", alt: "FreetownPOS practice checkout with a one-item basket and an SLE 19 cash payment" },
  { key: "stock", tag: "STOCK", icon: Boxes, title: "See what moved.", text: "A completed sale deducts the sold quantity. Deliveries and corrections also leave a trail, so you can see why stock changed.", image: "stock.webp", alt: "FreetownPOS stock movement history filtered to Rice 1 kg" },
  { key: "cashup", tag: "CASH-UP", icon: Wallet, title: "Count the drawer.", text: "Compare counted cash with what should be in the drawer, accounting for cash sales, cash paid on tabs and till expenses. Mobile money is shown separately.", image: "cashup.webp", alt: "FreetownPOS cash-up screen showing expected cash and the counted-cash form" },
];
const dock = [
  { href: "#compare", label: "Compare", icon: Monitor }, { href: "#walkthrough", label: "Walkthrough", icon: ScanLine },
  { href: "#transaction", label: "Transaction", icon: Layers3 }, { href: "#local-context", label: "Sierra Leone", icon: ChartNoAxesColumnIncreasing },
  { href: "#get-started", label: "Get started", icon: CircleHelp },
];
const pieces = Array.from({ length: 64 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 45 + (i * 23 % 170);
  return { "--dx": `${Math.cos(angle) * radius}px`, "--dy": `${Math.sin(angle) * radius * .52}px`, "--delay": `${i % 7 * 17}ms`, "--pixel": `${2 + i % 5}px` } as CSSProperties;
});
const figures = [
  { value: "25.1%", pct: 25.1, title: "People using the internet", code: "IT.NET.USER.ZS" },
  { value: "39.2%", pct: 39.2, title: "People with access to electricity", code: "EG.ELC.ACCS.ZS" },
];

function Compare() {
  const [split, setSplit] = useState(40);
  const [burst, setBurst] = useState(0);
  function jump(value: number) {
    setSplit(value);
    setBurst((current) => current + 1);
  }
  return <figure className="show-monitor">
    <div className="show-monitor-bar show-mono"><span><i /> F/T 001 <b>·</b> COUNTER VIEW</span><span><span className="show-wide">INPUT / </span>INTERACTIVE</span></div>
    <div className="show-screen" style={{ "--split": `${split}%` } as CSSProperties}>
      <img className="show-screen-pos" src={`${images}/checkout.webp`} alt="Actual FreetownPOS checkout using fictional practice data" fetchPriority="high" />
      <div className="show-screen-paper"><img src={`${images}/paper-ledger.webp`} alt="An open handwritten paper ledger" /></div>
      <div className="show-crt" aria-hidden="true" />
      <div className="show-split" aria-hidden="true"><span><ChevronLeft /><ChevronRight /></span></div>
      {burst > 0 && <div key={burst} className="show-pixels" aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) setBurst(0); }}>{pieces.map((style, i) => <i key={i} style={style} />)}</div>}
      <input className="show-range" type="range" min="0" max="100" value={split} onChange={(event) => setSplit(+event.target.value)} aria-label="Compare paper ledger and FreetownPOS checkout" aria-valuetext={`${split}% paper ledger, ${100 - split}% FreetownPOS`} />
      <span className="show-screen-tag show-before show-mono" aria-hidden="true">01 / PAPER LEDGER</span>
      <span className="show-screen-tag show-after show-mono" aria-hidden="true">02 / FREETOWNPOS</span>
    </div>
    <div className="show-monitor-bar show-monitor-foot">
      <div className="show-input-pills" aria-label="Comparison presets"><button type="button" aria-pressed={split === 100} onClick={() => jump(100)}>Paper</button><button type="button" aria-pressed={split > 0 && split < 100} onClick={() => jump(40)}>Split</button><button type="button" aria-pressed={split === 0} onClick={() => jump(0)}>POS</button></div>
      <span className="show-mono">DRAG TO COMPARE</span>
    </div>
  </figure>;
}

function Walkthrough() {
  const [active, setActive] = useState(0);
  const steps = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const cards = Array.from(steps.current?.querySelectorAll("article") ?? []);
        const target = innerHeight * .53;
        const index = cards.findIndex((card) => card.getBoundingClientRect().bottom >= target);
        if (cards.length) setActive(index < 0 ? cards.length - 1 : index);
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); cancelAnimationFrame(frame); };
  }, []);
  return <section id="walkthrough" className="show-section">
    <div className="show-kicker show-mono"><span>01</span> THE COUNTER WORKFLOW</div>
    <h2>From first sale<br />to closing count.</h2>
    <p className="show-intro">Three moments in a shop day, shown in the actual app.</p>
    <div className="show-story">
      <div className="show-story-display">
        <div className="show-story-nav" aria-label="Walkthrough chapters">
          {chapters.map((chapter, i) => <a key={chapter.key} href={`#chapter-${chapter.key}`} aria-current={i === active ? "step" : undefined} className="show-mono"><chapter.icon size={16} />{chapter.tag}</a>)}
        </div>
        <div className="show-story-window">
          {chapters.map((chapter, i) => <img key={chapter.key} className={i === active ? "is-shown" : ""} src={`${images}/${chapter.image}`} alt={chapter.alt} aria-hidden={i !== active} loading="lazy" />)}
          <span className="show-crt" aria-hidden="true" />
        </div>
        <div className="show-display-note show-mono"><span><i /> APP CAPTURE / PRACTICE DATA</span><span>0{active + 1} / 03</span></div>
      </div>
      <div ref={steps} className="show-story-steps">
        {chapters.map((chapter, i) => <article key={chapter.key} id={`chapter-${chapter.key}`} className={i === active ? "is-active" : ""}>
          <div className="show-kicker show-mono"><span>0{i + 1}</span> {chapter.tag}</div>
          <h3>{chapter.title}</h3><p>{chapter.text}</p>
          <img className="show-mobile-story" src={`${images}/${chapter.image}`} alt={chapter.alt} loading="lazy" />
        </article>)}
      </div>
    </div>
  </section>;
}

function Transaction() {
  const [open, setOpen] = useState(true);
  return <section id="transaction" className="show-section">
    <div className="show-kicker show-mono"><span>02</span> EXPLODED VIEW</div>
    <div className="show-transaction-heading"><div><h2>What happens<br />when you complete a sale?</h2><p className="show-intro">Follow one SLE 19 cash sale in the fictional East End Practice Shop.</p></div>
      <button type="button" className="show-button show-secondary" aria-pressed={open} aria-controls="sale-layers" onClick={() => setOpen(!open)}><Layers3 size={17} /> {open ? "Stack the layers" : "Explode the sale"}</button>
    </div>
    <div className={`show-exploded ${open ? "is-open" : ""}`}>
      <div className="show-diagram-grid" aria-hidden="true" />
      <div className="show-diagram-main"><div className="show-mono"><i /> TRANSACTION CAPTURE</div><ShoppingCart size={30} /><strong>SLE 19</strong><p>1 × Rice 1 kg · Paid in cash</p></div>
      <div id="sale-layers" className="show-layers" inert={!open}>
        <article><div className="show-mono"><Boxes size={18} /> 01 / STOCK</div><strong>36 → 35</strong><p>One unit deducted from stock. The sale appears in movement history.</p></article>
        <article><div className="show-mono"><ReceiptText size={18} /> 02 / RECEIPT</div><p>A receipt is ready to print with the item, payment method and change.</p><a href={`${images}/receipt.webp`} target="_blank" rel="noreferrer">View practice receipt <ArrowRight size={14} /></a></article>
        <article><div className="show-mono"><Wallet size={18} /> 03 / CASH-UP</div><strong>+ SLE 19</strong><p>The cash payment goes toward the expected drawer total for the day.</p></article>
      </div>
    </div>
    <p className="show-caption show-mono">PRACTICE TRANSACTION · NOT LIVE SHOP DATA</p>
  </section>;
}

export default function HomePage() {
  const target = getToken() ? "/sales" : "/login";
  const signInLabel = target === "/login" ? "Sign in" : "Open POS";
  const [hovered, setHovered] = useState(-1);
  return <div className="show-home" id="show-top">
    <header className="show-header">
      <nav className="show-shell" aria-label="Main navigation">
        <Link to="/" className="show-brand"><span>F</span> FreetownPOS</Link>
        <div className="show-header-links show-mono"><a href="#walkthrough">WORKFLOW</a><a href="#local-context">LOCAL CONTEXT</a></div>
        <Link to={target} className="show-button show-secondary">{signInLabel} <ArrowRight size={16} /></Link>
      </nav>
    </header>
    <main className="show-shell">
      <section id="compare" className="show-hero">
        <div className="show-hero-copy">
          <div className="show-kicker show-mono"><span><i /></span> POINT OF SALE / FREETOWN, SIERRA LEONE</div>
          <h1>From paper<br /> <em>to the till.</em></h1>
          <p>Move from handwritten sales and manual stock counts to a till that updates inventory at checkout. FreetownPOS works without internet after local installation.</p>
          <div className="show-actions"><Link to={target} className="show-button show-primary">{signInLabel} <ArrowRight size={17} /></Link><Link to="/signup" className="show-button show-secondary">Owner sign up</Link></div>
        </div>
        <Compare />
        <div className="show-hero-foot show-mono"><span><WifiOff size={16} /> LOCAL INSTALLATION · WORKS OFFLINE</span><a href="#walkthrough">SCROLL FOR THE WALKTHROUGH <ArrowDown size={15} /></a></div>
      </section>
      <Walkthrough />
      <Transaction />
      <section id="local-context" className="show-section show-context">
        <div className="show-kicker show-mono"><span>03</span> SIERRA LEONE / 2024</div>
        <h2>Why an offline till?</h2>
        <p className="show-intro">An internet connection shouldn’t be a condition for making a sale. These national figures provide context; they don’t measure individual shops or Freetown specifically.</p>
        <div className="show-figures">
          {figures.map((figure) => <article key={figure.code}><a href={`https://data.worldbank.org/indicator/${figure.code}?locations=SL`} target="_blank" rel="noreferrer" className="show-mono">WORLD BANK / 2024 <ArrowRight size={14} /></a><strong>{figure.value}</strong><h3>{figure.title}</h3><div className="show-meter" aria-hidden="true"><span style={{ width: `${figure.pct}%` }} /></div></article>)}
        </div>
        <p className="show-caption">Source: World Bank, World Development Indicators. The local app still needs a powered computer. Local and hosted installations use separate databases and do not sync automatically.</p>
      </section>
      <section id="get-started" className="show-section show-start">
        <div className="show-kicker show-mono"><span>04</span> GET STARTED</div>
        <h2>Set up your counter.</h2>
        <p className="show-intro">Create the first owner on a fresh local installation. Already set up? Sign in with your shop username. Staff accounts come from the owner.</p>
        <div className="show-actions"><Link to="/signup" className="show-button show-primary">Owner sign up <ArrowRight size={17} /></Link><Link to={target} className="show-button show-secondary">{signInLabel}</Link></div>
      </section>
    </main>
    <footer className="show-footer"><div className="show-shell"><strong>FreetownPOS</strong><span>Ledger photo: <a href="https://unsplash.com/photos/a-close-up-of-an-old-open-ledger-with-handwritten-notes-rvVhr2LngP4" target="_blank" rel="noreferrer">camera obscura / Unsplash</a></span><a href="#show-top">Back to top ↑</a></div></footer>
    <nav className="show-dock" aria-label="Showcase sections" onMouseLeave={() => setHovered(-1)}>
      {dock.map(({ href, label, icon: Icon }, i) => <a key={href} href={href} onMouseEnter={() => setHovered(i)} aria-label={label} data-near={hovered >= 0 && Math.abs(hovered - i) === 1 ? "true" : undefined}><Icon size={19} /><span aria-hidden="true">{label}</span></a>)}
    </nav>
  </div>;
}
