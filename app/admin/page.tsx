"use client";
import {Scanner} from "./scanner";
import {brandOptions} from "./brands";
import {ConfigFilters,filterValue} from "./filters";
import { shopPhone } from "./phone";
import { attributes } from "../attributes";
import { Controls } from "../promos";
import { Wrench } from "lucide-react";
import { ReviewSection } from "../reviews";
import { Star } from "lucide-react";
import { choices, titles } from "../laptops";
import { useState, useRef, useEffect } from "react";
import { db, defaults, examples, cats, art, price } from "../data";
import {
  Package,
  Store,
  Tags,
  Plus,
  LogOut,
  LockKeyhole,
  Search,
  Pencil,
  Trash2,
  ArrowRight,
  AlertCircle,
  X,
} from "lucide-react";
import "./portal.css";
const client = typeof window === "undefined" ? null : db();
const configured = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);
const demoKey = "dev-computer-practice-v1";
const fields = [
  "name",
  "barcode",
  "brand",
  "processor",
  "ram",
  "ssd",
  "screen_size",
  "generation",
  "storage",
  "price",
  "discount",
  "warranty",
  "specifications",
  ...Object.keys(attributes),
];
const labels: any = {
  barcode: "Barcode",
  price: "Selling price (₹)",
  discount: "Discount (%)",
  ram: "RAM",
  name: "Product name",
  ...attributes,
};
const tabs = [
  "Products",
  "Categories",
  "Shop details",
  "Reviews",
  "Offers & repairs",
];
export default function Admin() {
  const [recovering,setRecovering]=useState(false);
  const [resetting,setResetting]=useState(false);
  const [data, D] = useState<any>(),
    [edit, E] = useState<any>({}),
    [msg, M] = useState(""),
    [busy, B] = useState(false),
    [page, P] = useState("Products"),
    [filter, F] = useState("All products"),
    [query, Q] = useState("");
  const [formCategory,setFormCategory]=useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, show] = useState<any>(null);
  const [errorToast, setErrorToast] = useState<{ message: string } | null>(null);
  const [productError, setProductError] = useState("");
  const [discountRequired, setDiscountRequired] = useState(false);
  const productErrorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (productError) productErrorRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [productError]);
  useEffect(() => {
    if (!errorToast) return;
    const timer = setTimeout(() => setErrorToast(null), 7000);
    return () => clearTimeout(timer);
  }, [errorToast]);
  useEffect(() => {
    if (!client) return;
    if (new URLSearchParams(window.location.search).get("recovery") === "1")
      setResetting(true);
    const { data: { subscription } } = client.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovering(false);
        setResetting(true);
        M("");
      }
    });
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!preview) return;
    dialog.current?.showModal();
    return () => preview.urls?.forEach((url:string) => URL.revokeObjectURL(url));
  }, [preview]);
  function previewForm(form: HTMLFormElement) {
    const f = new FormData(form);
    const urls = (f.getAll("photos") as File[]).filter(file => file.size).map(file => URL.createObjectURL(file));
    show({...Object.fromEntries(f), price:f.get("price") || null, stock:f.has("stock"),
      published:f.has("published"), images:[...f.getAll("keep"), ...urls], urls});
  }
  function go(p: string, item: any = {}) {
    setProductError("");
    setDiscountRequired(Number(item.discount) > 0);
    P(p);
    E(item);
    setFormCategory(item.category || "");
    M("");
    window.scrollTo(0, 0);
  }
  async function check(q: any) {
    const r = await q;
    if (r.error) throw r.error;
    return r.data;
  }
  async function run(
    action: (copy: any) => Promise<void>,
    next: string,
    message: string,
  ) {
    if (busy) return;
    B(true);
    M("Working…");
    try {
      const copy = client ? {} : structuredClone(data);
      await action(copy);
      if (client) {
        if (!(await check(client.rpc("is_store_admin")))) {
          await client.auth.signOut();
          D(null);
          throw Error("Owner access required");
        }
        const [products, categories, store] = await Promise.all(
          ["products", "categories", "shop_details"].map((t) =>
            check(
              client
                .from(t)
                .select("*")
                .order(t === "shop_details" ? "id" : "name"),
            ),
          ),
        );
        D({ products, categories, store: store[0] });
      } else {
        localStorage.setItem(demoKey, JSON.stringify(copy));
        D(copy);
      }
      if (page !== next) {
        go(next);
        if (page !== "Edit product") {
          F("All products");
          Q("");
        }
      }
      M(message);
    } catch (e: any) {
      const message = e.name === "QuotaExceededError"
          ? "Browser storage full. Use smaller demo photos."
          : e.message || "Could not save changes. Please try again.";
      M(data ? "" : message);
      if (page === "Add product" || page === "Edit product") setProductError(message);
      else if (data) setErrorToast({ message });
    } finally {
      B(false);
    }
  }
  function mutate(table: string, key: any, row: any) {
    const section =
      table === "products"
        ? tabs[0]
        : table === "categories"
          ? tabs[1]
          : tabs[2];
    return run(
      async (copy) => {
        if (client) {
          const t = client.from(table),
            col = table === "categories" ? "name" : "id";
          await check(
            (!key
              ? t.insert(row)
              : row
                ? t.update(row).eq(col, key)
                : t.delete().eq(col, key)
            )
              .select()
              .single(),
          );
        } else if (table === "shop_details") Object.assign(copy.store, row);
        else {
          if (table === "categories") {
            if (
              row &&
              copy.categories.some(
                (c: any) => c.name === row.name && c.name !== key,
              )
            )
              throw Error("Category already exists");
            for (const p of copy.products)
              if (p.category === key) {
                if (!row)
                  throw Error("Move these products to another category first.");
                p.category = row.name;
              }
          }
          const list = copy[table],
            i = list.findIndex(
              (x: any) => (table === "categories" ? x.name : x.id) === key,
            );
          if (!key) list.unshift({ ...row, id: crypto.randomUUID() });
          else if (row)
            Object.assign(
              list[i],
              row,
              "stock" in row ? { stockEdited: true } : {},
            );
          else list.splice(i, 1);
        }
      },
      section,
      row ? "Changes saved" : "Removed",
    );
  }
  function save(ev: any) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    if (Number(f.get("discount")) > 0 && !Number(f.get("price"))) {
      const message = "Enter a selling price for discounted items.";
      M("");
      setProductError(message);
      return;
    }
    run(
      async (copy) => {
        const row: any = {
          category: f.get("category"),
          published: f.has("published"),
          stock: f.has("stock"),
          featured: f.has("featured"),
        };
        for (const k of fields) if (f.has(k)) row[k] = String(f.get(k)).trim();
        if (!row.name) throw Error("Enter a product name");
        row.barcode = row.barcode || null;
        if(row.barcode && row.barcode.length>128) throw Error("Barcode must be at most 128 characters");
        row.price = row.price ? Number(row.price) : null;
        row.discount = Number(row.discount);
        row.images = f.getAll("keep");
        const files = (f.getAll("photos") as File[]).filter((x) => x.size);
        if (files.length + row.images.length > 6)
          throw Error("Maximum six photos");
        for (const file of files) {
          if (
            !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
            file.size > 3145728
          )
            throw Error("Choose JPG, PNG or WebP under 3 MB");
          const img = await createImageBitmap(file);
          const valid = img.width * img.height <= 25000000;
          img.close();
          if (!valid) throw Error("Maximum 25 megapixels");
          if (!client) {
            row.images.push(
              await new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(r.result);
                r.onerror = () => reject(Error("Image read failed"));
                r.readAsDataURL(file);
              }),
            );
            continue;
          }
          const path = crypto.randomUUID() + "." + file.type.split("/")[1],
            bucket = client!.storage.from("catalog");
          await check(bucket.upload(path, file));
          row.images.push(bucket.getPublicUrl(path).data.publicUrl);
        }
        if (row.discount && !row.price)
          throw Error("Enter a selling price for discounted items");
        if (!client) {
          if (edit.id)
            Object.assign(
              copy.products.find((p: any) => p.id === edit.id),
              row,
              { stockEdited: true },
            );
          else copy.products.unshift({ ...row, id: crypto.randomUUID() });
          return;
        }
        const table = client!.from("products");
        await check(
          (edit.id ? table.update(row).eq("id", edit.id) : table.insert(row))
            .select()
            .single(),
        );
      },
      "Products",
      "Product saved",
    );
  }
  const [categoryFilter, setCategoryFilter] = useState("");
  const [config, setConfig] = useState<Record<string,string>>({});
  const [limit, setLimit] = useState(30);
  const products: any[] = data?.products || [];
  const categoryNames: string[] = Array.from(new Set<string>([
    ...(data?.categories || []).map((c:any) => c.name),
    ...products.map(p => p.category).filter(Boolean),
  ])).sort((a,b)=>a.localeCompare(b));
  const groups: any = {
    "All products": products,
    "In stock": products.filter((p) => p.stock),
    "Out of stock": products.filter((p) => p.stock === false),
    Drafts: products.filter((p) => !p.published),
    Featured: products.filter(p => p.featured),
  };
  const results = groups[filter].filter((p: any) => (!categoryFilter || p.category === categoryFilter) &&
    Object.entries(config).every(([k,v])=>!v || filterValue(p,k)===v) &&
    [p.name, p.category, p.brand]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const status = <div role="status">{msg}</div>;
  if (!data)
    return (
      <div className="portal login">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (!client) {
              try {
                const saved=JSON.parse(localStorage.getItem(demoKey)||"null")
                if(saved){
 const pictures=new Map(examples.map(p=>[p.id,p.images]))
 for(const p of saved.products)if(p.example&&!p.images?.length&&pictures.has(p.id))p.images=pictures.get(p.id)
}
if(saved&&!saved.indiaImported){
                 const known=new Set(saved.products.map((p:any)=>p.id))
                 saved.products.push(...examples.slice(12).filter(p=>!known.has(p.id)).map(p=>({...p,stock:false,published:false})))
                 saved.indiaImported=true
                }
                D(saved||{indiaImported:true,
                    products: examples.map((p) => ({
                      ...p,
                      stock: false,
                      published: false,
                    })),
                    categories: cats.map((name) => ({ name })),
                    store: defaults,
                  },
                );
              } catch {
                M("Allow browser storage to try the demo.");
              }
              return;
            }
            if (recovering) {
              B(true);
              M("Sending reset email…");
              try {
                const redirectTo = `${window.location.origin}/admin/?recovery=1`;
                await check(client.auth.resetPasswordForEmail(
                  String(f.get("email")).trim(),
                  { redirectTo },
                ));
                setRecovering(false);
                M("If an account exists for that email, a password reset email has been sent.");
              } catch (error: any) {
                M(error.message || "Unable to send the reset email. Try again.");
              } finally {
                B(false);
              }
              return;
            }
            if (resetting) {
              const password = String(f.get("password"));
              if (password !== String(f.get("confirmPassword"))) {
                M("The passwords do not match.");
                return;
              }
              B(true);
              M("Updating password…");
              try {
                await check(client.auth.updateUser({ password }));
                await client.auth.signOut({ scope: "local" });
                setResetting(false);
                M("Password updated. Sign in with your new password.");
                window.history.replaceState({}, "", "/admin/");
              } catch (error: any) {
                M(error.message || "Unable to update the password. Try the reset link again.");
              } finally {
                B(false);
              }
              return;
            }
            run(
              async () => {
                await check(
                  client.auth.signInWithPassword({
                    email: String(f.get("email")),
                    password: String(f.get("password")),
                  }),
                );
              },
              "Products",
              "",
            );
          }}
        >
          <LockKeyhole size={32} color="#155dec" />
          <h2>Owner portal</h2>
          {configured ? (
            <>
              <p>{resetting ? "Choose a new password for your account." : recovering ? "Enter your account email and we’ll send a password reset link if an account exists." : "Sign in to manage your store."}</p>
              {!resetting && <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                />
              </label>}
              {!recovering && <label>
                Password
                <input
                  type="password"
                  required
                  name="password"
                  minLength={resetting ? 12 : 1}
                  autoComplete={resetting ? "new-password" : "current-password"}
                />
              </label>}
              {resetting && <label>
                Confirm new password
                <input
                  type="password"
                  required
                  name="confirmPassword"
                  minLength={12}
                  autoComplete="new-password"
                />
              </label>}
            </>
          ) : (
            <p>
              Try the dashboard with sample products. Changes stay in this
              browser. Connect Supabase to manage the live store.
            </p>
          )}
          <button disabled={busy} className="primary">
            {configured ? resetting ? "Update password" : recovering ? "Send reset email" : "Sign in" : "Open demo"} <ArrowRight size={17} />
          </button>
          {configured && !resetting && !recovering && <button disabled={busy} type="button" onClick={()=>{setRecovering(true);M("")}}>Forgot password?</button>}
          {configured && (recovering || resetting) && <button disabled={busy} type="button" onClick={()=>{if(resetting&&client)void client.auth.signOut({scope:"local"});setRecovering(false);setResetting(false);M("");window.history.replaceState({}, "", "/admin/")}}>Back to sign in</button>}
          {status}
        </form>
      </div>
    );
  return (
    <div className="portal">
      {errorToast && (
        <div className="portal-error-toast" role="alert">
          <AlertCircle size={22} aria-hidden="true" />
          <div><b>Could not save</b><span>{errorToast.message}</span></div>
          <button type="button" aria-label="Dismiss error" onClick={() => setErrorToast(null)}><X size={18} /></button>
        </div>
      )}
      <div className="wrap">
        <div className="bar">
          <b>Owner portal</b>
          <a href="/" target="_blank" rel="noopener" style={{color:"#145cea",fontWeight:700}}>View store ↗</a>
          <button
            onClick={async () => {
              if (client) await client.auth.signOut({ scope: "local" });
              D(null);
              go("Products");
              Q("");
              F("All products");
            }}
            disabled={busy}
          >
            <LogOut size={16} />
            {client ? "Sign out" : "Exit demo"}
          </button>
        </div>
        {!client && (
          <aside>
            Demo mode · Offers, service status and example stock changes preview
            in this browser only. Other edits stay in the dashboard.
          </aside>
        )}
        <dialog className="checkProduct" ref={dialog} onClose={()=>show(null)} aria-label="Product preview">
          {preview && <>
            <div className="bar"><b>{preview.urls ? "Unsaved preview" : "Saved product"}</b>
            <button autoFocus onClick={()=>dialog.current?.close()}>Close ×</button></div>
            <div className="checkPhotos">{(preview.images?.length ? preview.images : [art(preview.category || "Laptops")]).map((url:string,i:number)=><img key={i} alt={"Product image "+(i+1)} src={url}/>)}</div>
            <small>{preview.category} · {preview.published ? "Published" : "Draft"} · {preview.stock ? "In stock" : "Out of stock"}</small>
            <h2>{preview.name || "Untitled product"}</h2>
            <strong>{price(preview)} {Number(preview.discount)>0 && " · "+preview.discount+"% off"}</strong>
            {fields.filter(k=>!["name","price","discount"].includes(k) && preview[k]).map(k=><div className="checkRow" key={k}><b>{titles[k] || labels[k] || k}</b><span>{preview[k]}</span></div>)}
            <button className="primary" onClick={()=>{dialog.current?.close();if(!preview.urls)go("Edit product",preview)}}>{preview.urls ? "Back to editor" : "Edit product"}</button>
          </>}
        </dialog>
        <fieldset disabled={busy}>
          <div className="tabs">
            {tabs.map((t, i) => {
              const Icon = [Package, Tags, Store, Star, Wrench][i];
              return (
                <button
                  key={t}
                  className={
                    page === t || (!i && !tabs.includes(page)) ? "chosen" : ""
                  }
                  onClick={() => go(t)}
                >
                  <Icon size={17} />
                  {t}
                </button>
              );
            })}
            <button type="button" className={page==="Barcode scanner"?"chosen":""} onClick={()=>go("Barcode scanner")}>▥ Barcode scanner</button>
          </div>
          <div className="bar">
            <h2>{page}</h2>
            {page === "Products" && (
              <button className="primary" onClick={() => go("Add product")}>
                <Plus size={17} />
                Add product
              </button>
            )}
          </div>
          {status}
          {page === "Barcode scanner" ? (
            <Scanner products={products} refresh={()=>run(async()=>{},"Barcode scanner","")}
              open={(p,isNew)=>go(isNew?"Add product":"Edit product",p)} />
          ) : page === "Offers & repairs" ? (
            <Controls
              data={data}
              save={(row: any) =>
                run(
                  async (copy) => {
                    if (client)
                      await check(
                        client
                          .from("shop_details")
                          .update(row)
                          .eq("id", 1)
                          .select()
                          .single(),
                      );
                    else Object.assign(copy.store, row);
                  },
                  "Offers & repairs",
                  "Saved. View your storefront to check the update.",
                )
              }
            />
          ) : page === "Reviews" ? (
            <ReviewSection />
          ) : page === "Products" ? (
            <>
              <div className="stats">
                {Object.keys(groups).map((k) => (
                  <button
                    className={filter === k ? "chosen" : ""}
                    key={k}
                    onClick={() => {F(k); setLimit(30)}}
                  >
                    {k}
                    <strong>{groups[k].length}</strong>
                  </button>
                ))}
              </div>
              <section>
                <div className="categoryPicker">
                  <h3>Browse by category</h3>
                  <div className="categoryButtons">
                    {["", ...categoryNames].map(name => (
                      <button type="button" key={name} aria-pressed={categoryFilter === name}
                        className={categoryFilter === name ? "chosen" : ""}
                        onClick={()=>{setCategoryFilter(name);setConfig({});setLimit(30)}}>
                        {name || "All categories"} <small>{name ? products.filter(p=>p.category===name).length : products.length}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <ConfigFilters category={categoryFilter}
                  products={products.filter(p=>p.category===categoryFilter)}
                  selected={config} onChange={v=>{setConfig(v);setLimit(30)}} />
                <div className="bar">
                  <label className="find">
                    <Search size={18} />
                    <input
                      placeholder="Search name, brand or category"
                      value={query}
                      onChange={(e) => {Q(e.target.value);setLimit(30)}}
                    />
                  </label>
                  <span>{results.length} results</span>
                </div>
                {results.slice(0,limit).map((p: any) => (
                  <article key={p.id}>
                    <img alt="" src={p.images?.[0] || art(p.category)} />
                    <div>
                      <b>{p.name}</b>
                      <button type="button" style={{color:"#145cea",padding:"4px 8px"}} onClick={()=>show(p)}>Preview</button>
                      <small>{p.category}</small>
                      <button type="button" aria-pressed={!!p.featured}
                        className={p.featured ? "featuredOn" : "featuredOff"}
                        onClick={()=>mutate("products",p.id,{featured:!p.featured})}>
                        {p.featured ? "★ Featured" : "☆ Feature product"}
                      </button>
                    </div>
                    <b>{price(p)}</b>
                    <button
                      title="Change stock status"
                      className={p.stock ? "yes" : "no"}
                      onClick={() =>
                        mutate("products", p.id, { stock: !p.stock })
                      }
                    >
                      {p.stock ? "In stock" : "Out of stock"}
                    </button>
                    <button
                      title="Change website visibility"
                      onClick={() =>
                        confirm(
                          (p.published ? "Hide " : "Publish ") + p.name + "?",
                        ) &&
                        mutate("products", p.id, { published: !p.published })
                      }
                    >
                      {p.published ? "Published" : "Draft"}
                    </button>
                    <button onClick={() => go("Edit product", p)}>
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      aria-label={"Delete " + p.name}
                      onClick={() =>
                        confirm("Permanently delete " + p.name + "?") &&
                        mutate("products", p.id, null)
                      }
                    >
                      <Trash2 size={16} color="#ab3343" />
                    </button>
                  </article>
                ))}
                {results.length > limit && <button type="button" className="primary" onClick={()=>setLimit(n=>n+30)}>Show more products</button>}
                {!results.length && (
                  <p>
                    No matching products. Try another filter or add a product.
                  </p>
                )}
              </section>
            </>
          ) : page === "Categories" ? (
            <section>
              <form
                className="bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const name = String(
                    new FormData(form).get("category"),
                  ).trim();
                  if (name) {
                    mutate("categories", null, { name });
                    form.reset();
                  }
                }}
              >
                <input
                  required
                  placeholder="New category"
                  name="category"
                  maxLength={50}
                />
                <button className="primary">Add category</button>
              </form>
              {data.categories.map(({ name }: any) => (
                <div className="bar line" key={name}>
                  <b>{name}</b>
                  <div>
                    <button
                      onClick={() => {
                        const v = prompt("Category name", name)?.trim();
                        if (v) mutate("categories", name, { name: v });
                      }}
                    >
                      Rename
                    </button>
                    <button
                      onClick={() =>
                        confirm("Remove " + name + "?") &&
                        mutate("categories", name, null)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </section>
          ) : page === "Shop details" ? (
            <form
              className="editor"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const phone = shopPhone(String(form.get("phone") || ""));
                if (!phone) {
                  M("Enter a 10-digit WhatsApp number, with or without +91.");
                  e.currentTarget.querySelector<HTMLInputElement>('input[name="phone"]')?.focus();
                  return;
                }
                form.set("phone", phone);
                mutate("shop_details", 1, Object.fromEntries(form));
              }}
            >
              {Object.keys(defaults).map((k) => (
                <label key={k}>
                  {k === "phone"
                    ? "WhatsApp number (10 digits, +91 optional)"
                    : k === "alternate"
                      ? "Alternate phone"
                      : k}
                  <input
                    required
                    name={k}
                    type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
                    placeholder={k === "phone" ? "10-digit mobile number" : undefined}
                    defaultValue={data.store[k]}
                  />
                </label>
              ))}
              <button className="primary">Save shop details</button>
            </form>
          ) : (
            <form className="editor" onSubmit={save} onChangeCapture={e => {
              setProductError("");
              const field = e.target;
              if (field instanceof HTMLInputElement && field.name === "discount")
                setDiscountRequired(Number(field.value) > 0);
            }} onInvalidCapture={e => {
              e.preventDefault();
              const field = e.target;
              if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
              const label = field.name === "category" ? "Category" : labels[field.name] || titles[field.name] || field.name;
              setProductError(field.name === "price" && discountRequired && !field.value
                ? "Enter a selling price for discounted items."
                : `${label}: ${field.validationMessage}`);
            }}>
              <small className="wide required-note"><span className="required-star">*</span> Required field</small>
              <label>
                Category <span className="required-star" aria-hidden="true">*</span>
                <select required name="category" value={formCategory} onChange={e=>setFormCategory(e.target.value)}>
                  <option value="">Choose category</option>
                  {data.categories.map((c: any) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                </select>
              </label>
              <datalist id="category-brands">
                {brandOptions(formCategory,products,choices.brand).map(brand=><option key={brand} value={brand}/>)}
              </datalist>
              {Object.entries(choices).filter(([k])=>k!=="brand" && formCategory.toLowerCase()==="laptops").map(([k, opts]) => (
                <datalist key={k} id={"opts-" + k}>
                  {opts.map((x) => (
                    <option key={x} value={x} />
                  ))}
                </datalist>
              ))}
              {fields
                .filter((k) => !(k in attributes))
                .map((k) => (
                  <label key={k}>
                    {titles[k] || labels[k] || k}
                    {(k === "name" || (k === "price" && discountRequired)) && <span className="required-star" aria-hidden="true"> *</span>}
                    {k === "specifications" ? (
                      <textarea
                        name={k}
                        defaultValue={edit[k]}
                        maxLength={5000}
                      />
                    ) : (
                      <input
                        key={k==="brand" ? formCategory : k}
                        list={k==="brand" ? "category-brands" : choices[k] && formCategory.toLowerCase()==="laptops" ? "opts-" + k : undefined}
                        required={k === "name" || (k === "price" && discountRequired)}
                        name={k}
                        type={
                          ["price", "discount"].includes(k) ? "number" : "text"
                        }
                        min={k === "price" ? 1 : 0}
                        max={k === "discount" ? 99 : 99999999}
                        step={k === "price" ? 0.01 : 1}
                        defaultValue={k==="brand" && formCategory!==edit.category ? "" : edit[k]}
                        placeholder={
                          k === "price" ? "Blank for contact pricing" : ""
                        }
                      />
                    )}
                  </label>
                ))}
              <details className="wide">
                <summary className="cursor-pointer font-bold text-blue-700 py-3">
                  Model number, SKU and additional laptop specifications
                </summary>
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.entries(attributes).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <input
                        name={k}
                        maxLength={240}
                        defaultValue={edit[k] || ""}
                      />
                    </label>
                  ))}
                </div>
              </details>
              <div className="wide">
                Enter the final price after discount. The discount is displayed
                separately.
              </div>
              {edit.images?.map((url: string) => (
                <label key={url}>
                  <img src={url} width={90} alt="Existing product" />
                  Keep photo
                  <input
                    type="checkbox"
                    name="keep"
                    value={url}
                    defaultChecked
                  />
                </label>
              ))}
              <label className="wide">
                Public photos · Up to six, 3 MB each
                <input
                  name="photos"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
              <label>
                <input
                  name="stock"
                  type="checkbox"
                  defaultChecked={edit.stock}
                />{" "}
                In stock
              </label>
              <label>
                <input
                  name="published"
                  type="checkbox"
                  defaultChecked={edit.published}
                />{" "}
                Publish on website
              </label>
              <label className="wide">
                <input name="featured" type="checkbox" defaultChecked={edit.featured}/> Feature on homepage
                <small>(Shop Spotlight)</small>
              </label>
              <button type="button" className="wide" style={{background:"#e7f0ff",color:"#134fbf"}} onClick={e=>previewForm(e.currentTarget.form!)}>Preview changes</button>
              {productError && <div ref={productErrorRef} className="wide product-form-error" role="alert"><AlertCircle size={20} aria-hidden="true" />{productError}</div>}
              <button type="button" onClick={() => go("Products")}>
                Cancel
              </button>
              <button className="primary">Save product</button>
            </form>
          )}
        </fieldset>
      </div>
    </div>
  );
}
