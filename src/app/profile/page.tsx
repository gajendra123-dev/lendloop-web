"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { Header } from "../../components/Header";
import { supabase } from "../../lib/supabase";

type Profile = {
  full_name: string | null;
  phone: string | null;
  role: string | null;
  location: string | null;
  kyc_status: string | null;
  rating: number | null;
  created_at: string | null;
};

type Review = {
  id: string;
  rating: number | null;
  comment: string | null;
  created_at: string | null;
};

const emptyEditForm = {
  fullName: "",
  phone: "",
  location: "",
  role: "borrower",
};

function getDashboardHref(role?: string | null) {
  const normalizedRole = role?.trim().toLowerCase();

  if (normalizedRole === "admin") {
    return "/admin";
  }

  if (normalizedRole === "lender") {
    return "/lender-dashboard";
  }

  return "/borrower-dashboard";
}

function kycBadgeClasses(status?: string | null) {
  const normalizedStatus = status?.trim().toLowerCase();

  if (normalizedStatus === "verified") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (normalizedStatus === "rejected") {
    return "bg-red-100 text-red-700";
  }

  return "bg-amber-100 text-amber-800";
}

function formatDate(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

function DetailCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}

function getAverageRating(reviews: Review[], fallbackRating?: number | null) {
  if (reviews.length === 0) {
    return fallbackRating ?? 0;
  }

  const total = reviews.reduce(
    (sum, review) => sum + Number(review.rating || 0),
    0,
  );

  return Number((total / reviews.length).toFixed(2));
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadProfile() {
    setIsLoading(true);
    setErrorMessage("");

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setUser(null);
      setProfile(null);
      setReviews([]);
      setEditForm(emptyEditForm);
      setIsLoading(false);
      router.push("/login");
      return;
    }

    setUser(userData.user);

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("full_name,phone,role,location,kyc_status,rating,created_at")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (profileError) {
      setErrorMessage("We could not load your profile. Please try again.");
      setProfile(null);
      setIsLoading(false);
      return;
    }

    setProfile(profileData);

    const { data: reviewRows, error: reviewsError } = await supabase
      .from("reviews")
      .select("id,rating,comment,created_at")
      .eq("reviewee_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (reviewsError) {
      setErrorMessage(reviewsError.message);
      setReviews([]);
    } else {
      const receivedReviews = reviewRows || [];
      setReviews(receivedReviews);

      if (receivedReviews.length > 0) {
        const averageRating = getAverageRating(
          receivedReviews,
          profileData?.rating,
        );

        if (averageRating !== profileData?.rating) {
          await supabase
            .from("profiles")
            .update({ rating: averageRating })
            .eq("id", userData.user.id);
        }
      }
    }

    setEditForm({
      fullName: profileData?.full_name || "",
      phone: profileData?.phone || "",
      location: profileData?.location || "",
      role: profileData?.role || "borrower",
    });
    setIsLoading(false);
  }

  useEffect(() => {
    loadProfile();
  }, [router]);

  function startEditing() {
    setSuccessMessage("");
    setErrorMessage("");
    setEditForm({
      fullName: profile?.full_name || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
      role: profile?.role || "borrower",
    });
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditForm({
      fullName: profile?.full_name || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
      role: profile?.role || "borrower",
    });
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      setErrorMessage("Please login to update your profile.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editForm.fullName,
        phone: editForm.phone,
        location: editForm.location,
        role: editForm.role,
      })
      .eq("id", user.id);

    if (error) {
      setErrorMessage(error.message);
      setIsSaving(false);
      return;
    }

    await loadProfile();
    setIsEditing(false);
    setSuccessMessage("Profile updated successfully.");
    setIsSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setReviews([]);
    router.push("/login");
    router.refresh();
  }

  const dashboardHref = getDashboardHref(profile?.role);
  const kycStatus = profile?.kyc_status || "pending";
  const averageRating = getAverageRating(reviews, profile?.rating);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Account
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Profile
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            View your LendLoop account details and verification status.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Checking access...
            </p>
          </div>
        ) : null}

        {!isLoading && !user ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Please login to view your profile.
            </p>
            <a
              href="/login"
              className="mt-4 inline-flex rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800"
            >
              Go to login
            </a>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-800">
            {successMessage}
          </div>
        ) : null}

        {!isLoading && user ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.45fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950">
                    {profile?.full_name || "LendLoop user"}
                  </h2>
                  <p className="mt-1 break-all text-sm text-slate-600">
                    {user.email || "Email not available"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex w-fit rounded-md px-3 py-1 text-sm font-semibold ${kycBadgeClasses(
                      kycStatus,
                    )}`}
                  >
                    {kycStatus}
                  </span>
                  <button
                    type="button"
                    onClick={startEditing}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-700"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>

              {isEditing ? (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-6 grid gap-5 md:grid-cols-2"
                >
                  <label className="block text-sm font-semibold text-slate-700">
                    Full name
                    <input
                      value={editForm.fullName}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          fullName: event.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-slate-700">
                    Phone number
                    <input
                      value={editForm.phone}
                      onChange={(event) =>
                        setEditForm({ ...editForm, phone: event.target.value })
                      }
                      className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-slate-700">
                    Location
                    <input
                      value={editForm.location}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          location: event.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-slate-700">
                    Role
                    <select
                      value={editForm.role}
                      onChange={(event) =>
                        setEditForm({ ...editForm, role: event.target.value })
                      }
                      className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 outline-none focus:border-emerald-700"
                    >
                      <option value="borrower">Borrower</option>
                      <option value="lender">Lender</option>
                      <option value="both">Both</option>
                    </select>
                  </label>

                  <div className="flex flex-col gap-3 md:col-span-2 sm:flex-row">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {isSaving ? "Saving..." : "Save Profile"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={isSaving}
                      className="rounded-md border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:border-slate-500 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <DetailCard
                    label="Full name"
                    value={profile?.full_name || "Not set"}
                  />
                  <DetailCard label="Email" value={user.email || "Not set"} />
                  <DetailCard
                    label="Phone number"
                    value={profile?.phone || "Not set"}
                  />
                  <DetailCard label="Role" value={profile?.role || "Not set"} />
                  <DetailCard
                    label="Location"
                    value={profile?.location || "Not set"}
                  />
                  <DetailCard label="KYC status" value={kycStatus} />
                  <DetailCard
                    label="Rating"
                    value={`${averageRating}`}
                  />
                  <DetailCard
                    label="Created date"
                    value={formatDate(profile?.created_at)}
                  />
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Reviews
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">
                Received reviews
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Average rating:{" "}
                <span className="font-bold text-slate-950">
                  {averageRating}
                </span>
              </p>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {reviews.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No reviews yet.
                  </div>
                ) : null}

                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-sm font-semibold text-emerald-700">
                      Rating: {review.rating || 0}/5
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {review.comment || "No comment added."}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      {formatDate(review.created_at)}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                Quick actions
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">
                Manage account
              </h2>
              <div className="mt-5 grid gap-3">
                <a
                  href={dashboardHref}
                  className="rounded-md bg-emerald-700 px-5 py-3 text-center font-semibold text-white hover:bg-emerald-800"
                >
                  Go to dashboard
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:border-red-500 hover:text-red-600"
                >
                  Logout
                </button>
              </div>
            </aside>
          </div>
        ) : null}
      </section>
    </main>
  );
}
