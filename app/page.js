"use client";

import { useState } from "react";

const PHONE_DISPLAY = "+91 93422 97626";
const PHONE_CLEAN = "919342297626";

const TARIFF_ITEMS = [
  {
    type: "One-Way Drop",
    rates: "Sedan ₹15/km • SUV ₹20/km • Innova/Crysta ₹21–23/km",
    bata: "Driver Bata: ₹500",
    badge: "Popular",
  },
  {
    type: "Round Trip Outstation",
    rates: "Mini ₹13/km • Sedan ₹14/km • SUV ₹18–19/km • Innova ₹20–22/km",
    bata: "Tempo ₹23–25/km • Bata ₹500/day",
    badge: "Best Value",
  },
  {
    type: "Chennai Local",
    rates: "Mini ₹250 • Sedan ₹300 • SUV ₹400 • Premium ₹450",
    bata: "Base per 1hr / 10km • Flexible packages",
    badge: "24/7 City",
  },
  {
    type: "Airport Transfers",
    rates: "Pickup & Drop across Chennai & major cities",
    bata: "Route-wise transparent flat fare",
    badge: "On-Time",
  },
];

const FLEET_CARS = [
  { name: "Sedan", models: "Etios, Dzire", seats: "4+1 Seats", luggage: "3 Bags" },
  { name: "SUV / Family Cab", models: "Ertiga, Triber", seats: "6+1 / 7+1 Seats", luggage: "4–5 Bags" },
  { name: "Premium SUV", models: "Innova, Innova Crysta", seats: "7+1 Seats", luggage: "5+ Bags" },
  { name: "Group Travel", models: "Tempo Traveller", seats: "12–17 Seats", luggage: "Large Luggage" },
];

const POPULAR_ROUTES = [
  "Chennai to Madurai Taxi",
  "Chennai to Trichy Cab",
  "Chennai to Coimbatore Taxi",
  "Chennai to Salem Cab",
  "Chennai to Kumbakonam Taxi",
  "Chennai to Rameshwaram Cab",
];

const FAQS = [
  {
    q: "Are Toll, Parking, and Inter-state Permit charges included?",
    a: "Cab fare and Driver Bata are quoted upfront. Tollgate, parking, hill station, and inter-state permit charges apply as actuals with no hidden surprises.",
  },
  {
    q: "How will I get driver and cab details after booking?",
    a: "Once your booking request is received on WhatsApp, our team assigns your vehicle and shares driver & cab details well ahead of pickup.",
  },
  {
    q: "Can I book both One-Way and Round Trip rides?",
    a: "Yes! We operate One-Way Drop Taxi, Round Trip Outstation, Local Packages, and Airport Transfers across Tamil Nadu.",
  },
];

export default function HomePage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pickup: "",
    drop: "",
    date: "",
    time: "",
    returnDate: "",
    passengers: "4",
    baggage: "Medium luggage",
    tripType: "One-Way Drop",
    carType: "Sedan",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const lines = [
      "🚖 *New Booking Request — RouteRaja Cabs*",
      `• *Name:* ${formData.name || "Customer"}`,
      `• *Phone:* ${formData.phone || "Not shared"}`,
      `• *Pickup:* ${formData.pickup}`,
      `• *Drop:* ${formData.drop}`,
      `• *Date & Time:* ${formData.date} | ${formData.time}`,
      ...(formData.tripType === "Round Trip" && formData.returnDate
        ? [`• *Return Date:* ${formData.returnDate}`]
        : []),
      `• *Trip Type:* ${formData.tripType}`,
      `• *Car Type:* ${formData.carType}`,
      `• *Passengers:* ${formData.passengers} | *Baggage:* ${formData.baggage}`,
      "🌐 Sent from routerajacabs.in",
    ];
    const url = `https://wa.me/${PHONE_CLEAN}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a]">
      <header className="sticky top-0 z-50 bg-[#0b1f3a]/95 backdrop-blur border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#facc15] text-[#0b1f3a] font-extrabold flex items-center justify-center text-lg shadow">
              RR
            </span>
            <div>
              <div className="font-extrabold tracking-tight text-base sm:text-lg leading-none">
                RouteRaja <span className="text-[#facc15]">Cabs</span>
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                Your Route. Your Journey. Our Service.
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
            <a href="#booking" className="hover:text-[#facc15] transition">
              Book Now
            </a>
            <a href="#tariff" className="hover:text-[#facc15] transition">
              Tariff
            </a>
            <a href="#fleet" className="hover:text-[#facc15] transition">
              Fleet
            </a>
            <a href="#routes" className="hover:text-[#facc15] transition">
              Routes
            </a>
            <a href="#faq" className="hover:text-[#facc15] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${PHONE_CLEAN}`}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold transition"
            >
              Call Now
            </a>
            <a
              href="#booking"
              className="px-3.5 py-2 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-[#0b1f3a] text-xs sm:text-sm font-bold transition shadow"
            >
              Book Cab
            </a>
          </div>
        </div>
      </header>

      <section
        id="booking"
        className="bg-gradient-to-br from-[#0b1f3a] via-[#102d54] to-[#09182d] text-white py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#fde047]">
              <span>One-Way Drop • Round Trip • Outstation • Airport Taxi</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              Your Route. Your Journey. <span className="text-[#facc15]">Our Service.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              எங்கும் செல்லும் உங்கள் பயணத்துக்கு... எங்களின் நம்பிக்கை! Safe, reliable &amp;
              transparent cab booking across Tamil Nadu with instant WhatsApp confirmation.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={`https://wa.me/${PHONE_CLEAN}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white font-bold text-sm sm:text-base transition shadow-lg"
              >
                WhatsApp Direct ({PHONE_DISPLAY})
              </a>
              <a
                href="#tariff"
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm sm:text-base transition"
              >
                View Tariff
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-lg sm:text-xl font-extrabold text-[#facc15]">Safe</div>
                <div className="text-xs text-slate-300 mt-0.5">Verified &amp; Clean</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-lg sm:text-xl font-extrabold text-[#facc15]">Reliable</div>
                <div className="text-xs text-slate-300 mt-0.5">24/7 Punctual</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-lg sm:text-xl font-extrabold text-[#facc15]">Transparent</div>
                <div className="text-xs text-slate-300 mt-0.5">Clear Tariff</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-[#0f172a] rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-100">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-[#0b1f3a]">Instant Cab Booking</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Enter trip details — sends directly to WhatsApp.
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pickup Location *
                  </label>
                  <input
                    type="text"
                    name="pickup"
                    required
                    placeholder="e.g., Chennai / Thuraipakkam"
                    value={formData.pickup}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Drop Location *
                  </label>
                  <input
                    type="text"
                    name="drop"
                    required
                    placeholder="e.g., Madurai / Trichy"
                    value={formData.drop}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pickup Date *
                  </label>
                  <input
                    type="date"
                    name="date"
                    required
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pickup Time *
                  </label>
                  <input
                    type="time"
                    name="time"
                    required
                    value={formData.time}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trip Type
                  </label>
                  <select
                    name="tripType"
                    value={formData.tripType}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  >
                    <option value="One-Way Drop">One-Way Drop</option>
                    <option value="Round Trip">Round Trip</option>
                    <option value="Outstation & Hill">Outstation &amp; Hill</option>
                    <option value="Local Package">Local Package</option>
                    <option value="Airport Transfer">Airport Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Car Category
                  </label>
                  <select
                    name="carType"
                    value={formData.carType}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  >
                    <option value="Mini">Mini</option>
                    <option value="Sedan">Sedan (Etios / Dzire)</option>
                    <option value="SUV (Ertiga / Triber)">SUV (Ertiga / Triber)</option>
                    <option value="Innova / Crysta">Innova / Crysta</option>
                    <option value="Tempo Traveller">Tempo Traveller</option>
                  </select>
                </div>
              </div>

              {formData.tripType === "Round Trip" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    name="returnDate"
                    value={formData.returnDate}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Passengers
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    name="passengers"
                    value={formData.passengers}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Baggage
                  </label>
                  <input
                    type="text"
                    name="baggage"
                    placeholder="e.g., 2 suit-cases"
                    value={formData.baggage}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0b1f3a] hover:bg-[#133461] text-white font-extrabold text-sm sm:text-base transition shadow-md cursor-pointer"
              >
                Book Now on WhatsApp →
              </button>
            </form>
          </div>
        </div>
      </section>

      <section id="tariff" className="py-14 max-w-6xl mx-auto px-4 w-full">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0b1f3a] bg-[#fef08a] px-3 py-1 rounded-full">
            Transparent Pricing
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] mt-2">
            Clear Cab Tariff &amp; Packages
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Toll, parking, hill station &amp; inter-state permit charges apply as actuals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {TARIFF_ITEMS.map((item) => (
            <div
              key={item.type}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#0b1f3a]">{item.type}</h3>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-[#0b1f3a]">
                    {item.badge}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800 mt-2.5">{item.rates}</p>
              </div>
              <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                {item.bata}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="fleet" className="py-12 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a]">Our Fleet</h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Pick the right vehicle for solo travel, family trips, or group journeys.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {FLEET_CARS.map((car) => (
              <div
                key={car.name}
                className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-extrabold text-base text-[#0b1f3a]">{car.name}</h3>
                  <p className="text-xs font-semibold text-slate-600 mt-1">{car.models}</p>
                </div>
                <div className="text-xs text-slate-500 mt-4 pt-2 border-t border-slate-200 flex justify-between">
                  <span>{car.seats}</span>
                  <span>{car.luggage}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="routes" className="py-12 max-w-6xl mx-auto px-4 w-full">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a]">
          Popular Tamil Nadu Routes
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Frequent one-way drop and round-trip routes across Tamil Nadu.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {POPULAR_ROUTES.map((route) => (
            <a
              key={route}
              href="#booking"
              className="p-4 rounded-xl bg-white hover:bg-[#fef9c3]/50 border border-slate-200 transition flex items-center justify-between"
            >
              <span className="font-bold text-sm text-[#0b1f3a]">{route}</span>
              <span className="text-xs font-bold text-[#0b1f3a]">Book →</span>
            </a>
          ))}
        </div>
      </section>

      <section id="faq" className="py-12 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="bg-[#f8fafc] rounded-2xl p-5 border border-slate-200"
              >
                <h3 className="font-bold text-sm sm:text-base text-[#0b1f3a]">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-[#0b1f3a] text-slate-300 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-extrabold text-white text-base">RouteRaja Cabs</div>
            <div className="text-xs text-slate-400 mt-0.5">
              Your Route. Your Journey. Our Service. | routerajacabs.in
            </div>
          </div>
          <div className="text-xs sm:text-sm">
            24/7 Booking:{" "}
            <a href={`tel:${PHONE_CLEAN}`} className="text-[#facc15] font-bold">
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-3 right-3 z-40 sm:hidden">
        <a
          href={`https://wa.me/${PHONE_CLEAN}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-3 rounded-full bg-[#22c55e] text-white font-bold text-xs shadow-xl block"
        >
          WhatsApp Cab
        </a>
      </div>
    </div>
  );
}
