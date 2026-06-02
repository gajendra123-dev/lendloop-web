"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../../components/Header";
import { canAccessLender } from "../../../lib/roles";
import { supabase } from "../../../lib/supabase";

const trustNotes = [
  "Ownership proof will be reviewed by admin",
  "Item will go live after approval",
  "Borrowers will pay deposit before borrowing",
];

const emptyForm = {
  title: "",
  category: "Clothes",
  location: "",
  dailyPrice: "",
  deposit: "",
  condition: "Excellent",
  description: "",
};

function getFileExtension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || "file";
}

function getStoragePath(userId: string, folder: string, file: File) {
  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${userId}/${folder}/${crypto.randomUUID()}-${safeFileName || `upload.${getFileExtension(file)}`}`;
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

  return "Your account must be verified before listing an item.";
}

export default function AddItemPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [itemPhoto, setItemPhoto] = useState<File | null>(null);
  const [ownershipDocument, setOwnershipDocument] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [kycStatus, setKycStatus] = useState<string | null>(null);
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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
        router.push("/login");
        return;
      }

      setIsLoggedIn(true);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role,kyc_status")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileError) {
        setErrorMessage("We could not check your verification status. Please try again.");
        setKycStatus(null);
        setIsCheckingProfile(false);
        return;
      }

      if (!canAccessLender(profile?.role)) {
        setAccessDenied(true);
        setIsCheckingProfile(false);
        return;
      }

      setAccessDenied(false);
      setKycStatus(profile?.kyc_status || null);
      setIsCheckingProfile(false);
    }

    loadProfile();
  }, [router]);

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void,
  ) {
    setter(event.target.files?.[0] || null);
  }

  async function uploadFile(bucket: string, path: string, file: File) {
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setUploadStatus("");
    setErrorMessage("");
    setSuccessMessage("");

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setErrorMessage("Please login first.");
      setIsLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role,kyc_status")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (profileError) {
      setErrorMessage("We could not check your verification status. Please try again.");
      setIsLoading(false);
      return;
    }

    const currentKycStatus = profile?.kyc_status || null;
    setIsLoggedIn(true);
    setKycStatus(currentKycStatus);

    if (!canAccessLender(profile?.role)) {
      setAccessDenied(true);
      setErrorMessage("Access denied. You do not have permission to view this page.");
      setIsLoading(false);
      return;
    }

    if (currentKycStatus?.trim().toLowerCase() !== "verified") {
      setErrorMessage(getKycMessage(currentKycStatus, true));
      setIsLoading(false);
      return;
    }

    const dailyPrice = Number(form.dailyPrice);
    const deposit = Number(form.deposit);

    if (!form.title || !form.location || !form.description) {
      setErrorMessage("Please fill in the item title, location, and description.");
      setIsLoading(false);
      return;
    }

    if (!Number.isFinite(dailyPrice) || dailyPrice <= 0) {
      setErrorMessage("Please enter a valid daily price.");
      setIsLoading(false);
      return;
    }

    if (!Number.isFinite(deposit) || deposit < 0) {
      setErrorMessage("Please enter a valid security deposit.");
      setIsLoading(false);
      return;
    }

    if (!itemPhoto) {
      setErrorMessage("Please choose an item photo to upload.");
      setIsLoading(false);
      return;
    }

    if (!ownershipDocument) {
      setErrorMessage("Please choose an ownership proof document to upload.");
      setIsLoading(false);
      return;
    }

    let photoUrl = "";
    let ownershipDocumentUrl = "";

    try {
      setUploadStatus("Uploading item photo...");
      photoUrl = await uploadFile(
        "item-photos",
        getStoragePath(userData.user.id, "photos", itemPhoto),
        itemPhoto,
      );

      setUploadStatus("Uploading ownership proof...");
      ownershipDocumentUrl = await uploadFile(
        "ownership-documents",
        getStoragePath(userData.user.id, "ownership-documents", ownershipDocument),
        ownershipDocument,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `Upload failed: ${error.message}`
          : "Upload failed. Please try again.",
      );
      setUploadStatus("");
      setIsLoading(false);
      return;
    }

    const { error } = await supabase.from("items").insert({
      owner_id: userData.user.id,
      title: form.title,
      category: form.category,
      location: form.location,
      daily_price: dailyPrice,
      deposit,
      condition: form.condition,
      description: form.description,
      photo_url: photoUrl,
      ownership_document_url: ownershipDocumentUrl,
      status: "pending",
    });

    if (error) {
      setErrorMessage(error.message);
      setUploadStatus("");
      setIsLoading(false);
      return;
    }

    setForm(emptyForm);
    setItemPhoto(null);
    setOwnershipDocument(null);
    setFileInputKey((currentKey) => currentKey + 1);
    setUploadStatus("");
    setSuccessMessage("Item submitted with documents for admin review.");
    setIsLoading(false);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <a
          href="/lender-dashboard"
          className="text-sm font-semibold text-emerald-700"
        >
          Back to Lender Dashboard
        </a>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_0.75fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Lender listing
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Add New Item
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">
              List an item you want to lend on LendLoop.
            </p>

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

            {uploadStatus ? (
              <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 p-4 font-semibold text-sky-800">
                {uploadStatus}
              </div>
            ) : null}

            {isCheckingProfile ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 font-semibold text-slate-600">
                Checking access...
              </div>
            ) : accessDenied ? (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
                Access denied. You do not have permission to view this page.
              </div>
            ) : kycMessage ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 font-semibold text-amber-800">
                <p>{kycMessage}</p>
                {!isLoggedIn ? (
                  <a
                    href="/login"
                    className="mt-2 inline-flex text-sm font-bold text-emerald-700 hover:text-emerald-800"
                  >
                    Go to login
                  </a>
                ) : null}
              </div>
            ) : null}

            {!accessDenied ? (
            <form
              onSubmit={handleSubmit}
              className="mt-8 grid gap-5 md:grid-cols-2"
            >
              <label className="block text-sm font-semibold text-slate-700">
                Item title
                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="Portable mini projector"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 outline-none focus:border-emerald-700"
                >
                  <option>Clothes</option>
                  <option>Gadgets</option>
                  <option>Vehicles</option>
                </select>
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Location
                <input
                  value={form.location}
                  onChange={(event) =>
                    setForm({ ...form, location: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="Thamel, Kathmandu"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Daily price
                <input
                  value={form.dailyPrice}
                  onChange={(event) =>
                    setForm({ ...form, dailyPrice: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="850"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Security deposit
                <input
                  value={form.deposit}
                  onChange={(event) =>
                    setForm({ ...form, deposit: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="3000"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Condition
                <select
                  value={form.condition}
                  onChange={(event) =>
                    setForm({ ...form, condition: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 outline-none focus:border-emerald-700"
                >
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Fair</option>
                </select>
              </label>

              <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className="mt-2 min-h-32 w-full rounded-md border border-slate-200 px-3 py-3 outline-none focus:border-emerald-700"
                  placeholder="Describe what is included, pickup notes, care instructions, and any usage limits."
                />
              </label>

              <label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm font-semibold text-slate-700">
                Item photo
                <input
                  key={`photo-${fileInputKey}`}
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleFileChange(event, setItemPhoto)}
                  className="mt-3 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm outline-none file:mr-4 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-emerald-800"
                />
                <span className="mt-2 block text-sm font-normal text-slate-600">
                  {itemPhoto
                    ? itemPhoto.name
                    : "Upload a clear photo borrowers can review."}
                </span>
              </label>

              <label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm font-semibold text-slate-700">
                Ownership proof
                <input
                  key={`proof-${fileInputKey}`}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(event) =>
                    handleFileChange(event, setOwnershipDocument)
                  }
                  className="mt-3 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm outline-none file:mr-4 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-emerald-800"
                />
                <span className="mt-2 block text-sm font-normal text-slate-600">
                  {ownershipDocument
                    ? ownershipDocument.name
                    : "Upload a bill, registration, receipt, or other proof."}
                </span>
              </label>

              <button
                type="submit"
                disabled={
                  isLoading || isCheckingProfile || accessDenied || !isVerified
                }
                className="rounded-md bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 md:col-span-2"
              >
                {isLoading ? "Uploading and submitting..." : "Submit Item for Review"}
              </button>
            </form>
            ) : null}
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Trust notes
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">
              What happens next
            </h2>
            <div className="mt-5 grid gap-3">
              {trustNotes.map((note) => (
                <div
                  key={note}
                  className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
                >
                  {note}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
