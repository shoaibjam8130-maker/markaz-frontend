import {
  Banknote,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

export default function BuiltForPakistan() {
  const features = [
    {
      icon: Banknote,
      title: "Cash on delivery",
      description: "Pay when it arrives — every city in Pakistan",
    },
    {
      icon: Truck,
      title: "Fast delivery",
      description: "3–5 day shipping nationwide",
    },
    {
      icon: ShieldCheck,
      title: "Secure payment",
      description: "Your data protected on every order",
    },
    {
      icon: RotateCcw,
      title: "7-day returns",
      description: "Easy returns on every order",
    },
  ];

  return (
    <section className="w-full bg-slate-900 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">

        {/* Heading */}
        <div className="text-left">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            <span className="font-serif">
              Built for{" "}
              <span className="text-emerald-400">Pakistan.</span>
            </span>{" "}
            Trusted{" "}
            <span className="text-emerald-200">nationwide.</span>
          </h2>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-xl border border-white/10 bg-white/5 p-3 text-center shadow-md transition duration-200 hover:-translate-y-1 hover:bg-white/10 hover:shadow-lg sm:p-4"
              >
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15">
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className="text-emerald-400"
                  />
                </div>

                <h3 className="mt-2 text-sm font-bold text-white">
                  {feature.title}
                </h3>

                <p className="mt-1 text-xs leading-4 text-slate-300">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}