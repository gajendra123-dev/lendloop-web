"use client";

import { FormEvent, useState } from "react";
import { Header } from "../../components/Header";
import { supabase } from "../../lib/supabase";

const roles = [
  { label: "I want to borrow items", value: "borrower" },
  { label: "I want to lend items", value: "lender" },
  { label: "Both", value: "both" },
];

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("borrower");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (!acceptedTerms) {
      setErrorMessage("Please agree to the terms before creating an account.");
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role,
        },
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setIsLoading(false);
      return;
    }

    const userId = data.user?.id;

    if (!userId) {
      setErrorMessage("Account created, but no user profile was returned.");
      setIsLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      full_name: fullName,
      phone,
      role,
      location: null,
    });

    if (profileError) {
      setErrorMessage(profileError.message);
      setIsLoading(false);
      return;
    }

    setSuccessMessage(
      "Account created successfully. Please check your email if confirmation is required.",
    );
    setFullName("");
    setPhone("");
    setEmail("");
    setPassword("");
    setRole("borrower");
    setAcceptedTerms(false);
    setIsLoading(false);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-16">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Join LendLoop
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Start borrowing and lending in your community
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Create a profile for Nepal&apos;s peer-to-peer marketplace for
            clothes, gadgets, and vehicles. Backend auth is powered by Supabase.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              Local pickup
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              Refundable deposits
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              Two-way ratings
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-slate-950">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Create a real Supabase Auth account. Payments are not connected yet.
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

          <form onSubmit={handleSignup} className="mt-6 space-y-5">
            <label className="block text-sm font-semibold text-slate-700">
              Full name
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Prakriti Shrestha"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              />
            </label>

            <label className="block text-sm font-semibold text-slate-700">
              Phone number
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+977 98XXXXXXXX"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              />
            </label>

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
                placeholder="Create a password"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              />
            </label>

            <label className="block text-sm font-semibold text-slate-700">
              Role
              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-slate-950 outline-none focus:border-emerald-700"
              >
                {roles.map((roleOption) => (
                  <option key={roleOption.value} value={roleOption.value}>
                    {roleOption.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>
                I agree to LendLoop&apos;s terms for responsible borrowing,
                careful handoff, and refundable deposits.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isLoading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-emerald-700">
              Login
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
