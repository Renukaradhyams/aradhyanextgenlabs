import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

interface GalleryImage {
  src: string;
  title: string;
  category: string;
}

interface GalleryLightboxProps {
  images: GalleryImage[];
  selectedIndex: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function GalleryLightbox({ 
  images, 
  selectedIndex, 
  onClose, 
  onPrev, 
  onNext 
}: GalleryLightboxProps) {
  if (selectedIndex === null) return null;

  const currentImage = images[selectedIndex];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") onPrev();
    if (e.key === "ArrowRight") onNext();
    if (e.key === "Escape") onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/95 backdrop-blur-sm z-[100] flex items-center justify-center"
        onClick={onClose}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-3 rounded-full bg-background/10 hover:bg-background/20 transition-colors text-background"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Navigation - Prev */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-4 p-3 rounded-full bg-background/10 hover:bg-background/20 transition-colors text-background"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Image */}
        <motion.div
          key={selectedIndex}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="max-w-5xl max-h-[85vh] mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={currentImage.src}
            alt={currentImage.title}
            className="max-w-full max-h-[75vh] object-contain rounded-lg"
          />
          <div className="text-center mt-4">
            <p className="text-background font-medium text-lg">{currentImage.title}</p>
            <p className="text-background/70 text-sm">{currentImage.category}</p>
          </div>
        </motion.div>

        {/* Navigation - Next */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 p-3 rounded-full bg-background/10 hover:bg-background/20 transition-colors text-background"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Counter */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-background/10 rounded-full text-background text-sm">
          {selectedIndex + 1} / {images.length}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Touch-enabled gallery grid with filter animation
interface AnimatedGalleryProps {
  images: GalleryImage[];
  filteredImages: GalleryImage[];
}

export function AnimatedGalleryGrid({ images, filteredImages }: AnimatedGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  
  const nextImage = () => {
    if (lightboxIndex !== null) {
      const len = (Array.isArray(filteredImages) ? filteredImages.length : 0);
      setLightboxIndex(len > 0 ? (lightboxIndex + 1) % len : null);
    }
  };
  
  const prevImage = () => {
    if (lightboxIndex !== null) {
      const len = (Array.isArray(filteredImages) ? filteredImages.length : 0);
      setLightboxIndex(len > 0 ? (lightboxIndex - 1 + len) % len : null);
    }
  };

  return (
    <>
      <motion.div 
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {(Array.isArray(filteredImages) ? filteredImages : []).map((image, index) => (
            <motion.div
              key={image.src}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer"
              onClick={() => openLightbox(index)}
              whileHover={{ scale: 1.02 }}
            >
              <img
                src={image.src}
                alt={image.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <motion.div 
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent flex flex-col justify-end p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-primary-foreground/80 bg-primary/50 px-2 py-1 rounded-full">
                      {image.category}
                    </span>
                    <h3 className="text-lg font-semibold text-background mt-2">
                      {image.title}
                    </h3>
                  </div>
                  <div className="p-2 bg-background/20 rounded-full">
                    <ZoomIn className="h-5 w-5 text-background" />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <GalleryLightbox
        images={filteredImages}
        selectedIndex={lightboxIndex}
        onClose={closeLightbox}
        onPrev={prevImage}
        onNext={nextImage}
      />
    </>
  );
}
