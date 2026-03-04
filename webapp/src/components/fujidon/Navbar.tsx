import { useState, useEffect } from "react";
import { Menu, X, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "@/lib/cartStore";

const navLinks = [
  { label: "Thực Đơn", href: "#menu" },
  { label: "Về Chúng Tôi", href: "#about" },
  { label: "Liên Hệ", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openCart, totalItems } = useCartStore();
  const count = totalItems();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLink = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-foreground/90 backdrop-blur-sm border-b border-border/20 py-3 md:border-0 ${
          scrolled
            ? "md:bg-foreground/95 md:backdrop-blur-sm md:border-b md:border-border/20 md:py-3"
            : "md:bg-transparent md:py-5"
        }`}
      >
        <div className="container mx-auto px-6 lg:px-16 flex items-center justify-between">
          {/* Logo */}
          <a
            href="#"
            className="flex items-center gap-3 group"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-sm">
              <span className="font-mincho text-primary-foreground text-sm font-bold">
                富
              </span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-mincho text-primary-foreground text-lg font-bold tracking-tight">
                FUJIDON
              </span>
              <span className="font-dm text-primary-foreground/40 text-[9px] tracking-[0.3em] uppercase">
                Cơm Thố Nhật Bản
              </span>
            </div>
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleLink(link.href)}
                className="font-dm text-sm text-primary-foreground/70 hover:text-primary-foreground tracking-wide transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary group-hover:w-full transition-all duration-300" />
              </button>
            ))}

            {/* Points link */}
            <Link
              to="/my-points"
              className="font-dm text-sm text-primary-foreground/70 hover:text-primary-foreground tracking-wide transition-colors relative group flex items-center gap-1"
            >
              <Star size={13} className="text-amber-400" />
              Điểm Thưởng
              <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary group-hover:w-full transition-all duration-300" />
            </Link>

            {/* Cart button */}
            <button
              onClick={openCart}
              className="relative font-dm text-sm text-primary-foreground/80 hover:text-primary-foreground transition-colors"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>

            <button
              onClick={() => handleLink("#menu")}
              className="font-dm text-sm bg-primary text-primary-foreground px-5 py-2 tracking-wide hover:bg-primary/90 transition-colors rounded-none"
            >
              Đặt Ngay
            </button>
          </nav>

          {/* Mobile right side */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={openCart}
              className="relative text-primary-foreground"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag size={22} />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
            <button
              className="text-primary-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-card flex flex-col items-center justify-center gap-8">
          <div className="font-mincho text-6xl text-primary/20 mb-4">富士丼</div>
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleLink(link.href)}
              className="font-noto text-2xl text-foreground/80 hover:text-primary transition-colors tracking-widest"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/my-points"
            onClick={() => setMobileOpen(false)}
            className="font-noto text-2xl text-foreground/80 hover:text-primary transition-colors tracking-widest flex items-center gap-2"
          >
            <Star size={18} className="text-amber-500" />
            Điểm Thưởng
          </Link>
          <button
            onClick={() => { setMobileOpen(false); openCart(); }}
            className="mt-4 font-dm text-base bg-primary text-primary-foreground px-10 py-3 tracking-wider flex items-center gap-2"
          >
            <ShoppingBag size={18} />
            Giỏ Hàng {count > 0 && `(${count})`}
          </button>
        </div>
      )}
    </>
  );
}
