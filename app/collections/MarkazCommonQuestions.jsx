"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export default function CommonQuestions() {
  const [openIndex, setOpenIndex] = useState(null);

  const questions = [
    {
      question: "What is Markaz and how does it work?",
      answer:
        "Markaz is Pakistan's online marketplace — shop millions of products across fashion, beauty, electronics, home and more from thousands of trusted Pakistani sellers. Browse, place your order in Pakistani Rupees, and pay online or cash on delivery. Markaz handles seller payouts, shipping and buyer protection, so you only deal with one party no matter how many sellers your order touches.",
    },
    {
      question: "Is cash on delivery available on Markaz?",
      answer:
        "Yes — cash on delivery (COD) is available on Markaz across every major Pakistani city including Karachi, Lahore, Faisalabad, Islamabad, Rawalpindi, Multan, Peshawar and Quetta. You pay in PKR only when the order arrives at your doorstep. No card, no advance payment, no separate seller verification required from your end.",
    },
    {
      question: "How long does delivery take on Markaz?",
      answer:
        "Most orders are delivered within 3–5 business days from sellers based in Lahore, Karachi and Faisalabad. Same-city express options are available on selected products. Individual product pages show the live delivery estimate from the seller and the route — always check there for the most accurate window before checkout.",
    },
    {
      question: "What is the return policy on Markaz orders?",
      answer:
        "Markaz offers a 7-day return window from the day your order is delivered. If the product doesn't match the description, has a defect, or doesn't fit, request a return through your orders page and the seller will arrange a pickup. Refunds are processed back to your original payment method or as Markaz wallet credit, your choice.",
    },
    {
      question: "Can I become a reseller on Markaz?",
      answer:
        "Yes — alongside shopping for yourself, Markaz lets you resell and earn. Sign up to access reseller pricing, share-to-WhatsApp tools, a profit calculator on every product, and a single-shipment workflow when your customer places an order. There's no minimum order — start with a single item — and no upfront inventory, since you only buy what your customer has already paid for.",
    },
    {
      question: "Do I need a business registration to sell on Markaz?",
      answer:
        "No business registration is required to start reselling on Markaz. You can sign up with a Pakistani mobile number, list products to your WhatsApp and social channels using the share tools, and start earning a margin on every order your customers place. Markaz handles the supplier transaction, shipping and customer support behind the scenes.",
    },
  ];

  const toggleQuestion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="w-full bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">

        {/* Heading */}
        <div className="mb-8 text-left">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Markaz — common questions
          </h2>

          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Everything Pakistani shoppers ask before their first Markaz order.
            Tap a question to expand.
          </p>
        </div>

        {/* Questions */}
        <div className="max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {questions.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={item.question}
                className={`border-b border-gray-200 last:border-b-0 ${
                  isOpen ? "bg-gray-50" : "bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-gray-50 sm:px-6"
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-semibold text-slate-900 sm:text-lg">
                    {item.question}
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                    {isOpen ? (
                      <Minus size={18} strokeWidth={2} />
                    ) : (
                      <Plus size={18} strokeWidth={2} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Trust features */}
        <div className="mt-8 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-gray-50 px-4 py-4 text-left">
            <p className="text-sm font-semibold text-slate-900">
              Cash on delivery
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 px-4 py-4 text-left">
            <p className="text-sm font-semibold text-slate-900">
              Pakistan-wide shipping
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 px-4 py-4 text-left">
            <p className="text-sm font-semibold text-slate-900">
              7-day returns
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 px-4 py-4 text-left">
            <p className="text-sm font-semibold text-slate-900">
              Verified sellers
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}