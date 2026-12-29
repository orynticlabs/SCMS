import { addDays, hash01, makeRng, phone, TODAY, AREAS } from "./seed-utils";
import { EMPLOYEES, STUDENTS, isHostelResident, usesTransport, PERSONA_STUDENT } from "./people";

/* -------------------------------- Library -------------------------------- */

export interface Book {
  id: string;
  accessionNo: string;
  title: string;
  author: string;
  category: string;
  isbn: string;
  publisher: string;
  copies: number;
  available: number;
  shelf: string;
  price: number;
}

const BOOKS: [string, string, string, string][] = [
  ["Wings of Fire", "A. P. J. Abdul Kalam", "Biography", "Universities Press"],
  ["The Discovery of India", "Jawaharlal Nehru", "History", "Penguin India"],
  ["Malgudi Days", "R. K. Narayan", "Fiction", "Indian Thought Publications"],
  ["Panchatantra Tales", "Vishnu Sharma", "Folk Tales", "Amar Chitra Katha"],
  ["The Story of My Experiments with Truth", "M. K. Gandhi", "Biography", "Navajivan"],
  ["A Brief History of Time", "Stephen Hawking", "Science", "Bantam"],
  ["Concepts of Physics Vol. 1", "H. C. Verma", "Reference", "Bharati Bhawan"],
  ["Concepts of Physics Vol. 2", "H. C. Verma", "Reference", "Bharati Bhawan"],
  ["NCERT Mathematics Class 10", "NCERT", "Textbook", "NCERT"],
  ["NCERT Science Class 8", "NCERT", "Textbook", "NCERT"],
  ["Gitanjali", "Rabindranath Tagore", "Poetry", "Macmillan"],
  ["The Jungle Book", "Rudyard Kipling", "Fiction", "Puffin"],
  ["Harry Potter and the Philosopher's Stone", "J. K. Rowling", "Fiction", "Bloomsbury"],
  ["The Diary of a Young Girl", "Anne Frank", "Biography", "Puffin"],
  ["Ignited Minds", "A. P. J. Abdul Kalam", "Inspiration", "Penguin India"],
  ["Python Crash Course", "Eric Matthes", "Computers", "No Starch Press"],
  ["Let Us C", "Yashavant Kanetkar", "Computers", "BPB Publications"],
  ["Indian Polity", "M. Laxmikanth", "Civics", "McGraw Hill"],
  ["Atomic Habits", "James Clear", "Self-help", "Penguin"],
  ["Godan", "Munshi Premchand", "Hindi Literature", "Rajkamal Prakashan"],
  ["Madhushala", "Harivansh Rai Bachchan", "Hindi Literature", "Hind Pocket Books"],
  ["Oxford Advanced Learner's Dictionary", "Oxford", "Reference", "Oxford University Press"],
  ["Tuesdays with Morrie", "Mitch Albom", "Fiction", "Doubleday"],
  ["The Alchemist", "Paulo Coelho", "Fiction", "HarperCollins"],
  ["Thinking, Fast and Slow", "Daniel Kahneman", "Psychology", "Penguin"],
  ["Principles of Accounting", "T. S. Grewal", "Textbook", "Sultan Chand"],
  ["Organic Chemistry", "Morrison & Boyd", "Reference", "Pearson"],
  ["Discovering the Universe", "Neil Comins", "Science", "W. H. Freeman"],
  ["Amar Chitra Katha: Ramayana", "Anant Pai", "Mythology", "ACK Media"],
  ["Chacha Chaudhary Digest", "Pran Kumar Sharma", "Comics", "Diamond Comics"],
];

export const BOOK_LIST: Book[] = BOOKS.map((b, i) => {
  const r = makeRng(5000 + i);
  const copies = r.int(2, 8);
  return {
    id: `bk_${i + 1}`,
    accessionNo: `LIB-${String(1001 + i)}`,
    title: b[0],
    author: b[1],
    category: b[2],
    isbn: `978-81-${r.int(1000, 9999)}-${r.int(100, 999)}-${r.int(0, 9)}`,
    publisher: b[3],
    copies,
    available: Math.max(0, copies - r.int(0, 3)),
    shelf: `${String.fromCharCode(65 + (i % 6))}-${r.int(1, 12)}`,
    price: r.int(2, 9) * 100 - 1,
  };
});

export interface BookCategory { id: string; name: string; code: string; description: string; titles: number }
export const BOOK_CATEGORIES: BookCategory[] = [...new Set(BOOKS.map((b) => b[2]))].map((name, i) => ({
  id: `bc_${i + 1}`,
  name,
  code: name.slice(0, 3).toUpperCase(),
  description: `${name} collection for students and staff.`,
  titles: BOOKS.filter((b) => b[2] === name).length,
}));

export interface Author { id: string; name: string; country: string; genre: string; titles: number }
export const AUTHORS: Author[] = [...new Set(BOOKS.map((b) => b[1]))].map((name, i) => ({
  id: `au_${i + 1}`,
  name,
  country: ["India", "India", "UK", "USA"][i % 4],
  genre: BOOKS.find((b) => b[1] === name)![2],
  titles: BOOKS.filter((b) => b[1] === name).length,
}));

export interface BookIssue {
  id: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  memberType: "Student" | "Staff";
  issueDate: string;
  dueDate: string;
  returnDate: string;
  fine: number;
  status: "Issued" | "Returned" | "Overdue";
}

export const FINE_PER_DAY = 2;

export const BOOK_ISSUES: BookIssue[] = Array.from({ length: 34 }, (_, i) => {
  const r = makeRng(6000 + i);
  const book = BOOK_LIST[r.int(0, BOOK_LIST.length - 1)];
  const stu = i === 0 ? STUDENTS.find((s) => s.id === PERSONA_STUDENT)! : STUDENTS[r.int(40, STUDENTS.length - 1)];
  const staff = i % 9 === 8;
  const mem = staff ? EMPLOYEES[r.int(15, 40)] : stu;
  const issueDate = addDays(TODAY, -r.int(2, 40));
  const dueDate = addDays(issueDate, 14);
  const returned = i === 0 ? false : r.chance(0.55);
  const returnDate = returned ? addDays(issueDate, r.int(5, 20)) : "";
  const lateDays = returned ? Math.max(0, (new Date(returnDate).getTime() - new Date(dueDate).getTime()) / 86400000) : Math.max(0, (new Date(TODAY).getTime() - new Date(dueDate).getTime()) / 86400000);
  return {
    id: `is_${i + 1}`,
    bookId: book.id,
    bookTitle: book.title,
    memberId: mem.id,
    memberName: mem.name,
    memberType: staff ? "Staff" : "Student",
    issueDate,
    dueDate,
    returnDate,
    fine: lateDays * FINE_PER_DAY,
    status: returned ? "Returned" : dueDate < TODAY ? "Overdue" : "Issued",
  };
});

/* ------------------------------- Transport ------------------------------- */

export interface Vehicle {
  id: string;
  regNo: string;
  type: "Bus" | "Mini Bus" | "Van";
  make: string;
  capacity: number;
  fuel: "Diesel" | "CNG" | "Electric";
  insuranceExpiry: string;
  fitnessExpiry: string;
  gps: "Active" | "Inactive";
  status: "Active" | "In Maintenance" | "Retired";
  driver: string;
  route: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  licenseExpiry: string;
  experience: number;
  badgeNo: string;
  vehicle: string;
  status: "On Duty" | "Off Duty" | "On Leave";
}

export interface Route {
  id: string;
  name: string;
  code: string;
  distanceKm: number;
  stops: number;
  vehicle: string;
  morningStart: string;
  afternoonStart: string;
  monthlyFee: number;
  students: number;
}

export interface Stop { id: string; name: string; route: string; pickupTime: string; dropTime: string; sequence: number; landmark: string }

const ROUTES_DEF: [string, string, number, string[]][] = [
  ["Dwarka Sector 21 - 10 Loop", "R1", 12, ["Sector 21 Metro", "Sector 10 Market", "Sector 12 Park", "Dwarka Mor"]],
  ["Janakpuri - Vikaspuri", "R2", 16, ["Janakpuri West", "Vikaspuri Block C", "Uttam Nagar East", "Hari Nagar"]],
  ["Palam - Najafgarh Road", "R3", 18, ["Palam Vihar", "Kakrola Mor", "Najafgarh Road", "Nangloi Chowk"]],
  ["Gurugram Sector 14", "R4", 22, ["Sector 14 Market", "Sector 15 Part II", "Huda City Centre", "DLF Phase 1"]],
  ["Rohini Express", "R5", 24, ["Rohini Sector 7", "Rohini Sector 15", "Pitampura TV Tower", "Shalimar Bagh"]],
  ["Noida Link", "R6", 28, ["Sector 62 Noida", "Botanical Garden", "Mayur Vihar Phase 1", "Akshardham"]],
];

export const ROUTES: Route[] = ROUTES_DEF.map((r, i) => ({
  id: `rt_${i + 1}`,
  name: r[0],
  code: r[1],
  distanceKm: r[2],
  stops: r[3].length,
  vehicle: `DL 1P ${2100 + i * 13}`,
  morningStart: `0${6 + (i % 2)}:${["15", "30", "00"][i % 3]}`,
  afternoonStart: "14:40",
  monthlyFee: 1400 + i * 250,
  students: STUDENTS.filter((s) => usesTransport(s) && Math.floor(hash01(`rt${s.id}`) * 6) === i).length,
}));

export const STOPS: Stop[] = ROUTES_DEF.flatMap((r, ri) =>
  r[3].map((name, si) => ({
    id: `st_${ri + 1}_${si + 1}`,
    name,
    route: r[0],
    pickupTime: `0${6 + (ri % 2)}:${String(15 + si * 8 + (ri % 3) * 5).padStart(2, "0")}`,
    dropTime: `${15}:${String(5 + si * 10).padStart(2, "0")}`,
    sequence: si + 1,
    landmark: "Near " + name.split(" ").slice(-1)[0] + " crossing",
  })),
);

const DRIVER_NAMES = ["Balwinder Singh", "Ramesh Kumar", "Mohd. Irfan", "Surender Yadav", "Pappu Lal", "Dharampal Sharma"];
export const DRIVERS: Driver[] = DRIVER_NAMES.map((name, i) => {
  const r = makeRng(7100 + i);
  return {
    id: `dr_${i + 1}`,
    name,
    phone: phone(r),
    licenseNo: `DL${r.int(10, 14)}${r.int(2010, 2020)}${r.int(100000, 999999)}`,
    licenseExpiry: addDays(TODAY, r.int(60, 1500)),
    experience: r.int(5, 22),
    badgeNo: `PSV-${r.int(1000, 9999)}`,
    vehicle: `DL 1P ${2100 + i * 13}`,
    status: i === 5 ? "On Leave" : "On Duty",
  };
});

export const VEHICLES: Vehicle[] = ROUTES.map((rt, i) => {
  const r = makeRng(7300 + i);
  return {
    id: `vh_${i + 1}`,
    regNo: rt.vehicle,
    type: i < 4 ? "Bus" : i === 4 ? "Mini Bus" : "Van",
    make: ["Tata Starbus", "Ashok Leyland Lynx", "Eicher Skyline", "Force Traveller", "Tata Winger", "Mahindra Supro"][i],
    capacity: i < 4 ? 48 : i === 4 ? 32 : 14,
    fuel: i === 5 ? "Electric" : i % 2 ? "CNG" : "Diesel",
    insuranceExpiry: addDays(TODAY, r.int(-20, 300)),
    fitnessExpiry: addDays(TODAY, r.int(30, 400)),
    gps: "Active",
    status: i === 4 ? "In Maintenance" : "Active",
    driver: DRIVERS[i].name,
    route: rt.name,
  };
});

export interface TransportAllocation { id: string; studentId: string; student: string; classKey: string; route: string; stop: string; pickup: string; monthlyFee: number; status: "Active" | "Paused" }
export const TRANSPORT_ALLOCATIONS: TransportAllocation[] = STUDENTS.filter(usesTransport).map((s) => {
  const ri = s.id === PERSONA_STUDENT ? 0 : Math.floor(hash01(`rt${s.id}`) * 6);
  const rt = ROUTES[ri];
  const stops = STOPS.filter((x) => x.route === rt.name);
  const stop = stops[Math.floor(hash01(`sp${s.id}`) * stops.length)];
  return {
    id: `ta_${s.id}`,
    studentId: s.id,
    student: s.name,
    classKey: s.classKey,
    route: rt.name,
    stop: stop.name,
    pickup: stop.pickupTime,
    monthlyFee: rt.monthlyFee,
    status: hash01(`tp${s.id}`) < 0.04 ? "Paused" : "Active",
  };
});

export interface Maintenance { id: string; vehicle: string; type: "Service" | "Repair" | "Tyre Change" | "Inspection" | "Insurance"; description: string; date: string; nextDue: string; cost: number; vendor: string; status: "Completed" | "In Progress" | "Scheduled" }
export const VEHICLE_MAINTENANCE: Maintenance[] = Array.from({ length: 12 }, (_, i) => {
  const r = makeRng(7500 + i);
  const v = VEHICLES[i % VEHICLES.length];
  const type = r.pick(["Service", "Repair", "Tyre Change", "Inspection"] as const);
  const date = addDays(TODAY, -r.int(-10, 160));
  return {
    id: `vm_${i + 1}`,
    vehicle: v.regNo,
    type,
    description: { Service: "Periodic service: oil, filters, brake check", Repair: "Clutch plate and gearbox repair", "Tyre Change": "Replace 2 rear tyres", Inspection: "RTO fitness inspection", Insurance: "Annual insurance renewal" }[type],
    date,
    nextDue: addDays(date, 90),
    cost: r.int(8, 65) * 500,
    vendor: r.pick(["Tata Authorised Workshop", "Sharma Auto Works", "Ceat Tyres", "Highway Garage"]),
    status: date > TODAY ? "Scheduled" : i === 4 ? "In Progress" : "Completed",
  };
});

/* -------------------------------- Hostel -------------------------------- */

export interface HostelBuilding { id: string; name: string; type: "Boys" | "Girls"; floors: number; rooms: number; capacity: number; warden: string; contact: string; status: "Operational" | "Under Renovation" }
export const HOSTEL_BUILDINGS: HostelBuilding[] = [
  { id: "hb_1", name: "Aryabhatta Boys Hostel", type: "Boys", floors: 3, rooms: 18, capacity: 54, warden: "Mr. Naveen Rao", contact: "+91 98110 22310", status: "Operational" },
  { id: "hb_2", name: "Sarojini Girls Hostel", type: "Girls", floors: 3, rooms: 15, capacity: 45, warden: "Meenakshi Pillai", contact: "+91 98110 22311", status: "Operational" },
];

export interface HostelRoom { id: string; roomNo: string; building: string; floor: number; type: "Triple Sharing" | "Double Sharing" | "Single"; capacity: number; occupied: number; monthlyRent: number; status: "Available" | "Full" | "Maintenance" }
export const HOSTEL_ROOMS: HostelRoom[] = HOSTEL_BUILDINGS.flatMap((b, bi) =>
  Array.from({ length: 12 }, (_, i) => {
    const cap = i % 4 === 3 ? 2 : 3;
    return {
      id: `hr_${bi + 1}_${i + 1}`,
      roomNo: `${bi === 0 ? "A" : "S"}-${100 + Math.floor(i / 4) * 100 + (i % 4) + 1}`,
      building: b.name,
      floor: Math.floor(i / 4) + 1,
      type: (cap === 3 ? "Triple Sharing" : "Double Sharing") as HostelRoom["type"],
      capacity: cap,
      occupied: 0,
      monthlyRent: cap === 3 ? 7500 : 9500,
      status: (i === 11 && bi === 0 ? "Maintenance" : "Available") as HostelRoom["status"],
    };
  }),
);

export interface HostelResident { id: string; studentId: string; student: string; classKey: string; building: string; roomNo: string; joinDate: string; guardianContact: string; feeStatus: "Paid" | "Pending" | "Partial"; status: "Resident" | "On Leave" | "Checked Out" }
const residentsRaw = STUDENTS.filter(isHostelResident);
export const HOSTEL_RESIDENTS: HostelResident[] = residentsRaw.map((s, i) => {
  const boys = s.gender === "Male";
  const rooms = HOSTEL_ROOMS.filter((r) => r.building === (boys ? HOSTEL_BUILDINGS[0].name : HOSTEL_BUILDINGS[1].name) && r.status !== "Maintenance");
  let room = rooms.find((r) => r.occupied < r.capacity) ?? rooms[0];
  room.occupied++;
  if (room.occupied >= room.capacity) room.status = "Full";
  return {
    id: `hres_${i + 1}`,
    studentId: s.id,
    student: s.name,
    classKey: s.classKey,
    building: room.building,
    roomNo: room.roomNo,
    joinDate: "2026-04-05",
    guardianContact: s.phone,
    feeStatus: hash01(`hf${s.id}`) < 0.7 ? "Paid" : hash01(`hf${s.id}`) < 0.85 ? "Partial" : "Pending",
    status: hash01(`hl${s.id}`) < 0.1 ? "On Leave" : "Resident",
  };
});

export interface HostelFee { id: string; studentId: string; student: string; term: string; amount: number; paid: number; dueDate: string; status: "Paid" | "Partial" | "Pending" }
export const HOSTEL_FEES: HostelFee[] = HOSTEL_RESIDENTS.map((h, i) => ({
  id: `hf_${i + 1}`,
  studentId: h.studentId,
  student: h.student,
  term: "Term 2 · 2026-27",
  amount: 48000,
  paid: h.feeStatus === "Paid" ? 48000 : h.feeStatus === "Partial" ? 24000 : 0,
  dueDate: "2026-10-10",
  status: h.feeStatus,
}));

export interface HostelVisitor { id: string; visitor: string; relation: string; resident: string; phone: string; date: string; inTime: string; outTime: string; purpose: string; idProof: string; status: "Inside" | "Left" }
export const HOSTEL_VISITORS: HostelVisitor[] = Array.from({ length: 10 }, (_, i) => {
  const r = makeRng(8800 + i);
  const res = HOSTEL_RESIDENTS[r.int(0, HOSTEL_RESIDENTS.length - 1)];
  return {
    id: `hv_${i + 1}`,
    visitor: `${r.pick(["Suresh", "Anita", "Rakesh", "Meena", "Vijay"])} ${r.pick(["Kumar", "Devi", "Gupta", "Sharma"])}`,
    relation: r.pick(["Father", "Mother", "Uncle", "Guardian"]),
    resident: res.student,
    phone: phone(r),
    date: addDays(TODAY, -Math.floor(i / 2)),
    inTime: `${r.int(10, 16)}:${r.pick(["00", "15", "30", "45"])}`,
    outTime: i === 0 ? "" : `${r.int(16, 18)}:${r.pick(["00", "30"])}`,
    purpose: r.pick(["Parent meeting", "Medicine delivery", "Weekend outing", "Fee payment", "Collecting ward"]),
    idProof: r.pick(["Aadhaar", "Driving Licence", "Voter ID"]),
    status: i === 0 ? "Inside" : "Left",
  };
});

/* ------------------------------- Inventory ------------------------------ */

export interface InvCategory { id: string; name: string; code: string; items: number; description: string }
export const INV_CATEGORIES: InvCategory[] = [
  { id: "ic_1", name: "Stationery", code: "STN", items: 5, description: "Paper, pens, markers and consumables." },
  { id: "ic_2", name: "Lab Equipment", code: "LAB", items: 3, description: "Glassware, chemicals and instruments." },
  { id: "ic_3", name: "Sports Goods", code: "SPT", items: 3, description: "Balls, nets and training gear." },
  { id: "ic_4", name: "IT Hardware", code: "ITH", items: 3, description: "Computers, projectors and peripherals." },
  { id: "ic_5", name: "Furniture", code: "FUR", items: 3, description: "Desks, benches and almirahs." },
  { id: "ic_6", name: "Housekeeping", code: "HKP", items: 2, description: "Cleaning supplies." },
];

export interface InvItem { id: string; sku: string; name: string; category: string; unit: string; stock: number; reorderLevel: number; unitPrice: number; location: string; vendor: string }
const ITEMS: [string, string, string, number, number, number, string, string][] = [
  ["A4 Copier Paper (500 sheets)", "Stationery", "ream", 220, 100, 280, "Store Room 1", "Navbharat Stationers"],
  ["Whiteboard Markers (Box of 10)", "Stationery", "box", 38, 40, 220, "Store Room 1", "Navbharat Stationers"],
  ["Chalk Boxes (White)", "Stationery", "box", 160, 50, 60, "Store Room 1", "Navbharat Stationers"],
  ["Student Notebooks (172 pages)", "Stationery", "pcs", 900, 300, 38, "Store Room 1", "Navbharat Stationers"],
  ["Printer Toner HP 88A", "Stationery", "pcs", 9, 6, 6200, "Admin Office", "Techmart Solutions"],
  ["Beakers 250ml (Borosilicate)", "Lab Equipment", "pcs", 64, 30, 95, "Chemistry Lab", "Scientific Traders"],
  ["Digital Multimeter", "Lab Equipment", "pcs", 12, 8, 1450, "Physics Lab", "Scientific Traders"],
  ["Compound Microscope", "Lab Equipment", "pcs", 18, 10, 8200, "Biology Lab", "Scientific Traders"],
  ["Football (Size 5)", "Sports Goods", "pcs", 14, 10, 850, "Sports Store", "Decathlon Sports"],
  ["Cricket Kit (Junior)", "Sports Goods", "set", 5, 6, 4200, "Sports Store", "Decathlon Sports"],
  ["Badminton Racquets", "Sports Goods", "pcs", 26, 12, 640, "Sports Store", "Decathlon Sports"],
  ["Desktop Computer (i5, 16GB)", "IT Hardware", "pcs", 8, 5, 46000, "IT Store", "Techmart Solutions"],
  ["Projector (4000 lumens)", "IT Hardware", "pcs", 3, 2, 38500, "IT Store", "Techmart Solutions"],
  ["Wireless Mouse", "IT Hardware", "pcs", 42, 15, 480, "IT Store", "Techmart Solutions"],
  ["Student Desk & Bench Set", "Furniture", "set", 34, 20, 3900, "Furniture Yard", "Modern Furniture Co."],
  ["Teacher Chair (Ergonomic)", "Furniture", "pcs", 12, 8, 3200, "Furniture Yard", "Modern Furniture Co."],
  ["Steel Almirah", "Furniture", "pcs", 6, 4, 9800, "Furniture Yard", "Modern Furniture Co."],
  ["Floor Cleaner 5L", "Housekeeping", "can", 22, 20, 540, "Store Room 2", "CleanPro Supplies"],
  ["Hand Wash Refill 5L", "Housekeeping", "can", 30, 25, 460, "Store Room 2", "CleanPro Supplies"],
];
export const INV_ITEMS: InvItem[] = ITEMS.map((x, i) => ({
  id: `it_${i + 1}`, sku: `SKU-${2000 + i}`, name: x[0], category: x[1], unit: x[2], stock: x[3], reorderLevel: x[4], unitPrice: x[5], location: x[6], vendor: x[7],
}));

export interface Vendor { id: string; name: string; category: string; contact: string; phone: string; email: string; gstin: string; city: string; rating: number; status: "Active" | "On Hold" }
export const VENDORS: Vendor[] = [
  ["Navbharat Stationers", "Stationery", "Rohit Arora"], ["Scientific Traders", "Lab Equipment", "Dr. M. Pillai"], ["Decathlon Sports", "Sports Goods", "Kunal Mehra"],
  ["Techmart Solutions", "IT Hardware", "Faisal Khan"], ["Modern Furniture Co.", "Furniture", "Harjeet Gill"], ["CleanPro Supplies", "Housekeeping", "Sunil Verma"],
  ["Pragati Book Depot", "Books", "Anil Jain"], ["StageCraft Events", "Events", "Neelam Kaur"],
].map((v, i) => {
  const r = makeRng(9100 + i);
  return { id: `vn_${i + 1}`, name: v[0], category: v[1], contact: v[2], phone: phone(r), email: `sales@${v[0].toLowerCase().replace(/[^a-z]/g, "")}.in`, gstin: `07${String.fromCharCode(65 + i)}${String.fromCharCode(66 + i)}${String.fromCharCode(67 + i)}PK${r.int(1000, 9999)}A1Z${r.int(1, 9)}`, city: r.pick(["New Delhi", "Gurugram", "Noida", "Faridabad"]), rating: r.int(3, 5), status: (i === 7 ? "On Hold" : "Active") as Vendor["status"] };
});

export interface Purchase { id: string; poNo: string; vendor: string; item: string; quantity: number; unitPrice: number; total: number; orderDate: string; expectedDate: string; status: "Received" | "Ordered" | "Pending Approval" | "Cancelled" }
export const PURCHASES: Purchase[] = Array.from({ length: 14 }, (_, i) => {
  const r = makeRng(9500 + i);
  const it = INV_ITEMS[r.int(0, INV_ITEMS.length - 1)];
  const qty = r.int(5, 60);
  const orderDate = addDays(TODAY, -r.int(1, 90));
  return { id: `po_${i + 1}`, poNo: `PO-26-${300 + i}`, vendor: it.vendor, item: it.name, quantity: qty, unitPrice: it.unitPrice, total: qty * it.unitPrice, orderDate, expectedDate: addDays(orderDate, 10), status: i < 2 ? "Pending Approval" : i < 4 ? "Ordered" : i === 13 ? "Cancelled" : "Received" };
});

export interface Asset { id: string; assetTag: string; name: string; category: string; allocatedTo: string; location: string; purchaseDate: string; value: number; condition: "Excellent" | "Good" | "Fair" | "Needs Repair"; status: "In Use" | "In Store" | "Under Maintenance" | "Disposed" }
const ASSETS: [string, string, string, string, number, Asset["condition"], Asset["status"]][] = [
  ["Interactive Smart Board 75\"", "IT Hardware", "Class 8-A (Room 205)", "Main Block", 142000, "Excellent", "In Use"],
  ["Interactive Smart Board 75\"", "IT Hardware", "Class 10 Smart Class", "Main Block", 142000, "Good", "In Use"],
  ["Dell Latitude Laptop", "IT Hardware", "Vivek Chopra", "Staff Room", 62000, "Good", "In Use"],
  ["Dell Latitude Laptop", "IT Hardware", "Neha Kapoor", "Admin Office", 62000, "Excellent", "In Use"],
  ["Epson Projector EB-X51", "IT Hardware", "Auditorium", "Main Block", 38500, "Fair", "In Use"],
  ["Compound Microscope Set (10)", "Lab Equipment", "Biology Lab", "Science Block", 82000, "Good", "In Use"],
  ["Treadmill", "Sports Goods", "Indoor Sports Hall", "Sports Complex", 74000, "Fair", "Under Maintenance"],
  ["Table Tennis Table", "Sports Goods", "Indoor Sports Hall", "Sports Complex", 28000, "Good", "In Use"],
  ["Principal's Office Furniture Set", "Furniture", "Dr. Sunita Rao", "Admin Block", 96000, "Excellent", "In Use"],
  ["Tata Starbus 48-seater", "Vehicle", "Transport Fleet", "Parking Bay", 2850000, "Good", "In Use"],
  ["Generator 62.5 kVA", "Electrical", "Utility Block", "Main Gate", 640000, "Good", "In Use"],
  ["Old CRT Monitors (lot of 14)", "IT Hardware", "IT Store", "Tech Block", 0, "Needs Repair", "Disposed"],
];
export const ASSET_LIST: Asset[] = ASSETS.map((a, i) => ({ id: `as_${i + 1}`, assetTag: `MVU-AST-${100 + i}`, name: a[0], category: a[1], allocatedTo: a[2], location: a[3], purchaseDate: addDays("2024-06-01", i * 41), value: a[4], condition: a[5], status: a[6] }));

export interface AssetMaintenance { id: string; assetTag: string; asset: string; type: "Preventive" | "Corrective" | "AMC Visit"; issue: string; reportedOn: string; technician: string; cost: number; status: "Open" | "In Progress" | "Resolved" }
export const ASSET_MAINTENANCE: AssetMaintenance[] = [
  { id: "am_1", assetTag: "MVU-AST-106", asset: "Treadmill", type: "Corrective", issue: "Belt slipping, motor noise", reportedOn: addDays(TODAY, -6), technician: "FitServe India", cost: 12500, status: "In Progress" },
  { id: "am_2", assetTag: "MVU-AST-104", asset: "Epson Projector EB-X51", type: "Preventive", issue: "Lamp replacement due (2,000 hrs)", reportedOn: addDays(TODAY, -2), technician: "Techmart Solutions", cost: 6800, status: "Open" },
  { id: "am_3", assetTag: "MVU-AST-110", asset: "Generator 62.5 kVA", type: "AMC Visit", issue: "Quarterly service", reportedOn: addDays(TODAY, -30), technician: "Cummins Service", cost: 18000, status: "Resolved" },
  { id: "am_4", assetTag: "MVU-AST-100", asset: "Interactive Smart Board 75\"", type: "Corrective", issue: "Touch calibration drift", reportedOn: addDays(TODAY, -12), technician: "Promethean India", cost: 0, status: "Resolved" },
];
export const ADDRESS_POOL = AREAS;
