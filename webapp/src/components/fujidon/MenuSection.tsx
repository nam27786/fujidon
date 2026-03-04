import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { menuItems, categories, type MenuItem } from "@/data/menuData";
import MenuCard from "./MenuCard";
import MenuDetailModal from "./MenuDetailModal";

const PAGE_SIZE = 9;

export default function MenuSection() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [page, setPage] = useState(1);

  const filtered =
    activeCategory === "all"
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCategory = (id: string) => {
    setActiveCategory(id);
    setPage(1);
  };

  const handlePage = (p: number) => {
    setPage(p);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="menu" className="py-24 bg-background">
      <div className="container mx-auto px-6 lg:px-16">
        {/* Section header */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4 animate-slide-in-left stagger-1">
            <span className="h-px w-12 bg-primary block" />
            <span className="font-dm text-xs tracking-[0.35em] text-primary uppercase">
              Thực Đơn
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2 className="font-mincho text-4xl lg:text-6xl font-bold text-foreground leading-none animate-float-up stagger-2">
                Thực Đơn
                <span className="block text-xl lg:text-2xl font-light text-muted-foreground tracking-widest mt-2">
                  メニュー
                </span>
              </h2>
            </div>
            <p className="font-dm text-muted-foreground text-sm max-w-xs leading-relaxed animate-fade-in stagger-3">
              Mỗi món được chế biến từ nguyên liệu tươi nhất, theo công thức Nhật Bản chính gốc.
            </p>
          </div>
        </div>

        {/* Category filter — sticky on desktop only */}
        <div className="mb-12 animate-float-up stagger-3 md:sticky md:top-[60px] md:z-40 md:-mx-6 md:px-6 lg:-mx-16 lg:px-16 md:py-4 md:bg-background/95 md:backdrop-blur-sm md:border-b md:border-border/50">
          {/* Mobile: dropdown select */}
          <div className="md:hidden">
            <select
              value={activeCategory}
              onChange={(e) => handleCategory(e.target.value)}
              className="w-full font-dm text-sm px-4 py-3 bg-transparent border border-primary text-primary tracking-wide appearance-none rounded-none focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23c9a84c' d='M6 8L1 3h10z'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 1rem center" }}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-background text-foreground">
                  {cat.name} {cat.nameJP}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop: horizontal button tabs */}
          <div className="hidden md:flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategory(cat.id)}
                className={`group relative font-dm text-sm px-5 py-2.5 tracking-wide transition-all duration-300 rounded-none border ${
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span className="relative z-10">{cat.name}</span>
                <span
                  className={`font-mincho text-xs ml-2 transition-opacity duration-300 ${
                    activeCategory === cat.id
                      ? "opacity-70"
                      : "opacity-0 group-hover:opacity-40"
                  }`}
                >
                  {cat.nameJP}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paged.map((item, index) => (
            <MenuCard
              key={item.id}
              item={item}
              index={index}
              onDetail={setSelectedItem}
            />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              onClick={() => handlePage(page - 1)}
              disabled={page === 1}
              className="w-9 h-9 flex items-center justify-center border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed rounded-none"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => handlePage(p)}
                className={`w-9 h-9 font-dm text-sm transition-all duration-200 rounded-none border ${
                  p === page
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => handlePage(page + 1)}
              disabled={page === totalPages}
              className="w-9 h-9 flex items-center justify-center border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed rounded-none"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Page info */}
        {totalPages > 1 && (
          <p className="text-center font-dm text-xs text-muted-foreground/50 mt-3">
            Trang {page} / {totalPages} · {filtered.length} món
          </p>
        )}

        {/* Bottom note */}
        <div className="mt-12 kanji-divider">
          <span className="font-mincho text-sm text-muted-foreground/60 tracking-widest px-4">
            ご注文はスタッフまでお申し付けください
          </span>
        </div>
        <p className="text-center font-dm text-xs text-muted-foreground/50 mt-4 tracking-wider">
          Giá chưa bao gồm VAT · Vui lòng thông báo nếu có dị ứng thực phẩm
        </p>
      </div>

      {/* Detail modal */}
      <MenuDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </section>
  );
}
