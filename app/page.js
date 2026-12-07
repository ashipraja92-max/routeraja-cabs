"use client";

import React, { useState, useMemo } from "react";

const ROUTE_DATA = [
  { from: "Chennai", to: "Madurai", km: 450, toll: 600 },
  { from: "Chennai", to: "Trichy", km: 330, toll: 480 },
  { from: "Chennai", to: "Coimbatore", km: 510, toll: 720 },
  { from: "Chennai", to: "Salem", km: 345, toll: 480 },
  { from: "Chennai", to: "Kumbakonam", km: 295, toll: 420 },
  { from: "Chennai", to: "Rameshwaram", km: 560, toll: 780 },
  { from: "Chennai", to: "Pondicherry", km: 155, toll: 180 },
  { from: "Chennai", to: "Tirupati", km: 135, toll: 160 },
  { from: "Madurai", to: "Chennai", km: 450, toll: 600 },
  { from: "Trichy", to: "Chennai", km: 330, toll: 480 },
  { from: "Coimbatore", to: "Chennai", km: 510, toll: 720 },
];

const CITY_LIST = [
  "Chennai",
  "Madurai",
  "Trichy",
  "Coimbatore",
  "Salem",
  "Kumbakonam",
  "Rameshwaram",
  "Pondicherry",
  "Tirupati",
];

const VEHICLE_CATEGORIES = {
  Sedan: { label: "Sedan (Dzire / Etios)", perKm: 14, bata: 400 },
  SUV: { label: "SUV (Ertiga / Xylo)", perKm: 19, bata: 500 },
  Innova: { label: "Innova / Crysta", perKm: 22, bata: 600 },
};

const PLATFORM_SERVICE_FEE = 100;
const GST_ON_SERVICE = 50;
const TOTAL_SERVICE_CHARGES = PLATFORM_SERVICE_FEE + GST_ON_SERVICE; // ₹150

function findAutoRoute(pickupCity, dropCity) {
  const p = (pickupCity || "").trim().toLowerCase();
  const d = (dropCity || "").trim().toLowerCase();
  if (!p || !d || p === d) return null;

  const exact = ROUTE_DATA.find(
    (item) => item.from.toLowerCase() === p && item.to.toLowerCase() === d
  );
  if (exact) return { km: exact.km, toll: exact.toll };

  const reverse = ROUTE_DATA.find(
    (item) => item.from.toLowerCase() === d && item.to.toLowerCase() === p
  );
  if (reverse) return { km: reverse.km, toll: reverse.toll };

  return null;
}

export default function HomePage() {
  const [pickup, setPickup] = useState("Chennai");
  const [drop, setDrop] = useState("Madurai");
  const [distance, setDistance] = useState(450);
  const [tollgate, setTollgate] = useState(600);
  const [tripType, setTripType] = useState("One-Way Drop");
  const [vehicleCategory, setVehicleCategory] = useState("Sedan");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const applyLocationChange = (nextPickup, nextDrop) => {
    setPickup(nextPickup);
    setDrop(nextDrop);
    const matched = findAutoRoute(nextPickup, nextDrop);
    if (matched) {
      setDistance(matched.km);
      setTollgate(matched.toll);
    }
    setStatusMsg("");
  };

  const fareSummary = useMemo(() => {
    const km = Math.max(10, Number(distance) || 0);
    const toll = Math.max(0, Number(tollgate) || 0);
    const vehicle = VEHICLE_CATEGORIES[vehicleCategory] || VEHICLE_CATEGORIES.Sedan;

    const effectiveKm = tripType === "Round Trip" ? km * 2 : km;
    const days =
      tripType === "Round Trip" ? Math.max(1, Math.ceil(effectiveKm / 300)) : 1;

    const baseFare = Math.round(effectiveKm * vehicle.perKm);
    const driverBata = Math.round(days * vehicle.bata);
    const totalAmount = Math.round(
      baseFare + driverBata + toll + TOTAL_SERVICE_CHARGES
    );
    const advanceAmount = Math.round(totalAmount * 0.1);
    const balanceAmount = Math.max(0, totalAmount - advanceAmount);

    return {
      effectiveKm,
      baseFare,
      driverBata,
      toll,
      platformFee: PLATFORM_SERVICE_FEE,
      gstFee: GST_ON_SERVICE,
      serviceCharges: TOTAL_SERVICE_CHARGES,
      totalAmount,
      advanceAmount,
      balanceAmount,
    };
  }, [distance, tollgate, tripType, vehicleCategory]);

  const buildWhatsAppUrl = (paymentStatus = "WhatsApp Booking Request") => {
    const lines = [
      "🚖 *RouteRaja Cabs - Booking*",
      `• Name: ${customerName || "Not provided"}`,
      `• Mobile: ${customerPhone || "Not provided"}`,
      `• Pickup: ${pickup || "-"}`,
      `• Drop: ${drop || "-"}`,
      pickupDate ? `• Pickup Date: ${pickupDate}` : null,
      pickupTime ? `• Pickup Time: ${pickupTime}` : null,
      `• Trip Type: ${tripType}`,
      `• Vehicle Category: ${vehicleCategory}`,
      `• Estimated Distance: ${fareSummary.effectiveKm} km`,
      `• Base Fare: ₹${fareSummary.baseFare}`,
      `• Driver Bata: ₹${fareSummary.driverBata}`,
      `• Est. Tollgate: ₹${fareSummary.toll}`,
      `• Service Charges (Booking Fee ₹${fareSummary.platformFee} + GST ₹${fareSummary.gstFee}): ₹${fareSummary.serviceCharges}`,
      `• *Total Amount: ₹${fareSummary.totalAmount}*`,
      `• *10% Advance: ₹${fareSummary.advanceAmount}*`,
      `• Status: ${paymentStatus}`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/919342297626?text=${encodeURIComponent(lines)}`;
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    if (!pickup.trim() || !drop.trim()) {
      setStatusMsg("Please enter both Pickup Location and Drop Location.");
      return;
    }
    if (!customerPhone.trim()) {
      setStatusMsg("Please enter your mobile number.");
      return;
    }

    const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

    if (!razorpayKey) {
      window.open(
        buildWhatsAppUrl("Booked via WhatsApp (Razorpay keys pending)"),
        "_blank"
      );
      setStatusMsg("Booking details sent to WhatsApp (+91 93422 97626).");
      return;
    }

    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: fareSummary.advanceAmount }),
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
            const url = buildWhatsAppUrl(
              `Paid 10% Advance (₹${fareSummary.advanceAmount}) | ID: ${response.razorpay_payment_id}`
            );
            window.open(url, "_blank");
            setStatusMsg("Payment completed! Opening WhatsApp confirmation...");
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

      <datalist id="city-options">
        {CITY_LIST.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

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
                Outstation Drop &amp; Round Trip • 24/7 Service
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

      {/* Main */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Booking Form */}
        <section className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-xl">
          <div className="mb-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
              Auto Distance &amp; Toll Fare
            </span>
            <h2 className="text-xl sm:text-2xl font-bold mt-2">
              Instant Cab Booking &amp; Live Fare
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select or type Pickup and Drop locations to auto-fill estimated KM and tollgate.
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
                  list="city-options"
                  value={pickup}
                  onChange={(e) => applyLocationChange(e.target.value, drop)}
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
                  list="city-options"
                  value={drop}
                  onChange={(e) => applyLocationChange(pickup, e.target.value)}
                  placeholder="e.g. Madurai"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pickup Date *
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pickup Time *
                </label>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Vehicle Category
                </label>
                <select
                  value={vehicleCategory}
                  onChange={(e) => setVehicleCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {Object.entries(VEHICLE_CATEGORIES).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.label} — ₹{cfg.perKm}/km
                    </option>
                  ))}
                </select>
              </div>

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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimated Distance (KM)
                </label>
                <input
                  type="number"
                  min="10"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimated Tollgate (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={tollgate}
                  onChange={(e) => setTollgate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                Pay 10% Advance (₹{fareSummary.advanceAmount}) &amp; Book
              </button>

              <a
                href={buildWhatsAppUrl("Quick WhatsApp Booking")}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl text-sm text-center transition"
              >
                WhatsApp Now
              </a>
            </div>
          </form>
        </section>

        {/* Fare Breakdown & Popular Routes */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Total Amount
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {pickup || "Pickup"} → {drop || "Drop"} • {fareSummary.effectiveKm} km
                </p>
              </div>
              <p className="text-3xl font-extrabold text-amber-400">
                ₹{fareSummary.totalAmount}
              </p>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Base Fare ({vehicleCategory})</span>
                <span>₹{fareSummary.baseFare}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Driver Bata</span>
                <span>₹{fareSummary.driverBata}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Est. Tollgate</span>
                <span>₹{fareSummary.toll}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Booking &amp; Dispatch Fee</span>
                <span>₹{fareSummary.platformFee}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>GST on Service Charges</span>
                <span>₹{fareSummary.gstFee}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-amber-300 border-t border-slate-800 pt-2">
                <span>Total Service Charges (incl. GST)</span>
                <span>₹{fareSummary.serviceCharges}</span>
              </div>

              <div className="flex justify-between items-center bg-slate-800/90 rounded-xl px-3.5 py-2.5 mt-3 border border-slate-700">
                <span className="font-semibold text-white">Payable Now (10% Advance)</span>
                <span className="text-lg font-bold text-emerald-400">
                  ₹{fareSummary.advanceAmount}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-400 pt-1">
                <span>Balance after trip</span>
                <span>₹{fareSummary.balanceAmount}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-3">
              Popular Routes (Auto KM &amp; Toll):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROUTE_DATA.slice(0, 6).map((route) => (
                <button
                  key={`${route.from}-${route.to}`}
                  type="button"
                  onClick={() => applyLocationChange(route.from, route.to)}
                  className="text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-3 py-2.5 transition cursor-pointer"
                >
                  <p className="text-xs font-semibold text-white">
                    {route.from} to {route.to}
                  </p>
                  <p className="text-[11px] text-amber-400 mt-0.5">
                    {route.km} km • Toll ₹{route.toll}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate
