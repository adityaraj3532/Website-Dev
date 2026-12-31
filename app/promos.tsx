"use client";
import { useEffect, useState } from "react";
import { Wrench, ArrowRight, Phone, MessageCircle } from "lucide-react";
import { art, price } from "./data";
import { useMarquee } from "./useMarquee";
export const promoDefaults = {
  service_status: "Call to confirm",
  service_note: "",
  offer_on: true,
  offer_title: "Laptop offers",
  offer_message: "Ask about today’s deals",
  offer_color: "Blue",
  offer_item: null,
};
const demo =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
function useUpdates() {
  const [data, set] = useState<any>({});
  useEffect(() => {
    function sync() {
      if (demo)
        try {
          set(
            JSON.parse(
              localStorage.getItem("dev-computer-practice-v1") || "{}",
            ),
          );
        } catch {}
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);
  return data;
}
export function Stock({ p }: any) {
  const data = useUpdates(),
    item = data.products?.find((x: any) => x.id === p.id);
  if (!p.example || item?.stockEdited)
    return (
      <span className={(item || p).stock ? "available" : "unavailable"}>
        {p.example ? "Demo · " : ""}
        {(item || p).stock ? "In stock" : "Out of stock"}
      </span>
    );
  return <span>Check availability</span>;
}
export function Desk({ store }: any) {
  const data = useUpdates(),
    s = { ...promoDefaults, ...store, ...data.store };
  return (
    <section className="desk">
      <div>
        <div className="desk-title">
          <Wrench size={21} />
          Repair desk
        </div>
        <div className="desk-state">
          Service centre{" "}
          <b
            className={
              s.service_status === "Open"
                ? "available"
                : s.service_status === "Closed"
                  ? "unavailable"
                  : ""
            }
          >
            {s.service_status}
          </b>
        </div>
        <p>
          {s.service_note ||
            "Tell us your laptop model and the issue. Ask about repair costs and turnaround time before you visit."}
        </p>
      </div>
      <div className="desk-links">
        <a className="btn" href={"tel:" + s.phone}>
          <Phone />
          Call service desk
        </a>
        <a
          className="btn light"
          href={
            "https://wa.me/" +
            s.phone.replace(/\D/g, "") +
            "?text=" +
            encodeURIComponent(
              "Hello, I need help with a laptop repair. My model and issue are ",
            )
          }
        >
          <MessageCircle />
          Ask on WhatsApp
        </a>
      </div>
    </section>
  );
}
export function Promotions({ store, items, full = false }: any) {
  const data = useUpdates(),
    s = { ...promoDefaults, ...store, ...data.store };
  const list = items.map((p: any) => {
    const d = data.products?.find((x: any) => x.id === p.id);
    return d?.stockEdited ? { ...p, stock: d.stock } : p;
  });
  const item = list.find((p: any) => p.id === s.offer_item);
  const deals = list.filter(
    (p: any) => p.discount > 0 && p.price != null && p.stock !== false,
  );
  const show = s.offer_on && (!s.offer_item || (item && item.stock !== false));
  const href = item
    ? "/products/details/?id=" + item.id
    : "/products/?category=Laptops";
  const featured = deals.length
    ? deals
    : list.filter((p: any) => p.stock !== false).slice(0, 6);
  const { track: dealTrack, moving: dealsMoving, duration: dealDuration } = useMarquee(
    featured.length,
    '.deal-carousel-items:not([aria-hidden="true"])',
  );
  const dealCards = (duplicate = false) => (
    <div className="deal-carousel-items" aria-hidden={duplicate || undefined}>
      {featured.map((p: any) => (
        <a href={"/products/details/?id=" + p.id} key={p.id} tabIndex={duplicate ? -1 : undefined}>
          <img src={p.images?.[0] || art(p.category)} alt="" />
          <strong>
            {p.example ? "Example · " : ""}
            {price(p)}
          </strong>
          {p.discount > 0 && <b>{p.discount}% off</b>}
          {p.name}
        </a>
      ))}
    </div>
  );
  return (
    <div className="promos">
      {show && (
        <a
          href={href}
          className={"sale " + (s.offer_color === "Red" ? "red" : "")}
        >
          <div>
            <small>{s.name} · Sitamarhi</small>
            <h2>{s.offer_title}</h2>
            <p>{s.offer_message}</p>
            <span>
              {item ? "View product" : "Explore laptops"}{" "}
              <ArrowRight size={18} />
            </span>
          </div>
          {item ? (
            <img
              className="sale-item"
              src={item.images?.[0] || art(item.category)}
              alt={item.name}
            />
          ) : (
            <div className="sale-art" />
          )}
        </a>
      )}
      {full && !show && !deals.length && (
        <p>No current offers. Check back soon or call the store.</p>
      )}
      {(full || deals.length > 0) && featured.length > 0 && (
        <div className="deal-shelf">
          <h3>{deals.length ? "Discounted products" : "Explore products"}</h3>
          <div className="deal-carousel-track" ref={dealTrack} role="region" aria-label={deals.length ? "Discounted products" : "Explore products"}>
            <div className={"product-carousel-marquee" + (dealsMoving ? " moving" : "")} style={{ animationDuration: `${dealDuration}s` }}>
              {dealCards()}
              {dealsMoving && dealCards(true)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export function Controls({ data, save }: any) {
  const initial = { ...promoDefaults, ...data.store };
  const [s, set] = useState(initial);
  const change = (k: string, v: any) => set({ ...s, [k]: v });
  return (
    <form
      className="editor promo-editor"
      onSubmit={(e) => {
        e.preventDefault();
        const row: any = {};
        for (const k of Object.keys(promoDefaults)) row[k] = s[k];
        save(row);
      }}
    >
      <h3 className="wide">Repair desk</h3>
      <label>
        Service centre status
        <select
          value={s.service_status}
          onChange={(e) => change("service_status", e.target.value)}
        >
          {["Call to confirm", "Open", "Closed"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Hours or reopening message
        <input
          maxLength={240}
          value={s.service_note}
          placeholder="Enter service hours or an update"
          onChange={(e) => change("service_note", e.target.value)}
        />
      </label>
      <h3 className="wide">Homepage offer</h3>
      <label className="wide">
        <input
          type="checkbox"
          checked={s.offer_on}
          onChange={(e) => change("offer_on", e.target.checked)}
        />{" "}
        Show banner
      </label>
      <label>
        Headline
        <input
          maxLength={55}
          required
          value={s.offer_title}
          onChange={(e) => change("offer_title", e.target.value)}
        />
      </label>
      <label>
        Offer message
        <input
          maxLength={140}
          required
          value={s.offer_message}
          onChange={(e) => change("offer_message", e.target.value)}
        />
      </label>
      <label>
        Banner colour
        <select
          value={s.offer_color}
          onChange={(e) => change("offer_color", e.target.value)}
        >
          <option>Blue</option>
          <option>Red</option>
        </select>
      </label>
      <label>
        Featured product
        <select
          value={s.offer_item || ""}
          onChange={(e) => change("offer_item", e.target.value || null)}
        >
          <option value="">All laptops</option>
          {data.products
            .filter(
              (p: any) => p.published || p.example || p.id === s.offer_item,
            )
            .map((p: any) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
        </select>
      </label>
      <small className="wide">
        A featured product must be published and in stock to display its banner.
        Set discounts in Products.
      </small>
      <button className="primary wide">Save offer and service status</button>
      <a
        className="wide"
        href="/offer.webp"
        download="Dev-Computer-Offers.webp"
      >
        Download original laptop offer poster ↓
      </a>
    </form>
  );
}
