/** Deterministic seed helpers so server + client render identical mock data. */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed: number) {
  const r = mulberry32(seed);
  return {
    next: r,
    int: (min: number, max: number) => Math.floor(r() * (max - min + 1)) + min,
    pick: <T,>(arr: readonly T[]): T => arr[Math.floor(r() * arr.length)],
    chance: (p: number) => r() < p,
    shuffle: <T,>(arr: readonly T[]): T[] => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

/**
 * The demo is anchored to a fixed "today" so seeded dates (upcoming exams,
 * overdue fees, attendance history) are identical on server and client.
 */
export const TODAY = "2026-12-29";

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dayOfWeek(iso: string): number {
  return new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = Sun
}

export function isSchoolDay(iso: string) {
  return dayOfWeek(iso) !== 0 && dayOfWeek(iso) !== 6;
}

/** Most recent N school days ending today (inclusive), oldest first. */
export function recentSchoolDays(n: number, from = TODAY): string[] {
  const out: string[] = [];
  let d = from;
  while (out.length < n) {
    if (isSchoolDay(d)) out.unshift(d);
    d = addDays(d, -1);
  }
  return out;
}

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const MALE_NAMES = [
  "Aarav","Vihaan","Aditya","Arjun","Reyansh","Krishna","Ishaan","Rohan","Kabir","Dhruv","Ayaan","Yash","Rudra","Atharv","Aryan","Siddharth","Pranav","Kunal","Nikhil","Manav","Harsh","Tanmay","Devansh","Shaurya","Advait","Veer","Neel","Parth","Lakshya","Madhav",
];
export const FEMALE_NAMES = [
  "Aadhya","Ananya","Diya","Saanvi","Myra","Anika","Kiara","Ira","Navya","Prisha","Riya","Meera","Tara","Ishita","Kavya","Sara","Aarohi","Pari","Mahika","Nisha","Sneha","Trisha","Zoya","Vaani","Anvi","Samaira","Aditi","Pooja","Rhea","Tanvi",
];
export const SURNAMES = [
  "Sharma","Verma","Gupta","Singh","Patel","Reddy","Iyer","Nair","Mehta","Joshi","Kulkarni","Chopra","Malhotra","Bansal","Agarwal","Khanna","Bhatia","Das","Banerjee","Mukherjee","Menon","Pillai","Rao","Naidu","Kapoor","Saxena","Pandey","Mishra","Yadav","Thakur","Shetty","Desai","Jain","Sinha","Chaudhary","Khan","Ansari","Siddiqui","Gill","Sandhu",
];
export const MALE_ADULT = [
  "Rajesh","Sanjay","Amit","Vikram","Anil","Suresh","Manoj","Rakesh","Deepak","Ashok","Naveen","Pradeep","Sunil","Ramesh","Mahesh","Vivek","Rahul","Ajay","Gaurav","Sandeep","Mohit","Harish","Dinesh","Alok","Nitin",
];
export const FEMALE_ADULT = [
  "Sunita","Neha","Pooja","Anita","Kavita","Priya","Meena","Rekha","Shalini","Seema","Anjali","Divya","Swati","Jyoti","Rashmi","Nandini","Poonam","Savita","Deepa","Radhika","Sudha","Geeta","Mamta","Renu","Ritu",
];
export const AREAS = [
  "Sector 21, Dwarka, New Delhi","Koramangala, Bengaluru","Banjara Hills, Hyderabad","Andheri West, Mumbai","Salt Lake, Kolkata","Model Town, Ludhiana","Vastrapur, Ahmedabad","Aundh, Pune","Anna Nagar, Chennai","Gomti Nagar, Lucknow","Civil Lines, Jaipur","Indira Nagar, Bengaluru","Vasant Kunj, New Delhi","Whitefield, Bengaluru","Kothrud, Pune",
];
export const OCCUPATIONS = [
  "Software Engineer","Chartered Accountant","Doctor","Business Owner","Government Officer","Bank Manager","Architect","Advocate","Teacher","Civil Engineer","Entrepreneur","Pharmacist","Marketing Manager","Homemaker","Consultant",
];
export const BLOOD = ["A+","B+","O+","AB+","A-","B-","O-","AB-"];

export function phone(r: { int: (a: number, b: number) => number }) {
  return `+91 ${r.int(70, 99)}${r.int(100, 999)} ${r.int(10000, 99999)}`;
}

export function slugEmail(name: string, domain = "gmail.com") {
  return `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/(^\.|\.$)/g, "")}@${domain}`;
}

/** Stable 0..1 value derived from a string (for per-entity deterministic variation). */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}
