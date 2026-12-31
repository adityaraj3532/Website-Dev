"use client";
import {useStore} from "./live";
import { shop, base, maps } from "./data";
import { Header } from "./ui";
import { MapPin, Phone, Clock3, Mail } from "lucide-react";
import { CompareTray } from "./compare-ui";
function Json({ value }: any) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...value,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export default function Shell({children}:any){
 const {s}=useStore();
 return <>        <Json
          value={{
            "@type": "ComputerStore",
            name: s.name,
            address: s.address,
            telephone: s.phone,
            email: s.email,
            url: base,
            foundingDate: "2002",
          }}
        />
        <div className="strip">
          <div className="wrap flex justify-between">
            <a href={maps(s)}>
              <MapPin /> Sitamarhi, Bihar
            </a>
            <span className="flex gap-6">
              <a href={"tel:" + s.phone}>
                <Phone />
                {s.phone}
              </a>
              <a className="email" href={"mailto:" + s.email}>
                <Mail />
                {s.email}
              </a>
            </span>
          </div>
        </div>
        <Header s={s} />
        <main>{children}</main>
        <footer>
          <div className="wrap flex flex-wrap justify-between gap-6">
            <div>© 2026 {s.name} · Sitamarhi</div>
            <a href="/products/">Products</a>
            <a href="/about/">About us</a>
            <a href="/services/">Services</a>
            <a href="/contact/">Contact</a>
          </div>
        </footer>
        <CompareTray />
</>}
