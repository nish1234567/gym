import { useState, useEffect } from "react";
import axios from "axios";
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

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const FALLBACK = {
  settings: {
    brand_name: "Iron Vault",
    hero_eyebrow: "Est. 2014 · Downtown Elite",
    hero_title_1: "Unlock your",
    hero_title_2: "elite",
    hero_title_3: "potential.",
    hero_subtitle:
      "A tactical training facility built for people who don't do average. Iron plates, cold plunges, real coaches — no mirrors-only fluff.",
    hero_image_url:
      "https://images.pexels.com/photos/1552106/pexels-photo-1552106.jpeg?auto=compress&cs=tinysrgb&w=1920",
    stat_area: "12,000",
    stat_classes: "40+",
    stat_coaches: "22",
    stat_hours: "24/7",
    address_line1: "42 Warehouse Rd",
    address_line2: "Cross District",
    phone: "+1 (555) 010-0142",
    email: "hello@ironvault.gym",
    hours_weekday: "Mon–Fri · 05:00 → 23:00",
    hours_weekend: "Sat–Sun · 06:00 → 22:00",
    footer_tagline:
      "A tactical training facility for people who take their strength seriously. Est. 2014. Downtown District.",
  },
  facilities: [],
  classes: [],
  trainers: [],
  tiers: [],
  testimonials: [],
};

export default function GymHome() {
  const [scrolled, setScrolled] = useState(false);
  const [content, setContent] = useState(FALLBACK);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    axios
      .get(`${API}/content/all`)
      .then(({ data }) => {
        setContent({
          settings: { ...FALLBACK.settings, ...(data.settings || {}) },
          facilities: data.facilities || [],
          classes: data.classes || [],
          trainers: data.trainers || [],
          tiers: data.tiers || [],
          testimonials: data.testimonials || [],
        });
      })
      .catch(() => {
        // keep fallback
      });
  }, []);

  const { settings, facilities, classes, trainers, tiers, testimonials } = content;

  return (
    <div className="bg-[#0a0a0a] text-white min-h-screen font-body" data-testid="gym-home">
      <Nav scrolled={scrolled} brand={settings.brand_name} />
      <Hero settings={settings} />
      <Marquee />
      <Facilities items={facilities} />
      <Classes items={classes} />
      <Trainers items={trainers} />
      <Membership items={tiers} />
      <Testimonials items={testimonials} />
      <InquiryForm settings={settings} />
      <Footer settings={settings} />
    </div>
  );
}
