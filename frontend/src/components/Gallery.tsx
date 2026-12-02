"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// Product pictures: one big picture, small thumbnails under it, click the big one to enlarge.
// The parent uses key={...} to reset this component (back to the first picture) when the colour changes.
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  if (images.length === 0) return <div className="aspect-square w-full rounded-lg bg-gray-100" />;

  return (
    <div className="space-y-3">
      <button type="button" className="block w-full" onClick={() => setOpen(true)} aria-label="Enlarge picture">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[index]} alt={title} className="aspect-square w-full rounded-lg border object-cover" />
      </button>

      <div className="flex gap-2 overflow-x-auto">
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show picture ${i + 1}`}
            className={`size-16 shrink-0 overflow-hidden rounded-md border-2 ${i === index ? "border-black" : "border-transparent"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>

      {/* Big picture in a pop-up window */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogTitle>{title}</DialogTitle>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[index]} alt={title} className="w-full rounded-md object-contain" />
        </DialogContent>
      </Dialog>
    </div>
  );
}
