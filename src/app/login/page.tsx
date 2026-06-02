"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../components/Header";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setMounted(true);
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message);
      setIsLoading(false);
      return;
    }

    const userId = data.user?.id;
    let role = "borrower";

    if (userId) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .single();

      if (profileError) {
        setErrorMessage(
          "Login worked, but we could not load your dashboard role yet.",
        );
        setIsLoading(false);
        return;
      }

      role = profile?.role || "borrower";
    }

    setIsLoggedIn(true);
    setSuccessMessage("Login successful. Redirecting to your dashboard...");

    const destination =
      role === "lender" ? "/lender-dashboard" : "/borrower-dashboard";

    setTimeout(() => {
      router.push(destination);
    }, 800);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setSuccessMessage("Logged out successfully.");
    setErrorMessage("");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-16">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Welcome back
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Log in to manage your rentals
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Continue browsing trusted items, tracking borrow requests, and
            managing local handoffs across Nepal.
          </p>
          <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900">
            Supabase Auth is connected for login. Payments are not connected
            yet.
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-slate-950">
            Login to LendLoop
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with your LendLoop email and password.
          </p>

          {errorMessage ? (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {errorMessage}
            </div>
          ) : null}

          {successMessage ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              {successMessage}
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="mt-6 space-y-5">
            <label className="block text-sm font-semibold text-slate-700">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              />
            </label>

            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          {mounted && isLoggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 w-full rounded-md border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:border-red-500 hover:text-red-600"
            >
              Logout
            </button>
          ) : null}

          <p className="mt-6 text-center text-sm text-slate-600">
            New to LendLoop?{" "}
            <a href="/signup" className="font-semibold text-emerald-700">
              Create an account
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
