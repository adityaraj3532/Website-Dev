"use client";
import {Find,rank} from "./find"
import { Stock } from "./promos";
import { Rating, useRows } from "./reviews";
import { choices, titles, value } from "./laptops";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Phone,
  Menu,
  Search,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { art, price } from "./data";
import { useMarquee } from "./useMarquee";
import { CompareButton } from "./compare-ui";
export function Header({ s }: any) {
  const [open, set] = useState(false),
    path = usePathname();
  useEffect(() => {
    if (!open) return;
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    function outside(e: PointerEvent) {
      if (!(e.target as Element).closest("header")) set(false);
    }
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header className="wrap">
      <a href="/" className="logo">
        <svg width="44" height="42" viewBox="0 0 44 42">
          <path
            fill="#1464ff"
            d="M1 4H23A17 17 0 0 1 23 38H1L8 30H23A9 9 0 0 0 23 12H8Z"
          />
          <path fill="#10214a" d="M2 17H26L20 25H2Z" />
        </svg>
        {s.name}
      </a>
      <nav id="shop-nav" className={open ? "show" : ""}>
        {[
          "Home",
          "Products",
          "Offers",
          "Laptop Repairs",
          "About Us",
          "Contact",
          "Admin",
        ].map((t, i) => {
          const u = [
            "/",
            "/products/",
            "/offers/",
            "/services/",
            "/about/",
            "/contact/",
            "/admin/",
          ][i];
          return (
            <a
              key={u}
              className={
                path.replace(/\/$/, "") === u.slice(0, -1) ? "active" : ""
              }
              href={u}
            >
              {t}
            </a>
          );
        })}
      </nav>
      <a className="btn" href={"tel:" + s.phone}>
        <Phone size={17} /> Call Now
      </a>
      <button
        aria-controls="shop-nav"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="menu"
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Cards({ list, horizontal = false, duplicate = false }: any) {
  return (
    <div className={horizontal ? "product-carousel-items" : "grid sm:grid-cols-2 lg:grid-cols-3 gap-5"} aria-hidden={duplicate || undefined}>
      {list.map((p: any) => (
        <a className={horizontal ? "card product-carousel-card" : "card"} href={"/products/details/?id=" + p.id} key={p.id} tabIndex={duplicate ? -1 : undefined}>
          <img alt={p.name} src={p.images?.[0] || art(p.category)} />
          <small>
            {p.example
              ? "Illustrative example"
              : p.stock
                ? "In stock"
                : "Out of stock"}
          </small>
          {p.example && (
            <div>
              <Stock p={p} />
            </div>
          )}
          <h3>{p.name}</h3>
          <div className="text-sm text-slate-600 mb-3">
            {[
              p.processor,
              p.generation,
              p.ram && p.ram + " RAM",
              p.ssd && p.ssd + " SSD",
              p.screen_size,
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
          <div className="flex justify-between">
            {p.example && p.price ? "Example · " : ""}
            {price(p)} <ChevronRight />
          </div>
        </a>
      ))}
    </div>
  );
}
export function ProductCarousel({ list }: any) {
  const { track, moving, duration } = useMarquee(
    list.length,
    '.product-carousel-items:not([aria-hidden="true"])',
  );
  return (
    <div className="product-carousel">
      <div className="product-carousel-track" ref={track} role="region" aria-label="Published products">
        <div className={"product-carousel-marquee" + (moving ? " moving" : "")} style={{ animationDuration: `${duration}s` }}>
          <Cards list={list} horizontal />
          {moving && <Cards list={list} horizontal duplicate />}
        </div>
      </div>
    </div>
  );
}
export function SpotlightCarousel({ list }: { list: any[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdges({
      previous: el.scrollLeft > 2,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => { observer.disconnect(); el.removeEventListener("scroll", update); };
  }, [list.length]);
  function move(direction: number) {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>(".product-carousel-card");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(card.parentElement!).gap) || 0;
    el.scrollBy({ left: direction * (card.offsetWidth + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return (
    <section className="spotlight-carousel" aria-label="Shop spotlight">
      <div className="spotlight-heading">
        <div><h2>Shop spotlight</h2><p>Selected by Dev Computer</p></div>
      </div>
      <div className="spotlight-body">
        <div className="spotlight-track" ref={track} tabIndex={0} aria-label="Spotlight products">
          <Cards list={list} horizontal />
        </div>
        <div className="spotlight-controls">
          <button type="button" aria-label="Previous spotlight product" disabled={!edges.previous} onClick={() => move(-1)}><ChevronLeft /></button>
          <button type="button" aria-label="Next spotlight product" disabled={!edges.next} onClick={() => move(1)}><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
}
function Group({
  k,
  items,
  selected,
  toggle,
}: {
  k: string;
  items: string[];
  selected: string[];
  toggle: (v: string) => void;
}) {
  const [term, T] = useState("");
  const matches = items.filter((x) =>
    x.toLowerCase().includes(term.toLowerCase()),
  );
  return (
    <details className="facet" open={k === "processor" || selected.length > 0}>
      <summary>
        {titles[k]} {selected.length > 0 && "(" + selected.length + ")"}
      </summary>
      {k === "processor" && (
        <input
          className="w-full my-2"
          type="search"
          placeholder="Search processor"
          aria-label="Search processor"
          value={term}
          onChange={(e) => T(e.target.value)}
        />
      )}
      {matches.map((x) => (
        <label key={x}>
          <input
            type="checkbox"
            checked={selected.includes(x)}
            onChange={() => toggle(x)}
          />
          {x}
        </label>
      ))}
      {!matches.length && <small>No matching options</small>}
    </details>
  );
}
function Rows({ list }: any) {
 const [limit,more]=useState(20)
  const { rows } = useRows();
  return (
    <div className="listing">
      {list.slice(0,limit).map((p: any) => (
        <div className="product-row-wrap" key={p.id}>
        <a className="product-row" href={"/products/details/?id=" + p.id}>
          <img alt={p.name} src={p.images?.[0] || art(p.category)} />
          <div>
            <small>
              {p.example ? "Example · " + p.category : p.brand || p.category}
            </small>
            {p.example && (
              <div>
                <Stock p={p} />
              </div>
            )}
            <h3>{p.name}</h3>
            <Rating rows={rows.filter((r) => r.product_id === p.id)} />
            <ul>
              {[
                p.processor,
                p.ram && p.ram + " RAM",
                p.ssd && p.ssd + " SSD",
                p.storage,
                p.screen_size,
                p.specifications,
                p.warranty || "Ask about warranty",
              ]
                .filter(Boolean)
                .map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
            </ul>
          </div>
          <div className="offer">
            <b>{price(p)}</b>
            <small>
              {p.example
                ? p.price
                  ? "Reference price only"
                  : "Check availability"
                : p.stock
                  ? "In stock"
                  : "Out of stock"}
            </small>
            {p.discount > 0 && <strong>{p.discount}% off</strong>}
            <span>View details →</span>
          </div>
        </a>
        {p.published !== false && <div className="product-row-compare"><CompareButton id={p.id} /></div>}
        </div>
      ))}
    {limit<list.length&&<button className="btn mx-auto my-5" onClick={()=>more(limit+20)}>Show more products ({list.length-limit} remaining)</button>}</div>
  );
}
function PriceBar({ list, min, max, L, H }: any) {
  const prices = list
    .filter((x: any) => x.price != null)
    .map((x: any) => Number(x.price));
  const cap = Math.max(
    10000,
    Math.ceil(Math.max(0, ...prices) / 10000) * 10000,
  );
  const low = Math.min(cap, Math.max(0, +min)),
    high = max === "" ? cap : Math.min(cap, Math.max(0, +max));
  const bins = Array(12).fill(0);
  prices.forEach(
    (n: number) => bins[Math.min(11, Math.floor((n / cap) * 12))]++,
  );
  return (
    <div className="pricebar">
      <div className="bins" aria-hidden>
        {bins.map((n, i) => (
          <i key={i} style={{ height: 3 + (25 * n) / Math.max(1, ...bins) }} />
        ))}
      </div>
      <div className="track">
        <div
          style={{
            left: (low / cap) * 100 + "%",
            right: 100 - (high / cap) * 100 + "%",
          }}
        />
        {["Minimum", "Maximum"].map((label, i) => (
          <input
            key={label}
            aria-label={label + " price slider"}
            type="range"
            min="0"
            max={cap}
            value={i ? high : low}
            onChange={(e) => {
              const n = +e.target.value;
              if (i) H(n === cap ? "" : String(Math.max(n, low)));
              else L(n === 0 ? "" : String(Math.min(n, high)));
            }}
          />
        ))}
      </div>
    </div>
  );
}
export function Catalog({
  phone = "+919835041809",
  list,
  categories = [],
}: {
  list: any[];
  categories?: string[];
  phone?: string;
}) {
  const [expanded, expand] = useState(false);
  const [brandQuery,setBrandQuery]=useState("")
  const [category, C] = useState(""),
    [brands, B] = useState<string[]>([]),
    [min, L] = useState(""),
    [max, H] = useState(""),
    [search, Q] = useState(""),
    [order, O] = useState(""),
    [spec, S] = useState<Record<string, string[]>>({});
  const count =
    brands.length + Number(!!(min || max)) + Object.values(spec).flat().length;
  function reset() {
    setBrandQuery("");B([]);
    L("");
    H("");
    Q("");
    O("");
    S({});
  }
  useEffect(() => {
    function sync() {
      C(new URLSearchParams(window.location.search).get("category") || "");
      reset();
      Q(new URLSearchParams(window.location.search).get("q") || "");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const all = Array.from(
    new Set(
      [...categories, ...list.map((p) => p.category), category].filter(Boolean),
    ),
  );
  const scope = list.filter((p) => !category || p.category === category);
  const laptop = !category || category.toLowerCase() === "laptops";
  const options = (k: string) =>
    Array.from(
      new Set<string>([
        ...(laptop ? choices[k] || [] : []),
        ...scope.map((p) => value(p, k)).filter(Boolean),
      ]),
    );
  const request = [
    category || "computers",
    brands.join(" / "),
    ...Object.entries(spec)
      .filter(([, a]) => a.length)
      .map(([k, a]) => titles[k] + " " + a.join(" / ")),
    min && "from ₹" + min,
    max && "up to ₹" + max,
    search,
  ]
    .filter(Boolean)
    .join(", ");
  const names = options("brand");
  const invalid = +min < 0 || +max < 0 || (max !== "" && +min > +max);
  const priced = scope.some((p) => p.price != null);
  const result = scope.filter(
    (p) =>
      (!brands.length || brands.includes(value(p, "brand"))) &&
      ((!min && !max) ||
        (p.price != null && p.price >= +min && (!max || p.price <= +max))) &&
      Object.entries(spec).every(
        ([k, v]) => !v.length || v.includes(value(p, k)),
      ) &&
      rank(p,search)>0,
  );
  if(search.trim()&&!order)result.sort((a,b)=>rank(b,search)-rank(a,search))
  if (order)
    result.sort((a, b) =>
      a.price == null
        ? Number(b.price != null)
        : b.price == null
          ? -1
          : (a.price - b.price) * (order === "asc" ? 1 : -1),
    );
  return (
    <div className="catalog">
      <div className="flex flex-wrap gap-2 my-6">
        {["", ...all].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            className={
              "rounded-full px-4 py-2 text-sm font-semibold " +
              (category === c
                ? "bg-blue-600 text-white"
                : "bg-slate-100 hover:bg-blue-100")
            }
            onClick={() => {
              const url = new URL(window.location.href);
              if (c) url.searchParams.set("category", c);
              else url.searchParams.delete("category");
              window.history.pushState(null, "", url);
              C(c);
              reset();
            }}
          >
            {c || "All categories"}
          </button>
        ))}
      </div>
      <button
        id="filter-switch"
        aria-expanded={expanded}
        aria-controls="shop-filters"
        onClick={() => expand(!expanded)}
      >
        <SlidersHorizontal size={18} />
        {expanded ? "Hide filters" : "Filters"}
        {count > 0 ? " (" + count + ")" : ""}
        <ChevronRight size={18} />
      </button>
      <div className="shop-grid grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)] items-start">
        <aside
          id="shop-filters"
          data-expanded={expanded}
          className="rounded-2xl border border-slate-200 p-5 space-y-5"
        >
          <div className="flex justify-between items-center">
            <strong className="text-lg">Filters</strong>
            <button className="text-blue-600 text-sm" onClick={reset}>
              Clear filters
            </button>
          </div>
          <fieldset className="space-y-2 brand-options">
            <legend className="font-bold mb-2">Brand</legend><input aria-label="Search brand" className="w-full" placeholder="Search brand" value={brandQuery} onChange={e=>setBrandQuery(e.target.value)}/>
            {names.length ? (
              names.filter(n=>n.toLowerCase().includes(brandQuery.toLowerCase())).map((n) => (
                <label
                  key={n}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-blue-600"
                    checked={brands.includes(n)}
                    onChange={(e) =>
                      B(
                        e.target.checked
                          ? [...brands, n]
                          : brands.filter((v) => v !== n),
                      )
                    }
                  />
                  {n}
                  <span className="ml-auto text-slate-500 text-sm">
                    {scope.filter((p) => value(p, "brand") === n).length}
                  </span>
                </label>
              ))
            ) : (
              <span className="text-sm text-slate-500">
                No brands listed yet.
              </span>
            )}
          </fieldset>
          <div className="border-t pt-4">
            <strong>Price range (₹)</strong>
            <PriceBar list={scope} min={min} max={max} L={L} H={H} />
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              {["Min", "Max"].map((v, i) => (
                <label key={v}>
                  {v}
                  <input
                    type="number"
                    min="0"
                    step="any"
                    style={{ width: "100%" }}
                    placeholder={i ? "Any" : "0"}
                    value={i ? max : min}
                    onChange={(e) => (i ? H : L)(e.target.value)}
                  />
                </label>
              ))}
            </div>
            <div className="text-xs mt-2 text-slate-500">
              {!priced
                ? "Contact the shop for prices in this category."
                : scope.some((p) => p.price == null)
                  ? "Setting a range hides items without a listed price."
                  : ""}
            </div>
          </div>
          {[
            "processor",
            "ram",
            "ssd",
            "screen_size",
            "generation",
            "storage",
          ].map(
            (k) =>
              options(k).length > 0 && (
                <Group
                  key={category + k}
                  k={k}
                  items={options(k)}
                  selected={spec[k] || []}
                  toggle={(x) => {
                    const prev = spec[k] || [];
                    S({
                      ...spec,
                      [k]: prev.includes(x)
                        ? prev.filter((v) => v !== x)
                        : [...prev, x],
                    });
                  }}
                />
              ),
          )}
          <button
            className="finish-filters btn"
            disabled={invalid}
            onClick={() => {
              expand(false);
              document.getElementById("filter-switch")?.focus();
            }}
          >
            {invalid
              ? "Check price range"
              : "Show products (" + result.length + ")"}
          </button>
        </aside>
        <div className="min-w-0">
          <div className="search-row flex flex-wrap gap-3">
            <Find items={result} query={search} change={Q}/>
            <select
              aria-label="Sort by price"
              value={order}
              onChange={(e) => O(e.target.value)}
            >
              <option value="">Sort by price</option>
              <option value="asc">Low to high</option>
              <option value="desc">High to low</option>
            </select>
          </div>
          <div role="status" className="my-4 text-sm text-slate-600">
            {invalid
              ? "Enter a non-negative minimum that does not exceed the maximum."
              : result.length + " product" + (result.length === 1 ? "" : "s")}
          </div>
          {!invalid &&
            (result.length ? (
              <Rows list={result} />
            ) : (
              <div className="p-6 bg-slate-50 rounded-xl">
                <strong>No matching products listed.</strong>
                <p className="text-sm break-words">{request}</p>
                <a
                  className="btn mb-4 w-fit"
                  href={
                    "https://wa.me/" +
                    phone.replace(/\D/g, "") +
                    "?text=" +
                    encodeURIComponent(
                      "Hello, could you confirm price and availability for " +
                        request +
                        "?",
                    )
                  }
                >
                  Ask on WhatsApp
                </a>
                <button className="text-blue-600" onClick={reset}>
                  Clear filters
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
export function Gallery({ p }: any) {
  const [i, set] = useState(0);
  return (
    <div>
      <img
        className="gallery"
        alt={p.name}
        src={p.images?.[i] || art(p.category)}
      />
      {p.images?.length > 1 &&
        p.images.map((url: string, j: number) => (
          <button key={url} onClick={() => set(j)}>
            <img width="85" src={url} alt={"View " + (j + 1)} />
          </button>
        ))}
    </div>
  );
}
