"use client";

import { Header } from "../../components/Header";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const categories = ["All", "Clothes", "Gadgets", "Vehicles"];
const locations = ["All Nepal", "Kathmandu", "Lalitpur", "Bhaktapur"];
const priceRanges = [
  "Any price",
  "Under Rs. 500/day",
  "Rs. 500 - Rs. 1,000/day",
  "Over Rs. 1,000/day",
];
const sortOptions = [
  "Newest first",
  "Price low to high",
  "Price high to low",
  "Highest rated",
];

type BrowseItem = {
  id: string | number;
  title: string;
  category: string;
  location: string;
  description: string;
  photoUrl?: string | null;
  dailyPrice: number;
  price: string;
  deposit: string;
  condition: string;
  rating: string;
  ratingValue: number;
  createdAt: string;
};

type DatabaseItem = {
  id: string;
  title: string | null;
  category: string | null;
  location: string | null;
  description: string | null;
  daily_price: number | null;
  deposit: number | null;
  condition: string | null;
  photo_url: string | null;
  created_at: string | null;
};

const mockItems: BrowseItem[] = [
  {
    id: 1,
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    description: "Elegant saree for weddings, receptions, and family events.",
    dailyPrice: 600,
    price: "Rs. 600/day",
    deposit: "Rs. 2,500",
    condition: "Like new",
    rating: "4.9",
    ratingValue: 4.9,
    createdAt: "2026-01-12",
  },
  {
    id: 2,
    title: "Waterproof trekking jacket",
    category: "Clothes",
    location: "Boudha, Kathmandu",
    description: "Waterproof trekking jacket for hikes and rainy commutes.",
    dailyPrice: 350,
    price: "Rs. 350/day",
    deposit: "Rs. 1,200",
    condition: "Very good",
    rating: "4.6",
    ratingValue: 4.6,
    createdAt: "2026-01-11",
  },
  {
    id: 3,
    title: "Men's formal daura suruwal",
    category: "Clothes",
    location: "Bhaktapur Durbar Square",
    description: "Traditional formal daura suruwal for ceremonies.",
    dailyPrice: 500,
    price: "Rs. 500/day",
    deposit: "Rs. 2,000",
    condition: "Excellent",
    rating: "4.8",
    ratingValue: 4.8,
    createdAt: "2026-01-10",
  },
  {
    id: 4,
    title: "Party lehenga set",
    category: "Clothes",
    location: "Jawalakhel, Lalitpur",
    description: "Party lehenga set for celebrations and festivals.",
    dailyPrice: 750,
    price: "Rs. 750/day",
    deposit: "Rs. 3,000",
    condition: "Like new",
    rating: "4.7",
    ratingValue: 4.7,
    createdAt: "2026-01-09",
  },
  {
    id: 5,
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    description: "Canon DSLR camera kit with lens, battery, charger, and bag.",
    dailyPrice: 850,
    price: "Rs. 850/day",
    deposit: "Rs. 3,000",
    condition: "Excellent",
    rating: "4.8",
    ratingValue: 4.8,
    createdAt: "2026-01-08",
  },
  {
    id: 6,
    title: "Portable mini projector",
    category: "Gadgets",
    location: "New Baneshwor, Kathmandu",
    description: "Mini projector for presentations and movie nights.",
    dailyPrice: 700,
    price: "Rs. 700/day",
    deposit: "Rs. 2,000",
    condition: "Excellent",
    rating: "4.9",
    ratingValue: 4.9,
    createdAt: "2026-01-07",
  },
  {
    id: 7,
    title: "Bluetooth party speaker",
    category: "Gadgets",
    location: "Pulchowk, Lalitpur",
    description: "Bluetooth speaker for parties and outdoor gatherings.",
    dailyPrice: 450,
    price: "Rs. 450/day",
    deposit: "Rs. 1,500",
    condition: "Good",
    rating: "4.5",
    ratingValue: 4.5,
    createdAt: "2026-01-06",
  },
  {
    id: 8,
    title: "Laptop for presentations",
    category: "Gadgets",
    location: "Maitidevi, Kathmandu",
    description: "Laptop for presentations, trainings, and temporary work.",
    dailyPrice: 900,
    price: "Rs. 900/day",
    deposit: "Rs. 4,000",
    condition: "Very good",
    rating: "4.7",
    ratingValue: 4.7,
    createdAt: "2026-01-05",
  },
  {
    id: 9,
    title: "Electric scooter",
    category: "Vehicles",
    location: "Lakeside, Pokhara",
    description: "Electric scooter for short city rides around Pokhara.",
    dailyPrice: 1200,
    price: "Rs. 1,200/day",
    deposit: "Rs. 5,000",
    condition: "Good",
    rating: "4.7",
    ratingValue: 4.7,
    createdAt: "2026-01-04",
  },
  {
    id: 10,
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    description: "Comfortable city bicycle with lock and helmet.",
    dailyPrice: 450,
    price: "Rs. 450/day",
    deposit: "Rs. 1,500",
    condition: "Good",
    rating: "4.5",
    ratingValue: 4.5,
    createdAt: "2026-01-03",
  },
  {
    id: 11,
    title: "Mountain bike",
    category: "Vehicles",
    location: "Swayambhu, Kathmandu",
    description: "Mountain bike for hilly routes and weekend rides.",
    dailyPrice: 650,
    price: "Rs. 650/day",
    deposit: "Rs. 2,500",
    condition: "Very good",
    rating: "4.6",
    ratingValue: 4.6,
    createdAt: "2026-01-02",
  },
  {
    id: 12,
    title: "Scooter for city errands",
    category: "Vehicles",
    location: "Bharatpur, Chitwan",
    description: "Scooter for city errands and short visits around Bharatpur.",
    dailyPrice: 1000,
    price: "Rs. 1,000/day",
    deposit: "Rs. 4,500",
    condition: "Good",
    rating: "4.4",
    ratingValue: 4.4,
    createdAt: "2026-01-01",
  },
];

function formatRupees(value: number) {
  return `Rs. ${value.toLocaleString("en-NP")}`;
}

function mapDatabaseItem(item: DatabaseItem): BrowseItem {
  const dailyPrice = item.daily_price || 0;
  const deposit = item.deposit || 0;

  return {
    id: item.id,
    title: item.title || "Untitled item",
    category: item.category || "Item",
    location: item.location || "Location not set",
    description: item.description || "No description added.",
    photoUrl: item.photo_url,
    dailyPrice,
    price: `${formatRupees(dailyPrice)}/day`,
    deposit: formatRupees(deposit),
    condition: item.condition || "Good",
    rating: "New",
    ratingValue: 0,
    createdAt: item.created_at || "",
  };
}

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All Nepal");
  const [selectedPriceRange, setSelectedPriceRange] = useState("Any price");
  const [sortOption, setSortOption] = useState("Newest first");
  const [items, setItems] = useState<BrowseItem[]>(mockItems);
  const [isLoading, setIsLoading] = useState(true);
  const [sourceMessage, setSourceMessage] = useState("");

  useEffect(() => {
    async function loadApprovedItems() {
      setIsLoading(true);

      const { data, error } = await supabase
        .from("items")
        .select(
          "id,title,category,location,description,daily_price,deposit,condition,photo_url,created_at",
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        setItems(mockItems);
        setSourceMessage(
          `Could not load approved items from Supabase. Showing fallback mock data. ${error.message}`,
        );
        setIsLoading(false);
        return;
      }

      if (!data || data.length === 0) {
        setItems(mockItems);
        setSourceMessage("No approved items found in Supabase. Showing fallback mock data.");
        setIsLoading(false);
        return;
      }

      setItems(data.map(mapDatabaseItem));
      setSourceMessage("Showing approved Supabase listings.");
      setIsLoading(false);
    }

    loadApprovedItems();
  }, []);

  const filteredItems = items.filter((item) => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.description.toLowerCase().includes(normalizedSearch) ||
      item.location.toLowerCase().includes(normalizedSearch);
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesLocation =
      selectedLocation === "All Nepal" ||
      item.location.toLowerCase().includes(selectedLocation.toLowerCase());
    const matchesPrice =
      selectedPriceRange === "Any price" ||
      (selectedPriceRange === "Under Rs. 500/day" && item.dailyPrice < 500) ||
      (selectedPriceRange === "Rs. 500 - Rs. 1,000/day" &&
        item.dailyPrice >= 500 &&
        item.dailyPrice <= 1000) ||
      (selectedPriceRange === "Over Rs. 1,000/day" && item.dailyPrice > 1000);

    return matchesSearch && matchesCategory && matchesLocation && matchesPrice;
  });

  const sortedItems = [...filteredItems].sort((firstItem, secondItem) => {
    if (sortOption === "Price low to high") {
      return firstItem.dailyPrice - secondItem.dailyPrice;
    }

    if (sortOption === "Price high to low") {
      return secondItem.dailyPrice - firstItem.dailyPrice;
    }

    if (sortOption === "Highest rated") {
      return secondItem.ratingValue - firstItem.ratingValue;
    }

    return (
      new Date(secondItem.createdAt).getTime() -
      new Date(firstItem.createdAt).getTime()
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              LendLoop marketplace
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Browse Items
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">
              Find trusted clothes, gadgets, and vehicles near you.
            </p>
          </div>
          <p className="rounded-md bg-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-800">
            Showing {sortedItems.length} items
          </p>
        </div>

        {sourceMessage ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-600 shadow-sm">
            {sourceMessage}
          </div>
        ) : null}

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <label className="block text-sm font-semibold text-slate-700 lg:col-span-2">
              Search
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-emerald-700"
                placeholder="Search title, description, or location"
              />
            </label>

            <label className="block text-sm font-semibold text-slate-700">
              Sort by
              <select
                value={sortOption}
                onChange={(event) => setSortOption(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-emerald-700"
              >
                {sortOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>

            <div className="lg:col-span-4">
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Category
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-md border px-4 py-2 text-sm font-semibold ${
                      selectedCategory === category
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-700 hover:text-emerald-700"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-sm font-semibold text-slate-700">
              Location
              <select
                value={selectedLocation}
                onChange={(event) => setSelectedLocation(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-emerald-700"
              >
                {locations.map((location) => (
                  <option key={location}>{location}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-slate-700">
              Price range
              <select
                value={selectedPriceRange}
                onChange={(event) => setSelectedPriceRange(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-emerald-700"
              >
                {priceRanges.map((priceRange) => (
                  <option key={priceRange}>{priceRange}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {isLoading ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Loading approved items...
            </p>
          </div>
        ) : sortedItems.length > 0 ? (
          <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedItems.map((item) => (
              <article
                key={`${item.id}-${item.title}`}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-36 overflow-hidden rounded-lg bg-slate-100">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-500">
                      Image placeholder
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        {item.category}
                      </p>
                      <h2 className="mt-1 text-lg font-bold leading-6 text-slate-950">
                        {item.title}
                      </h2>
                    </div>
                    <span className="rounded-md bg-amber-100 px-2 py-1 text-sm font-bold text-amber-800">
                      {item.rating}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    {item.location}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-md bg-slate-50 p-3">
                      <p className="text-slate-500">Daily price</p>
                      <p className="font-bold text-emerald-700">
                        {item.price}
                      </p>
                    </div>
                    <div className="rounded-md bg-slate-50 p-3">
                      <p className="text-slate-500">Deposit</p>
                      <p className="font-bold text-slate-950">
                        {item.deposit}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    Condition:{" "}
                    <span className="font-semibold text-slate-950">
                      {item.condition}
                    </span>
                  </p>

                  <a
                    href={`/items/${item.id}`}
                    className="mt-5 rounded-md bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    View Details
                  </a>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              No items found. Try changing your search or filters.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
