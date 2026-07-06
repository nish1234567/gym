import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { CalendarIcon, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const INTERESTS = [
  { value: "membership", label: "Membership" },
  { value: "personal-training", label: "Personal Training" },
  { value: "classes", label: "Group Classes" },
  { value: "tour", label: "Facility Tour" },
  { value: "other", label: "Other" },
];

const inputCls =
  "rounded-none bg-[#0d0d0d] border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-[#FF3B30] focus-visible:ring-offset-0 h-12";

export default function InquiryForm({ settings = {} }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "",
    message: "",
  });
  const [date, setDate] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    if (!form.name.trim() || form.name.trim().length < 2)
      return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return "Please enter a valid email.";
    if (!form.phone.trim() || form.phone.trim().length < 6)
      return "Please enter a valid phone number.";
    if (!form.interest) return "Please pick an interest.";
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/inquiries`, {
        ...form,
        preferred_date: date ? format(date, "yyyy-MM-dd") : null,
      });
      toast.success("Inquiry received. A coach will reach out within 24h.");
      setForm({ name: "", email: "", phone: "", interest: "", message: "" });
      setDate(null);
    } catch (er) {
      toast.error(
        er?.response?.data?.detail?.[0]?.msg ||
          er?.response?.data?.detail ||
          "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="inquiry"
      data-testid="inquiry-section"
      className="relative py-24 lg:py-32 bg-[#0a0a0a] border-t border-zinc-900"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Left column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-[#FF3B30]" />
              <span className="text-xs uppercase tracking-[0.35em] text-[#FF3B30] font-bold">
                06 · Book a Visit
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.9]">
              Ready to
              <br />
              <span className="text-[#FF3B30]">step in?</span>
            </h2>
            <p className="mt-6 text-zinc-400 leading-relaxed max-w-md">
              Drop your details and we&apos;ll book you a walk-through, a trial
              class, or a call — whichever fits. No pressure, no upsells.
            </p>

            <div className="mt-10 space-y-6">
              <InfoRow k="Location" v={`${settings.address_line1 || "42 Warehouse Rd"}, ${settings.address_line2 || "Cross District"}`} />
              <InfoRow k="Hours" v={settings.hours_weekday || "Mon–Sun · 05:00 → 23:00"} />
              <InfoRow k="Phone" v={settings.phone || "+1 (555) 010-0142"} />
              <InfoRow k="Email" v={settings.email || "hello@ironvault.gym"} />
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={submit}
            data-testid="inquiry-form"
            className="lg:col-span-7 border border-zinc-800 bg-[#0d0d0d] p-6 lg:p-10 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Full name" htmlFor="name">
                <Input
                  id="name"
                  data-testid="inquiry-name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Alex Johnson"
                  className={inputCls}
                />
              </Field>
              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  data-testid="inquiry-email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="alex@example.com"
                  className={inputCls}
                />
              </Field>
              <Field label="Phone" htmlFor="phone">
                <Input
                  id="phone"
                  data-testid="inquiry-phone"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+1 555 000 0000"
                  className={inputCls}
                />
              </Field>
              <Field label="Interest" htmlFor="interest">
                <Select
                  value={form.interest}
                  onValueChange={(v) => update("interest", v)}
                >
                  <SelectTrigger
                    id="interest"
                    data-testid="inquiry-interest"
                    className={inputCls}
                  >
                    <SelectValue placeholder="Pick one" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none bg-[#0d0d0d] border-zinc-800 text-white">
                    {INTERESTS.map((i) => (
                      <SelectItem
                        key={i.value}
                        value={i.value}
                        data-testid={`interest-option-${i.value}`}
                        className="focus:bg-[#FF3B30] focus:text-white"
                      >
                        {i.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field label="Preferred visit date (optional)" htmlFor="date">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    id="date"
                    data-testid="inquiry-date-trigger"
                    className={`w-full h-12 flex items-center justify-between px-3 text-left border ${inputCls}`}
                  >
                    <span className={date ? "text-white" : "text-zinc-600"}>
                      {date ? format(date, "PPP") : "Pick a date"}
                    </span>
                    <CalendarIcon size={16} className="text-zinc-500" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="p-0 rounded-none bg-[#0d0d0d] border-zinc-800"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="bg-[#0d0d0d] text-white"
                  />
                </PopoverContent>
              </Popover>
            </Field>

            <Field label="Message (optional)" htmlFor="message">
              <Textarea
                id="message"
                data-testid="inquiry-message"
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder="Tell us about your goals, injuries, experience..."
                className={`${inputCls} min-h-[120px] py-3`}
              />
            </Field>

            <button
              type="submit"
              data-testid="inquiry-submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#FF3B30] hover:bg-[#D32F2F] disabled:opacity-60 disabled:cursor-not-allowed text-white uppercase tracking-[0.25em] text-xs font-bold px-10 h-14 border border-[#FF3B30] transition"
            >
              {submitting ? "Sending…" : "Send Inquiry"}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={htmlFor}
        className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold"
      >
        {label}
      </Label>
      {children}
    </div>
  );
}

function InfoRow({ k, v }) {
  return (
    <div className="flex justify-between items-baseline gap-6 border-b border-zinc-900 pb-4">
      <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold">
        {k}
      </div>
      <div className="text-sm text-white text-right">{v}</div>
    </div>
  );
}
