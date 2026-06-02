import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Listing } from "@/lib/mock-data";

const navItems = [
  { href: "/browse", label: "Browse" },
  { href: "/dashboard/lender", label: "Lender" },
  { href: "/dashboard/borrower", label: "Borrower" },
  { href: "/login", label: "Login" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-leaf text-white">
            LL
          </span>
          <span className="text-lg">LendLoop</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/70 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-leaf">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-leaf"
        >
          List an item
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-emerald-950/10 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm text-ink/65 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <p className="font-semibold text-ink">LendLoop</p>
          <p className="mt-2 max-w-xl">
            A mock MVP for trusted neighborhood rentals across Nepal. No backend,
            payments, or live bookings are connected yet.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/browse" className="hover:text-leaf">
            Browse listings
          </Link>
          <Link href="/dashboard/admin" className="hover:text-leaf">
            Admin
          </Link>
          <Link href="/signup" className="hover:text-leaf">
            Join
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function ListingImage({
  title,
  tone,
}: {
  title: string;
  tone: string;
}) {
  return (
    <div
      className={`flex aspect-[4/3] items-center justify-center rounded-md bg-gradient-to-br ${tone} p-6`}
    >
      <div className="grid h-24 w-24 place-items-center rounded-md border border-white/70 bg-white/70 text-center text-xs font-semibold uppercase tracking-wide text-ink/60 shadow-soft">
        Image
        <span className="mt-1 block text-[10px] normal-case tracking-normal">
          {title}
        </span>
      </div>
    </div>
  );
}

export function ItemCard({ item }: { item: Listing }) {
  return (
    <article className="rounded-md border border-emerald-950/10 bg-white p-3 shadow-soft">
      <ListingImage title={item.title} tone={item.imageTone} />
      <div className="space-y-3 p-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-leaf">
              {item.category}
            </p>
            <h3 className="mt-1 text-lg font-bold text-ink">{item.title}</h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-mint px-2 py-1 text-sm font-semibold text-leaf">
            <Star className="h-4 w-4 fill-current" />
            {item.rating}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/65">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {item.location}
          </span>
          <span>{item.condition}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="font-bold text-ink">
            Rs. {item.dailyPrice.toLocaleString("en-NP")}
            <span className="text-sm font-medium text-ink/55"> / day</span>
          </p>
          <Link
            href={`/items/${item.id}`}
            className="inline-flex items-center gap-2 rounded-md bg-leaf px-3 py-2 text-sm font-semibold text-white hover:bg-ink"
          >
            View
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TrustStrip() {
  const points = [
    "Verified handoff details",
    "Local lender profiles",
    "Clear deposit expectations",
  ];

  return (
    <div className="grid gap-3 rounded-md border border-emerald-950/10 bg-white p-4 shadow-soft sm:grid-cols-3">
      {points.map((point) => (
        <div key={point} className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="h-5 w-5 text-leaf" />
          {point}
        </div>
      ))}
    </div>
  );
}

export function DashboardCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="rounded-md border border-emerald-950/10 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink/60">{title}</p>
        <LayoutDashboard className="h-5 w-5 text-leaf" />
      </div>
      <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
      {helper ? <p className="mt-1 text-sm text-ink/55">{helper}</p> : null}
    </div>
  );
}

export function StatusList({ items }: { items: string[] }) {
  return (
    <div className="rounded-md border border-emerald-950/10 bg-white p-5 shadow-soft">
      <h2 className="text-xl font-bold text-ink">Today</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item} className="flex gap-3 rounded-md bg-mint/60 p-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-leaf" />
            <p className="text-sm text-ink/75">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthPanel({
  mode,
}: {
  mode: "login" | "signup";
}) {
  const isSignup = mode === "signup";

  return (
    <div className="mx-auto max-w-md rounded-md border border-emerald-950/10 bg-white p-6 shadow-soft">
      <h1 className="text-3xl font-bold text-ink">
        {isSignup ? "Create your LendLoop account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        {isSignup
          ? "Start borrowing or lending useful items around your city."
          : "Continue managing rentals, requests, and local handoffs."}
      </p>
      <form className="mt-6 space-y-4">
        {isSignup ? (
          <label className="block text-sm font-medium text-ink">
            Full name
            <input
              className="mt-2 w-full rounded-md border border-emerald-950/15 px-3 py-2 outline-none focus:border-leaf"
              placeholder="Prakriti Shrestha"
            />
          </label>
        ) : null}
        <label className="block text-sm font-medium text-ink">
          Email
          <input
            type="email"
            className="mt-2 w-full rounded-md border border-emerald-950/15 px-3 py-2 outline-none focus:border-leaf"
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm font-medium text-ink">
          Password
          <input
            type="password"
            className="mt-2 w-full rounded-md border border-emerald-950/15 px-3 py-2 outline-none focus:border-leaf"
            placeholder="********"
          />
        </label>
        {isSignup ? (
          <label className="block text-sm font-medium text-ink">
            City
            <select className="mt-2 w-full rounded-md border border-emerald-950/15 px-3 py-2 outline-none focus:border-leaf">
              <option>Kathmandu</option>
              <option>Lalitpur</option>
              <option>Bhaktapur</option>
              <option>Pokhara</option>
            </select>
          </label>
        ) : null}
        <button
          type="button"
          className="w-full rounded-md bg-leaf px-4 py-3 font-semibold text-white hover:bg-ink"
        >
          {isSignup ? "Create account" : "Login"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink/65">
        {isSignup ? "Already joined?" : "New to LendLoop?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-leaf hover:text-ink"
        >
          {isSignup ? "Login" : "Create account"}
        </Link>
      </p>
    </div>
  );
}
