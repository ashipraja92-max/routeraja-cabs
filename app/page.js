"use client";

import React, { useState, useMemo } from "react";

const POPULAR_ROUTES = [
  { label: "Chennai to Madurai", km: 460, toll: 650 },
  { label: "Chennai to Trichy", km: 330, toll: 480 },
  { label: "Chennai to Coimbatore", km: 510, toll: 720 },
  { label: "Chennai to Salem", km: 345, toll: 480 },
  { label: "Chennai to Kumbakonam", km: 295, toll: 420 },
  { label: "Chennai to Rameshwaram", km: 560, toll: 780 },
];

const CAR_RATES = {
  Sedan: { perKm: 14, bata: 400 },
  SUV: { perKm: 19, bata: 500 },
};

export default function HomePage() {
  const [pickup, setPickup] = useState("Chennai");
  const [drop, setDrop] = useState("Madurai");
  const [distance, setDistance] = useState(150);
  const [tollgate, setTollgate] = useState(250);
  const [tripType, setTripType] = useState("One-Way Drop");
  const [carType, setCarType] = useState("Sedan");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const fareDetails = useMemo(() => {
    const km = Math.max(10, Number(distance) || 0);
    const toll = Math.max(0, Number(tollgate) || 0);
    const rate = CAR_RATES[carType] || CAR_RATES.Sedan;

    const effectiveKm = tripType === "Round Trip" ? km * 2 : km;
    const days = tripType === "Round Trip" ? Math.max(1, Math.ceil(effectiveKm / 300)) : 1;

    const baseFare = effectiveKm * rate.perKm;
    const driverBata = days * rate.bata;
    const totalFare = Math.round(baseFare + driverBata + toll);
    const advanceAmount = Math.round(totalFare * 0.1);
    const balanceAmount = Math.max(0, totalFare - advanceAmount);

    return {
      effectiveKm,
      baseFare,
      driverBata,
      toll,
      totalFare,
      advanceAmount,
      balanceAmount,
    };
  }, [distance, tollgate, tripType, carType]);

  const handleRouteSelect = (route) => {
    const [fromCity, toCity] = route.label.split(" to ");
    setPickup(fromCity || "");
    setDrop(toCity || "");
    setDistance(route.km);
    setTollgate(route.toll);
    setStatusMsg("");
  };

  const buildWhatsAppUrl = (paymentNote = "Advance Pending / Direct WhatsApp Booking") => {
    const text = [
      "🚖 *RouteRaja Cabs - New Booking*",
      `• Name: ${customerName || "Not provided"}`,
      `• Mobile: ${customerPhone || "Not provided"}`,
      `• Pickup: ${pickup || "-"}`,
      `• Drop: ${drop || "-"}`,
      `• Trip Type: ${tripType}`,
      `• Car Type: ${carType}`,
      pickupDate ? `• Date: ${pickupDate}` : null,
      pickupTime ? `• Time: ${pickupTime}` : null,
      `• Distance: ${fareDetails.effectiveKm} km`,
      `• Est. Tollgate: ₹${fareDetails.toll}`,
      `• Driver Bata: ₹${fareDetails.driverBata}`,
      `• *All-Inclusive Total: ₹${fareDetails.totalFare}*`,
      `• *10% Advance: ₹${fareDetails.advanceAmount}*`,
      `• Status: ${paymentNote}`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/919342297626?text=${encodeURIComponent(text)}`;
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    if (!pickup.trim() || !drop.trim()) {
      setStatusMsg("Please enter both Pickup and Drop locations.");
      return;
    }
    if (!customerPhone.trim()) {
      setStatusMsg("Please enter your mobile number.");
      return;
    }

    const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

    if (!razorpayKey) {
      window.open(buildWhatsAppUrl("Booked via WhatsApp (Razorpay keys pending)"), "_blank");
      setStatusMsg("Booking details prepared for WhatsApp (9342297626).");
      return;
    }

    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: fareDetails.advanceAmount }),
      });

      const data = await res.json();
      if (!res.ok || !data.orderId) {
        throw new Error(data.error || "Order creation failed");
      }

      if (typeof window !== "undefined" && window.Razorpay) {
        const options = {
          key: razorpayKey,
          amount: data.amount,
          currency: "INR",
          name: "RouteRaja Cabs",
          description: `10% Advance (${pickup} to ${drop})`,
          order_id: data.orderId,
          prefill: {
            name: customerName,
            contact: customerPhone,
          },
          handler: function (response) {
            const waUrl = buildWhatsAppUrl(
              `Paid 10% Advance (₹${fareDetails.advanceAmount}) | Payment ID: ${response.razorpay_payment_id}`
            );
            window.open(waUrl, "_blank");
            setStatusMsg("Payment successful! Opening WhatsApp confirmation...");
          },
          theme: {
            color: "#f59e0b",
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        window.open(buildWhatsAppUrl(), "_blank");
      }
    } catch {
      window.open(buildWhatsAppUrl("Fallback to WhatsApp Booking"), "_blank");
      setStatusMsg("Opening WhatsApp booking directly.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && (
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      )}

      {/* Header */}
      <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="RouteRaja Cabs"
              className="w-12 h-12 rounded-lg object-contain border border-slate-200 bg-white"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-bold leading-tight text-slate-900">
                RouteRaja Cabs
              </h1>
              <p className="text-xs text-slate-600">
                Safe • Reliable • Transparent Outstation &amp; Drop Cabs
              </p>
            </div>
          </div>

          <a
            href="tel:+919342297626"
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs sm:text-sm px-3.5 py-2.5 rounded-lg whitespace-nowrap transition"
          >
            Call +91 93422 97626
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Booking Form */}
        <section className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-xl">
          <div className="mb-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
              Instant Fare &amp; Booking
            </span>
            <h2 className="text-xl sm:text-2xl font-bold mt-2">
              Instant Cab Booking &amp; Live Fare
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Enter your route and car type to calculate all-inclusive fare and pay just 10% advance.
            </p>
          </div>

          <form onSubmit={handleBookingSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pickup Location *
                </label>
                <input
                  type="text"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Drop Location *
                </label>
                <input
                  type="text"
                  value={drop}
                  onChange={(e) => setDrop(e.target.value)}
                  placeholder="e.g. Madurai"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Approx Distance (KM)
                </label>
                <input
                  type="number"
                  min="10"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Est. Tollgate (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={tollgate}
                  onChange={(e) => setTollgate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trip Type
                </label>
                <select
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="One-Way Drop">One-Way Drop</option>
                  <option value="Round Trip">Round Trip</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Vehicle Type
                </label>
                <select
                  value={carType}
                  onChange={(e) => setCarType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Sedan">Sedan (₹14/km)</option>
                  <option value="SUV">SUV (₹19/km)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pickup Time
                </label>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            {statusMsg && (
              <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {statusMsg}
              </p>
            )}

            <div className="pt-1 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 px-4 rounded-xl text-sm transition cursor-pointer"
              >
                Pay 10% Advance (₹{fareDetails.advanceAmount}) &amp; Book
              </button>

              <a
                href={buildWhatsAppUrl("Quick WhatsApp Enquiry")}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl text-sm text-center transition"
              >
                WhatsApp Now
              </a>
            </div>
          </form>
        </section>

        {/* Right Column: Fare Summary & Popular Routes */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  All-Inclusive Total
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {pickup || "Pickup"} → {drop || "Drop"} ({fareDetails.effectiveKm} km)
                </p>
              </div>
              <p className="text-3xl font-extrabold text-amber-400">
                ₹{fareDetails.totalFare}
              </p>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Base Fare ({carType})</span>
                <span>₹{fareDetails.baseFare}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Driver Bata</span>
                <span>₹{fareDetails.driverBata}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Est. Tollgate</span>
                <span>₹{fareDetails.toll}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-800/90 rounded-xl px-3.5 py-2.5 mt-3 border border-slate-700">
                <span className="font-semibold text-white">10% Booking Advance</span>
                <span className="text-lg font-bold text-emerald-400">
                  ₹{fareDetails.advanceAmount}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-400 pt-1">
                <span>Balance after trip</span>
                <span>₹{fareDetails.balanceAmount}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-3">
              Quick Select Popular Routes:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {POPULAR_ROUTES.map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => handleRouteSelect(route)}
                  className="text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-3 py-2.5 transition cursor-pointer"
                >
                  <p className="text-xs font-semibold text-white">{route.label}</p>
                  <p className="text-[11px] text-amber-400 mt-0.5">
                    {route.km} km • Toll ~₹{route.toll}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-300 py-5 px-4 mt-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-center sm:text-left">
          <div>
            <span className="font-bold text-white">RouteRaja Cabs</span> • Phone / WhatsApp:{" "}
            <a href="tel:+919342297626" className="text-amber-400 hover:underline">
              +91 93422 97626
            </a>
          </div>
          <div>
            Email:{" "}
            <a href="mailto:routeraja.cabs@gmail.com" className="hover:underline">
              routeraja.cabs@gmail.com
            </a>{" "}
            •{" "}
            <a
              href="https://routerajacabs.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 font-semibold hover:underline"
            >
              routerajacabs.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
