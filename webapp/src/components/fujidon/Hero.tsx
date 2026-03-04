import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Hero() {
  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden noise-overlay">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1600&q=80')`,
        }}
      />
      {/* Layered overlays — lighter so text pops on both desktop & mobile */}
      <div className="absolute inset-0 bg-foreground/55" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(160deg, hsl(6 72% 20% / 0.5) 0%, transparent 55%, hsl(20 15% 5% / 0.45) 100%)",
        }}
      />

      {/* Vertical Japanese text decoration */}
      <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center gap-2 opacity-20">
        <div
          className="font-mincho text-primary-foreground text-sm tracking-[0.4em]"
          style={{ writingMode: "vertical-rl" }}
        >
          富士丼 — 本格日本料理
        </div>
      </div>

      {/* Decorative line */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/40 to-transparent ml-16 hidden lg:block" />

      <div className="relative z-10 container mx-auto px-6 lg:px-16 pt-24">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="animate-float-up stagger-1 inline-flex items-center gap-3 mb-8">
            <span className="h-px w-12 bg-primary block" />
            <span className="font-dm text-xs tracking-[0.35em] text-primary uppercase">
              Cơm Thố Nhật Bản Chính Thống
            </span>
          </div>

          {/* Main title */}
          <h1 className="animate-float-up stagger-2 font-mincho text-primary-foreground leading-none mb-4">
            <span className="block text-7xl lg:text-9xl font-bold tracking-tight">
              富士丼
            </span>
            <span className="block text-3xl lg:text-5xl font-light tracking-widest mt-2 opacity-90">
              FUJIDON
            </span>
          </h1>

          {/* Tagline */}
          <p className="animate-float-up stagger-3 font-dm text-white/85 text-lg lg:text-xl font-light leading-relaxed mt-6 max-w-lg drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
            Mỗi chiếc thố là một tác phẩm —{" "}
            <em className="not-italic text-white">
              cân bằng hoàn hảo giữa hương vị và tâm hồn Nhật Bản.
            </em>
          </p>

          {/* Stats */}
          <div className="animate-float-up stagger-4 flex gap-10 mt-10 mb-12">
            {[
              { value: "15+", label: "Món thố" },
              { value: "100%", label: "Nguyên liệu tươi" },
              { value: "★ 4.9", label: "Đánh giá" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="font-mincho text-2xl text-white font-bold drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                  {stat.value}
                </span>
                <span className="font-dm text-xs text-white/80 tracking-widest uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="animate-float-up stagger-5 flex items-center gap-4">
            <Button
              onClick={scrollToMenu}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-dm font-medium tracking-wide px-10 py-6 text-base rounded-sm transition-all duration-300 hover:shadow-[0_0_30px_hsl(6_72%_35%/0.4)]"
            >
              Xem Thực Đơn
            </Button>
            <button
              onClick={scrollToMenu}
              className="flex items-center gap-2 font-dm text-sm text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors tracking-wide"
            >
              <span>Cuộn xuống</span>
              <ChevronDown size={16} className="animate-bounce" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
