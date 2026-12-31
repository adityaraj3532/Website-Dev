"use client";
import { useStore } from "../live";
import { art, price } from "../data";
import { attributes } from "../attributes";
import { useCompare, setCompare } from "../compare-store";

const fields: [string, string][] = [
  ["category", "Category"], ["brand", "Brand"], ["price", "Price"],
  ["stock", "Availability"], ["processor", "Processor"], ["generation", "Generation"],
  ["ram", "RAM"], ["ssd", "SSD"], ["storage", "Storage"], ["screen_size", "Screen size"],
  ...Object.entries(attributes), ["warranty", "Warranty"], ["specifications", "Additional specifications"],
];
function display(p: any, key: string) {
  if (key === "price") return price(p);
  if (key === "stock") return p.example ? "Confirm with store" : p.stock == null ? "Confirm with store" : p.stock ? "In stock" : "Out of stock";
  return p[key] == null || p[key] === "" ? "—" : String(p[key]);
}
export default function ComparePage() {
  const { p, ready } = useStore();
  const ids = useCompare();
  const catalog = p.filter(item => item.published !== false);
  const selected = ids.map(id => catalog.find(item => item.id === id)).filter(Boolean);
  const available = catalog.filter(item => !ids.includes(item.id));
  return (
    <section className="wrap blockspace compare-page">
      <h1>Compare products</h1>
      <p>Select up to three products to compare their specifications.</p>
      <div className="compare-picker">
        <label htmlFor="compare-add">Add a product</label>
        <select id="compare-add" value="" disabled={ids.length >= 3 || !available.length}
          onChange={e => { if (e.target.value) setCompare([...ids, e.target.value]); }}>
          <option value="">{ids.length >= 3 ? "Three products selected" : "Choose a product"}</option>
          {available.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {ids.length > 0 && <button type="button" onClick={() => setCompare([])}>Clear comparison</button>}
      </div>
      {!ready ? <p>Loading products…</p> : !selected.length ? (
        <p>No products selected yet. <a className="text-blue-600" href="/products/">Browse products</a></p>
      ) : (
        <div className="compare-table-wrap" tabIndex={0} aria-label="Product specifications comparison">
          <table className="compare-table" style={{ minWidth: 150 + selected.length * 175 }}>
            <thead><tr><th scope="col">Specifications</th>{selected.map(item => (
              <th key={item.id} scope="col">
                <img src={item.images?.[0] || art(item.category)} alt="" />
                <a href={"/products/details/?id=" + encodeURIComponent(item.id)}>{item.name}</a>
                <button type="button" className="compare-button" onClick={() => setCompare(ids.filter(id => id !== item.id))}>Remove</button>
              </th>
            ))}</tr></thead>
            <tbody>{fields.filter(([key]) => selected.some(item => item[key] != null && item[key] !== "" ) || key === "price" || key === "stock").map(([key, label]) => (
              <tr key={key}><th scope="row">{label}</th>{selected.map(item => <td key={item.id}>{display(item, key)}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
