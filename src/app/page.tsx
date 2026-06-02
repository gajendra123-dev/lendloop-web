import { Header } from "../components/Header";
const categories = [
  {
    name: "Clothes",
    description: "Wedding outfits, jackets, formal wear, and event pieces.",
  },
  {
    name: "Gadgets",
    description: "Cameras, speakers, projectors, tools, and travel tech.",
  },
  {
    name: "Vehicles",
    description: "Scooters, bicycles, and short-term city rides.",
  },
];

const featuredItems = [
  {
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    price: "Rs. 600/day",
    condition: "Like new",
    rating: "4.9",
  },
  {
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    price: "Rs. 850/day",
    condition: "Excellent",
    rating: "4.8",
  },
  {
    title: "Electric scooter",
    category: "Vehicles",
    location: "Lakeside, Pokhara",
    price: "Rs. 1,200/day",
    condition: "Good",
    rating: "4.7",
  },
  {
    title: "Waterproof trekking jacket",
    category: "Clothes",
    location: "Boudha, Kathmandu",
    price: "Rs. 350/day",
    condition: "Very good",
    rating: "4.6",
  },
  {
    title: "Portable mini projector",
    category: "Gadgets",
    location: "New Baneshwor, Kathmandu",
    price: "Rs. 700/day",
    condition: "Excellent",
    rating: "4.9",
  },
  {
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    price: "Rs. 450/day",
    condition: "Good",
    rating: "4.5",
  },
];

const trustItems = [
  "Verified users",
  "Ownership proof",
  "Deposits",
  "Ratings",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:items-center lg:px-8 lg:py-20">
        <div>
          <p className="inline-flex rounded-md bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800">
            Built for borrowing and lending across Nepal
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Borrow what you need. Earn from what you own.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
            Nepal&apos;s peer-to-peer lending marketplace for clothes, gadgets,
            and vehicles.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#featured"
              className="rounded-md bg-emerald-700 px-5 py-3 text-center font-semibold text-white shadow-sm hover:bg-emerald-800"
            >
              Browse Items
            </a>
            <a
              href="#signup"
              className="rounded-md border border-slate-300 bg-white px-5 py-3 text-center font-semibold text-slate-950 shadow-sm hover:border-emerald-700 hover:text-emerald-700"
            >
              List Your Item
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
          <div className="rounded-lg bg-gradient-to-br from-emerald-100 via-white to-amber-100 p-6 sm:p-8">
            <div className="rounded-lg bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Featured rental
              </p>
              <h2 className="mt-3 text-2xl font-bold text-slate-950">
                Canon DSLR camera kit
              </h2>
              <p className="mt-2 text-slate-600">Thamel, Kathmandu</p>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-md bg-slate-50 p-3">
                  <p className="font-bold text-slate-950">Rs. 850</p>
                  <p className="text-xs text-slate-500">per day</p>
                </div>
                <div className="rounded-md bg-slate-50 p-3">
                  <p className="font-bold text-slate-950">4.8</p>
                  <p className="text-xs text-slate-500">rating</p>
                </div>
                <div className="rounded-md bg-slate-50 p-3">
                  <p className="font-bold text-slate-950">Good</p>
                  <p className="text-xs text-slate-500">condition</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="h-28 rounded-lg bg-white/80" />
              <div className="h-28 rounded-lg bg-white/80" />
            </div>
          </div>
        </div>
      </section>

      <section id="browse" className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Popular Categories
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Rent everyday items without buying new
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category.name}
                className="rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-sm"
              >
                <div className="mb-5 h-24 rounded-md bg-white" />
                <h3 className="text-2xl font-bold text-slate-950">
                  {category.name}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {category.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Featured Items
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Available from local lenders
            </h2>
          </div>
          <a href="#browse" className="font-semibold text-emerald-700 hover:text-emerald-800">
            Browse all categories
          </a>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex h-40 items-center justify-center rounded-md bg-slate-100 text-sm font-semibold text-slate-500">
                Image placeholder
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    {item.category}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-950">
                    {item.title}
                  </h3>
                </div>
                <span className="rounded-md bg-amber-100 px-2 py-1 text-sm font-bold text-amber-800">
                  {item.rating}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600">{item.location}</p>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="font-bold text-emerald-700">{item.price}</p>
                  <p className="text-sm text-slate-500">{item.condition}</p>
                </div>
                <button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                  View
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">
              Trust built in
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Designed for safer neighborhood rentals
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trustItems.map((item) => (
              <div
                key={item}
                className="rounded-lg border border-white/10 bg-white/5 p-5"
              >
                <div className="mb-4 h-10 w-10 rounded-md bg-emerald-500" />
                <h3 className="text-lg font-bold">{item}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Clear checks and simple rental signals help borrowers and
                  lenders feel confident before meeting.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-950">LendLoop</p>
          <p>Mock MVP landing page. No backend or payments connected yet.</p>
        </div>
      </footer>
    </main>
  );
}
