import { shirt, sweater, hat } from "@/src/lib/apparelPaths";

interface ApparelPreviewProps {
  type: "camisa" | "sueter" | "gorra";
  overlayImage?: string;
  placement: {
    x: number;
    y: number;
    scale: number;
  };
}

export default function ApparelPreview({ type, overlayImage, placement }: ApparelPreviewProps) {
  const getPath = () => {
    switch (type) {
      case "sueter": return sweater;
      case "gorra": return hat;
      default: return shirt;
    }
  };

  return (
    <div className="apparel-container group">
      {/* Base Apparel SVG */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full text-neutral-300 fill-white stroke-black stroke-[0.5]"
      >
        <path d={getPath()} />
      </svg>

      {/* Uploaded Image Overlay */}
      {overlayImage && (
        <div
          className="absolute pointer-events-none transition-all duration-500 ease-out"
          style={{
            left: `${placement.x}%`,
            top: `${placement.y}%`,
            width: `${placement.scale * 100}%`,
            transform: "translate(-50%, -50%)",
          }}
        >
          <img
            src={overlayImage}
            alt="Custom Design"
            className="w-full h-auto drop-shadow-md"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
      
      {overlayImage && (
        <div className="absolute bottom-4 left-4 bg-black text-brand px-2 py-1 text-[10px] uppercase font-mono tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
          Custom Design Preview
        </div>
      )}
    </div>
  );
}
