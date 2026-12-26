import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import ConditionalFooter from "@/components/ConditionalFooter";
import "./globals.css";

export const metadata = {
  title: {
    default: "Markaz — Shop Online in Pakistan",
    template: "%s | Markaz",
  },
  description:
    "Shop fashion, beauty, home essentials and more from trusted Pakistani sellers. Cash on delivery, Pakistan-wide shipping and 7-day returns.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className="min-h-screen bg-slate-50 font-sans text-slate-900"
        suppressHydrationWarning
      >
        <Navbar />
        {children}
        <ConditionalFooter />
        {/* Mounted once for the whole app (was only on one admin page). */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: "12px", fontSize: "14px" },
            success: { iconTheme: { primary: "#059669", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
