'use client';

import { Apple, Play } from "lucide-react";
import { PLAY_STORE_URL, APP_STORE_URL } from "@/lib/store-links";

export const AppStoreButtons = ({ variant = "dark" }: { variant?: "dark" | "light" }) => {
  const base = variant === "dark"
    ? "bg-white/10 border-white/10 text-white hover:bg-signal hover:border-signal"
    : "bg-jet border-jet text-bone hover:bg-signal hover:border-signal";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      <a
        href={APP_STORE_URL ?? "#"}
        {...(APP_STORE_URL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`relative flex items-center gap-3 px-6 py-3 rounded-full border transition-all duration-300 ${base}`}
      >
        <Apple className="w-6 h-6" />
        <div className="text-left">
          <span className="block text-[11px] font-body opacity-80">Download on the</span>
          <span className="block text-sm font-display font-medium">App Store</span>
        </div>
        {!APP_STORE_URL && (
          <span className="absolute -top-2 -right-2 px-2 py-0.5 text-[11px] font-body font-medium bg-signal text-white rounded-full">
            Soon
          </span>
        )}
      </a>
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center gap-3 px-6 py-3 rounded-full border transition-all duration-300 ${base}`}
      >
        <Play className="w-6 h-6" />
        <div className="text-left">
          <span className="block text-[11px] font-body opacity-80">Get it on</span>
          <span className="block text-sm font-display font-medium">Google Play</span>
        </div>
      </a>
    </div>
  );
};
