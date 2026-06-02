"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../components/Header";
import { createNotification } from "../../lib/notifications";
import { canAccessBorrower } from "../../lib/roles";
import { supabase } from "../../lib/supabase";

type Booking = {
  id: string;
  itemId: string;
  ownerId: string;
  itemTitle: string;
  itemCategory: string;
  startDate: string;
  endDate: string;
  pickupOption: string;
  rentalCost: number;
  platformFee: number;
  deposit: number;
  totalPayable: number;
  status: string;
  paymentStatus: string;
  depositStatus: string;
  mockPaymentReference: string;
};

type DatabaseBooking = {
  id: string;
  item_id: string | null;
  start_date: string | null;
  end_date: string | null;
  pickup_option: string | null;
  rental_cost: number | null;
  platform_fee: number | null;
  deposit: number | null;
  total_payable: number | null;
  status: string | null;
  payment_status: string | null;
  deposit_status: string | null;
  mock_payment_reference: string | null;
};

type DatabaseItem = {
  id: string;
  owner_id: string | null;
  title: string | null;
  category: string | null;
};

const emptyReviewForm = {
  rating: "5",
  comment: "",
};

const recommendedItems = [
  {
    id: 1,
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    price: "Rs. 600/day",
    rating: "4.9",
  },
  {
    id: 5,
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    price: "Rs. 850/day",
    rating: "4.8",
  },
  {
    id: 10,
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    price: "Rs. 450/day",
    rating: "4.5",
  },
];

function formatRupees(value: number) {
  return `Rs. ${value.toLocaleString("en-NP")}`;
}

function statusBadgeClasses(status: string) {
  if (status === "accepted" || status === "completed" || status === "returned") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (status === "declined") {
    return "bg-red-100 text-red-700";
  }

  if (status === "return_requested") {
    return "bg-sky-100 text-sky-800";
  }

  return "bg-amber-100 text-amber-800";
}

function paymentBadgeClasses(status: string) {
  if (status === "paid" || status === "held" || status === "refunded") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (status === "refund_pending") {
    return "bg-sky-100 text-sky-800";
  }

  return "bg-amber-100 text-amber-800";
}

function getMockPaymentReference() {
  return `MOCK-${Math.floor(100000 + Math.random() * 900000)}`;
}

function mapBooking(
  booking: DatabaseBooking,
  itemById: Map<string, DatabaseItem>,
): Booking {
  const itemId = booking.item_id || "";
  const item = itemById.get(itemId);

  return {
    id: booking.id,
    itemId,
    ownerId: item?.owner_id || "",
    itemTitle: item?.title || "Unknown item",
    itemCategory: item?.category || "Item",
    startDate: booking.start_date || "Not set",
    endDate: booking.end_date || "Not set",
    pickupOption: booking.pickup_option || "Not selected",
    rentalCost: booking.rental_cost || 0,
    platformFee: booking.platform_fee || 0,
    deposit: booking.deposit || 0,
    totalPayable: booking.total_payable || 0,
    status: booking.status || "pending",
    paymentStatus: booking.payment_status || "unpaid",
    depositStatus: booking.deposit_status || "not_collected",
    mockPaymentReference: booking.mock_payment_reference || "",
  };
}

function BookingCard({
  booking,
  showReturnButton,
  onReturn,
  onPay,
  reviewedBookingIds,
  activeReviewId,
  reviewForm,
  onOpenReview,
  onCancelReview,
  onReviewFormChange,
  onSubmitReview,
}: {
  booking: Booking;
  showReturnButton?: boolean;
  onReturn?: (id: string) => void;
  onPay?: (booking: Booking) => void;
  reviewedBookingIds?: Set<string>;
  activeReviewId?: string;
  reviewForm?: typeof emptyReviewForm;
  onOpenReview?: (id: string) => void;
  onCancelReview?: () => void;
  onReviewFormChange?: (form: typeof emptyReviewForm) => void;
  onSubmitReview?: (event: FormEvent<HTMLFormElement>, booking: Booking) => void;
}) {
  const hasReviewed = reviewedBookingIds?.has(booking.id);
  const isReviewing = activeReviewId === booking.id;

  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            {booking.itemCategory}
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-950">
            {booking.itemTitle}
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Dates: {booking.startDate} to {booking.endDate}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Pickup option: {booking.pickupOption}
          </p>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Rental cost:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(booking.rentalCost)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Platform fee:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(booking.platformFee)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Deposit:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(booking.deposit)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Total payable:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(booking.totalPayable)}
              </span>
            </p>
          </div>
          <p
            className={`mt-3 inline-flex rounded-md px-3 py-1 text-sm font-semibold ${statusBadgeClasses(
              booking.status,
            )}`}
          >
            {booking.status}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-md px-3 py-1 text-sm font-semibold ${paymentBadgeClasses(
                booking.paymentStatus,
              )}`}
            >
              Payment: {booking.paymentStatus}
            </span>
            <span
              className={`inline-flex rounded-md px-3 py-1 text-sm font-semibold ${paymentBadgeClasses(
                booking.depositStatus,
              )}`}
            >
              Deposit: {booking.depositStatus}
            </span>
          </div>
          {booking.mockPaymentReference ? (
            <p className="mt-2 text-xs font-semibold text-slate-500">
              Payment ref: {booking.mockPaymentReference}
            </p>
          ) : null}
        </div>

        {showReturnButton || booking.paymentStatus === "unpaid" ? (
          <div className="flex flex-col gap-2">
            {booking.status === "accepted" &&
            booking.paymentStatus === "unpaid" ? (
              <button
                type="button"
                onClick={() => onPay?.(booking)}
                className="rounded-md bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Pay Now Mock
              </button>
            ) : null}
            {showReturnButton ? (
              <button
                type="button"
                onClick={() => onReturn?.(booking.id)}
                disabled={booking.status === "return_requested"}
                className="rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Return Item
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {booking.status === "completed" ? (
        <div className="mt-4 border-t border-slate-200 pt-4">
          {hasReviewed ? (
            <p className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-500">
              Review submitted.
            </p>
          ) : isReviewing && reviewForm ? (
            <form
              onSubmit={(event) => onSubmitReview?.(event, booking)}
              className="grid gap-3"
            >
              <label className="block text-sm font-semibold text-slate-700">
                Rating
                <select
                  value={reviewForm.rating}
                  onChange={(event) =>
                    onReviewFormChange?.({
                      ...reviewForm,
                      rating: event.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 outline-none focus:border-emerald-700"
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Comment
                <textarea
                  value={reviewForm.comment}
                  onChange={(event) =>
                    onReviewFormChange?.({
                      ...reviewForm,
                      comment: event.target.value,
                    })
                  }
                  className="mt-2 min-h-24 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="Share your experience with the lender."
                />
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="submit"
                  className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Submit Review
                </button>
                <button
                  type="button"
                  onClick={onCancelReview}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => onOpenReview?.(booking.id)}
              className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Rate Lender
            </button>
          )}
        </div>
      ) : null}
    </article>
  );
}

export default function BorrowerDashboardPage() {
  const router = useRouter();
  const [currentUserId, setCurrentUserId] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviewedBookingIds, setReviewedBookingIds] = useState<Set<string>>(
    new Set(),
  );
  const [activeReviewId, setActiveReviewId] = useState("");
  const [reviewForm, setReviewForm] = useState(emptyReviewForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadBookings() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        setBookings([]);
        setIsLoading(false);
        setIsCheckingAccess(false);
        router.push("/login");
        return;
      }

      setCurrentUserId(userData.user.id);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileError) {
        setErrorMessage(profileError.message);
        setBookings([]);
        setIsLoading(false);
        setIsCheckingAccess(false);
        return;
      }

      if (!canAccessBorrower(profile?.role)) {
        setAccessDenied(true);
        setBookings([]);
        setIsLoading(false);
        setIsCheckingAccess(false);
        return;
      }

      setAccessDenied(false);
      setIsCheckingAccess(false);

      const { data: bookingRows, error: bookingsError } = await supabase
        .from("bookings")
        .select(
          "id,item_id,start_date,end_date,pickup_option,rental_cost,platform_fee,deposit,total_payable,status,payment_status,deposit_status,mock_payment_reference",
        )
        .eq("borrower_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (bookingsError) {
        setErrorMessage(bookingsError.message);
        setBookings([]);
        setIsLoading(false);
        return;
      }

      if (!bookingRows || bookingRows.length === 0) {
        setBookings([]);
        setIsLoading(false);
        return;
      }

      const itemIds = Array.from(
        new Set(
          bookingRows
            .map((booking) => booking.item_id)
            .filter((itemId): itemId is string => Boolean(itemId)),
        ),
      );

      let itemRows: DatabaseItem[] = [];

      if (itemIds.length > 0) {
        const { data: fetchedItems, error: itemsError } = await supabase
          .from("items")
          .select("id,owner_id,title,category")
          .in("id", itemIds);

        if (itemsError) {
          setErrorMessage(
            "We could not load item details for your bookings. Please try again.",
          );
          setBookings([]);
          setIsLoading(false);
          return;
        }

        itemRows = fetchedItems || [];
      }

      const itemById = new Map((itemRows || []).map((item) => [item.id, item]));
      setBookings(bookingRows.map((booking) => mapBooking(booking, itemById)));

      const bookingIds = bookingRows.map((booking) => booking.id);
      const { data: reviewRows, error: reviewsError } = await supabase
        .from("reviews")
        .select("booking_id")
        .eq("reviewer_id", userData.user.id)
        .in("booking_id", bookingIds);

      if (reviewsError) {
        setErrorMessage(reviewsError.message);
      } else {
        setReviewedBookingIds(
          new Set(
            (reviewRows || [])
              .map((review) => review.booking_id)
              .filter((id): id is string => Boolean(id)),
          ),
        );
      }

      setIsLoading(false);
    }

    loadBookings();
  }, [router]);

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending",
  );
  const activeRentals = bookings.filter(
    (booking) => booking.status === "accepted",
  );
  const completedRentals = bookings.filter(
    (booking) =>
      booking.status === "completed" ||
      booking.status === "returned" ||
      booking.status === "return_requested",
  );
  const totalDepositHeld = activeRentals.reduce(
    (total, booking) => total + booking.deposit,
    0,
  );

  const summaryCards = [
    { label: "Active rentals", value: String(activeRentals.length) },
    { label: "Pending requests", value: String(pendingBookings.length) },
    { label: "Completed rentals", value: String(completedRentals.length) },
    { label: "Total deposit held", value: formatRupees(totalDepositHeld) },
  ];

  async function handleReturnItem(id: string) {
    setSuccessMessage("");
    setErrorMessage("");
    const booking = bookings.find((currentBooking) => currentBooking.id === id);

    const { error } = await supabase
      .from("bookings")
      .update({ status: "return_requested" })
      .eq("id", id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const notificationError = await createNotification({
      userId: booking?.ownerId || "",
      title: "Return requested",
      message: `The borrower requested return confirmation for ${booking?.itemTitle || "your item"}.`,
      type: "return",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      return;
    }

    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id ? { ...booking, status: "return_requested" } : booking,
      ),
    );
    setSuccessMessage("Return request submitted.");
  }

  async function handleMockPayment(booking: Booking) {
    setSuccessMessage("");
    setErrorMessage("");

    if (!currentUserId) {
      setErrorMessage("Please login before completing mock payment.");
      return;
    }

    const mockPaymentReference = getMockPaymentReference();
    const paidAt = new Date().toISOString();

    const { error: bookingError } = await supabase
      .from("bookings")
      .update({
        payment_status: "paid",
        deposit_status: "held",
        paid_at: paidAt,
        mock_payment_reference: mockPaymentReference,
      })
      .eq("id", booking.id);

    if (bookingError) {
      setErrorMessage(bookingError.message);
      return;
    }

    const { error: paymentRecordError } = await supabase
      .from("payment_records")
      .insert({
        booking_id: booking.id,
        user_id: currentUserId,
        amount: booking.totalPayable,
        payment_type: "booking_payment_and_deposit",
        payment_method: "mock",
        status: "completed",
      });

    if (paymentRecordError) {
      setErrorMessage(paymentRecordError.message);
      return;
    }

    const notificationError = await createNotification({
      userId: currentUserId,
      title: "Mock payment completed",
      message:
        "Mock payment completed. Payment and deposit are now held by LendLoop.",
      type: "payment",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      return;
    }

    setBookings((currentBookings) =>
      currentBookings.map((currentBooking) =>
        currentBooking.id === booking.id
          ? {
              ...currentBooking,
              paymentStatus: "paid",
              depositStatus: "held",
              mockPaymentReference,
            }
          : currentBooking,
      ),
    );
    setSuccessMessage(
      "Mock payment completed. Payment and deposit are now held by LendLoop.",
    );
  }

  async function updateProfileRating(revieweeId: string) {
    const { data, error } = await supabase
      .from("reviews")
      .select("rating")
      .eq("reviewee_id", revieweeId);

    if (error || !data || data.length === 0) {
      return;
    }

    const averageRating =
      data.reduce((total, review) => total + Number(review.rating || 0), 0) /
      data.length;

    await supabase
      .from("profiles")
      .update({ rating: Number(averageRating.toFixed(2)) })
      .eq("id", revieweeId);
  }

  async function handleSubmitReview(
    event: FormEvent<HTMLFormElement>,
    booking: Booking,
  ) {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!currentUserId) {
      setErrorMessage("Please login before submitting a review.");
      return;
    }

    if (!booking.ownerId) {
      setErrorMessage("Could not find the lender for this booking.");
      return;
    }

    const { data: existingReview, error: duplicateError } = await supabase
      .from("reviews")
      .select("id")
      .eq("booking_id", booking.id)
      .eq("reviewer_id", currentUserId)
      .maybeSingle();

    if (duplicateError) {
      setErrorMessage(duplicateError.message);
      return;
    }

    if (existingReview) {
      setReviewedBookingIds((currentIds) => new Set(currentIds).add(booking.id));
      setActiveReviewId("");
      setSuccessMessage("Review submitted.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      booking_id: booking.id,
      reviewer_id: currentUserId,
      reviewee_id: booking.ownerId,
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    await updateProfileRating(booking.ownerId);

    const notificationError = await createNotification({
      userId: booking.ownerId,
      title: "New review received",
      message: `A borrower reviewed you for ${booking.itemTitle}.`,
      type: "review",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      return;
    }

    setReviewedBookingIds((currentIds) => new Set(currentIds).add(booking.id));
    setActiveReviewId("");
    setReviewForm(emptyReviewForm);
    setSuccessMessage("Review submitted successfully.");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Borrower tools
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Borrower Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Track your borrow requests, active rentals, and returns.
          </p>
        </div>

        {isCheckingAccess ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-600">
            Checking access...
          </div>
        ) : null}

        {!isCheckingAccess && accessDenied ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            Access denied. You do not have permission to view this page.
          </div>
        ) : null}

        {!isCheckingAccess && !accessDenied && isLoading ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-600">
            Loading borrower dashboard...
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-800">
            {successMessage}
          </div>
        ) : null}

        {!isCheckingAccess && !accessDenied ? (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <article
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-500">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-slate-950">
                {card.value}
              </p>
            </article>
          ))}
        </section>
        ) : null}

        {!isCheckingAccess && !accessDenied && !isLoading && bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-950">
              You have not requested any items yet.
            </p>
          </div>
        ) : null}

        {!isCheckingAccess && !accessDenied ? (
        <div className="mt-8 grid gap-8 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Pending Requests
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              Requests waiting for lender review
            </h2>

            <div className="mt-5 grid gap-4">
              {!isLoading && pendingBookings.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  No pending requests.
                </p>
              ) : null}
              {pendingBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Active Rentals
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              Items currently with you
            </h2>

            <div className="mt-5 grid gap-4">
              {!isLoading && activeRentals.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                  No active rentals.
                </p>
              ) : null}
              {activeRentals.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  showReturnButton={booking.paymentStatus === "paid"}
                  onReturn={handleReturnItem}
                  onPay={handleMockPayment}
                />
              ))}
            </div>
          </section>
        </div>
        ) : null}

        {!isCheckingAccess && !accessDenied ? (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Completed Rentals
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Returned or completed bookings
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {!isLoading && completedRentals.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                No completed rentals yet.
              </p>
            ) : null}
            {completedRentals.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                reviewedBookingIds={reviewedBookingIds}
                activeReviewId={activeReviewId}
                reviewForm={reviewForm}
                onOpenReview={(id) => {
                  setActiveReviewId(id);
                  setReviewForm(emptyReviewForm);
                }}
                onCancelReview={() => setActiveReviewId("")}
                onReviewFormChange={setReviewForm}
                onSubmitReview={handleSubmitReview}
              />
            ))}
          </div>
        </section>
        ) : null}

        {!isCheckingAccess && !accessDenied ? (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Recommended Items
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Useful rentals near you
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {recommendedItems.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex h-36 items-center justify-center rounded-lg bg-white text-sm font-semibold text-slate-500">
                  Image placeholder
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  {item.category}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{item.location}</p>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-bold text-emerald-700">{item.price}</p>
                    <p className="text-sm text-slate-500">
                      Rating: {item.rating}
                    </p>
                  </div>
                  <a
                    href={`/items/${item.id}`}
                    className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    View Details
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
        ) : null}
      </section>
    </main>
  );
}
