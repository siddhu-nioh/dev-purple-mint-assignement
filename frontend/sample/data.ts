/** Sample content for the pages the design leaves empty. Every name here is made up. "Today" is Mon, Oct 5 2026. */
export interface Money { id: string; date: string; label: string; detail: string; amount: number }
export const MONEY: Money[] = [
  { id: "m1", date: "2026-10-05", label: "Community renewals", detail: "12 members × ₹199", amount: 2388 },
  { id: "m2", date: "2026-10-04", label: "Inner Circle renewals", detail: "9 members × ₹599", amount: 5391 },
  { id: "m3", date: "2026-10-02", label: "Video call with Dev Patel", detail: "30 min", amount: 1500 },
  { id: "m4", date: "2026-10-01", label: "Post unlocks", detail: "14 unlocks × ₹49", amount: 686 },
  { id: "m5", date: "2026-09-30", label: "Payout to bank", detail: "Account ending 4821", amount: -24000 },
  { id: "m6", date: "2026-09-29", label: "Voice call with Sara Khan", detail: "15 min", amount: 800 },
  { id: "m7", date: "2026-09-28", label: "Leaf & Loom campaign", detail: "1 reel, 2 stories", amount: 18000 },
  { id: "m8", date: "2026-09-24", label: "Community renewals", detail: "41 members × ₹199", amount: 8159 },
  { id: "m9", date: "2026-09-20", label: "Inner Circle renewals", detail: "17 members × ₹599", amount: 10183 },
  { id: "m10", date: "2026-09-15", label: "Payout to bank", detail: "Account ending 4821", amount: -15000 },
  { id: "m11", date: "2026-09-12", label: "Video call with Meera Iyer", detail: "30 min", amount: 1500 },
];
export const earned = (list: Money[], month: string) => list.filter((m) => m.amount > 0 && m.date.startsWith(month)).reduce((n, m) => n + m.amount, 0);

/** Page visits per day, Sep 6 to Oct 5. */
export const VISITS = [212, 198, 236, 251, 243, 305, 328, 264, 249, 271, 288, 276, 352, 371, 298, 283, 301, 334, 319, 402, 431, 347, 329, 362, 388, 374, 458, 496, 421, 389];
export const visitDate = (i: number) => new Date(Date.UTC(2026, 8, 6 + i)).toISOString().slice(0, 10);

export interface Msg { me: boolean; text: string; at: string }
export interface Thread { id: string; name: string; tag: string; photo?: string; unread: boolean; messages: Msg[] }
export const THREADS: Thread[] = [
  { id: "ananya", name: "Ananya Rao", tag: "Call on Wed, Oct 7", photo: "/ananya.png", unread: true, messages: [{ me: false, text: "Hi! I’ve booked a voice call for Wednesday. Is it okay if I have zero yoga experience?", at: "10:12 AM" }, { me: true, text: "Completely okay. Most people I talk to are just starting.", at: "10:20 AM" }, { me: false, text: "Great. Should I have a mat ready, or is it only talking?", at: "1:31 PM" }] },
  { id: "leaf", name: "Leaf & Loom", tag: "Brand", unread: true, messages: [{ me: true, text: "The reel is live. Sharing the link here for your records.", at: "Sun" }, { me: false, text: "It looks lovely, thank you. Could you send the first week’s numbers when you have them?", at: "12:48 PM" }] },
  { id: "kabir", name: "Kabir Singh", tag: "Call today, 4:00 PM", photo: "/kabir.png", unread: false, messages: [{ me: false, text: "I’ll send my content plan before the call so we can go straight to it.", at: "9:05 AM" }, { me: true, text: "Perfect, I’ll read it at lunch.", at: "9:18 AM" }] },
  { id: "rohan", name: "Rohan Mehta", tag: "Wants a call", photo: "/rohan.png", unread: false, messages: [{ me: false, text: "Your hip mobility reel fixed my squat. Any chance of a part two?", at: "Sat" }, { me: true, text: "Filming it this week!", at: "Sat" }] },
  { id: "meera", name: "Meera Iyer", tag: "Inner Circle member", unread: false, messages: [{ me: false, text: "The breathing exercise before bed is working. Slept seven hours last night.", at: "Fri" }] },
];

export interface Offer { id: string; brand: string; about: string; ask: string; fee: number; due: string; state: "new" | "active" | "declined"; tasks: { text: string; done: boolean }[] }
const tasks = (...t: string[]) => t.map((text) => ({ text, done: false }));
export const OFFERS: Offer[] = [
  { id: "monsoon", brand: "Monsoon Mats", about: "Cork yoga mats", ask: "One reel showing your morning flow on the new mat.", fee: 22000, due: "2026-10-20", state: "new", tasks: tasks("Receive the mat", "Send a draft reel", "Post the reel") },
  { id: "kettle", brand: "Kettle & Co", about: "Herbal teas", ask: "Two stories and a link in your bio for one week.", fee: 9500, due: "2026-10-16", state: "new", tasks: tasks("Try the tea box", "Post two stories", "Keep the bio link for 7 days") },
  { id: "still", brand: "Stillwater", about: "Meditation app", ask: "Record a ten-minute guided evening session.", fee: 30000, due: "2026-10-28", state: "new", tasks: tasks("Agree the script", "Record the session", "Send the audio file") },
  { id: "leaf", brand: "Leaf & Loom", about: "Organic cotton wear", ask: "One reel, two stories and a first-week report.", fee: 18000, due: "2026-10-08", state: "active", tasks: [{ text: "Post the reel", done: true }, { text: "Post two stories", done: true }, { text: "Send the first-week numbers", done: false }] },
];

export interface Rule { id: string; word: string; reply: string; on: boolean; sent: number }
export const RULES: Rule[] = [
  { id: "r1", word: "CALL", reply: "Lovely to hear from you! Pick a time for a call here: creators.app/aanya", on: true, sent: 184 },
  { id: "r2", word: "RECIPE", reply: "Here’s the bowl recipe from the reel. Swap the chickpeas for paneer if you like.", on: true, sent: 412 },
  { id: "r3", word: "PRICE", reply: "Video calls are ₹1,500 for 30 minutes and voice calls are ₹800 for 15.", on: false, sent: 67 },
];

export const PHOTOS = [["studio", "Studio"], ["bowl", "Veg bowl"], ["beach", "Beach class"], ["breakfast", "Breakfast"], ["run", "Stairs run"], ["lift", "Lifting"], ["desk", "Desk"], ["stretch", "Mat class"]] as const;
export interface Post { id: string; photo: string; caption: string; date: string; time: string; to: "Everyone" | "Members"; views?: number }
export const POSTS: Post[] = [
  { id: "p1", photo: "breakfast", caption: "What I eat before a 7 AM class, and why I stopped skipping it.", date: "2026-10-06", time: "08:00", to: "Everyone" },
  { id: "p2", photo: "studio", caption: "Hip mobility, part two. Ten minutes, no equipment.", date: "2026-10-07", time: "18:30", to: "Members" },
  { id: "p3", photo: "beach", caption: "Saturday beach class: what to bring and where to meet.", date: "2026-10-09", time: "10:00", to: "Everyone" },
  { id: "p4", photo: "bowl", caption: "The chickpea bowl everyone asked about.", date: "2026-10-03", time: "12:00", to: "Everyone", views: 4820 },
  { id: "p5", photo: "sunset", caption: "Evening stretch for people who sit all day.", date: "2026-10-01", time: "19:00", to: "Everyone", views: 6135 },
  { id: "p6", photo: "stretch", caption: "Three core moves I teach every beginner.", date: "2026-09-28", time: "07:30", to: "Members", views: 1290 },
];

export interface Course { id: string; title: string; about: string; photo: string; reward: number; lessons: { title: string; min: number; done: boolean }[] }
const l = (title: string, min: number, done = false) => ({ title, min, done });
export const COURSES: Course[] = [
  { id: "calls", title: "Run calls people rebook", about: "Open well, keep time, and end with a next step.", photo: "desk", reward: 150, lessons: [l("The first two minutes", 6, true), l("Asking better questions", 8, true), l("Keeping to time kindly", 5), l("Ending with a next step", 7)] },
  { id: "brand", title: "Price your brand work", about: "Work out a fair fee and explain it with confidence.", photo: "team", reward: 200, lessons: [l("What brands are paying for", 9), l("Your base rate", 11), l("Saying no and staying friends", 6)] },
  { id: "light", title: "Film with window light", about: "Better reels using a phone and one window.", photo: "studio", reward: 100, lessons: [l("Finding the soft side", 5, true), l("Framing a mat", 6, true), l("Sound that doesn’t echo", 7, true)] },
];
