"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { Asset, AssetMaintenance, InvCategory, InvItem, Purchase, Vendor } from "@/data/operations";
import { TODAY } from "@/data/seed-utils";
import { formatCurrency, sum } from "@/lib/utils";
import { EmptyState, PageHeader, Panel, Pill, PersonCell, ProgressBar, StatStrip, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Field, SelectField } from "@/components/erp/fields";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource } from "../shared";
import type { ModuleImpl } from "../types";

const catOpts = () => C.invCategories.getAll().map((c) => c.name);
const vendorOpts = () => C.vendors.getAll().map((v) => v.name);

const categoriesConfig: ResourceConfig<InvCategory> = {
  key: "inventory-categories", title: "Inventory Categories", singular: "Category", source: C.invCategories, description: "Groups for stock items and supplies.", searchFields: ["name", "code", "description"],
  columns: [col.text("name", "Category", { cell: (r) => <PersonCell name={r.name} sub={r.code} size={28} /> }), col.text("description", "Description", { hideBelow: "md" }), col.num("items", "Items")],
  fields: [{ name: "name", label: "Category name", required: true }, { name: "code", label: "Code", required: true, maxLength: 4 }, { name: "items", label: "Items", type: "number", min: 0, default: 0 }, { name: "description", label: "Description", type: "textarea" }],
};
const itemsConfig: ResourceConfig<InvItem> = {
  key: "inventory-items", title: "Products & Supplies", singular: "Item", source: C.invItems, description: "Consumables and supplies with reorder levels.", searchFields: ["name", "sku", "vendor", "location"], filters: [{ key: "category", label: "Category" }, { key: "vendor", label: "Vendor" }, { key: "location", label: "Location" }],
  tabs: [{ label: "All", where: () => true }, { label: "Low stock", where: (r) => r.stock <= r.reorderLevel }],
  stats: (rows) => [{ label: "Items", value: rows.length }, { label: "Stock value", value: formatCurrency(sum(rows.map((r) => r.stock * r.unitPrice))) }, { label: "Low stock", value: rows.filter((r) => r.stock <= r.reorderLevel).length, foot: "At or below reorder level" }, { label: "Categories", value: new Set(rows.map((r) => r.category)).size }],
  columns: [col.text("name", "Item", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.sku} · {r.location}</div></div> }), col.text("category", "Category", { hideBelow: "md" }), col.text("stock", "Stock", { sortValue: (r) => r.stock, cell: (r) => <Pill tone={r.stock <= r.reorderLevel ? "danger" : "success"}>{r.stock} {r.unit}</Pill> }), col.num("reorderLevel", "Reorder at", { hideBelow: "lg" }), col.money("unitPrice", "Unit price", { hideBelow: "md" }), col.text("vendor", "Vendor", { hideBelow: "lg" })],
  fields: [{ name: "name", label: "Item name", required: true, full: true }, { name: "category", label: "Category", type: "select", options: catOpts, required: true }, { name: "unit", label: "Unit", required: true, placeholder: "pcs" }, { name: "stock", label: "Opening stock", type: "number", min: 0, required: true }, { name: "reorderLevel", label: "Reorder level", type: "number", min: 0, required: true }, { name: "unitPrice", label: "Unit price (₹)", type: "currency", min: 0, required: true }, { name: "location", label: "Storage location", required: true }, { name: "vendor", label: "Preferred vendor", type: "select", options: vendorOpts }],
  defaults: () => ({ unit: "pcs", stock: 0, reorderLevel: 10 }),
  prepare: (_v, mode, _e, all) => (mode === "create" ? { sku: `SKU-${2000 + all.length}` } : {}),
};
const purchasesConfig: ResourceConfig<Purchase> = {
  key: "purchases", title: "Purchase Records", singular: "Purchase order", source: C.purchases, description: "Purchase orders. Marking one as Received adds the quantity to stock.", searchFields: ["poNo", "vendor", "item"], filters: [{ key: "vendor", label: "Vendor" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Pending Approval", "Ordered", "Received", "Cancelled"], initialSort: { key: "orderDate", dir: "desc" },
  afterUpdate: (r, prev) => { if (r.status === "Received" && prev.status !== "Received") { const it = C.invItems.getAll().find((i) => i.name === r.item); if (it) { C.invItems.update(it.id, { stock: it.stock + r.quantity }); toast.success(`Stock updated: +${r.quantity} ${it.unit} of ${it.name}`); } } },
  columns: [col.text("poNo", "PO", { cell: (r) => <div><div className="num font-medium">{r.poNo}</div><div className="text-[11.5px] text-muted-foreground">{r.item}</div></div> }), col.text("vendor", "Vendor", { hideBelow: "md" }), col.num("quantity", "Qty", { hideBelow: "md" }), col.money("total", "Total"), col.date("orderDate", "Ordered", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "vendor", label: "Vendor", type: "select", options: vendorOpts, required: true }, { name: "item", label: "Item", type: "select", options: () => C.invItems.getAll().map((i) => i.name), required: true }, { name: "quantity", label: "Quantity", type: "number", min: 1, required: true }, { name: "unitPrice", label: "Unit price (₹)", type: "currency", min: 0, required: true }, { name: "orderDate", label: "Order date", type: "date", required: true }, { name: "expectedDate", label: "Expected delivery", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Pending Approval", "Ordered", "Received", "Cancelled"], required: true }],
  defaults: () => ({ status: "Pending Approval", orderDate: TODAY, quantity: 10 }),
  prepare: (v, mode, _e, all) => ({ total: Number(v.quantity) * Number(v.unitPrice), ...(mode === "create" ? { poNo: `PO-26-${300 + all.length}` } : {}) }),
};
const vendorsConfig: ResourceConfig<Vendor> = {
  key: "vendors", title: "Vendors", singular: "Vendor", source: C.vendors, description: "Approved suppliers with GSTIN and ratings.", searchFields: ["name", "category", "contact", "gstin"], filters: [{ key: "category", label: "Category" }, { key: "city", label: "City" }], statusKey: "status", statusOptions: ["Active", "On Hold"],
  columns: [col.text("name", "Vendor", { cell: (r) => <PersonCell name={r.name} sub={r.category} size={28} /> }), col.text("contact", "Contact", { hideBelow: "md", cell: (r) => <div><div>{r.contact}</div><div className="num text-[11.5px] text-muted-foreground">{r.phone}</div></div> }), col.text("rating", "Rating", { sortValue: (r) => r.rating, cell: (r) => <span className="text-[13px]">{"★".repeat(r.rating)}<span className="text-muted-foreground/40">{"★".repeat(5 - r.rating)}</span></span> }), col.status("status")],
  fields: [{ name: "name", label: "Vendor name", required: true }, { name: "category", label: "Category", required: true }, { name: "contact", label: "Contact person", required: true }, { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "gstin", label: "GSTIN", required: true, pattern: /^[0-9A-Z]{15}$/, patternMessage: "15 characters, capitals & digits" }, { name: "city", label: "City", required: true }, { name: "rating", label: "Rating (1-5)", type: "number", min: 1, max: 5, required: true }, { name: "status", label: "Status", type: "select", options: ["Active", "On Hold"], required: true }],
  defaults: () => ({ status: "Active", rating: 4, city: "New Delhi" }),
};
const assetsConfig: ResourceConfig<Asset> = {
  key: "assets", title: "Asset Allocation", singular: "Asset", source: C.assets, description: "Fixed assets and who or where they are allocated.", searchFields: ["assetTag", "name", "allocatedTo", "location"], filters: [{ key: "category", label: "Category" }, { key: "condition", label: "Condition" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["In Use", "In Store", "Under Maintenance", "Disposed"], formWidth: "lg",
  stats: (rows) => [{ label: "Assets", value: rows.length }, { label: "Book value", value: formatCurrency(sum(rows.filter((r) => r.status !== "Disposed").map((r) => r.value))) }, { label: "In use", value: rows.filter((r) => r.status === "In Use").length }, { label: "Needs attention", value: rows.filter((r) => r.condition === "Needs Repair" || r.status === "Under Maintenance").length }],
  columns: [col.text("name", "Asset", { cell: (r) => <div><div className="font-medium">{r.name}</div><div className="num text-[11.5px] text-muted-foreground">{r.assetTag}</div></div> }), col.text("allocatedTo", "Allocated to", { hideBelow: "md" }), col.text("location", "Location", { hideBelow: "lg" }), col.money("value", "Value", { hideBelow: "md" }), col.text("condition", "Condition", { cell: (r) => <Pill tone={r.condition === "Excellent" || r.condition === "Good" ? "success" : r.condition === "Fair" ? "warning" : "danger"}>{r.condition}</Pill> }), col.status("status")],
  fields: [{ name: "name", label: "Asset name", required: true, full: true }, { name: "category", label: "Category", required: true }, { name: "allocatedTo", label: "Allocated to", required: true }, { name: "location", label: "Location", required: true }, { name: "purchaseDate", label: "Purchase date", type: "date", required: true }, { name: "value", label: "Value (₹)", type: "currency", min: 0, required: true }, { name: "condition", label: "Condition", type: "select", options: ["Excellent", "Good", "Fair", "Needs Repair"], required: true }, { name: "status", label: "Status", type: "select", options: ["In Use", "In Store", "Under Maintenance", "Disposed"], required: true }],
  defaults: () => ({ status: "In Use", condition: "Good", purchaseDate: TODAY }),
  prepare: (_v, mode, _e, all) => (mode === "create" ? { assetTag: `MVU-AST-${100 + all.length}` } : {}),
};
const maintenanceConfig: ResourceConfig<AssetMaintenance> = {
  key: "asset-maintenance", title: "Maintenance Records", singular: "Maintenance record", source: C.assetMaintenance, description: "Preventive and corrective maintenance for assets.", searchFields: ["asset", "assetTag", "issue", "technician"], filters: [{ key: "type", label: "Type" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Open", "In Progress", "Resolved"], initialSort: { key: "reportedOn", dir: "desc" },
  columns: [col.text("asset", "Asset", { cell: (r) => <div><div className="font-medium">{r.asset}</div><div className="text-[11.5px] text-muted-foreground">{r.issue}</div></div> }), col.text("type", "Type", { hideBelow: "md" }), col.date("reportedOn", "Reported", { hideBelow: "md" }), col.text("technician", "Technician", { hideBelow: "lg" }), col.money("cost", "Cost", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "assetTag", label: "Asset", type: "select", options: () => C.assets.getAll().map((a) => ({ value: a.assetTag, label: `${a.name} (${a.assetTag})` })), required: true, full: true }, { name: "type", label: "Type", type: "select", options: ["Preventive", "Corrective", "AMC Visit"], required: true }, { name: "issue", label: "Issue / work", type: "textarea", required: true }, { name: "reportedOn", label: "Reported on", type: "date", required: true }, { name: "technician", label: "Technician / vendor", required: true }, { name: "cost", label: "Cost (₹)", type: "currency", min: 0 }, { name: "status", label: "Status", type: "select", options: ["Open", "In Progress", "Resolved"], required: true }],
  defaults: () => ({ status: "Open", reportedOn: TODAY, type: "Corrective" }),
  prepare: (v) => ({ asset: C.assets.getAll().find((a) => a.assetTag === v.assetTag)?.name ?? "" }),
};

function Stock() {
  const { rows } = useCollection(C.invItems);
  const [q, setQ] = React.useState("");
  const [sel, setSel] = React.useState<{ item: InvItem; dir: 1 | -1 } | null>(null);
  const [qty, setQty] = React.useState("");
  const [reason, setReason] = React.useState("Purchase received");
  const [err, setErr] = React.useState("");
  const list = rows.filter((r) => `${r.name} ${r.sku}`.toLowerCase().includes(q.toLowerCase()));
  const low = rows.filter((r) => r.stock <= r.reorderLevel);
  const apply = () => {
    const n = Number(qty);
    if (!sel) return;
    if (!n || n <= 0) return setErr("Enter a quantity greater than 0");
    if (sel.dir === -1 && n > sel.item.stock) return setErr(`Only ${sel.item.stock} ${sel.item.unit} in stock`);
    C.invItems.update(sel.item.id, { stock: sel.item.stock + sel.dir * n });
    toast.success(`${sel.dir === 1 ? "Stock in" : "Stock out"}: ${n} ${sel.item.unit}`, { description: `${sel.item.name} · ${reason}` });
    setSel(null); setQty(""); setErr("");
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Stock Management" description="Adjust stock levels. Items at or below the reorder level are highlighted." />
      <StatStrip items={[{ label: "Items tracked", value: rows.length }, { label: "Below reorder level", value: low.length, foot: low.slice(0, 2).map((x) => x.name.split(" ")[0]).join(", ") }, { label: "Stock value", value: formatCurrency(sum(rows.map((r) => r.stock * r.unitPrice))) }]} />
      <Panel>
        <div className="border-b border-border p-3"><input aria-label="Search stock" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search item or SKU…" className="h-9 w-full max-w-xs rounded-md border border-input bg-transparent px-3 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" /></div>
        {list.length === 0 ? <EmptyState title="No items" /> : <ul className="divide-y divide-border">{list.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3"><div className="min-w-0 flex-1"><div className="text-[13px] font-medium">{r.name}</div><div className="text-[11.5px] text-muted-foreground">{r.sku} · {r.location}</div></div><div className="w-40"><ProgressBar value={Math.min(100, (r.stock / Math.max(1, r.reorderLevel * 3)) * 100)} tone={r.stock <= r.reorderLevel ? "danger" : "success"} /><div className="num mt-1 text-[11.5px] text-muted-foreground">{r.stock} {r.unit} · reorder at {r.reorderLevel}</div></div>{r.stock <= r.reorderLevel && <Pill tone="danger">Low</Pill>}<div className="flex gap-1.5"><ToolButton icon={Plus} onClick={() => { setSel({ item: r, dir: 1 }); setReason("Purchase received"); setQty(""); setErr(""); }}>In</ToolButton><ToolButton icon={Minus} onClick={() => { setSel({ item: r, dir: -1 }); setReason("Issued to department"); setQty(""); setErr(""); }}>Out</ToolButton></div></li>
        ))}</ul>}
      </Panel>
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent><DialogHeader><DialogTitle>{sel?.dir === 1 ? "Stock in" : "Stock out"}: {sel?.item.name}</DialogTitle><DialogDescription>Current stock: {sel?.item.stock} {sel?.item.unit}</DialogDescription></DialogHeader>
          <div className="space-y-4"><Field id="sk-q" label="Quantity" required error={err}><Input id="sk-q" type="number" min={1} value={qty} onChange={(e) => { setQty(e.target.value); setErr(""); }} aria-invalid={!!err} className="h-9 text-[13px]" /></Field><Field id="sk-r" label="Reason"><SelectField id="sk-r" value={reason} onChange={setReason} options={(sel?.dir === 1 ? ["Purchase received", "Returned from department", "Stock correction"] : ["Issued to department", "Damaged / expired", "Stock correction"]).map((x) => ({ value: x, label: x }))} /></Field></div>
          <div className="flex justify-end gap-2"><ToolButton onClick={() => setSel(null)}>Cancel</ToolButton><ToolButton variant="primary" onClick={apply}>Confirm</ToolButton></div></DialogContent>
      </Dialog>
    </div>
  );
}

const impl: ModuleImpl = { categories: () => <Resource config={categoriesConfig} />, items: () => <Resource config={itemsConfig} />, stock: Stock, purchases: () => <Resource config={purchasesConfig} />, vendors: () => <Resource config={vendorsConfig} />, assets: () => <Resource config={assetsConfig} />, maintenance: () => <Resource config={maintenanceConfig} /> };
export default impl;
