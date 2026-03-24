import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { useLocation, Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-20 text-center">
        <h1 className="font-display text-6xl text-navy mb-4">404</h1>
        <h2 className="text-xl text-foreground mb-3">找不到此頁面</h2>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
          您所尋找的頁面可能已被移除，或是網址有誤。
        </p>
        <Link href="/">
          <Button className="bg-navy text-white hover:bg-navy-light h-11 px-6 gap-2">
            <Home className="w-4 h-4" /> 回到首頁
          </Button>
        </Link>
      </div>
      <Footer />
    </div>
  );
}
