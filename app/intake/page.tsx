"use client";

import { domesticFuelPrefix } from "@/lib/domestic-fuel";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type IntakeType = "Buyer" | "Seller";

type FormState = {
  type: IntakeType;
  company: string;
  contact: string;
  email: string;
  product: string;
  volume: string;
  geography: string;
  terms: string;
  deliveryTiming: string;
  frequency: string;
  notes: string;
};

function initialState(type: IntakeType, domestic = false): FormState {
  return {
    type,
    company: "",
    contact: "",
    email: "",
    product: domestic ? "" : "EN590 10ppm",
    volume: "",
    geography: "",
    terms: type === "Buyer" ? "" : "FOB / CIF",
    deliveryTiming: "",
    frequency: "",
    notes: "",
  };
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

function Field({ label, ...props }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-green-950">
        {label}
        {props.required && (
          <span className="ml-1 text-green-700">*</span>
        )}
      </span>

      <input
        {...props}
        className="w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:opacity-60"
      />
    </label>
  );
}

export default function PublicIntakePage() {
  const [form, setForm] = useState<FormState>(
    initialState("Buyer")
  );

  const [domestic, setDomestic] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const role = params.get("role")?.toLowerCase();

    if (params.get("market") === "domestic") {
      setDomestic(true);
      setForm(initialState("Buyer", true));
    } else if (role === "seller" || role === "supplier") {
      setForm(initialState("Seller"));
    } else if (role === "buyer") {
      setForm(initialState("Buyer"));
    }
  }, []);

  function switchType(type: IntakeType) {
    if (isSubmitting || form.type === type) return;

    setMessage("");
    setError("");

    setForm((previous) => ({
      ...previous,
      type,
      terms: type === "Buyer" ? "" : "FOB / CIF",
    }));
  }

  function updateField(
    field: keyof Omit<FormState, "type">,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (isSubmitting) return;

    setMessage("");
    setError("");

    if (
      !form.company.trim() ||
      !form.contact.trim() ||
      !form.email.trim()
    ) {
      setError(
        "Company, representative and email are required."
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(form.email.trim())) {
      setError("Please enter a valid business email.");
      return;
    }

    if (domestic && (
      !form.product.trim() || !form.geography.trim() || !form.frequency.trim() ||
      !form.deliveryTiming || !form.terms || !Number.isSafeInteger(Number(form.volume)) || Number(form.volume) <= 0
    )) {
      setError("Enter the fuel grade, positive gallons per order, fulfillment method, location, frequency and start date.");
      return;
    }

    if (
      !domestic && form.type === "Buyer" &&
      [form.volume, form.geography, form.terms, form.deliveryTiming].some(
        (value) => !value.trim()
      )
    ) {
      setError("Enter the volume per lift, delivery port, delivery terms and delivery timing.");
      return;
    }

    if (!consent) {
      setError(
        "Please acknowledge the submission notice."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const payload = {
        type: form.type,
        company: form.company.trim(),
        contact: form.contact.trim(),
        email: form.email.trim(),
        product: form.product.trim(),
        volume: domestic ? form.volume.trim() + " US gal per order" : form.volume.trim(),
        geography: form.geography.trim(),
        terms: domestic ? domesticFuelPrefix + form.terms : form.terms.trim(),
        notes: domestic
          ? [`Order frequency: ${form.frequency.trim()}`, `Requested start date: ${form.deliveryTiming}`, form.notes.trim()]
              .filter(Boolean)
              .join("\n\n")
          : form.type === "Buyer"
          ? [`Delivery timing: ${form.deliveryTiming.trim()}`, form.notes.trim()]
              .filter(Boolean)
              .join("\n\n")
          : form.notes.trim(),
        status: "New",
        created_at: new Date().toISOString(),
      };

      const { error: insertError } = await supabase
        .from("intake_submissions")
        .insert([payload]);

      if (insertError) {
        throw new Error(insertError.message);
      }

      setMessage(
        form.type === "Buyer"
          ? "Your buyer requirements have been submitted successfully for review."
          : "Your supply offer has been submitted successfully for review."
      );

      setForm(initialState(form.type, domestic));
      setConsent(false);
    } catch (err: unknown) {
      console.error("LHEO Global Energy intake submission failed", err);

      setError(
        "We were unable to submit your information. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const isBuyer = form.type === "Buyer";

  return (
    <main className="min-h-screen bg-[#f0f8f2] text-slate-900">

      {/* CORPORATE NAVIGATION */}

      <header className="border-b border-green-800 bg-[#063b23] text-white">

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <Link
            href="/"
            className="text-3xl font-bold tracking-tight"
          >
            LHEO Global Energy
            <span className="text-lime-400">.</span>
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-green-500 px-4 py-2 text-sm font-medium hover:bg-white/10"
          >
            ← Return to Homepage
          </Link>

        </div>

      </header>

      {/* PORTAL HEADING */}

      <section className="bg-gradient-to-br from-[#052b1c] to-[#12643d] px-6 py-12 text-white">

        <div className="mx-auto max-w-4xl">

          <span className="inline-block rounded-full border border-lime-400/40 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-lime-300">
            {domestic ? "Domestic Wholesale Fuel" : "International Petroleum Trade"}
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">
            {domestic ? "Domestic Buyer" : "Commercial"}
            <span className="text-lime-400">
              {" "}Intake Portal
            </span>
          </h1>

          <p className="mt-4 text-lg text-green-100">
            {domestic ? "Amarillo and the Texas Panhandle" : "EN590 Buyer & Supplier Verification"}
          </p>

          <p className="mt-3 max-w-2xl leading-relaxed text-green-100/80">
            {domestic
              ? "Tell us what fuel you need and whether you prefer delivery or rack pickup."
              : "Submit your purchase requirements or supply offer for preliminary commercial review."}
          </p>

          <p className="mt-5 font-semibold text-lime-300">
            Connect. Verify. Facilitate.
          </p>

        </div>

      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 md:px-6">

        {/* ROLE SELECTOR */}

        {!domestic && <section className="mb-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-green-700">
            Select Your Business Role
          </p>

          <div className="grid gap-4 sm:grid-cols-2">

            <button
              type="button"
              aria-pressed={isBuyer}
              disabled={isSubmitting}
              onClick={() => switchType("Buyer")}
              className={`rounded-2xl border-2 p-5 text-left transition ${
                isBuyer
                  ? "border-green-800 bg-green-800 text-white"
                  : "border-green-100 bg-green-50 text-green-950 hover:border-green-600"
              }`}
            >
              <span className="block text-3xl">🤝</span>

              <span className="mt-3 block text-xl font-bold">
                Buyer
              </span>

              <span className="mt-2 block text-sm opacity-90">
                Seeking to purchase EN590 diesel.
              </span>
            </button>

            <button
              type="button"
              aria-pressed={!isBuyer}
              disabled={isSubmitting}
              onClick={() => switchType("Seller")}
              className={`rounded-2xl border-2 p-5 text-left transition ${
                !isBuyer
                  ? "border-green-800 bg-green-800 text-white"
                  : "border-green-100 bg-green-50 text-green-950 hover:border-green-600"
              }`}
            >
              <span className="block text-3xl">🏭</span>

              <span className="mt-3 block text-xl font-bold">
                Supplier / Seller
              </span>

              <span className="mt-2 block text-sm opacity-90">
                Representing available petroleum supply.
              </span>
            </button>

          </div>

        </section>}

        {/* CONFIRMATION */}

        {message && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-green-300 bg-green-100 p-6 text-green-950"
          >
            <h2 className="text-xl font-bold">
              ✓ Submission Received
            </h2>

            <p className="mt-2 text-sm leading-relaxed">
              {message}
            </p>

            <p className="mt-2 text-sm">
              Thank you for contacting LHEO Global Energy.
            </p>

            <Link
              href="/"
              className="mt-4 inline-block font-semibold underline"
            >
              Return to Homepage
            </Link>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
          >
            {error}
          </div>
        )}

        {/* INTAKE FORM */}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm md:p-8"
        >

          <fieldset
            disabled={isSubmitting}
            className="min-w-0"
          >

            {/* COMPANY INFORMATION */}

            <section>

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-800 font-bold text-white">
                  01
                </div>

                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Company Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Identify your business and representative.
                  </p>
                </div>

              </div>

              <div className="grid gap-5">

                <Field
                  label="Registered Company Name"
                  placeholder="Enter your company name"
                  value={form.company}
                  autoComplete="organization"
                  required
                  onChange={(e) =>
                    updateField("company", e.target.value)
                  }
                />

                <Field
                  label="Authorized Representative"
                  placeholder="Full name"
                  value={form.contact}
                  autoComplete="name"
                  required
                  onChange={(e) =>
                    updateField("contact", e.target.value)
                  }
                />

                <Field
                  label="Business Email Address"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
                  value={form.email}
                  required
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                />

              </div>

            </section>

            <hr className="my-8 border-green-100" />

            {/* COMMERCIAL INFORMATION */}

            <section>

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-800 font-bold text-white">
                  02
                </div>

                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    {isBuyer
                      ? "Purchase Requirements"
                      : "Supply Information"}
                  </h2>

                  <p className="text-sm text-slate-500">
                    Provide your commercial details.
                  </p>
                </div>

              </div>

              {domestic ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Fuel and Grade" required value={form.product} placeholder="Example: Clear on-road ULSD"
                    onChange={(e) => updateField("product", e.target.value)} />
                  <Field label="Estimated US Gallons per Order" type="number" min="1" step="1" required value={form.volume}
                    onChange={(e) => updateField("volume", e.target.value)} />
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-green-950">Fulfillment Method *</span>
                    <select required value={form.terms} onChange={(e) => updateField("terms", e.target.value)}
                      className="w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-slate-900">
                      <option value="">Select delivery or pickup</option>
                      <option value="Delivery">Delivery</option>
                      <option value="Rack pickup">Rack pickup</option>
                    </select>
                  </label>
                  <Field label={form.terms === "Rack pickup" ? "Preferred Rack or Pickup City and State" : "Delivery City and State"}
                    required value={form.geography} placeholder="Example: Amarillo, TX"
                    onChange={(e) => updateField("geography", e.target.value)} />
                  <Field label="Order Frequency" required value={form.frequency} placeholder="Example: Weekly or one-time"
                    onChange={(e) => updateField("frequency", e.target.value)} />
                  <Field label="Requested Start Date" type="date" required value={form.deliveryTiming}
                    onChange={(e) => updateField("deliveryTiming", e.target.value)} />
                </div>
              ) : (
              <div className="grid gap-5 sm:grid-cols-2">

                <Field
                  label="Petroleum Product"
                  value={form.product}
                  placeholder="EN590 10ppm"
                  onChange={(e) =>
                    updateField("product", e.target.value)
                  }
                />

                <Field
                  label={
                    isBuyer
                      ? "Volume per Lift"
                      : "Available Volume"
                  }
                  required={isBuyer}
                  placeholder={isBuyer ? "Example: 25,000 MT per lift" : "Example: 50,000 MT per month"}
                  value={form.volume}
                  onChange={(e) =>
                    updateField("volume", e.target.value)
                  }
                />

                <Field
                  label={
                    isBuyer
                      ? "Destination / Delivery Port"
                      : "Product Origin / Loading Port"
                  }
                  required={isBuyer}
                  placeholder="Country and port"
                  value={form.geography}
                  onChange={(e) =>
                    updateField("geography", e.target.value)
                  }
                />

                <Field
                  label={isBuyer ? "Delivery Terms" : "Preferred Commercial Terms"}
                  required={isBuyer}
                  placeholder="CIF / FOB / LC"
                  value={form.terms}
                  onChange={(e) =>
                    updateField("terms", e.target.value)
                  }
                />

                {isBuyer && (
                  <Field
                    label="Delivery Timing"
                    required
                    placeholder="Example: First lift in March, then monthly"
                    value={form.deliveryTiming}
                    onChange={(e) =>
                      updateField("deliveryTiming", e.target.value)
                    }
                  />
                )}

              </div>
              )}

            </section>

            <hr className="my-8 border-green-100" />

            {/* ADDITIONAL DETAILS */}

            <section>

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-800 font-bold text-white">
                  03
                </div>

                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Additional Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Optional commercial details.
                  </p>
                </div>

              </div>

              <label className="block">

                <span className="mb-2 block text-sm font-semibold text-green-950">
                  Transaction Notes
                </span>

                <textarea
                  value={form.notes}
                  onChange={(e) =>
                    updateField("notes", e.target.value)
                  }
                  placeholder="Provide any additional product specifications, delivery requirements, available documentation or transaction preferences."
                  rows={5}
                  className="w-full resize-y rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

              </label>

            </section>

            {/* SUBMISSION NOTICE */}

            <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5">

              <h3 className="font-bold text-green-950">
                Commercial Submission Notice
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Your information is submitted to LHEO Global Energy
                for commercial intake, preliminary review
                and potential business follow-up.
                Submission does not constitute a purchase
                agreement, guarantee of supply or
                independent certification.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Please do not include passwords, bank
                account credentials, passport numbers or
                sensitive financial documents in this form.
              </p>

              <label className="mt-5 flex cursor-pointer items-start gap-3">

                <input
                  type="checkbox"
                  checked={consent}
                  required
                  onChange={(e) =>
                    setConsent(e.target.checked)
                  }
                  className="mt-1 h-5 w-5 shrink-0 accent-green-700"
                />

                <span className="text-sm font-medium text-green-950">
                  I acknowledge this notice and authorize
                  LHEO Global Energy to review my submission and
                  contact me regarding this inquiry.
                </span>

              </label>

            </div>

            <button
              type="submit"
              disabled={isSubmitting || !consent}
              className="mt-8 w-full rounded-xl bg-green-800 px-6 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Submitting Your Information..."
                : isBuyer
                  ? "Submit Buyer Requirements →"
                  : "Submit Supply Offer →"}
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Fields marked with * are required.
            </p>

          </fieldset>

        </form>

      </div>

      {/* CORPORATE FOOTER */}

      <footer className="bg-[#032619] px-6 py-10 text-center text-white">

        <Link
          href="/"
          className="text-2xl font-bold"
        >
          LHEO Global Energy
          <span className="text-lime-400">.</span>
        </Link>

        <p className="mt-3 text-sm text-green-200">
          {domestic ? "Domestic Wholesale Fuel" : "EN590 Buyer & Supplier Verification"}
        </p>

        <p className="mt-2 font-medium text-lime-300">
          Connect. Verify. Facilitate.
        </p>

        <p className="mt-6 text-xs text-green-200/70">
          © {new Date().getFullYear()} LHEO Global Energy.
          All rights reserved.
        </p>

      </footer>

    </main>
  );
}
