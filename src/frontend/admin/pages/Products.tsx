"use client";
import { useState } from "react";
import { api, rupees, useData } from "../api";
import { ErrorNote, Field, Modal, PageHead, Table } from "../ui";

export default function Products() {
  const [q, setQ] = useState("");
  const { data: products, error, reload } = useData<any[]>(`/products?q=${encodeURIComponent(q)}`);
  const { data: categories, reload: reloadCategories } = useData<any[]>("/categories");
  const [edit, setEdit] = useState<any>(null); // {} = new product
  const [stock, setStock] = useState<any>(null);
  const [newCategory, setNewCategory] = useState(false);
  const [preview, setPreview] = useState("");

  async function save(f: FormData) {
    const num = (k: string) => Number(f.get(k));
    const images: string[] = edit.images ?? [];
    const file = f.get("image") as File;
    if (file?.size) {
      const upload = new FormData();
      upload.set("file", file);
      images.unshift((await api("/uploads", "POST", upload)).url);
    }
    const body = {
      sku: f.get("sku"), name: f.get("name"), description: f.get("description"), categoryId: f.get("categoryId"),
      price: num("price"), mrp: num("mrp"), costPrice: num("costPrice"), safetyStock: num("safetyStock"),
      gstRate: num("gstRate"), hsn: f.get("hsn"), flipkartFsn: f.get("flipkartFsn") || null, images,
    };
    if (edit.id) await api(`/products/${edit.id}`, "PATCH", { ...body, active: f.get("active") === "on" });
    else await api("/products", "POST", { ...body, openingStock: num("openingStock") });
    reload();
  }

  const input = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label}><input name={name} defaultValue={edit?.[name] ?? ""} {...props} /></Field>
  );
  const money = { type: "number", step: "0.01", min: 0, required: true };

  return (
    <>
      <PageHead title="Products" sub="One stock count for every channel">
        <input placeholder="Search name or SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn ghost" onClick={() => setNewCategory(true)}>+ Category</button>
        <button className="btn" onClick={() => { setPreview(""); setEdit({}); }} disabled={!categories?.length}>+ Product</button>
      </PageHead>
      <ErrorNote text={error} />
      {categories && !categories.length && <p className="note">Add a category first, then products.</p>}
      <Table
        heads={["Product", "Category", "Price", "Cost", "Stock", "Status", ""]}
        loading={!products}
        rows={(products ?? []).map((p) => [
          <div key="n"><b>{p.name}</b><small className="muted block">{p.sku}</small></div>,
          p.category.name,
          rupees(p.price),
          rupees(p.costPrice),
          <span key="s" className={p.stock <= p.safetyStock ? "low" : ""}>{p.stock}</span>,
          p.active ? "Live" : "Hidden",
          <div key="a" className="row end">
            <button className="link" onClick={() => setStock(p)}>Stock</button>
            <button className="link" onClick={() => { setPreview(""); setEdit(p); }}>Edit</button>
          </div>,
        ])}
      />

      {edit && (
        <Modal title={edit.id ? "Edit product" : "New product"} onClose={() => setEdit(null)} onSubmit={save}>
          <div className="grid">
            {input("name", "Name", { required: true, minLength: 2 })}
            {input("sku", "SKU (same on every channel)", { required: true, minLength: 2 })}
            <Field label="Category">
              <select name="categoryId" defaultValue={edit.categoryId}>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            {input("price", "Selling price ₹", money)}
            {input("mrp", "MRP ₹", money)}
            {input("costPrice", "Purchase cost ₹", money)}
            {!edit.id && input("openingStock", "Opening stock", { type: "number", min: 0, defaultValue: 0 })}
            {input("safetyStock", "Safety stock", { type: "number", min: 0, defaultValue: edit.safetyStock ?? 2 })}
            <Field label="GST %">
              <select name="gstRate" defaultValue={edit.gstRate ?? 18}>
                {[0, 5, 12, 18, 40].map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            {input("hsn", "HSN code")}
            {input("flipkartFsn", "Flipkart FSN")}
            <Field label="Photo: click or drop (JPG/PNG/WEBP, up to 5 MB)">
              <input name="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : "")} />
            </Field>
            {(preview || edit.images?.[0]) && <img className="preview" src={preview || edit.images[0]} alt="Product photo" />}
          </div>
          <Field label="Description"><textarea name="description" rows={3} defaultValue={edit.description ?? ""} /></Field>
          {edit.id && <label className="row"><input type="checkbox" name="active" defaultChecked={edit.active} /> Show in shop</label>}
        </Modal>
      )}

      {stock && (
        <Modal
          title={`Stock: ${stock.name} (now ${stock.stock})`}
          onClose={() => setStock(null)}
          onSubmit={async (f) => {
            await api("/stock", "POST", { productId: stock.id, change: Number(f.get("change")), reason: f.get("reason"), note: f.get("note") });
            reload();
          }}
        >
          <Field label="Change (+10 to add, -2 to remove)"><input name="change" type="number" required /></Field>
          <Field label="Reason">
            <select name="reason"><option value="PURCHASE">Purchase</option><option value="CORRECTION">Correction</option></select>
          </Field>
          <Field label="Note"><input name="note" /></Field>
        </Modal>
      )}

      {newCategory && (
        <Modal
          title="New category"
          onClose={() => setNewCategory(false)}
          onSubmit={async (f) => {
            const name = String(f.get("name"));
            await api("/categories", "POST", { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") });
            reloadCategories();
          }}
        >
          <Field label="Name"><input name="name" required minLength={2} autoFocus /></Field>
        </Modal>
      )}
    </>
  );
}
