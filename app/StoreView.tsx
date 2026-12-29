"use client";
import {useStore} from "./live";
import {Find} from "./find"
import { Promotions } from "./promos";
import { shop, maps, read, art, base } from "./data";
import { Cards, ProductCarousel } from "./ui";
import Visit from "./visit";
import {
  ArrowRight,
  Navigation,
  ShieldCheck,
  CreditCard,
  Headset,
  ArrowUpRight,
} from "lucide-react";
export default function StoreView(){
 const {s,c,p,ready}=useStore();
 const published=p.filter(item=>item.published);
 const featured=published.filter(item=>item.featured);
 const laptops=published.filter(item=>item.category==="Laptops");
  return (
    <>
      <form action="/products/" className="wrap quickfind" role="search">
        <Find items={p}/>
        <button className="btn">Search</button>
      </form>
      <section className="hero">
        <div className="wrap split">
          <div>
            <div className="tag">
              <i />
              Serving Sitamarhi since 2002
            </div>
            <h1>
              Your trusted
              <br />
              computer store
              <br />
              in <em>Sitamarhi.</em>
            </h1>
            <p>Laptops, desktops, accessories and more.</p>
            <div className="actions">
              <a className="btn" href="/products/">
                Explore Products <ArrowRight />
              </a>
              <a className="btn light" href={maps(s)}>
                <Navigation />
                Get Directions
              </a>
            </div>
          </div>
          <div className="visual">
            <img src="/laptop.svg" alt="Silver laptop with blue display" />
          </div>
        </div>
      </section>
      <div className="benefits">
        <div className="wrap">
          {[
            [ShieldCheck, "Since 2002", "Serving Sitamarhi"],
            [CreditCard, "Easy EMI", "Flexible payment options"],
            [Headset, "Local Support", "In-store assistance"],
          ].map(([Icon, t, d]: any) => (
            <div key={t}>
              <Icon />
              <div>
                <b>{t}</b>
                <span>{d}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <section className="wrap">
        <Promotions items={p} store={s} />
      </section>
      <section className="wrap blockspace">
        <div className="title">
          <h2>Shop by category</h2>
          <a href="/products/">
            View all products <ArrowRight />
          </a>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {c.map(({ name }) => (
            <a
              key={name}
              className="category"
              href={"/products/?category=" + encodeURIComponent(name)}
            >
              <div>
                <h3>{name}</h3>
                <ArrowRight />
              </div>
              <img src={art(name)} alt="" />
            </a>
          ))}
        </div>
        {ready && !p.length && <p className="mt-8">Our online catalog is being updated. <a className="text-blue-700" href={"tel:"+s.phone}>Call for prices and availability</a>.</p>}
        {featured.length > 0 && (
          <>
            <h2 className="mt-14 mb-6">Shop spotlight</h2>
            <p>Selected by Dev Computer</p>
            <Cards list={featured.slice(0,12)} />
          </>
        )}
        {published.length > 0 && (
          <>
            <div className="title mt-14 flex items-end justify-between gap-4">
              <div>
                <h2>Products</h2>
                <p>Explore products currently listed by Dev Computer.</p>
              </div>
              <a href="/products/">View all products <ArrowRight /></a>
            </div>
            <ProductCarousel list={published} />
          </>
        )}
        {laptops.length > 0 && <p className="mt-4"><a href="/products/?category=Laptops">Explore all laptops →</a></p>}
        {published.some(item=>!item.featured) && (
          <>
            <h2 className="mt-14 mb-6">Explore the range</h2>
            <Cards list={published.filter(item=>!item.featured).slice(0,3)} />
          </>
        )}
      </section>
      <Visit />
    </>
  );
}
