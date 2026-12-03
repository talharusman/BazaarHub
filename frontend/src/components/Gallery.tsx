"use client";
import { useEffect, useState } from "react";
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// Product pictures: swipe the big picture on a phone, or tap a thumbnail. Tap the big picture to enlarge it.
// The parent uses key={...} to reset this component (back to the first picture) when the colour changes.
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [carousel, setCarousel] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  // Remember which picture is shown, so the thumbnails and the enlarged picture stay in step
  useEffect(() => {
    if (!carousel) return;
    const onSelect = () => setIndex(carousel.selectedScrollSnap());
    carousel.on("select", onSelect);
    return () => {
      carousel.off("select", onSelect);
    };
  }, [carousel]);

  if (images.length === 0) return <div className="aspect-square w-full rounded-lg bg-gray-100" />;

  return (
    <div className="min-w-0 space-y-3">
      <Carousel setApi={setCarousel}>
        <CarouselContent>
          {images.map((url, i) => (
            <CarouselItem key={url}>
              <button type="button" className="block w-full" onClick={() => setOpen(true)} aria-label="Enlarge picture">
                {/* Plain img tag: the pictures come from different websites */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`${title} - picture ${i + 1}`} className="aspect-square w-full rounded-lg border object-cover" />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="flex gap-2 overflow-x-auto">
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => carousel?.scrollTo(i)}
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
