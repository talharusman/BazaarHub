"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// Round arrow buttons on top of the big picture
const arrowClass = "pointer-events-auto flex size-11 items-center justify-center rounded-full border border-[#E6DACB] bg-[#FAF6F1]/90 hover:bg-[#23201D] hover:text-white";

// Product pictures: swipe the big picture on a phone, or tap a thumbnail. Tap the big picture to enlarge it.
// The parent uses key={...} to reset this component (back to the first picture) when the colour changes.
export default function Gallery({ images, title, percent }: { images: string[]; title: string; percent: number }) {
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
      <div className="relative overflow-hidden rounded-2xl bg-[#F1E9DF]">
      <Carousel setApi={setCarousel} opts={{ loop: true }}>
        <CarouselContent>
          {images.map((url, i) => (
            <CarouselItem key={url}>
              <button type="button" className="block w-full" onClick={() => setOpen(true)} aria-label="Enlarge picture">
                {/* Plain img tag: the pictures come from different websites */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`${title} - picture ${i + 1}`} className="aspect-square w-full cursor-zoom-in object-cover" />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

        {percent > 0 && (
          <span className="absolute top-4 left-4 rounded-full bg-[#C96F4A] px-3 py-1.5 text-xs font-semibold tracking-widest text-white uppercase">{percent}% off</span>
        )}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
          <button type="button" className={arrowClass} onClick={() => carousel?.scrollPrev()} aria-label="Previous photo"><ArrowLeft className="size-4" /></button>
          <span className="rounded-full bg-[#23201D]/70 px-3 py-1 text-xs text-white">{index + 1} / {images.length}</span>
          <button type="button" className={arrowClass} onClick={() => carousel?.scrollNext()} aria-label="Next photo"><ArrowRight className="size-4" /></button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => carousel?.scrollTo(i)}
            aria-label={`Show picture ${i + 1}`}
            className={`size-18 shrink-0 overflow-hidden rounded-xl border-2 md:size-23 ${i === index ? "border-[#23201D]" : "border-[#E6DACB] opacity-70"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>

      <p className="text-xs text-[#7C7267]">Click the photo to enlarge · Swipe on mobile to browse</p>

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
