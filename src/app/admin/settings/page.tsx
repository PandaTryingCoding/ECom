import { saveSettings } from "@/actions/admin";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { paiseToRupees } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/india";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const settings = await getSettings();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Shop settings</h1>
        {params.saved ? <p className="mt-2 text-sm">Settings saved.</p> : null}
        {params.error ? <p className="mt-2 text-sm">Check the state and the amounts.</p> : null}
      </div>
      <form action={saveSettings} className="grid gap-4">
        <label>
          <Label className="mb-1">Shop name</Label>
          <Input name="shopName" defaultValue={settings.shopName} className="h-10" />
        </label>
        <label>
          <Label className="mb-1">Shop state, for GST</Label>
          <select name="shopState" defaultValue={settings.shopState} className="h-10 w-full border bg-card px-2 text-sm">
            {INDIAN_STATES.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
        </label>
        <label>
          <Label className="mb-1">Support email</Label>
          <Input name="supportEmail" defaultValue={settings.supportEmail} className="h-10" />
        </label>
        <label>
          <Label className="mb-1">Announcement</Label>
          <Textarea name="announcement" defaultValue={settings.announcement} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="announcementEnabled" defaultChecked={settings.announcementEnabled} />
          Show announcement bar
        </label>
        <label>
          <Label className="mb-1">Hero eyebrow</Label>
          <Input name="heroEyebrow" defaultValue={settings.heroEyebrow} className="h-10" />
        </label>
        <label>
          <Label className="mb-1">Hero title</Label>
          <Input name="heroTitle" defaultValue={settings.heroTitle} className="h-10" />
        </label>
        <label>
          <Label className="mb-1">Hero subtitle</Label>
          <Textarea name="heroSubtitle" defaultValue={settings.heroSubtitle} />
        </label>
        <label>
          <Label className="mb-1">Hero image URL</Label>
          <Input name="heroImage" defaultValue={settings.heroImage} className="h-10" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <Label className="mb-1">Hero button</Label>
            <Input name="heroCta" defaultValue={settings.heroCta} className="h-10" />
          </label>
          <label>
            <Label className="mb-1">Hero link</Label>
            <Input name="heroCtaHref" defaultValue={settings.heroCtaHref} className="h-10" />
          </label>
          <label>
            <Label className="mb-1">Free shipping from (₹)</Label>
            <Input
              name="freeShippingThreshold"
              type="number"
              min={0}
              defaultValue={paiseToRupees(settings.freeShippingThreshold)}
              className="h-10"
            />
          </label>
          <label>
            <Label className="mb-1">Shipping fee (₹)</Label>
            <Input
              name="shippingFee"
              type="number"
              min={0}
              defaultValue={paiseToRupees(settings.shippingFee)}
              className="h-10"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="codEnabled" defaultChecked={settings.codEnabled} />
          Allow cash on delivery
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="maintenanceMode" defaultChecked={settings.maintenanceMode} />
          Pause the shopfront
        </label>
        <button className={`${buttonVariants()} h-11 w-fit px-6`} type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
