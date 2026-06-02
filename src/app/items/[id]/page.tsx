"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Header } from "../../../components/Header";
import { BookingRequestForm } from "../../../components/BookingRequestForm";
import { supabase } from "../../../lib/supabase";

type ItemDetail = {
  id: string;
  title: string;
  category: string;
  location: string;
  photoUrl?: string | null;
  dailyPrice: string;
  deposit: string;
  condition: string;
  rating: string;
  ownerName: string;
  ownerRating: string;
  description: string;
  status: string;
  ownerId: string;
};

type DatabaseItem = {
  id: string;
  owner_id: string | null;
  title: string | null;
  category: string | null;
  location: string | null;
  daily_price: number | null;
  deposit: number | null;
  condition: string | null;
  description: string | null;
  photo_url: string | null;
  status: string | null;
};

const mockItems: ItemDetail[] = [
  {
    id: "1",
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    dailyPrice: "Rs. 600/day",
    deposit: "Rs. 2,500",
    condition: "Like new",
    rating: "4.9",
    ownerName: "Sita Boutique",
    ownerRating: "4.8",
    description:
      "A clean, elegant wedding saree for family events, receptions, and photoshoots. The item is checked before every handoff and packed carefully for borrowers.",
    status: "approved",
    ownerId: "mock-owner-1",
  },
  {
    id: "2",
    title: "Waterproof trekking jacket",
    category: "Clothes",
    location: "Boudha, Kathmandu",
    dailyPrice: "Rs. 350/day",
    deposit: "Rs. 1,200",
    condition: "Very good",
    rating: "4.6",
    ownerName: "Himal Gear Share",
    ownerRating: "4.7",
    description:
      "Lightweight waterproof jacket for rainy commutes, weekend hikes, and short treks around Nepal. Freshly cleaned and ready for pickup.",
    status: "approved",
    ownerId: "mock-owner-2",
  },
  {
    id: "3",
    title: "Men's formal daura suruwal",
    category: "Clothes",
    location: "Bhaktapur Durbar Square",
    dailyPrice: "Rs. 500/day",
    deposit: "Rs. 2,000",
    condition: "Excellent",
    rating: "4.8",
    ownerName: "Bhaktapur Heritage Wear",
    ownerRating: "4.9",
    description:
      "Traditional formal daura suruwal suitable for ceremonies, official programs, and cultural gatherings. Includes careful fitting notes.",
    status: "approved",
    ownerId: "mock-owner-3",
  },
  {
    id: "4",
    title: "Party lehenga set",
    category: "Clothes",
    location: "Jawalakhel, Lalitpur",
    dailyPrice: "Rs. 750/day",
    deposit: "Rs. 3,000",
    condition: "Like new",
    rating: "4.7",
    ownerName: "Lalitpur Occasion Closet",
    ownerRating: "4.8",
    description:
      "Bright lehenga set for parties, engagements, and festival events. Cleaned after every rental and stored in protective packaging.",
    status: "approved",
    ownerId: "mock-owner-4",
  },
  {
    id: "5",
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    dailyPrice: "Rs. 850/day",
    deposit: "Rs. 3,000",
    condition: "Excellent",
    rating: "4.8",
    ownerName: "Aarav Photo Studio",
    ownerRating: "4.9",
    description:
      "Beginner-friendly DSLR kit with lens, battery, charger, and carry bag. Useful for events, product photos, and weekend trips.",
    status: "approved",
    ownerId: "mock-owner-5",
  },
  {
    id: "6",
    title: "Portable mini projector",
    category: "Gadgets",
    location: "New Baneshwor, Kathmandu",
    dailyPrice: "Rs. 700/day",
    deposit: "Rs. 2,000",
    condition: "Excellent",
    rating: "4.9",
    ownerName: "LoopTech Rentals",
    ownerRating: "4.8",
    description:
      "Compact projector for presentations, movie nights, and community events. Includes remote, HDMI cable, and simple setup guidance.",
    status: "approved",
    ownerId: "mock-owner-6",
  },
  {
    id: "7",
    title: "Bluetooth party speaker",
    category: "Gadgets",
    location: "Pulchowk, Lalitpur",
    dailyPrice: "Rs. 450/day",
    deposit: "Rs. 1,500",
    condition: "Good",
    rating: "4.5",
    ownerName: "Pulchowk Sound Share",
    ownerRating: "4.6",
    description:
      "Portable speaker for small gatherings, outdoor meetups, and family functions. Battery and charging cable included.",
    status: "approved",
    ownerId: "mock-owner-7",
  },
  {
    id: "8",
    title: "Laptop for presentations",
    category: "Gadgets",
    location: "Maitidevi, Kathmandu",
    dailyPrice: "Rs. 900/day",
    deposit: "Rs. 4,000",
    condition: "Very good",
    rating: "4.7",
    ownerName: "Maitidevi Work Gear",
    ownerRating: "4.7",
    description:
      "Reliable laptop for slides, documents, and short work sessions. Best for meetings, trainings, and temporary office needs.",
    status: "approved",
    ownerId: "mock-owner-8",
  },
  {
    id: "9",
    title: "Electric scooter",
    category: "Vehicles",
    location: "Lakeside, Pokhara",
    dailyPrice: "Rs. 1,200/day",
    deposit: "Rs. 5,000",
    condition: "Good",
    rating: "4.7",
    ownerName: "Pokhara Green Rides",
    ownerRating: "4.8",
    description:
      "Clean electric scooter for short city rides around Pokhara. Comes with helmet, charger, and handoff checklist.",
    status: "approved",
    ownerId: "mock-owner-9",
  },
  {
    id: "10",
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    dailyPrice: "Rs. 450/day",
    deposit: "Rs. 1,500",
    condition: "Good",
    rating: "4.5",
    ownerName: "Cycle Patan",
    ownerRating: "4.6",
    description:
      "Comfortable city bicycle for errands, heritage rides, and easy commutes around Patan. Lock and helmet included.",
    status: "approved",
    ownerId: "mock-owner-10",
  },
  {
    id: "11",
    title: "Mountain bike",
    category: "Vehicles",
    location: "Swayambhu, Kathmandu",
    dailyPrice: "Rs. 650/day",
    deposit: "Rs. 2,500",
    condition: "Very good",
    rating: "4.6",
    ownerName: "Valley Ride Club",
    ownerRating: "4.7",
    description:
      "Sturdy mountain bike for hilly routes and weekend rides. Brakes and tires checked before every rental.",
    status: "approved",
    ownerId: "mock-owner-11",
  },
  {
    id: "12",
    title: "Scooter for city errands",
    category: "Vehicles",
    location: "Bharatpur, Chitwan",
    dailyPrice: "Rs. 1,000/day",
    deposit: "Rs. 4,500",
    condition: "Good",
    rating: "4.4",
    ownerName: "Chitwan City Rentals",
    ownerRating: "4.5",
    description:
      "Simple scooter for daily errands and short visits around Bharatpur. Helmet and pickup notes are shared during handoff.",
    status: "approved",
    ownerId: "mock-owner-12",
  },
];

const trustNotes = [
  "Verified owner",
  "Ownership proof uploaded",
  "Refundable deposit",
  "Two-way rating system",
];

function formatRupees(value: number | null) {
  return `Rs. ${(value || 0).toLocaleString("en-NP")}`;
}

function mapDatabaseItem(item: DatabaseItem): ItemDetail {
  return {
    id: item.id,
    title: item.title || "Untitled item",
    category: item.category || "Item",
    location: item.location || "Location not set",
    photoUrl: item.photo_url,
    dailyPrice: `${formatRupees(item.daily_price)}/day`,
    deposit: formatRupees(item.deposit),
    condition: item.condition || "Good",
    rating: "New",
    ownerName: item.owner_id || "Unknown owner",
    ownerRating: "New",
    description: item.description || "No description added.",
    status: item.status || "pending",
    ownerId: item.owner_id || "Unknown owner",
  };
}

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const routeId = params.id;
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadItem() {
      setIsLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("items")
        .select(
          "id,owner_id,title,category,location,daily_price,deposit,condition,description,photo_url,status",
        )
        .eq("id", routeId)
        .maybeSingle();

      if (error) {
        const fallbackItem = mockItems.find((listing) => listing.id === routeId);

        if (fallbackItem) {
          setItem(fallbackItem);
          setErrorMessage("");
        } else {
          setItem(null);
          setErrorMessage("Item not found.");
        }

        setIsLoading(false);
        return;
      }

      if (data) {
        setItem(mapDatabaseItem(data));
        setIsLoading(false);
        return;
      }

      const fallbackItem = mockItems.find((listing) => listing.id === routeId);
      setItem(fallbackItem || null);
      setErrorMessage(fallbackItem ? "" : "Item not found.");
      setIsLoading(false);
    }

    loadItem();
  }, [routeId]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-950">
        <Header />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Loading item details...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-950">
        <Header />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <a href="/browse" className="text-sm font-semibold text-emerald-700">
            Back to Browse Items
          </a>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              {errorMessage || "Item not found."}
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <a href="/browse" className="text-sm font-semibold text-emerald-700">
          Back to Browse Items
        </a>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="min-h-80 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              {item.photoUrl ? (
                <img
                  src={item.photoUrl}
                  alt={item.title}
                  className="h-full min-h-80 w-full object-cover"
                />
              ) : (
                <div className="flex min-h-80 items-center justify-center text-sm font-semibold text-slate-500">
                  Image placeholder
                </div>
              )}
            </div>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Description
              </p>
              <p className="mt-3 leading-7 text-slate-700">{item.description}</p>
            </section>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Available dates
              </p>
              <div className="mt-4 rounded-lg bg-slate-50 p-4 text-slate-700">
                Calendar placeholder: available dates will appear here.
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                {item.category}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {item.title}
              </h1>
              <p className="mt-3 text-slate-600">{item.location}</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Daily price</p>
                  <p className="mt-1 font-bold text-emerald-700">
                    {item.dailyPrice}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Security deposit</p>
                  <p className="mt-1 font-bold text-slate-950">
                    {item.deposit}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Condition</p>
                  <p className="mt-1 font-bold text-slate-950">
                    {item.condition}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Rating</p>
                  <p className="mt-1 font-bold text-slate-950">
                    {item.rating}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Status</p>
                  <p className="mt-1 font-bold text-slate-950">
                    {item.status}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Owner ID</p>
                  <p className="mt-1 break-all text-sm font-bold text-slate-950">
                    {item.ownerId}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Owner
              </p>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-lg bg-slate-50 p-4">
                <div>
                  <h2 className="break-all text-xl font-bold text-slate-950">
                    {item.ownerName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Owner rating: {item.ownerRating}
                  </p>
                </div>
                <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                  {item.ownerName
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Trust notes
              </p>
              <div className="mt-4 grid gap-3">
                {trustNotes.map((note) => (
                  <div
                    key={note}
                    className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                  >
                    {note}
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>

        <BookingRequestForm
          itemId={item.id}
          dailyPriceLabel={item.dailyPrice}
          depositLabel={item.deposit}
        />
      </section>
    </main>
  );
}
