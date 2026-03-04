import { MapPin, Phone, Clock, Instagram, Facebook } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contact" className="bg-foreground text-primary-foreground">
      {/* About section */}
      <section id="about" className="border-b border-border/20">
        <div className="container mx-auto px-6 lg:px-16 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="h-px w-12 bg-primary block" />
                <span className="font-dm text-xs tracking-[0.35em] text-primary uppercase">
                  Về Chúng Tôi
                </span>
              </div>
              <h2 className="font-mincho text-4xl lg:text-5xl font-bold leading-tight mb-6">
                Ẩm Thực Nhật
                <span className="block text-primary">Từ Tâm Hồn</span>
              </h2>
              <p className="font-dm text-primary-foreground/60 leading-relaxed text-base mb-4">
                FUJIDON được thành lập với niềm đam mê mang ẩm thực Nhật Bản đích thực đến Việt Nam. Mỗi nguyên liệu đều được tuyển chọn kỹ lưỡng, từ gạo Koshihikari đến tương miso Kyoto thượng hạng.
              </p>
              <p className="font-dm text-primary-foreground/60 leading-relaxed text-base">
                Phong cách phục vụ kiểu Nhật — omotenashi — khách hàng là trọng tâm của mọi trải nghiệm tại FUJIDON.
              </p>
              <div className="mt-8 flex items-center gap-2">
                <span className="font-mincho text-3xl text-primary/60">おもてなし</span>
                <span className="font-dm text-xs text-primary-foreground/30 tracking-widest uppercase">Nghệ thuật phục vụ</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {[
                {
                  icon: <MapPin size={18} />,
                  label: "Địa Chỉ",
                  value: "123 Nguyễn Huệ, Quận 1\nTP. Hồ Chí Minh",
                },
                {
                  icon: <Phone size={18} />,
                  label: "Điện Thoại",
                  value: "028 1234 5678\n0901 234 567",
                },
                {
                  icon: <Clock size={18} />,
                  label: "Giờ Mở Cửa",
                  value: "Thứ 2 – Chủ Nhật\n10:30 – 22:00",
                },
              ].map((info) => (
                <div key={info.label} className="flex items-start gap-4 p-5 bg-primary-foreground/5 border border-border/10 hover:border-primary/20 transition-colors">
                  <span className="text-primary mt-0.5 flex-shrink-0">{info.icon}</span>
                  <div>
                    <div className="font-dm text-xs tracking-widest text-primary-foreground/40 uppercase mb-1">
                      {info.label}
                    </div>
                    <div className="font-dm text-sm text-primary-foreground/80 whitespace-pre-line">
                      {info.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom bar */}
      <div className="container mx-auto px-6 lg:px-16 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-primary flex items-center justify-center rounded-sm">
            <span className="font-mincho text-primary-foreground text-xs font-bold">富</span>
          </div>
          <span className="font-mincho text-primary-foreground/50 text-sm">
            © 2025 FUJIDON — Cơm Thố Nhật Bản
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="text-primary-foreground/40 hover:text-primary transition-colors"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
          <a
            href="#"
            className="text-primary-foreground/40 hover:text-primary transition-colors"
            aria-label="Facebook"
          >
            <Facebook size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
}
