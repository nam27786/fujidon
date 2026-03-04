import { openZaloChat } from "@/lib/zalo";

export default function ZaloFloat() {
  return (
    <button
      onClick={openZaloChat}
      aria-label="Nhắn tin Zalo"
      className="fixed right-5 bottom-6 z-50 flex items-center gap-2.5 group"
      style={{ filter: "drop-shadow(0 4px 16px rgba(0,120,240,0.35))" }}
    >
      {/* Tooltip */}
      <span className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 bg-foreground text-primary-foreground font-dm text-xs px-3 py-1.5 rounded-sm whitespace-nowrap pointer-events-none">
        Nhắn Zalo ngay
      </span>

      {/* Button */}
      <div className="relative w-14 h-14 rounded-full overflow-hidden">
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-blue-500/30 animate-ping" />
        <span className="absolute inset-1 rounded-full bg-blue-500/20 animate-ping" style={{ animationDelay: "0.3s" }} />

        {/* Main icon */}
        <div className="relative w-full h-full bg-[#0068ff] rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-200">
          {/* Zalo SVG logo */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16 2C8.268 2 2 8.268 2 16c0 2.388.616 4.632 1.696 6.584L2 30l7.664-1.664A13.913 13.913 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z"
              fill="white"
              fillOpacity="0.15"
            />
            <text x="7" y="21" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="13" fill="white">
              Zalo
            </text>
          </svg>
        </div>
      </div>
    </button>
  );
}
