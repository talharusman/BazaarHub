"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/price";
import { Addon, OptionGroup, OptionValue, Product, ProductData } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// An empty product, used when the seller opens the "Add product" page
const emptyProduct: ProductData = {
  title: "",
  description: "",
  basePrice: 0,
  compareAtPrice: 0,
  category: "",
  images: [],
  optionGroups: [],
  addons: [],
};

// Same style for the small native dropdown
const selectClass = "h-11 rounded-xl border bg-white px-2 text-sm";
// Shared looks for the white panels, their titles and the text boxes
const panelClass = "rounded-xl border border-[#E6DACB] bg-white ring-0";
const titleClass = "font-display text-xl";
const inputClass = "h-11 rounded-xl bg-[#FAF6F1] px-4";

// The form used to add and to edit a product. If productId is given, it loads and edits that product.
export default function SellerProductForm({ productId }: { productId?: string }) {
  const [form, setForm] = useState<ProductData>(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [describing, setDescribing] = useState(false);
  const router = useRouter();

  // When editing, load the product from the backend
  useEffect(() => {
    if (!productId) return;
    api<Product>(`/products/mine/${productId}`)
      .then(setForm)
      .catch((error) => toast.error(error.message));
  }, [productId]);

  // ---------- Images ----------

  // Upload the chosen files to the backend (it sends them to Cloudinary)
  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (form.images.length + files.length > 8) {
      toast.error("A product can have at most 8 images");
      e.target.value = "";
      return;
    }
    const data = new FormData();
    for (const file of Array.from(files)) data.append("images", file);

    setUploading(true);
    try {
      const result = await api<{ urls: string[] }>("/products/upload", { method: "POST", body: data });
      setForm((old) => ({ ...old, images: [...old.images, ...result.urls] }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    }
    setUploading(false);
    e.target.value = "";
  }

  // Ask the AI (through our backend) to write a title and description from the first photo.
  // If it fails, we only show a message. The seller can always type the text by hand.
  async function handleDescribe() {
    if (form.images.length === 0) {
      toast.error("Upload a photo first");
      return;
    }
    setDescribing(true);
    try {
      const result = await api<{ title: string; description: string }>("/ai/describe-product", {
        method: "POST",
        body: JSON.stringify({ imageUrl: form.images[0] }),
      });
      setForm((old) => ({ ...old, title: result.title, description: result.description }));
      toast.success("Title and description filled in. Please check them.");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "The AI failed.";
      toast.error(`${reason} You can type the title and description yourself.`);
    }
    setDescribing(false);
  }

  // Remove one image from the list
  function removeImage(index: number) {
    setForm({ ...form, images: form.images.filter((_, i) => i !== index) });
  }

  // ---------- Option groups ----------

  // Replace one group
  function changeGroup(groupIndex: number, group: OptionGroup) {
    const groups = [...form.optionGroups];
    groups[groupIndex] = group;
    setForm({ ...form, optionGroups: groups });
  }

  // Add an empty group at the end
  function addGroup() {
    const group: OptionGroup = { name: "", type: "select", values: [] };
    setForm({ ...form, optionGroups: [...form.optionGroups, group] });
  }

  // Remove one group
  function removeGroup(groupIndex: number) {
    setForm({ ...form, optionGroups: form.optionGroups.filter((_, i) => i !== groupIndex) });
  }

  // Replace one value inside a group
  function changeValue(groupIndex: number, valueIndex: number, value: OptionValue) {
    const group = form.optionGroups[groupIndex];
    const values = [...group.values];
    values[valueIndex] = value;
    changeGroup(groupIndex, { ...group, values });
  }

  // Add an empty value to a group
  function addValue(groupIndex: number) {
    const group = form.optionGroups[groupIndex];
    const value: OptionValue = { label: "", priceDelta: 0, hex: "#cccccc", imageUrl: "" };
    changeGroup(groupIndex, { ...group, values: [...group.values, value] });
  }

  // Remove one value from a group
  function removeValue(groupIndex: number, valueIndex: number) {
    const group = form.optionGroups[groupIndex];
    changeGroup(groupIndex, { ...group, values: group.values.filter((_, i) => i !== valueIndex) });
  }

  // ---------- Add-ons ----------

  // Replace one add-on
  function changeAddon(index: number, addon: Addon) {
    const addons = [...form.addons];
    addons[index] = addon;
    setForm({ ...form, addons });
  }

  // ---------- Save ----------

  // Send the form to the backend (create, or update when editing)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(productId ? `/products/${productId}` : "/products", {
        method: productId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      toast.success("Product saved");
      router.push("/seller/products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the product");
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 pb-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
      {/* Basic details */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle className={titleClass}>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" className={inputClass} placeholder="Furniture > Divan Beds" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="basePrice">Base price (£)</Label>
              <Input id="basePrice" type="number" step="0.01" min="0" className={inputClass} value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="compareAtPrice">Compare-at price (£)</Label>
              <Input id="compareAtPrice" type="number" step="0.01" min="0" className={inputClass} value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: Number(e.target.value) })} />
            </div>
          </div>
          <p className="text-sm text-gray-500">The compare-at price is shown crossed out. Use 0 for none.</p>
        </CardContent>
      </Card>

      {/* Images */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle className={titleClass}>Images ({form.images.length}/8)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {form.images.map((url, index) => (
              <div key={url} className="space-y-1">
                {/* Plain img tag: the pictures come from different websites */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Product image ${index + 1}`} className="aspect-square w-full rounded-md border object-cover" />
                <Button type="button" variant="outline" className="h-11 w-full" onClick={() => removeImage(index)}>
                  Remove
                </Button>
              </div>
            ))}
          </div>
          <Input type="file" accept="image/*" multiple className="h-11" disabled={uploading || form.images.length >= 8} onChange={handleFiles} />
          {uploading && <p className="text-sm">Uploading...</p>}
          <Button type="button" variant="outline" className="h-11 w-full" onClick={handleDescribe} disabled={describing || uploading || form.images.length === 0}>
            {describing ? "Looking at the photo..." : "Generate title and description from photo"}
          </Button>
          <p className="text-sm text-gray-500">The AI uses your first photo. It fills the Title and Description above, and you can edit them.</p>
        </CardContent>
      </Card>

      {/* Option groups: the seller creates them, nothing is fixed in the code */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle className={titleClass}>Options (Colour, Size, Storage...)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {form.optionGroups.map((group, gi) => (
            <div key={gi} className="space-y-3 rounded-md border p-3">
              <div className="flex gap-2">
                <Input className="h-11" placeholder="Group name, e.g. Size" value={group.name} onChange={(e) => changeGroup(gi, { ...group, name: e.target.value })} />
                <select className={selectClass} value={group.type} onChange={(e) => changeGroup(gi, { ...group, type: e.target.value as OptionGroup["type"] })}>
                  <option value="select">Dropdown</option>
                  <option value="swatch">Colour swatch</option>
                </select>
              </div>

              {group.values.map((value, vi) => (
                <div key={vi} className="space-y-2 rounded-md bg-gray-50 p-2">
                  <div className="flex gap-2">
                    <Input className="h-11" placeholder="Label, e.g. King 5FT" value={value.label} onChange={(e) => changeValue(gi, vi, { ...value, label: e.target.value })} />
                    <Input type="number" step="0.01" className="h-11 w-28" title="Price extra (£)" value={value.priceDelta} onChange={(e) => changeValue(gi, vi, { ...value, priceDelta: Number(e.target.value) })} />
                  </div>
                  {group.type === "swatch" && (
                    <div className="flex items-center gap-2">
                      <Input type="color" className="h-11 w-14 p-1" title="Colour" value={value.hex || "#cccccc"} onChange={(e) => changeValue(gi, vi, { ...value, hex: e.target.value })} />
                      <Input className="h-11" placeholder="Image URL for this colour (optional)" value={value.imageUrl} onChange={(e) => changeValue(gi, vi, { ...value, imageUrl: e.target.value })} />
                    </div>
                  )}
                  <Button type="button" variant="outline" className="h-11" onClick={() => removeValue(gi, vi)}>
                    Remove value
                  </Button>
                </div>
              ))}

              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-11" onClick={() => addValue(gi)}>
                  Add value
                </Button>
                <Button type="button" variant="outline" className="h-11" onClick={() => removeGroup(gi)}>
                  Remove group
                </Button>
              </div>
            </div>
          ))}
          <p className="text-sm text-gray-500">For each value, the number is the price extra (£) added to the base price.</p>
          <Button type="button" variant="outline" className="h-11" onClick={addGroup}>
            Add option group
          </Button>
        </CardContent>
      </Card>

      {/* Add-ons */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle className={titleClass}>Add-ons (optional extras)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {form.addons.map((addon, index) => (
            <div key={index} className="flex flex-wrap gap-2">
              <Input className="h-11 w-full sm:w-auto sm:flex-1" placeholder="Name, e.g. Professional Assembly" value={addon.name} onChange={(e) => changeAddon(index, { ...addon, name: e.target.value })} />
              <Input type="number" step="0.01" min="0" className="h-11 w-28" title="Price (£)" value={addon.price} onChange={(e) => changeAddon(index, { ...addon, price: Number(e.target.value) })} />
              <Button type="button" variant="outline" className="h-11" onClick={() => setForm({ ...form, addons: form.addons.filter((_, i) => i !== index) })}>
                Remove
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" className="h-11" onClick={() => setForm({ ...form, addons: [...form.addons, { name: "", price: 0 }] })}>
            Add add-on
          </Button>
        </CardContent>
      </Card>

      </div>

      {/* Summary box with the save button. It stays in view on wide screens. */}
      <aside className="rounded-xl bg-[#23201D] p-6 text-[#FAF6F1] lg:sticky lg:top-4">
        <p className="font-display text-xl">Ready to publish?</p>
        <dl className="mt-4 divide-y divide-white/10 text-sm">
          {[
            ["Photos", `${form.images.length} of 8`],
            ["Option groups", form.optionGroups.length],
            ["Total choices", form.optionGroups.reduce((total, group) => total + group.values.length, 0)],
            ["Add-ons", form.addons.length],
            ["Base price", formatPrice(form.basePrice)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between py-2">
              <dt className="text-white/65">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <Button type="submit" className="mt-5 h-12 w-full rounded-full bg-[#E0A458] font-semibold text-[#23201D] hover:bg-[#EAB268]" disabled={saving || uploading}>
          {saving ? "Saving..." : "Save product"}
        </Button>
      </aside>
    </form>
  );
}
