"use client";

import * as React from "react";
import { LogOut, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { C } from "@/data/collections";
import { useCollection } from "@/lib/store";
import type { HostelBuilding, HostelFee, HostelResident, HostelRoom, HostelVisitor } from "@/data/operations";
import { CLASS_NAMES } from "@/data/institution";
import { TODAY } from "@/data/seed-utils";
import { cn, formatCurrency, sum } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, PersonCell, Pill, ProgressBar, Segmented, StatStrip, ToolButton } from "@/components/erp/primitives";
import { col } from "@/components/erp/resource-view";
import type { ResourceConfig } from "@/components/erp/types";
import { Field, SelectField } from "@/components/erp/fields";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Resource, studentOpts } from "../shared";
import type { ModuleImpl } from "../types";

const buildingsConfig: ResourceConfig<HostelBuilding> = {
  key: "hostel-buildings", title: "Hostel Buildings", singular: "Building", source: C.hostelBuildings, description: "Boys' and girls' hostels with wardens.", searchFields: ["name", "warden"], statusKey: "status", statusOptions: ["Operational", "Under Renovation"],
  columns: [col.text("name", "Building", { cell: (r) => <PersonCell name={r.name} sub={`${r.type} hostel`} size={28} /> }), col.num("floors", "Floors", { hideBelow: "md" }), col.num("rooms", "Rooms"), col.num("capacity", "Capacity"), col.text("warden", "Warden", { hideBelow: "md" }), col.text("contact", "Contact", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "name", label: "Building name", required: true, full: true }, { name: "type", label: "Type", type: "select", options: ["Boys", "Girls"], required: true }, { name: "floors", label: "Floors", type: "number", min: 1, max: 10, required: true }, { name: "rooms", label: "Rooms", type: "number", min: 1, required: true }, { name: "capacity", label: "Capacity", type: "number", min: 1, required: true }, { name: "warden", label: "Warden", required: true }, { name: "contact", label: "Contact", type: "tel", required: true }, { name: "status", label: "Status", type: "select", options: ["Operational", "Under Renovation"], required: true }],
  defaults: () => ({ status: "Operational", type: "Boys", floors: 3 }),
};
const roomsConfig: ResourceConfig<HostelRoom> = {
  key: "hostel-rooms", title: "Rooms", singular: "Room", source: C.hostelRooms, description: "All hostel rooms with sharing type and rent.", searchFields: ["roomNo", "building"], filters: [{ key: "building", label: "Building" }, { key: "type", label: "Sharing" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Available", "Full", "Maintenance"],
  columns: [col.text("roomNo", "Room", { cell: (r) => <span className="font-medium">{r.roomNo}</span> }), col.text("building", "Building", { hideBelow: "md" }), col.num("floor", "Floor", { hideBelow: "lg" }), col.text("type", "Type", { hideBelow: "md" }), col.text("occupied", "Occupancy", { sortValue: (r) => r.occupied, cell: (r) => <span className="num">{r.occupied} / {r.capacity}</span> }), col.money("monthlyRent", "Rent / month", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "roomNo", label: "Room no.", required: true }, { name: "building", label: "Building", type: "select", options: () => C.hostelBuildings.getAll().map((b) => b.name), required: true }, { name: "floor", label: "Floor", type: "number", min: 1, max: 10, required: true }, { name: "type", label: "Sharing", type: "select", options: ["Single", "Double Sharing", "Triple Sharing"], required: true }, { name: "capacity", label: "Capacity", type: "number", min: 1, max: 6, required: true }, { name: "monthlyRent", label: "Rent / month (₹)", type: "currency", min: 0, required: true }, { name: "status", label: "Status", type: "select", options: ["Available", "Full", "Maintenance"], required: true }],
  defaults: () => ({ status: "Available", occupied: 0, type: "Double Sharing", capacity: 2, monthlyRent: 9500 }),
};
const residentsConfig: ResourceConfig<HostelResident> = {
  key: "hostel-residents", title: "Residents", singular: "Resident", source: C.hostelResidents, description: "Students currently housed in the hostels.", searchFields: ["student", "roomNo", "building", "classKey"], filters: [{ key: "building", label: "Building" }, { key: "feeStatus", label: "Fee status" }, { key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Resident", "On Leave", "Checked Out"],
  allowCreate: false,
  columns: [col.text("student", "Resident", { cell: (r) => <PersonCell name={r.student} sub={r.classKey} size={28} /> }), col.text("roomNo", "Room", { cell: (r) => <span className="num font-medium">{r.roomNo}</span> }), col.text("building", "Building", { hideBelow: "lg" }), col.date("joinDate", "Joined", { hideBelow: "md" }), col.text("guardianContact", "Guardian", { hideBelow: "lg" }), col.status("feeStatus", "Fees"), col.status("status")],
  fields: [{ name: "roomNo", label: "Room no.", required: true }, { name: "guardianContact", label: "Guardian contact", type: "tel", required: true }, { name: "feeStatus", label: "Fee status", type: "select", options: ["Paid", "Partial", "Pending"], required: true }, { name: "status", label: "Status", type: "select", options: ["Resident", "On Leave", "Checked Out"], required: true }],
  afterUpdate: (r, p) => { if (r.status === "Checked Out" && p.status !== "Checked Out") releaseRoom(r.roomNo); },
};
function releaseRoom(roomNo: string) { const room = C.hostelRooms.getAll().find((x) => x.roomNo === roomNo); if (room) { const occ = C.hostelResidents.getAll().filter((x) => x.roomNo === roomNo && x.status !== "Checked Out").length; C.hostelRooms.update(room.id, { occupied: occ, status: room.status === "Maintenance" ? "Maintenance" : occ >= room.capacity ? "Full" : "Available" }); } }

const feesConfig: ResourceConfig<HostelFee> = {
  key: "hostel-fees", title: "Hostel Fees", singular: "Fee", source: C.hostelFees, description: "Boarding fee status per resident.", searchFields: ["student", "term"], filters: [{ key: "status", label: "Status" }], statusKey: "status", statusOptions: ["Paid", "Partial", "Pending"],
  stats: (rows) => [{ label: "Billed", value: formatCurrency(sum(rows.map((r) => r.amount))) }, { label: "Collected", value: formatCurrency(sum(rows.map((r) => r.paid))) }, { label: "Outstanding", value: formatCurrency(sum(rows.map((r) => r.amount - r.paid))) }, { label: "Defaulters", value: rows.filter((r) => r.status === "Pending").length }],
  columns: [col.text("student", "Resident", { cell: (r) => <PersonCell name={r.student} size={28} /> }), col.text("term", "Term", { hideBelow: "md" }), col.money("amount", "Amount"), col.money("paid", "Paid"), col.date("dueDate", "Due", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "studentId", label: "Resident", type: "select", options: () => C.hostelResidents.getAll().map((h) => ({ value: h.studentId, label: h.student })), required: true, readOnlyOnEdit: true, full: true }, { name: "term", label: "Term", required: true }, { name: "amount", label: "Amount (₹)", type: "currency", min: 1, required: true }, { name: "paid", label: "Paid (₹)", type: "currency", min: 0, required: true, validate: (v, f) => (Number(v) > Number(f.amount) ? "Paid cannot exceed amount" : undefined) }, { name: "dueDate", label: "Due date", type: "date", required: true }, { name: "status", label: "Status", type: "select", options: ["Paid", "Partial", "Pending"], required: true }],
  defaults: () => ({ term: "Term 2 · 2026-27", amount: 48000, paid: 0, status: "Pending" }),
  prepare: (v) => ({ student: C.hostelResidents.getAll().find((h) => h.studentId === v.studentId)?.student ?? "" }),
};
const visitorsConfig: ResourceConfig<HostelVisitor> = {
  key: "hostel-visitors", title: "Visitor Records", singular: "Visitor", source: C.hostelVisitors, description: "Visitor log for the hostels. Check visitors out when they leave.", searchFields: ["visitor", "resident", "purpose"], filters: [{ key: "status", label: "Status" }, { key: "purpose", label: "Purpose" }], statusKey: "status", statusOptions: ["Inside", "Left"], initialSort: { key: "date", dir: "desc" },
  columns: [col.text("visitor", "Visitor", { cell: (r) => <PersonCell name={r.visitor} sub={r.relation} size={28} /> }), col.text("resident", "Visiting"), col.date("date", "Date", { hideBelow: "md" }), col.text("inTime", "In / out", { hideBelow: "md", cell: (r) => <span className="num">{r.inTime}{r.outTime ? ` – ${r.outTime}` : " –"}</span> }), col.text("purpose", "Purpose", { hideBelow: "lg" }), col.status("status")],
  fields: [{ name: "visitor", label: "Visitor name", required: true }, { name: "relation", label: "Relation", type: "select", options: ["Father", "Mother", "Guardian", "Uncle", "Aunt", "Sibling", "Other"], required: true }, { name: "resident", label: "Resident visited", type: "select", options: () => C.hostelResidents.getAll().map((h) => h.student), required: true }, { name: "phone", label: "Phone", type: "tel", required: true }, { name: "date", label: "Date", type: "date", required: true }, { name: "inTime", label: "In time", type: "time", required: true }, { name: "purpose", label: "Purpose", required: true }, { name: "idProof", label: "ID proof", type: "select", options: ["Aadhaar", "Driving Licence", "Voter ID", "PAN"], required: true }, { name: "status", label: "Status", type: "select", options: ["Inside", "Left"], required: true }],
  defaults: () => ({ date: TODAY, status: "Inside", inTime: "11:00" }),
  rowActions: () => [{ label: "Check out", icon: LogOut, hidden: (r) => r.status === "Left", onSelect: (r) => { C.hostelVisitors.update(r.id, { status: "Left", outTime: "17:00" }); toast.success(`${r.visitor} checked out`); } }],
};

function Allocation() {
  const { rows: rooms } = useCollection(C.hostelRooms);
  const { rows: residents } = useCollection(C.hostelResidents);
  const { rows: students } = useCollection(C.students);
  const [b, setB] = React.useState("Aryabhatta Boys Hostel");
  const [room, setRoom] = React.useState<HostelRoom | null>(null);
  const [sid, setSid] = React.useState("");
  const active = residents.filter((r) => r.status !== "Checked Out");
  const inRoom = (no: string) => active.filter((r) => r.roomNo === no);
  const eligible = students.filter((s) => CLASS_NAMES.indexOf(s.className as never) >= 11 && !active.some((r) => r.studentId === s.id) && s.gender === (b.includes("Boys") ? "Male" : "Female")).map((s) => ({ value: s.id, label: `${s.name} · ${s.classKey}` }));
  const list = rooms.filter((r) => r.building === b);
  const total = sum(list.map((r) => r.capacity)), occ = sum(list.map((r) => inRoom(r.roomNo).length));
  const allocate = () => {
    if (!room || !sid) return toast.error("Choose a student");
    if (inRoom(room.roomNo).length >= room.capacity) return toast.error("Room is full");
    const s = students.find((x) => x.id === sid)!;
    C.hostelResidents.create({ studentId: s.id, student: s.name, classKey: s.classKey, building: b, roomNo: room.roomNo, joinDate: TODAY, guardianContact: s.phone, feeStatus: "Pending", status: "Resident" });
    C.hostelFees.create({ studentId: s.id, student: s.name, term: "Term 2 · 2026-27", amount: 48000, paid: 0, dueDate: "2027-01-10", status: "Pending" });
    releaseRoom(room.roomNo);
    toast.success(`${s.name} allocated to ${room.roomNo}`); setSid(""); setRoom(null);
  };
  const vacate = (r: HostelResident) => { C.hostelResidents.update(r.id, { status: "Checked Out" }); releaseRoom(r.roomNo); toast.success(`${r.student} vacated ${r.roomNo}`); };
  return (
    <div className="space-y-5">
      <PageHeader title="Room Allocation" description="Click a room to allocate a student or vacate a resident." extra={<Segmented value={b} onChange={setB} options={C.hostelBuildings.getAll().map((x) => ({ value: x.name, label: x.type + " hostel" }))} />} />
      <StatStrip items={[{ label: "Rooms", value: list.length }, { label: "Beds", value: total }, { label: "Occupied", value: occ }, { label: "Occupancy", value: `${Math.round((occ / Math.max(1, total)) * 100)}%` }]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((r) => { const n = inRoom(r.roomNo); return (
          <button key={r.id} type="button" onClick={() => { setRoom(r); setSid(""); }} className={cn("rounded-xl border bg-surface p-4 text-left transition-colors hover:border-border-strong", r.status === "Maintenance" ? "border-warning/50" : "border-border")}>
            <div className="flex items-center justify-between"><span className="num text-[15px] font-semibold">{r.roomNo}</span><Pill tone={r.status === "Maintenance" ? "warning" : n.length >= r.capacity ? "danger" : "success"}>{r.status === "Maintenance" ? "Maintenance" : n.length >= r.capacity ? "Full" : "Available"}</Pill></div>
            <div className="mt-0.5 text-[11.5px] text-muted-foreground">{r.type} · Floor {r.floor}</div>
            <ProgressBar value={(n.length / r.capacity) * 100} className="mt-3" tone={n.length >= r.capacity ? "danger" : "success"} />
            <div className="mt-2 min-h-[34px] text-[12px] text-muted-foreground">{n.length ? n.map((x) => x.student.split(" ")[0]).join(", ") : "Empty"}</div>
          </button>
        ); })}
      </div>
      <Dialog open={!!room} onOpenChange={(o) => !o && setRoom(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Room {room?.roomNo}</DialogTitle><DialogDescription>{room?.type} · {room && inRoom(room.roomNo).length} of {room?.capacity} beds occupied</DialogDescription></DialogHeader>
          <div className="space-y-2">{room && inRoom(room.roomNo).map((r) => <div key={r.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2"><PersonCell name={r.student} sub={r.classKey} size={28} /><ToolButton icon={LogOut} onClick={() => vacate(r)}>Vacate</ToolButton></div>)}{room && inRoom(room.roomNo).length === 0 && <p className="text-[13px] text-muted-foreground">No residents.</p>}</div>
          {room && room.status !== "Maintenance" && inRoom(room.roomNo).length < room.capacity && (
            <div className="space-y-3 border-t border-border pt-4"><Field id="al-st" label="Allocate student (Class 9-12)"><SelectField id="al-st" value={sid} onChange={setSid} options={eligible} placeholder="Select eligible student" /></Field><div className="flex justify-end"><ToolButton variant="primary" icon={UserPlus} onClick={allocate}>Allocate</ToolButton></div></div>
          )}
        </DialogContent>
      </Dialog>
      <Panel className="hidden"><PanelHeader title="" /></Panel>
    </div>
  );
}

const impl: ModuleImpl = { buildings: () => <Resource config={buildingsConfig} />, rooms: () => <Resource config={roomsConfig} />, allocation: Allocation, residents: () => <Resource config={residentsConfig} />, fees: () => <Resource config={feesConfig} />, visitors: () => <Resource config={visitorsConfig} /> };
export default impl;
export { studentOpts };
