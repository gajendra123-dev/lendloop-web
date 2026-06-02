"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type Profile = {
  full_name: string | null;
  role: string | null;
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

function StableGuestHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white">
            LL
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-950">
            LendLoop
          </span>
        </a>

        <nav className="flex flex-wrap items-center justify-end gap-3 text-sm font-semibold text-slate-700 sm:gap-6">
          <a href="/browse" className="hover:text-emerald-700">
            Browse
          </a>
          <a href="/login" className="hover:text-emerald-700">
            Login
          </a>
          <a
            href="/signup"
            className="rounded-md bg-emerald-700 px-3 py-2 text-white hover:bg-emerald-800 sm:px-4"
          >
            Sign Up
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const isBrowse = pathname === "/browse";
  const isLogin = pathname === "/login";
  const dashboardHref = getDashboardHref(profile?.role);
  const displayName = profile?.full_name || user?.email || "there";

  useEffect(() => {
    let isActive = true;
    setMounted(true);

    async function loadProfile(userToLoad: User) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name,role")
        .eq("id", userToLoad.id)
        .maybeSingle();

      if (isActive) {
        setProfile(profileData);
      }
    }

    async function loadUnreadCount(userToLoad: User) {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userToLoad.id)
        .eq("is_read", false);

      if (isActive) {
        setUnreadCount(count || 0);
      }
    }

    async function loadAuthState() {
      const { data } = await supabase.auth.getUser();
      if (!isActive) {
        return;
      }

      setUser(data.user);

      if (data.user) {
        await loadProfile(data.user);
        await loadUnreadCount(data.user);
      } else {
        setProfile(null);
        setUnreadCount(0);
      }

      if (isActive) {
        setLoading(false);
      }
    }

    loadAuthState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);

      if (nextUser) {
        loadProfile(nextUser);
        loadUnreadCount(nextUser);
      } else {
        setProfile(null);
        setUnreadCount(0);
      }

      setLoading(false);
    });

    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setUnreadCount(0);
    router.push("/login");
    router.refresh();
  }

  function GuestNav() {
    return (
      <>
        <a
          href="/login"
          className={isLogin ? "text-emerald-700" : "hover:text-emerald-700"}
        >
          Login
        </a>
        <a
          href="/signup"
          className="rounded-md bg-emerald-700 px-3 py-2 text-white hover:bg-emerald-800 sm:px-4"
        >
          Sign Up
        </a>
      </>
    );
  }

  if (!mounted) {
    return <StableGuestHeader />;
  }

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white">
            LL
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-950">
            LendLoop
          </span>
        </a>

        <nav className="flex flex-wrap items-center justify-end gap-3 text-sm font-semibold text-slate-700 sm:gap-6">
          <a
            href="/browse"
            className={isBrowse ? "text-emerald-700" : "hover:text-emerald-700"}
          >
            Browse
          </a>

          {loading ? (
            <GuestNav />
          ) : user ? (
            <>
              <a href={dashboardHref} className="hover:text-emerald-700">
                Dashboard
              </a>
              <a href="/profile" className="hover:text-emerald-700">
                Profile
              </a>
              <a
                href="/notifications"
                className="inline-flex items-center gap-2 hover:text-emerald-700"
              >
                Notifications
                {unreadCount > 0 ? (
                  <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs font-bold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </a>
              <span className="max-w-40 truncate text-slate-600">
                Hi, {displayName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md bg-emerald-700 px-3 py-2 text-white hover:bg-emerald-800 sm:px-4"
              >
                Logout
              </button>
            </>
          ) : (
            <GuestNav />
          )}
        </nav>
      </div>
    </header>
  );
}
