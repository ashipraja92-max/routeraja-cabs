"use client";
import { useState } from "react";
import Script from "next/script";

const CONTACT_INFO = {
  phoneDisplay: "+91 93422 97626",
  phoneClean: "919342297626",
  whatsappClean: "919342297626",
  email: "routeraja.cabs@gmail.com",
  website: "https://routerajacabs.in",
  websiteDisplay: "routerajacabs.in",
};

const CAR_RATES = {
  Mini: { oneWay: 13, roundTrip: 13, bata: 400 },
  Sedan: { oneWay: 15, roundTrip: 14, bata: 500 },
  SUV: { oneWay: 20, roundTrip: 18, bata: 500 },
  "Innova / Crysta": { oneWay: 22, roundTrip: 21, bata: 600 },
  "Tempo Traveller": { oneWay: 25, roundTrip: 24, bata: 700 },
};

const POPULAR_ROUTES = [
  { name: "Chennai to Madurai", km: 460, toll: 650 },
  { name: "Chennai to Trichy", km: 330, toll: 450 },
  { name: "Chennai to Coimbatore", km: 510, toll: 750 },
  { name: "Chennai to Salem", km: 345, toll: 480 },
  { name: "Chennai to Kumbakonam", km: 295, toll: 350 },
  { name: "Chennai to Rameshwaram", km: 560, toll: 700 },
];

export default function HomePage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pickup: "",
    drop: "",
    distanceKm: 150,
    estimatedToll: 250,
    date: "",
    time: "",
    returnDate: "",
    tripType: "One-Way Drop",
    carType: "Sedan",
  });
  const [loadingPay, setLoadingPay] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "distanceKm" || name === "estimatedToll" ? Number(value) : value,
    }));
  };

  // Live Fare Calculation
  const rateInfo = CAR_RATES[formData.carType] || CAR_RATES.Sedan;
  const isRoundTrip = formData.tripType === "Round Trip";
  const effectiveKm = isRoundTrip ? Math.max(formData.distanceKm, 250) : formData.distanceKm;
  const perKm = isRoundTrip ? rateInfo.roundTrip : rateInfo.oneWay;
  const baseFare = Math.round(effectiveKm * perKm);
  const driverBata = rateInfo.bata;
  const tollAmount = Math.round(formData.estimatedToll || 0);
  const totalFare = baseFare + driverBata + tollAmount;
  const advanceAmount = Math.round(totalFare * 0.1);

  const openWhatsApp = (paymentId = "Pay at Pickup / Pending") => {
    const lines = [
      "🚕 *New Booking Confirmed — RouteRaja Cabs*",
      `• *Name:* ${formData.name || "Customer"}`,
      `• *Phone:* ${formData.phone || "Not shared"}`,
      `• *Pickup:* ${formData.pickup}`,
      `• *Drop:* ${formData.drop}`,
      `• *Date & Time:* ${formData.date} | ${formData.time}`,
      ...(isRoundTrip && formData.returnDate ? [`• *Return Date:* ${formData.returnDate}`] : []),
      `• *Trip Type:* ${formData.tripType}`,
      `• *Car Type:* ${formData.carType}`,
      `• *Distance:* ${effectiveKm} KM`,
      `• *Total Est. Fare:* ₹${totalFare} (Incl. Bata ₹${driverBata} + Toll ₹${tollAmount})`,
      `• *10% Advance Paid:* ₹${advanceAmount}`,
      `• *Payment Ref:* ${paymentId}`,
      `• *Contact:* ${CONTACT_INFO.phoneDisplay} | ${CONTACT_INFO.email}`,
      `📍 Sent from ${CONTACT_INFO.websiteDisplay}`,
    ];
    const url = `https://wa.me/${CONTACT_INFO.whatsappClean}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleRazorpayPayment = async (e) => {
    e.preventDefault();
    if (!formData.pickup || !formData.drop || !formData.phone) {
      alert("தயவுசெய்து Pickup, Drop மற்றும் Mobile Number-ஐ உள்ளிடவும்.");
      return;
    }

    setLoadingPay(true);
    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: advanceAmount }),
      });
      const data = await res.json();

      if (!data.orderId) {
        openWhatsApp("Direct WhatsApp Booking");
        setLoadingPay(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: "INR",
        name: "RouteRaja Cabs",
        description: `10% Advance (${formData.carType} - ${effectiveKm} KM)`,
        order_id: data.orderId,
        handler: function (response) {
          openWhatsApp(response.razorpay_payment_id);
        },
        prefill: {
          name: formData.name,
          contact: formData.phone,
        },
        theme: { color: "#eab308" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      openWhatsApp("Direct WhatsApp Booking");
    } finally {
      setLoadingPay(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Header with Custom Logo */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="RouteRaja Cabs"
              className="h-12 w-auto object-contain rounded-lg"
            />
            <div>
              <h1 className="font-bold text-lg leading-tight text-slate-900">RouteRaja Cabs</h1>
              <p className="text-xs text-slate-500">Your Route. Your Journey. Our Service.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/${CONTACT_INFO.whatsappClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3.5 py-2 rounded-lg text-sm transition"
            >
              WhatsApp
            </a>
            <a
              href={`tel:${CONTACT_INFO.phoneClean}`}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition"
            >
              Call {CONTACT_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </header>

      {/* Main Booking & Live Fare Calculator */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-start">
        <form
          onSubmit={handleRazorpayPayment}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4"
        >
          <h2 className="text-xl font-bold">Instant Cab Booking & Live Fare</h2>

          <div className="grid grid-cols-2 gap-3">
            <input
              name="pickup"
              placeholder="Pickup Location *"
              value={formData.pickup}
              onChange={handleChange}
              required
              className="border p-2.5 rounded-lg text-sm w-full"
            />
            <input
              name="drop"
              placeholder="Drop Location *"
              value={formData.drop}
              onChange={handleChange}
              required
              className="border p-2.5 rounded-lg text-sm w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500">Approx Distance (KM)</label>
              <input
                type="number"
                name="distanceKm"
                min="10"
                value={formData.distanceKm}
                onChange={handleChange}
                className="border p-2.5 rounded-lg text-sm w-full"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Est. Tollgate (₹)</label>
              <input
                type="number"
                name="estimatedToll"
                min="0"
                value={formData.estimatedToll}
                onChange={handleChange}
                className="border p-2.5 rounded-lg text-sm w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              name="tripType"
              value={formData.tripType}
              onChange={handleChange}
              className="border p-2.5 rounded-lg text-sm w-full"
            >
              <option value="One-Way Drop">One-Way Drop</option>
              <option value="Round Trip">Round Trip (Min 250 KM)</option>
            </select>
            <select
              name="carType"
              value={formData.carType}
              onChange={handleChange}
              className="border p-2.5 rounded-lg text-sm w-full"
            >
              {Object.keys(CAR_RATES).map((car) => (
                <option key={car} value={car}>
                  {car}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="border p-2.5 rounded-lg text-sm w-full"
            />
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="border p-2.5 rounded-lg text-sm w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              className="border p-2.5 rounded-lg text-sm w-full"
            />
            <input
              name="phone"
              placeholder="Mobile Number *"
              value={formData.phone}
              onChange={handleChange}
              required
              className="border p-2.5 rounded-lg text-sm w-full"
            />
          </div>

          <button
            type="submit"
            disabled={loadingPay}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition cursor-pointer"
          >
            {loadingPay ? "Processing..." : `Pay 10% Advance (₹${advanceAmount}) & Book`}
          </button>
        </form>

        {/* Live Fare Breakdown Card */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md space-y-4">
          <h3 className="text-lg font-bold text-amber-400">Live Fare Estimate</h3>
          <div className="space-y-2 text-sm border-b border-slate-700 pb-4">
            <div className="flex justify-between">
              <span>Vehicle & Trip</span>
              <span>
                {formData.carType} ({formData.tripType})
              </span>
            </div>
            <div className="flex justify-between">
              <span>Effective Distance</span>
              <span>
                {effectiveKm} KM × ₹{perKm}/km
              </span>
            </div>
            <div className="flex justify-between">
              <span>Base Fare</span>
              <span>₹{baseFare}</span>
            </div>
            <div className="flex justify-between">
              <span>Driver Bata</span>
              <span>₹{driverBata}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tollgate</span>
              <span>₹{tollAmount}</span>
            </div>
          </div>
          <div className="flex justify-between text-xl font-bold">
            <span>All-Inclusive Total</span>
            <span className="text-amber-400">₹{totalFare}</span>
          </div>
          <div className="bg-slate-800 p-3 rounded-lg flex justify-between items-center text-sm">
            <span>10% Booking Advance</span>
            <span className="font-bold text-green-400">₹{advanceAmount}</span>
          </div>

          {/* Quick Route Selectors */}
          <div className="pt-2">
            <p className="text-xs text-slate-400 mb-2">Quick Select Popular Routes:</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_ROUTES.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      pickup: "Chennai",
                      drop: r.name.replace("Chennai to ", ""),
                      distanceKm: r.km,
                      estimatedToll: r.toll,
                    }))
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-md border border-slate-700"
                >
                  {r.name} ({r.km} km)
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer with Contact Info */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 px-4 py-6 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white">RouteRaja Cabs</p>
            <p className="text-xs text-slate-400">
              Phone / WhatsApp:{" "}
              <a href={`tel:${CONTACT_INFO.phoneClean}`} className="underline hover:text-amber-400">
                {CONTACT_INFO.phoneDisplay}
              </a>{" "}
              • Email:{" "}
              <a href={`mailto:${CONTACT_INFO.email}`} className="underline hover:text-amber-400">
                {CONTACT_INFO.email}
              </a>
            </p>
          </div>
          <a
            href={CONTACT_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:underline font-medium"
          >
            {CONTACT_INFO.websiteDisplay}
          </a>
        </div>
      </footer>
    </div>
  );
}
