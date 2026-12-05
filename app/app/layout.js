import "../globals.css";

export const metadata = {
  title: "RouteRaja Cabs - One Way Drop Taxi & Outstation Cabs",
  description:
    "Reliable one-way drop taxi, airport drop and transfer, local packages, and outstation cab services.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
