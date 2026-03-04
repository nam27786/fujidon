import Navbar from "@/components/fujidon/Navbar";
import Hero from "@/components/fujidon/Hero";
import MenuSection from "@/components/fujidon/MenuSection";
import Footer from "@/components/fujidon/Footer";
import ZaloFloat from "@/components/fujidon/ZaloFloat";
import CartDrawer from "@/components/fujidon/CartDrawer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <MenuSection />
      <Footer />
      <ZaloFloat />
      <CartDrawer />
    </div>
  );
};

export default Index;
