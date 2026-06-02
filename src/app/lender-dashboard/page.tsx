"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../components/Header";
import { createNotification } from "../../lib/notifications";
import { canAccessLender } from "../../lib/roles";
import { supabase } from "../../lib/supabase";

type RequestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "return_requested"
  | "completed";

type Listing = {
  id: string;
  title: string;
  category: string;
  location: string;
  price: string;
  deposit: string;
  condition: string;
  description: string;
  status: string;
};

type BookingRequest = {
  id: string;
  itemId: string;
  itemTitle: string;
  borrowerId: string;
  startDate: string;
  endDate: string;
  borrowerNote: string;
  pickupOption: string;
  rentalCost: number;
  platformFee: number;
  deposit: number;
  totalPayable: number;
  status: RequestStatus;
  paymentStatus: string;
  depositStatus: string;
  mockPaymentReference: string;
};

type DatabaseItem = {
  id: string;
  title: string | null;
  category: string | null;
  location: string | null;
  daily_price: number | null;
  deposit: number | null;
  condition: string | null;
  description: string | null;
  status: string | null;
};

type DatabaseBooking = {
  id: string;
  item_id: string | null;
  borrower_id: string | null;
  start_date: string | null;
  end_date: string | null;
  borrower_note: string | null;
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

const emptyReviewForm = {
  rating: "5",
  comment: "",
};

const fallbackListings: Listing[] = [
  {
    id: "mock-1",
    title: "Canon DSLR camera kit",
    category: "Gadgets",
    location: "Thamel, Kathmandu",
    price: "Rs. 850/day",
    deposit: "Rs. 3,000",
    condition: "Excellent",
    description: "Camera kit with lens, charger, battery, and carry bag.",
    status: "Listed",
  },
  {
    id: "mock-2",
    title: "Designer wedding saree",
    category: "Clothes",
    location: "Kupondole, Lalitpur",
    price: "Rs. 600/day",
    deposit: "Rs. 2,500",
    condition: "Like new",
    description: "Clean wedding saree for receptions and family events.",
    status: "Booked",
  },
  {
    id: "mock-3",
    title: "City bicycle",
    category: "Vehicles",
    location: "Patan Dhoka, Lalitpur",
    price: "Rs. 450/day",
    deposit: "Rs. 1,500",
    condition: "Good",
    description: "Comfortable bicycle with lock and helmet.",
    status: "Listed",
  },
];

function formatRupees(value: number | null) {
  return `Rs. ${(value || 0).toLocaleString("en-NP")}`;
}

function mapDatabaseItem(item: DatabaseItem): Listing {
  return {
    id: item.id,
    title: item.title || "Untitled item",
    category: item.category || "Item",
    location: item.location || "Location not set",
    price: `${formatRupees(item.daily_price)}/day`,
    deposit: formatRupees(item.deposit),
    condition: item.condition || "Good",
    description: item.description || "No description added.",
    status: item.status || "pending",
  };
}

function mapDatabaseBooking(
  booking: DatabaseBooking,
  itemTitleById: Map<string, string>,
): BookingRequest {
  const itemId = booking.item_id || "";

  return {
    id: booking.id,
    itemId,
    itemTitle: itemTitleById.get(itemId) || "Unknown item",
    borrowerId: booking.borrower_id || "Unknown borrower",
    startDate: booking.start_date || "Not set",
    endDate: booking.end_date || "Not set",
    borrowerNote: booking.borrower_note || "No note added.",
    pickupOption: booking.pickup_option || "Not selected",
    rentalCost: booking.rental_cost || 0,
    platformFee: booking.platform_fee || 0,
    deposit: booking.deposit || 0,
    totalPayable: booking.total_payable || 0,
    status: (booking.status || "pending") as RequestStatus,
    paymentStatus: booking.payment_status || "unpaid",
    depositStatus: booking.deposit_status || "not_collected",
    mockPaymentReference: booking.mock_payment_reference || "",
  };
}

function statusBadgeClasses(status: RequestStatus) {
  if (status === "accepted" || status === "completed") {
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

function BookingRequestCard({
  request,
  onUpdateStatus,
  reviewedBookingIds,
  activeReviewId,
  reviewForm,
  onOpenReview,
  onCancelReview,
  onReviewFormChange,
  onSubmitReview,
}: {
  request: BookingRequest;
  onUpdateStatus: (id: string, status: RequestStatus) => void;
  reviewedBookingIds?: Set<string>;
  activeReviewId?: string;
  reviewForm?: typeof emptyReviewForm;
  onOpenReview?: (id: string) => void;
  onCancelReview?: () => void;
  onReviewFormChange?: (form: typeof emptyReviewForm) => void;
  onSubmitReview?: (
    event: FormEvent<HTMLFormElement>,
    request: BookingRequest,
  ) => void;
}) {
  const hasReviewed = reviewedBookingIds?.has(request.id);
  const isReviewing = activeReviewId === request.id;

  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-950">
            {request.itemTitle}
          </h3>
          <p className="mt-2 break-all text-sm text-slate-600">
            Borrower ID:{" "}
            <span className="font-semibold text-slate-950">
              {request.borrowerId}
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Dates: {request.startDate} to {request.endDate}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Pickup option: {request.pickupOption}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Borrower note: {request.borrowerNote}
          </p>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Rental cost:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(request.rentalCost)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Platform fee:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(request.platformFee)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Deposit:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(request.deposit)}
              </span>
            </p>
            <p className="rounded-md bg-white px-3 py-2 text-slate-600">
              Total payable:{" "}
              <span className="font-semibold text-slate-950">
                {formatRupees(request.totalPayable)}
              </span>
            </p>
          </div>
          <p
            className={`mt-3 inline-flex rounded-md px-3 py-1 text-sm font-semibold ${statusBadgeClasses(
              request.status,
            )}`}
          >
            {request.status}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-md px-3 py-1 text-sm font-semibold ${paymentBadgeClasses(
                request.paymentStatus,
              )}`}
            >
              Payment: {request.paymentStatus}
            </span>
            <span
              className={`inline-flex rounded-md px-3 py-1 text-sm font-semibold ${paymentBadgeClasses(
                request.depositStatus,
              )}`}
            >
              Deposit: {request.depositStatus}
            </span>
          </div>
          {request.mockPaymentReference ? (
            <p className="mt-2 text-xs font-semibold text-slate-500">
              Payment ref: {request.mockPaymentReference}
            </p>
          ) : null}
        </div>

        {request.status === "pending" ? (
          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => onUpdateStatus(request.id, "accepted")}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onUpdateStatus(request.id, "declined")}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-red-500 hover:text-red-600"
            >
              Decline
            </button>
          </div>
        ) : request.status === "return_requested" ? (
          <button
            type="button"
            onClick={() => onUpdateStatus(request.id, "completed")}
            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Confirm Return
          </button>
        ) : (
          <p className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-500">
            {request.status === "accepted"
              ? "Awaiting return request"
              : "Action completed"}
          </p>
        )}
      </div>

      {request.status === "completed" ? (
        <div className="mt-4 border-t border-slate-200 pt-4">
          {hasReviewed ? (
            <p className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-500">
              Review submitted.
            </p>
          ) : isReviewing && reviewForm ? (
            <form
              onSubmit={(event) => onSubmitReview?.(event, request)}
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
                  placeholder="Share your experience with the borrower."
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
              onClick={() => onOpenReview?.(request.id)}
              className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Rate Borrower
            </button>
          )}
        </div>
      ) : null}
    </article>
  );
}

export default function LenderDashboardPage() {
  const router = useRouter();
  const [currentUserId, setCurrentUserId] = useState("");
  const [listings, setListings] = useState(fallbackListings);
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [reviewedBookingIds, setReviewedBookingIds] = useState<Set<string>>(
    new Set(),
  );
  const [activeReviewId, setActiveReviewId] = useState("");
  const [reviewForm, setReviewForm] = useState(emptyReviewForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [listingMessage, setListingMessage] = useState(
    "Showing mock fallback listings.",
  );
  const [requestMessage, setRequestMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        setListingMessage(
          "Login to see your database listings. Showing mock fallback listings.",
        );
        setRequests([]);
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
        setIsLoading(false);
        setIsCheckingAccess(false);
        return;
      }

      if (!canAccessLender(profile?.role)) {
        setAccessDenied(true);
        setRequests([]);
        setIsLoading(false);
        setIsCheckingAccess(false);
        return;
      }

      setAccessDenied(false);
      setIsCheckingAccess(false);

      const { data: ownedItems, error: itemsError } = await supabase
        .from("items")
        .select(
          "id,title,category,location,daily_price,deposit,condition,description,status",
        )
        .eq("owner_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (itemsError) {
        setErrorMessage(`Could not load dashboard items: ${itemsError.message}`);
        setIsLoading(false);
        return;
      }

      if (!ownedItems || ownedItems.length === 0) {
        setListings(fallbackListings);
        setListingMessage("No database listings yet. Showing mock fallback listings.");
        setRequests([]);
        setIsLoading(false);
        return;
      }

      const mappedItems = ownedItems.map(mapDatabaseItem);
      const itemIds = ownedItems.map((item) => item.id);
      const itemTitleById = new Map(
        ownedItems.map((item) => [item.id, item.title || "Untitled item"]),
      );

      setListings(mappedItems);
      setListingMessage("Showing your Supabase listings.");

      const { data: bookings, error: bookingsError } = await supabase
        .from("bookings")
        .select(
          "id,item_id,borrower_id,start_date,end_date,borrower_note,pickup_option,rental_cost,platform_fee,deposit,total_payable,status,payment_status,deposit_status,mock_payment_reference",
        )
        .in("item_id", itemIds)
        .order("created_at", { ascending: false });

      if (bookingsError) {
        setErrorMessage(
          `Could not load borrow requests: ${bookingsError.message}`,
        );
        setRequests([]);
        setIsLoading(false);
        return;
      }

      const mappedBookings = (bookings || []).map((booking) =>
        mapDatabaseBooking(booking, itemTitleById),
      );
      setRequests(mappedBookings);

      if (mappedBookings.length > 0) {
        const { data: reviewRows, error: reviewsError } = await supabase
          .from("reviews")
          .select("booking_id")
          .eq("reviewer_id", userData.user.id)
          .in(
            "booking_id",
            mappedBookings.map((booking) => booking.id),
          );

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
      }

      setIsLoading(false);
    }

    loadDashboardData();
  }, [router]);

  const pendingRequests = requests.filter(
    (request) => request.status === "pending",
  );

  const activeBookings = requests.filter(
    (request) => request.status === "accepted",
  );

  const returnRequestedBookings = requests.filter(
    (request) => request.status === "return_requested",
  );

  const completedBookings = requests.filter(
    (request) => request.status === "completed",
  );

  const estimatedEarnings = requests
    .filter(
      (request) =>
        request.status === "accepted" ||
        request.status === "return_requested" ||
        request.status === "completed",
    )
    .reduce((total, request) => total + request.rentalCost, 0);

  const summaryCards = [
    { label: "Total listed items", value: String(listings.length) },
    { label: "Active bookings", value: String(activeBookings.length) },
    { label: "Pending requests", value: String(pendingRequests.length) },
    { label: "Completed bookings", value: String(completedBookings.length) },
    { label: "Estimated earnings", value: formatRupees(estimatedEarnings) },
  ];

  async function updateRequestStatus(id: string, status: RequestStatus) {
    setRequestMessage("");
    setErrorMessage("");
    const requestForNotification = requests.find((request) => request.id === id);

    const updateFields =
      status === "completed"
        ? { status, deposit_status: "refund_pending" }
        : { status };

    const { error } = await supabase
      .from("bookings")
      .update(updateFields)
      .eq("id", id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const notificationError = await createNotification({
      userId: requestForNotification?.borrowerId || "",
      title:
        status === "accepted"
          ? "Booking accepted"
          : status === "declined"
            ? "Booking declined"
            : "Return confirmed",
      message:
        status === "accepted"
          ? `Your request for ${requestForNotification?.itemTitle || "an item"} was accepted.`
          : status === "declined"
            ? `Your request for ${requestForNotification?.itemTitle || "an item"} was declined.`
            : `Your return for ${requestForNotification?.itemTitle || "an item"} was confirmed.`,
      type: status === "completed" ? "return" : "booking",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      return;
    }

    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === id
          ? {
              ...request,
              status,
              depositStatus:
                status === "completed"
                  ? "refund_pending"
                  : request.depositStatus,
            }
          : request,
      ),
    );
    setRequestMessage(
      status === "accepted"
        ? "Borrow request accepted."
        : status === "declined"
          ? "Borrow request declined."
          : "Return confirmed and booking completed.",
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
    request: BookingRequest,
  ) {
    event.preventDefault();
    setRequestMessage("");
    setErrorMessage("");

    if (!currentUserId) {
      setErrorMessage("Please login before submitting a review.");
      return;
    }

    if (!request.borrowerId || request.borrowerId === "Unknown borrower") {
      setErrorMessage("Could not find the borrower for this booking.");
      return;
    }

    const { data: existingReview, error: duplicateError } = await supabase
      .from("reviews")
      .select("id")
      .eq("booking_id", request.id)
      .eq("reviewer_id", currentUserId)
      .maybeSingle();

    if (duplicateError) {
      setErrorMessage(duplicateError.message);
      return;
    }

    if (existingReview) {
      setReviewedBookingIds((currentIds) => new Set(currentIds).add(request.id));
      setActiveReviewId("");
      setRequestMessage("Review submitted.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      booking_id: request.id,
      reviewer_id: currentUserId,
      reviewee_id: request.borrowerId,
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    await updateProfileRating(request.borrowerId);

    const notificationError = await createNotification({
      userId: request.borrowerId,
      title: "New review received",
      message: `A lender reviewed you for ${request.itemTitle}.`,
      type: "review",
    });

    if (notificationError) {
      setErrorMessage(notificationError.message);
      return;
    }

    setReviewedBookingIds((currentIds) => new Set(currentIds).add(request.id));
    setActiveReviewId("");
    setReviewForm(emptyReviewForm);
    setRequestMessage("Review submitted successfully.");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Lender tools
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Lender Dashboard
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">
              Manage your listed items, review borrower requests, and track
              earnings for local rentals in Nepal.
            </p>
          </div>

          {!isCheckingAccess && !accessDenied ? (
            <a
              href="/lender-dashboard/add-item"
              className="rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800"
            >
              Add New Item
            </a>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {isCheckingAccess ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-600 shadow-sm">
            Checking access...
          </div>
        ) : null}

        {!isCheckingAccess && accessDenied ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            Access denied. You do not have permission to view this page.
          </div>
        ) : null}

        {!isCheckingAccess && !accessDenied && isLoading ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-600 shadow-sm">
            Loading lender dashboard...
          </div>
        ) : null}

        {!isCheckingAccess && !accessDenied ? (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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

        {!isCheckingAccess && !accessDenied ? (
        <div className="mt-8 grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
                  My Listings
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-950">
                  Your rental items
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-4">
              <p className="rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-600">
                {listingMessage}
              </p>
              {listings.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        {item.category}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-950">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600">
                        {item.location}
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        {item.description}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-bold text-emerald-700">
                        {item.price}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Deposit: {item.deposit}
                      </p>
                      <p className="mt-1 rounded-md bg-white px-3 py-1 text-sm font-semibold text-slate-700">
                        {item.status}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Borrow Requests
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              Requests waiting for action
            </h2>

            <div className="mt-5 grid gap-4">
              {requestMessage ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                  {requestMessage}
                </div>
              ) : null}

              <div className="grid gap-3">
                <h3 className="text-lg font-bold text-slate-950">
                  Pending Requests
                </h3>
                {!isLoading && pendingRequests.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No pending requests.
                  </div>
                ) : null}
                {pendingRequests.map((request) => (
                  <BookingRequestCard
                    key={request.id}
                    request={request}
                    onUpdateStatus={updateRequestStatus}
                  />
                ))}
              </div>

              <div className="grid gap-3 border-t border-slate-200 pt-5">
                <h3 className="text-lg font-bold text-slate-950">
                  Active Rentals
                </h3>
                {!isLoading && activeBookings.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No active rentals.
                  </div>
                ) : null}
                {activeBookings.map((request) => (
                  <BookingRequestCard
                    key={request.id}
                    request={request}
                    onUpdateStatus={updateRequestStatus}
                  />
                ))}
              </div>

              <div className="grid gap-3 border-t border-slate-200 pt-5">
                <h3 className="text-lg font-bold text-slate-950">
                  Return Requests
                </h3>
                {!isLoading && returnRequestedBookings.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No return requests waiting for confirmation.
                  </div>
                ) : null}
                {returnRequestedBookings.map((request) => (
                  <BookingRequestCard
                    key={request.id}
                    request={request}
                    onUpdateStatus={updateRequestStatus}
                  />
                ))}
              </div>

              <div className="grid gap-3 border-t border-slate-200 pt-5">
                <h3 className="text-lg font-bold text-slate-950">
                  Completed Rentals
                </h3>
                {!isLoading && completedBookings.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No completed rentals.
                  </div>
                ) : null}
                {completedBookings.map((request) => (
                  <BookingRequestCard
                    key={request.id}
                    request={request}
                    onUpdateStatus={updateRequestStatus}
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

              {requests.some((request) => request.status === "declined") ? (
                <div className="grid gap-3 border-t border-slate-200 pt-5">
                  <h3 className="text-lg font-bold text-slate-950">
                    Declined Requests
                  </h3>
                  {requests
                    .filter((request) => request.status === "declined")
                    .map((request) => (
                      <BookingRequestCard
                        key={request.id}
                        request={request}
                        onUpdateStatus={updateRequestStatus}
                      />
                    ))}
                </div>
              ) : null}
            </div>
          </section>
        </div>
        ) : null}
      </section>
    </main>
  );
}
