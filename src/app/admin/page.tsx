"use client";

import { Header } from "../../components/Header";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createNotification } from "../../lib/notifications";
import { canAccessAdmin } from "../../lib/roles";
import { supabase } from "../../lib/supabase";

type ReviewStatus = "Pending" | "Approved" | "Rejected";
type DisputeStatus = "Open" | "Resolved";

type PendingProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  location: string | null;
  kyc_status: string | null;
};

type PendingItem = {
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
  ownership_document_url: string | null;
  status: string | null;
};

type PaymentRecord = {
  id: string;
  booking_id: string | null;
  user_id: string | null;
  amount: number | null;
  payment_type: string | null;
  payment_method: string | null;
  status: string | null;
  created_at: string | null;
};

const initialDisputes = [
  {
    id: 1,
    title: "Late return deposit question",
    borrower: "Nisha Maharjan",
    lender: "Aarav Photo Studio",
    item: "Canon DSLR camera kit",
    status: "Open" as DisputeStatus,
  },
  {
    id: 2,
    title: "Scratch reported after scooter rental",
    borrower: "Suman Karki",
    lender: "Pokhara Green Rides",
    item: "Electric scooter",
    status: "Open" as DisputeStatus,
  },
];

function statusBadgeClasses(status: ReviewStatus | DisputeStatus) {
  if (status === "Approved" || status === "Resolved") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (status === "Rejected") {
    return "bg-red-100 text-red-700";
  }

  return "bg-amber-100 text-amber-800";
}

function databaseStatusBadgeClasses(status: string | null) {
  if (status === "approved" || status === "verified") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (status === "rejected") {
    return "bg-red-100 text-red-700";
  }

  return "bg-amber-100 text-amber-800";
}

function formatRupees(value: number | null) {
  return `Rs. ${(value || 0).toLocaleString("en-NP")}`;
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [pendingProfiles, setPendingProfiles] = useState<PendingProfile[]>([]);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([]);
  const [disputes, setDisputes] = useState(initialDisputes);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingKyc, setIsLoadingKyc] = useState(true);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);
  const [kycMessage, setKycMessage] = useState("");
  const [kycError, setKycError] = useState("");
  const [itemMessage, setItemMessage] = useState("");
  const [itemError, setItemError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const pendingKyc = pendingProfiles.length;
  const openDisputes = disputes.filter(
    (dispute) => dispute.status === "Open",
  ).length;

  const summaryCards = [
    { label: "Pending KYC reviews", value: String(pendingKyc) },
    { label: "Pending item approvals", value: String(pendingItems.length) },
    { label: "Active bookings", value: "14" },
    { label: "Open disputes", value: String(openDisputes) },
    { label: "Total platform earnings", value: "Rs. 42,800" },
  ];

  function resolveDispute(id: number) {
    setDisputes((currentDisputes) =>
      currentDisputes.map((dispute) =>
        dispute.id === id ? { ...dispute, status: "Resolved" } : dispute,
      ),
    );
  }

  async function fetchPendingItems() {
    setIsLoadingItems(true);
    setItemError("");

    const { data, error } = await supabase
      .from("items")
      .select(
        "id,owner_id,title,category,location,daily_price,deposit,condition,description,photo_url,ownership_document_url,status",
      )
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setItemError(error.message);
      setPendingItems([]);
      setIsLoadingItems(false);
      return;
    }

    setPendingItems(data || []);
    setIsLoadingItems(false);
  }

  async function fetchPendingProfiles() {
    setIsLoadingKyc(true);
    setKycError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id,full_name,phone,role,location,kyc_status")
      .eq("kyc_status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setKycError("We could not load pending user verifications. Please try again.");
      setPendingProfiles([]);
      setIsLoadingKyc(false);
      return;
    }

    setPendingProfiles(data || []);
    setIsLoadingKyc(false);
  }

  async function fetchPaymentRecords() {
    setIsLoadingPayments(true);
    setPaymentError("");

    const { data, error } = await supabase
      .from("payment_records")
      .select(
        "id,booking_id,user_id,amount,payment_type,payment_method,status,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      setPaymentError(error.message);
      setPaymentRecords([]);
      setIsLoadingPayments(false);
      return;
    }

    setPaymentRecords(data || []);
    setIsLoadingPayments(false);
  }

  async function updateKycStatus(id: string, status: "verified" | "rejected") {
    setKycMessage("");
    setKycError("");

    const timestampField =
      status === "verified" ? "verified_at" : "rejected_at";

    const { error } = await supabase
      .from("profiles")
      .update({
        kyc_status: status,
        [timestampField]: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setKycError("We could not update this user verification. Please try again.");
      return;
    }

    const notificationError = await createNotification({
      userId: id,
      title:
        status === "verified"
          ? "KYC approved"
          : "KYC rejected",
      message:
        status === "verified"
          ? "Your LendLoop account verification has been approved."
          : "Your LendLoop account verification was rejected. Please contact support or submit correct details.",
      type: "kyc",
    });

    if (notificationError) {
      setKycError(notificationError.message);
      return;
    }

    setPendingProfiles((profiles) =>
      profiles.filter((profile) => profile.id !== id),
    );
    setKycMessage(
      status === "verified"
        ? "User verification approved successfully."
        : "User verification rejected successfully.",
    );
  }

  async function updateItemStatus(id: string, status: "approved" | "rejected") {
    setItemMessage("");
    setItemError("");
    const itemForNotification = pendingItems.find((item) => item.id === id);

    const { error } = await supabase
      .from("items")
      .update({ status })
      .eq("id", id);

    if (error) {
      setItemError(error.message);
      return;
    }

    const notificationError = await createNotification({
      userId: itemForNotification?.owner_id || "",
      title:
        status === "approved"
          ? "Item approved"
          : "Item rejected",
      message:
        status === "approved"
          ? `${itemForNotification?.title || "Your item"} has been approved and can appear in Browse.`
          : `${itemForNotification?.title || "Your item"} was rejected by admin.`,
      type: "item",
    });

    if (notificationError) {
      setItemError(notificationError.message);
      return;
    }

    setPendingItems((items) => items.filter((item) => item.id !== id));
    setItemMessage(
      status === "approved"
        ? "Listing approved successfully."
        : "Listing rejected successfully.",
    );
  }

  useEffect(() => {
    async function checkAdminAccess() {
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (!canAccessAdmin(profile?.role)) {
        setIsAdmin(false);
        setIsCheckingAccess(false);
        setIsLoadingKyc(false);
        setIsLoadingItems(false);
        setIsLoadingPayments(false);
        return;
      }

      setIsAdmin(true);
      setIsCheckingAccess(false);
      fetchPendingProfiles();
      fetchPendingItems();
      fetchPaymentRecords();
    }

    checkAdminAccess();
  }, [router]);

  if (isCheckingAccess) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-950">
        <Header />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Checking access...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-950">
        <Header />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              Access denied. You do not have permission to view this page.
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
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Platform operations
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Review users, listings, bookings, and disputes.
          </p>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {summaryCards.map((card) => (
            <article
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-500">
                {card.label}
              </p>
              <p className="mt-3 text-2xl font-bold text-slate-950">
                {card.value}
              </p>
            </article>
          ))}
        </section>

        <div className="mt-8 grid gap-8 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              KYC Review
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              User verification queue
            </h2>

            <div className="mt-5 grid gap-4">
              {kycMessage ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                  {kycMessage}
                </div>
              ) : null}

              {kycError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {kycError}
                </div>
              ) : null}

              {isLoadingKyc ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  Loading pending user verifications...
                </div>
              ) : null}

              {!isLoadingKyc && pendingProfiles.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  No pending user verifications.
                </div>
              ) : null}

              {!isLoadingKyc
                ? pendingProfiles.map((profile) => (
                    <article
                      key={profile.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div>
                          <h3 className="text-lg font-bold text-slate-950">
                            {profile.full_name || "Unnamed user"}
                          </h3>
                          <p className="mt-2 text-sm text-slate-600">
                            Phone: {profile.phone || "Not provided"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Role: {profile.role || "Not set"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Location: {profile.location || "Not set"}
                          </p>
                          <p
                            className={`mt-3 inline-flex rounded-md px-3 py-1 text-sm font-semibold ${databaseStatusBadgeClasses(
                              profile.kyc_status,
                            )}`}
                          >
                            {profile.kyc_status || "pending"}
                          </p>
                        </div>

                      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                        <button
                          type="button"
                          onClick={() => updateKycStatus(profile.id, "verified")}
                          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateKycStatus(profile.id, "rejected")}
                          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-red-500 hover:text-red-600"
                        >
                          Reject
                        </button>
                      </div>
                      </div>
                    </article>
                  ))
                : null}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Item Approval
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              Listing approval queue
            </h2>

            <div className="mt-5 grid gap-4">
              {itemMessage ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                  {itemMessage}
                </div>
              ) : null}

              {itemError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {itemError}
                </div>
              ) : null}

              {isLoadingItems ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  Loading pending items...
                </div>
              ) : null}

              {!isLoadingItems && pendingItems.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  No pending items for review.
                </div>
              ) : null}

              {!isLoadingItems
                ? pendingItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div>
                          <div className="mb-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
                            {item.photo_url ? (
                              <img
                                src={item.photo_url}
                                alt={item.title || "Uploaded item photo"}
                                className="h-44 w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-44 items-center justify-center text-sm font-semibold text-slate-500">
                                No file uploaded
                              </div>
                            )}
                          </div>

                          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                            {item.category || "Item"}
                          </p>
                          <h3 className="mt-1 text-lg font-bold text-slate-950">
                            {item.title || "Untitled item"}
                          </h3>
                          <p className="mt-2 text-sm text-slate-600">
                            Owner: {item.owner_id || "Unknown owner"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Location: {item.location || "Not set"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Daily price: {formatRupees(item.daily_price)}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Deposit: {formatRupees(item.deposit)}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Condition: {item.condition || "Not set"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Description: {item.description || "Not provided"}
                          </p>
                          <div className="mt-3">
                            {item.ownership_document_url ? (
                              <a
                                href={item.ownership_document_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex rounded-md border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-700 hover:border-emerald-700"
                              >
                                View ownership proof
                              </a>
                            ) : (
                              <p className="inline-flex rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-500">
                                No file uploaded
                              </p>
                            )}
                          </div>
                          <p
                            className={`mt-3 inline-flex rounded-md px-3 py-1 text-sm font-semibold ${databaseStatusBadgeClasses(
                              item.status,
                            )}`}
                          >
                            {item.status || "pending"}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, "approved")}
                            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                          >
                            Approve Listing
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, "rejected")}
                            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-red-500 hover:text-red-600"
                          >
                            Reject Listing
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                : null}
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Payment Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Recent mock payments
          </h2>

          <div className="mt-5 grid gap-4">
            {paymentError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                {paymentError}
              </div>
            ) : null}

            {isLoadingPayments ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                Loading payment records...
              </div>
            ) : null}

            {!isLoadingPayments && paymentRecords.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                No payment records yet.
              </div>
            ) : null}

            {paymentRecords.map((record) => (
              <article
                key={record.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                  <p className="break-all text-slate-600">
                    Booking ID:{" "}
                    <span className="font-semibold text-slate-950">
                      {record.booking_id || "Not set"}
                    </span>
                  </p>
                  <p className="break-all text-slate-600">
                    User ID:{" "}
                    <span className="font-semibold text-slate-950">
                      {record.user_id || "Not set"}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Amount:{" "}
                    <span className="font-semibold text-slate-950">
                      {formatRupees(record.amount)}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Type:{" "}
                    <span className="font-semibold text-slate-950">
                      {record.payment_type || "Not set"}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Method:{" "}
                    <span className="font-semibold text-slate-950">
                      {record.payment_method || "mock"}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Status:{" "}
                    <span className="font-semibold text-slate-950">
                      {record.status || "completed"}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Created:{" "}
                    <span className="font-semibold text-slate-950">
                      {formatDate(record.created_at)}
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Disputes
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Open marketplace issues
          </h2>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {disputes.map((dispute) => (
              <article
                key={dispute.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-950">
                      {dispute.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">
                      Borrower: {dispute.borrower}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Lender: {dispute.lender}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Item: {dispute.item}
                    </p>
                    <p
                      className={`mt-3 inline-flex rounded-md px-3 py-1 text-sm font-semibold ${statusBadgeClasses(
                        dispute.status,
                      )}`}
                    >
                      {dispute.status}
                    </p>
                  </div>

                  {dispute.status === "Open" ? (
                    <button
                      type="button"
                      onClick={() => resolveDispute(dispute.id)}
                      className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Resolve
                    </button>
                  ) : (
                    <p className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-500">
                      Resolved
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
