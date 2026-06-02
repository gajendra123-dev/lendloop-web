"use client";

import { FormEvent, useEffect, useState } from "react";
import { createNotification } from "../lib/notifications";
import { supabase } from "../lib/supabase";

const bookingTrustNotes = [
  "Payment will be held safely by LendLoop",
  "Security deposit is refundable after safe return",
  "Lender must approve before booking is confirmed",
  "Final payment integration will be added later",
];

function parseRupees(value: string) {
  return Number(value.replace(/[^0-9]/g, ""));
}

function formatRupees(value: number) {
  return `Rs. ${Math.round(value).toLocaleString("en-NP")}`;
}

function getRentalDays(startDate: string, endDate: string) {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const days = Math.ceil((end.getTime() - start.getTime()) / millisecondsPerDay);

  return days > 0 ? days : 0;
}

function getKycMessage(status: string | null, isLoggedIn: boolean) {
  const normalizedStatus = status?.trim().toLowerCase();

  if (!isLoggedIn) {
    return "Please login first.";
  }

  if (normalizedStatus === "verified") {
    return "";
  }

  if (normalizedStatus === "pending") {
    return "Your verification is pending admin review.";
  }

  if (normalizedStatus === "rejected") {
    return "Your verification was rejected. Please contact support or submit correct details.";
  }

  return "Your account must be verified before requesting to borrow an item.";
}

type BookingRequestFormProps = {
  itemId: string;
  dailyPriceLabel: string;
  depositLabel: string;
};

export function BookingRequestForm({
  itemId,
  dailyPriceLabel,
  depositLabel,
}: BookingRequestFormProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [borrowerNote, setBorrowerNote] = useState("");
  const [handoffOption, setHandoffOption] = useState("Pickup from lender");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [kycStatus, setKycStatus] = useState<string | null>(null);
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);

  const dailyPrice = parseRupees(dailyPriceLabel);
  const securityDeposit = parseRupees(depositLabel);
  const rentalDays = getRentalDays(startDate, endDate);
  const rentalCost = dailyPrice * rentalDays;
  const platformFee = rentalCost * 0.1;
  const totalPayable = rentalCost + securityDeposit + platformFee;
  const isVerified = kycStatus?.trim().toLowerCase() === "verified";
  const kycMessage = getKycMessage(kycStatus, isLoggedIn);

  useEffect(() => {
    async function loadProfile() {
      setIsCheckingProfile(true);

      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        setIsLoggedIn(false);
        setKycStatus(null);
        setIsCheckingProfile(false);
        return;
      }

      setIsLoggedIn(true);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("kyc_status")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileError) {
        setErrorMessage("We could not check your verification status. Please try again.");
        setKycStatus(null);
        setIsCheckingProfile(false);
        return;
      }

      setKycStatus(profile?.kyc_status || null);
      setIsCheckingProfile(false);
    }

    loadProfile();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage("");

    if (!startDate) {
      setErrorMessage("Please choose a start date.");
      setIsSubmitting(false);
      return;
    }

    if (!endDate) {
      setErrorMessage("Please choose an end date.");
      setIsSubmitting(false);
      return;
    }

    if (rentalDays <= 0) {
      setErrorMessage("End date must be after start date.");
      setIsSubmitting(false);
      return;
    }

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setErrorMessage("Please login first.");
      setIsSubmitting(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("kyc_status")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (profileError) {
      setErrorMessage("We could not check your verification status. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const currentKycStatus = profile?.kyc_status || null;
    setIsLoggedIn(true);
    setKycStatus(currentKycStatus);

    if (currentKycStatus?.trim().toLowerCase() !== "verified") {
      setErrorMessage(getKycMessage(currentKycStatus, true));
      setIsSubmitting(false);
      return;
    }

    const { data: itemData, error: itemError } = await supabase
      .from("items")
      .select("owner_id,title")
      .eq("id", itemId)
      .maybeSingle();

    if (itemError) {
      setErrorMessage(itemError.message);
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from("bookings").insert({
      item_id: itemId,
      borrower_id: userData.user.id,
      start_date: startDate,
      end_date: endDate,
      borrower_note: borrowerNote,
      pickup_option: handoffOption,
      rental_cost: rentalCost,
      platform_fee: platformFee,
      deposit: securityDeposit,
      total_payable: totalPayable,
      status: "pending",
    });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    const notificationError = await createNotification({
      userId: itemData?.owner_id || "",
      title: "New borrow request",
      message: `A borrower requested ${itemData?.title || "your item"}.`,
      type: "booking",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      setIsSubmitting(false);
      return;
    }

    setErrorMessage("");
    setSuccessMessage(
      "Borrow request submitted successfully. The lender will review your request.",
    );
    setIsSubmitting(false);
  }

  return (
    <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.85fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Borrow request
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">
          Request to borrow this item
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Choose your dates and handoff preference. This is frontend-only mock
          behavior for the MVP.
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

        {isCheckingProfile ? (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
            Checking verification status...
          </div>
        ) : kycMessage ? (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
            <p>{kycMessage}</p>
            {!isLoggedIn ? (
              <a
                href="/login"
                className="mt-2 inline-flex font-bold text-emerald-700 hover:text-emerald-800"
              >
                Go to login
              </a>
            ) : null}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Start date
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            End date
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
            Delivery or pickup option
            <select
              value={handoffOption}
              onChange={(event) => setHandoffOption(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 outline-none focus:border-emerald-700"
            >
              <option>Pickup from lender</option>
              <option>Meet at safe location</option>
              <option>Delivery requested</option>
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
            Borrower note/message
            <textarea
              value={borrowerNote}
              onChange={(event) => setBorrowerNote(event.target.value)}
              className="mt-2 min-h-28 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
              placeholder="Share your purpose, preferred pickup time, or any questions for the lender."
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting || isCheckingProfile || !isVerified}
            className="rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 md:col-span-2"
          >
            {isSubmitting ? "Submitting..." : "Request to Borrow"}
          </button>
        </form>
      </div>

      <aside className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Price summary
          </p>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Daily price</span>
              <span className="font-semibold text-slate-950">
                {dailyPriceLabel}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Number of days</span>
              <span className="font-semibold text-slate-950">{rentalDays}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Rental cost</span>
              <span className="font-semibold text-slate-950">
                {formatRupees(rentalCost)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Security deposit</span>
              <span className="font-semibold text-slate-950">
                {formatRupees(securityDeposit)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Platform fee</span>
              <span className="font-semibold text-slate-950">
                {formatRupees(platformFee)}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex justify-between gap-4 text-lg">
                <span className="font-bold text-slate-950">Total payable</span>
                <span className="font-bold text-emerald-700">
                  {formatRupees(totalPayable)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Booking trust notes
          </p>
          <div className="mt-4 grid gap-3">
            {bookingTrustNotes.map((note) => (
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
    </section>
  );
}
