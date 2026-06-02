export type Category = "Clothes" | "Gadgets" | "Vehicles";

export type Listing = {
  id: string;
  title: string;
  category: Category;
  location: string;
  dailyPrice: number;
  condition: string;
  rating: number;
  owner: string;
  availability: string;
  deposit: number;
  description: string;
  imageTone: string;
};

export const categories: Category[] = ["Clothes", "Gadgets", "Vehicles"];

export const listings: Listing[] = [
  {
    id: "dslr-camera-kit",
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    dailyPrice: 850,
    condition: "Excellent",
    rating: 4.9,
    owner: "Aarav Photo Studio",
    availability: "Available this week",
    deposit: 3000,
    description:
      "Beginner-friendly DSLR kit with lens, battery, charger, and padded carry bag. Ideal for events, product photos, and weekend trips around the valley.",
    imageTone: "from-emerald-100 via-slate-100 to-stone-200",
  },
  {
    id: "wedding-saree",
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    dailyPrice: 600,
    condition: "Like new",
    rating: 4.8,
    owner: "Sita Boutique",
    availability: "Available from Friday",
    deposit: 2500,
    description:
      "Elegant red and gold saree for weddings, receptions, and family functions. Dry cleaned after every rental and packed with care.",
    imageTone: "from-rose-100 via-amber-100 to-stone-100",
  },
  {
    id: "electric-scooter",
    title: "Electric scooter",
    category: "Vehicles",
    location: "Lakeside, Pokhara",
    dailyPrice: 1200,
    condition: "Good",
    rating: 4.7,
    owner: "Pokhara Green Rides",
    availability: "Available today",
    deposit: 5000,
    description:
      "Clean electric scooter for short city rides. Comes with helmet, charger, and local route tips for Pokhara errands or sightseeing.",
    imageTone: "from-sky-100 via-emerald-100 to-zinc-100",
  },
  {
    id: "trekking-jacket",
    title: "Waterproof trekking jacket",
    category: "Clothes",
    location: "Boudha, Kathmandu",
    dailyPrice: 350,
    condition: "Very good",
    rating: 4.6,
    owner: "Himal Gear Share",
    availability: "Available tomorrow",
    deposit: 1200,
    description:
      "Lightweight waterproof layer for short treks, rainy commutes, and chilly mornings. Freshly cleaned and checked before handoff.",
    imageTone: "from-lime-100 via-teal-100 to-stone-100",
  },
  {
    id: "projector",
    title: "Portable mini projector",
    category: "Gadgets",
    location: "New Baneshwor, Kathmandu",
    dailyPrice: 700,
    condition: "Excellent",
    rating: 4.9,
    owner: "LoopTech Rentals",
    availability: "Available this weekend",
    deposit: 2000,
    description:
      "Compact projector for presentations, movie nights, and community events. Includes HDMI cable, remote, and tripod stand.",
    imageTone: "from-indigo-100 via-cyan-100 to-slate-100",
  },
  {
    id: "city-bicycle",
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    dailyPrice: 450,
    condition: "Good",
    rating: 4.5,
    owner: "Cycle Patan",
    availability: "Available today",
    deposit: 1500,
    description:
      "Comfortable city bicycle with lock and helmet. Best for errands, heritage routes, and easy rides around Patan.",
    imageTone: "from-orange-100 via-green-100 to-stone-100",
  },
];

export const dashboardStats = [
  { label: "Active listings", value: "12" },
  { label: "Open requests", value: "18" },
  { label: "Cities covered", value: "4" },
];

export const lenderRequests = [
  "Canon DSLR requested by Nisha for 2 days",
  "Trekking jacket pickup scheduled in Boudha",
  "Mini projector return due tonight",
];

export const borrowerTrips = [
  "Electric scooter booking awaiting lender approval",
  "Wedding saree pickup confirmed for Friday",
  "City bicycle returned and rated",
];
