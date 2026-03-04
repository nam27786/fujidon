import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type MenuItem, formatPrice } from "@/data/menuData";
import { useCartStore } from "@/lib/cartStore";

interface MenuDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuDetailModal({ item, onClose }: MenuDetailModalProps) {
  const { add, items, increment, decrement, openCart } = useCartStore();

  if (!item) return null;

  const cartItem = items.find((c) => c.item.id === item.id);
  const qty = cartItem?.quantity ?? 0;

  const handleAddToCart = () => {
    add(item);
  };

  const handleGoToCart = () => {
    onClose();
    setTimeout(() => openCart(), 50);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-foreground/70 backdrop-blur-sm animate-fade-in" />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-lg bg-card rounded-sm overflow-hidden animate-scale-in shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-card/20 to-transparent" />

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-foreground/60 hover:bg-foreground/80 text-primary-foreground rounded-full flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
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

          {/* JP name */}
          <div className="absolute bottom-4 left-5">
            <span className="font-mincho text-3xl text-primary-foreground/90 font-bold"
              style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
              {item.nameJP}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h2 className="font-noto text-foreground font-bold text-xl leading-snug">{item.name}</h2>
            <span className="font-mincho text-primary font-bold text-2xl whitespace-nowrap">{formatPrice(item.price)}</span>
          </div>

          <p className="font-dm text-muted-foreground text-sm leading-relaxed mb-6">
            {item.description}
          </p>

          {/* Qty control + Add */}
          <div className="flex items-center gap-3">
            {qty > 0 ? (
              <>
                <div className="flex items-center gap-3 bg-secondary rounded-sm px-4 py-2">
                  <button
                    onClick={() => decrement(item.id)}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-mincho text-foreground font-bold text-lg w-6 text-center">{qty}</span>
                  <button
                    onClick={() => increment(item.id)}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <Button
                  onClick={handleGoToCart}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-dm tracking-wide rounded-none py-5 flex items-center gap-2"
                >
                  <ShoppingBag size={16} />
                  Xem Giỏ Hàng
                </Button>
              </>
            ) : (
              <Button
                onClick={handleAddToCart}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-dm tracking-wide rounded-none py-5 flex items-center gap-2"
              >
                <Plus size={16} />
                Thêm vào giỏ · {formatPrice(item.price)}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
