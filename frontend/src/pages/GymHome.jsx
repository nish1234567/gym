import { useState, useEffect } from "react";
import Nav from "@/components/gym/Nav";
import Hero from "@/components/gym/Hero";
import Marquee from "@/components/gym/Marquee";
import Facilities from "@/components/gym/Facilities";
import Classes from "@/components/gym/Classes";
import Trainers from "@/components/gym/Trainers";
import Membership from "@/components/gym/Membership";
import Testimonials from "@/components/gym/Testimonials";
import InquiryForm from "@/components/gym/InquiryForm";
import Footer from "@/components/gym/Footer";

export default function GymHome() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="bg-[#0a0a0a] text-white min-h-screen font-body" data-testid="gym-home">
      <Nav scrolled={scrolled} />
      <Hero />
      <Marquee />
      <Facilities />
      <Classes />
      <Trainers />
      <Membership />
      <Testimonials />
      <InquiryForm />
      <Footer />
    </div>
  );
}
