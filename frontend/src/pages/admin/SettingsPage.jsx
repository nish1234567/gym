import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, ExternalLink } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { PageHeader, TextInput, TextArea, PrimaryButton, Card } from "@/components/admin/ui";
import ImageUpload from "@/components/admin/ImageUpload";

export default function SettingsPage() {
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/content/settings");
      setS(data);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (k, v) => setS((prev) => ({ ...prev, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await api.put("/admin/settings", s);
      toast.success("Site settings updated");
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setSaving(false);
    }
  };

  if (!s) return <div className="text-zinc-500 text-sm">Loading…</div>;

  return (
    <div data-testid="settings-page">
      <PageHeader
        eyebrow="Global · Site"
        title="Site settings."
        description="Everything on the homepage — hero copy, stats, contact block and footer."
        action={
          <PrimaryButton onClick={save} disabled={saving} testid="settings-save">
            <Save size={14} /> {saving ? "Saving…" : "Save changes"}
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle>Brand</SectionTitle>
          <div className="space-y-4">
            <TextInput label="Brand name" value={s.brand_name} onChange={(v) => set("brand_name", v)} testid="settings-brand" />
          </div>
        </Card>

        <Card>
          <SectionTitle>Hero</SectionTitle>
          <div className="space-y-4">
            <TextInput label="Eyebrow" value={s.hero_eyebrow} onChange={(v) => set("hero_eyebrow", v)} />
            <div className="grid grid-cols-3 gap-3">
              <TextInput label="Title line 1" value={s.hero_title_1} onChange={(v) => set("hero_title_1", v)} />
              <TextInput label="Accent word" value={s.hero_title_2} onChange={(v) => set("hero_title_2", v)} />
              <TextInput label="Title line 3" value={s.hero_title_3} onChange={(v) => set("hero_title_3", v)} />
            </div>
            <TextArea label="Subtitle" value={s.hero_subtitle} onChange={(v) => set("hero_subtitle", v)} rows={3} />
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-bold mb-2">Hero background image</div>
              <ImageUpload value={s.hero_image_url} onChange={(v) => set("hero_image_url", v)} testid="hero-image-upload" />
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>Stats strip</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Stat 1 (Sq. Ft.)" value={s.stat_area} onChange={(v) => set("stat_area", v)} />
            <TextInput label="Stat 2 (Weekly classes)" value={s.stat_classes} onChange={(v) => set("stat_classes", v)} />
            <TextInput label="Stat 3 (Coaches)" value={s.stat_coaches} onChange={(v) => set("stat_coaches", v)} />
            <TextInput label="Stat 4 (Hours)" value={s.stat_hours} onChange={(v) => set("stat_hours", v)} />
          </div>
        </Card>

        <Card>
          <SectionTitle>Contact</SectionTitle>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <TextInput label="Address line 1" value={s.address_line1} onChange={(v) => set("address_line1", v)} testid="settings-addr1" />
              <TextInput label="Address line 2" value={s.address_line2} onChange={(v) => set("address_line2", v)} />
              <TextInput label="Phone" value={s.phone} onChange={(v) => set("phone", v)} />
              <TextInput label="Email" value={s.email} onChange={(v) => set("email", v)} />
              <TextInput label="Weekday hours" value={s.hours_weekday} onChange={(v) => set("hours_weekday", v)} />
              <TextInput label="Weekend hours" value={s.hours_weekend} onChange={(v) => set("hours_weekend", v)} />
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Footer</SectionTitle>
          <TextArea label="Footer tagline" value={s.footer_tagline} onChange={(v) => set("footer_tagline", v)} rows={2} />
        </Card>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <a href="/" target="_blank" rel="noreferrer" className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white inline-flex items-center gap-2">
          <ExternalLink size={14} /> Preview live site
        </a>
        <PrimaryButton onClick={save} disabled={saving}>
          <Save size={14} /> {saving ? "Saving…" : "Save changes"}
        </PrimaryButton>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return <div className="font-display text-xl uppercase mb-4 text-white">{children}</div>;
}
