import { useState, useRef } from "react";
import { Plus, Check, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type MenuItem, formatPrice } from "@/data/menuData";
import { useCartStore } from "@/lib/cartStore";

interface MenuCardProps {
  item: MenuItem;
  index: number;
  onDetail: (item: MenuItem) => void;
}

interface FlyDot {
  id: number;
  x: number;
  y: number;
}

export default function MenuCard({ item, index, onDetail }: MenuCardProps) {
  const delay = `${0.05 * (index % 6)}s`;
  const { add, items, openCart } = useCartStore();
  const cartItem = items.find((c) => c.item.id === item.id);
  const qty = cartItem?.quantity ?? 0;
  const [added, setAdded] = useState(false);
  const [flyDots, setFlyDots] = useState<FlyDot[]>([]);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    add(item);

    // Flash check icon briefly
    setAdded(true);
    setTimeout(() => setAdded(false), 900);

    // Spawn fly dots from button position
    const btn = btnRef.current;
    if (btn) {
      const rect = btn.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      // Cart icon is top-right of screen on navbar — aim roughly there
      const targetX = window.innerWidth - 60;
      const targetY = 30;

      const dotId = Date.now();
      const dot: FlyDot = {
        id: dotId,
        x: originX,
        y: originY,
      };

      setFlyDots((prev) => [...prev, dot]);

      // Dynamically set CSS vars for this dot
      setTimeout(() => {
        const el = document.getElementById(`fly-${dotId}`);
        if (el) {
          el.style.setProperty("--fly-x", `${targetX - originX}px`);
          el.style.setProperty("--fly-y", `${targetY - originY}px`);
        }
      }, 10);

      setTimeout(() => {
        setFlyDots((prev) => prev.filter((d) => d.id !== dotId));
      }, 700);
    }
  };

  return (
    <>
      {/* Flying dots — rendered in body coords */}
      {flyDots.map((dot) => (
        <div
          key={dot.id}
          id={`fly-${dot.id}`}
          className="fixed z-[200] w-4 h-4 rounded-full bg-primary pointer-events-none"
          style={{
            left: dot.x - 8,
            top: dot.y - 8,
            animation: "fly-dot 0.65s cubic-bezier(0.4,0,0.6,1) forwards",
          }}
        />
      ))}

      <div
        className="group relative bg-card rounded-sm overflow-hidden border border-border hover:border-primary/30 transition-all duration-500 hover:shadow-[0_8px_40px_hsl(6_72%_35%/0.12)] animate-scale-in cursor-pointer"
        style={{ animationDelay: delay, opacity: 0 }}
        onClick={() => onDetail(item)}
      >
        {/* Image */}
        <div className="relative h-52 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {item.isPopular && (
              <Badge className="bg-primary text-primary-foreground font-dm text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-none">
                Bán Chạy
              </Badge>
            )}
            {item.isNew && (
              <Badge className="bg-accent text-accent-foreground font-dm text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-none">
                Mới
              </Badge>
            )}
          </div>

          {/* Cart qty badge — top right, only when item in cart */}
          {qty > 0 && (
            <div
              className="absolute top-3 right-3 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-dm text-xs font-bold md:group-hover:opacity-0 transition-opacity duration-200"
              style={{ animation: added ? "cart-pop 0.4s ease forwards" : undefined }}
            >
              {qty}
            </div>
          )}

          {/* Japanese name overlay */}
          <div className="absolute bottom-3 right-3 opacity-60 group-hover:opacity-90 transition-opacity">
            <span
              className="font-mincho text-primary-foreground text-lg font-semibold"
              style={{ textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}
            >
              {item.nameJP}
            </span>
          </div>

          {/* Bottom action bar — two symmetric buttons */}
          <div className="absolute bottom-0 left-0 right-0 flex opacity-100 md:opacity-0 md:group-hover:opacity-100 md:translate-y-1 md:group-hover:translate-y-0 transition-all duration-300">
            {/* Đặt hàng */}
            <button
              ref={btnRef}
              onClick={handleAddClick}
              className={`flex-1 h-9 flex items-center justify-center gap-1.5 font-dm text-xs font-medium text-primary-foreground shadow-lg transition-colors duration-200
                ${added ? "bg-green-500" : "bg-primary hover:bg-primary/90"}`}
              aria-label="Đặt hàng"
            >
              {added ? (
                <><Check size={13} /><span>Đã thêm</span></>
              ) : (
                <><Plus size={13} /><span>Đặt hàng</span></>
              )}
            </button>

            {/* Divider */}
            <div className="w-px bg-primary-foreground/20" />

            {/* Xem giỏ hàng */}
            <button
              onClick={(e) => { e.stopPropagation(); openCart(); }}
              className="flex-1 h-9 flex items-center justify-center gap-1.5 font-dm text-xs font-medium bg-foreground/80 hover:bg-foreground text-primary-foreground shadow-lg transition-colors duration-200"
              aria-label="Xem giỏ hàng"
            >
              <ShoppingBag size={13} />
              <span>Giỏ hàng</span>
              {qty > 0 && (
                <span className="bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {qty}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-noto text-foreground font-semibold text-base leading-snug group-hover:text-primary transition-colors">
              {item.name}
            </h3>
            <span className="font-mincho text-primary font-bold text-lg whitespace-nowrap">
              {formatPrice(item.price)}
            </span>
          </div>
          <p className="font-dm text-muted-foreground text-sm leading-relaxed line-clamp-2">
            {item.description}
          </p>

          <div className="mt-4 h-px bg-border group-hover:bg-primary/30 transition-colors" />
        </div>
      </div>
    </>
  );
}
