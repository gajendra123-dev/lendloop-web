"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../components/Header";
import { supabase } from "../../lib/supabase";

type Notification = {
  id: string;
  title: string | null;
  message: string | null;
  type: string | null;
  is_read: boolean | null;
  created_at: string | null;
};

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function typeBadgeClasses(type: string | null) {
  if (type === "payment" || type === "review") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (type === "return" || type === "booking") {
    return "bg-sky-100 text-sky-800";
  }

  if (type === "kyc" || type === "item") {
    return "bg-amber-100 text-amber-800";
  }

  return "bg-slate-100 text-slate-700";
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadNotifications() {
    setIsLoading(true);
    setErrorMessage("");

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setCurrentUserId("");
      setNotifications([]);
      setIsLoading(false);
      router.push("/login");
      return;
    }

    setCurrentUserId(userData.user.id);

    const { data, error } = await supabase
      .from("notifications")
      .select("id,title,message,type,is_read,created_at")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
      setNotifications([]);
      setIsLoading(false);
      return;
    }

    setNotifications(data || []);
    setIsLoading(false);
  }

  useEffect(() => {
    loadNotifications();
  }, [router]);

  async function markAsRead(id: string) {
    setSuccessMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification,
      ),
    );
    setSuccessMessage("Notification marked as read.");
  }

  async function markAllAsRead() {
    setSuccessMessage("");
    setErrorMessage("");

    if (!currentUserId) {
      setErrorMessage("Please login to manage notifications.");
      return;
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", currentUserId)
      .eq("is_read", false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) => ({
        ...notification,
        is_read: true,
      })),
    );
    setSuccessMessage("All notifications marked as read.");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Activity
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Notifications
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">
              Track updates about your account, items, bookings, payments, and
              returns.
            </p>
          </div>
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={!currentUserId || notifications.length === 0}
            className="rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Mark All as Read
          </button>
        </div>

        {isLoading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Checking access...
            </p>
          </div>
        ) : null}

        {!isLoading && !currentUserId ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Please login to view notifications.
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

        {!isLoading && currentUserId && notifications.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              No notifications yet.
            </p>
          </div>
        ) : null}

        <section className="mt-8 grid gap-4">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-3 py-1 text-sm font-semibold ${typeBadgeClasses(
                        notification.type,
                      )}`}
                    >
                      {notification.type || "activity"}
                    </span>
                    <span
                      className={`rounded-md px-3 py-1 text-sm font-semibold ${
                        notification.is_read
                          ? "bg-slate-100 text-slate-600"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {notification.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-slate-950">
                    {notification.title || "Notification"}
                  </h2>
                  <p className="mt-2 leading-6 text-slate-700">
                    {notification.message || "No message added."}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-slate-500">
                    {formatDate(notification.created_at)}
                  </p>
                </div>

                {!notification.is_read ? (
                  <button
                    type="button"
                    onClick={() => markAsRead(notification.id)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-700"
                  >
                    Mark as Read
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
