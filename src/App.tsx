import { useState, useRef, ChangeEvent } from "react";
import { 
  Shirt, 
  Trash2, 
  Upload, 
  Sparkles, 
  MessageCircle, 
  ChevronRight,
  ShoppingBag,
  Zap,
  CheckCircle2,
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ApparelPreview from "./components/ApparelPreview";
import { getBestPlacement, PlacementSuggestion } from "./services/geminiService";

type ApparelType = "camisa" | "sueter" | "gorra";

export default function App() {
  const [apparel, setApparel] = useState<ApparelType>("camisa");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [placement, setPlacement] = useState<PlacementSuggestion>({
    x: 50,
    y: 40,
    scale: 0.3,
    reasoning: "Posición estándar inicial."
  });
  const [isOptimizing, setIsOptimizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const WHATSAPP_NUMBER = "04245617557";

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const optimizePlacement = async () => {
    if (!uploadedImage) return;
    setIsOptimizing(true);
    try {
      const result = await getBestPlacement(apparel, uploadedImage);
      setPlacement(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const sendOrderToWhatsApp = () => {
    const message = `¡Hola! Me gustaría realizar un pedido personalizado:
- Producto: ${apparel.toUpperCase()}
- Posición sugerida por IA: X=${placement.x}%, Y=${placement.y}%
- Escala: ${placement.scale}
- Motivo: ${placement.reasoning}

Adjuntaré la imagen de mi diseño a continuación.`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b-2 border-black bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand brutal-border flex items-center justify-center">
              <Zap className="w-6 h-6 fill-black" />
            </div>
            <span className="text-xl font-display font-bold uppercase tracking-tighter">
              Estilo<span className="text-brand-dark">Pro</span>
            </span>
          </div>
          <nav className="hidden md:flex gap-8 font-display text-sm font-bold uppercase">
            <a href="#" className="hover:text-brand-dark transition-colors">Catálogo</a>
            <a href="#" className="hover:text-brand-dark transition-colors">Nosotros</a>
            <a href="#" className="bg-black text-brand px-4 py-1 brutal-border">Customiza Ya</a>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start py-12">
        {/* Left Column: Editor Controls */}
        <section className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <h1 className="text-5xl md:text-7xl uppercase leading-[0.85] tracking-tighter">
              Diseña tu <br />
              <span className="text-brand-dark underline decoration-black decoration-4 underline-offset-4">Camisa Ideal</span>
            </h1>
            <p className="text-lg text-neutral-600 max-w-md">
              Selecciona tu prenda, sube tu logo y deja que nuestra IA optimice la posición para el mejor look.
            </p>
          </motion.div>

          <div className="brutal-card space-y-6">
            {/* Apparel Selector */}
            <div className="space-y-3">
              <label className="text-xs font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-2">
                <ShoppingBag className="w-3 h-3" /> 1. Elige tu prenda
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["camisa", "sueter", "gorra"] as ApparelType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setApparel(type)}
                    className={`brutal-border px-6 py-4 font-display font-bold transition-all hover:bg-brand hover:-translate-x-1 hover:-translate-y-1 active:translate-x-0 active:translate-y-0 active:shadow-none flex flex-col items-center gap-2 ${
                      apparel === type ? "bg-brand" : "bg-white"
                    }`}
                  >
                    <span className="capitalize">{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-3">
              <label className="text-xs font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-2">
                <ImageIcon className="w-3 h-3" /> 2. Sube tu diseño
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="brutal-border border-dashed border-2 bg-neutral-50 h-32 flex flex-col items-center justify-center cursor-pointer hover:bg-neutral-100 transition-colors group"
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden" 
                  accept="image/*"
                />
                {uploadedImage ? (
                  <div className="flex items-center gap-3">
                    <img src={uploadedImage} className="w-16 h-16 object-contain brutal-border" alt="Preview" />
                    <span className="text-sm font-bold uppercase">Archivo Cargado</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setUploadedImage(null); }}
                      className="p-2 hover:bg-red-100 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="font-display font-bold uppercase text-xs">Arrastra o Haz Click</span>
                  </>
                )}
              </div>
            </div>

            {/* AI Optimization */}
            <div className="space-y-3 pt-4">
              <button
                onClick={optimizePlacement}
                disabled={!uploadedImage || isOptimizing}
                className="w-full brutal-border px-6 py-4 font-display font-bold transition-all hover:bg-brand hover:-translate-x-1 hover:-translate-y-1 active:translate-x-0 active:translate-y-0 active:shadow-none bg-black text-brand flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden relative"
              >
                <AnimatePresence mode="wait">
                  {isOptimizing ? (
                    <motion.div
                      key="optimizing"
                      initial={{ y: 20 }}
                      animate={{ y: 0 }}
                      exit={{ y: -20 }}
                      className="flex items-center gap-2"
                    >
                      <Sparkles className="w-5 h-5 animate-pulse" />
                      Ajustando con IA...
                    </motion.div>
                  ) : (
                    <motion.div
                      key="ready"
                      initial={{ y: 20 }}
                      animate={{ y: 0 }}
                      exit={{ y: -20 }}
                      className="flex items-center gap-2"
                    >
                      <Sparkles className="w-5 h-5" />
                      3. Optimizar con IA
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
              
              <AnimatePresence>
                {placement.reasoning && !isOptimizing && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-brand/10 p-4 border-l-4 border-brand text-xs italic text-neutral-700"
                  >
                    <p className="font-bold uppercase text-[9px] mb-1">🤖 Recomendación de IA:</p>
                    {placement.reasoning}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Button */}
            <button
              onClick={sendOrderToWhatsApp}
              disabled={!uploadedImage}
              className="w-full brutal-border px-6 py-4 font-display font-bold transition-all hover:bg-brand hover:-translate-x-1 hover:-translate-y-1 active:translate-x-0 active:translate-y-0 active:shadow-none bg-white hover:bg-neutral-900 hover:text-white flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <MessageCircle className="w-5 h-5 text-green-500 fill-current" />
              Finalizar por WhatsApp
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="brutal-card p-4 space-y-2">
              <CheckCircle2 className="w-5 h-5 text-brand-dark" />
              <h3 className="uppercase text-sm">Calidad Premium</h3>
              <p className="text-[10px] text-neutral-500">Algodón 100% y vinilo textil de larga duración.</p>
            </div>
            <div className="brutal-card p-4 space-y-2">
              <CheckCircle2 className="w-5 h-5 text-brand-dark" />
              <h3 className="uppercase text-sm">Entrega Rápida</h3>
              <p className="text-[10px] text-neutral-500">Despachamos tu pedido en menos de 48 horas.</p>
            </div>
          </div>
        </section>

        {/* Right Column: Preview Display */}
        <section className="lg:sticky lg:top-32 space-y-6">
          <div className="relative">
            <motion.div
              key={apparel}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 12 }}
            >
              <ApparelPreview 
                type={apparel} 
                overlayImage={uploadedImage || undefined}
                placement={placement}
              />
            </motion.div>
            
            {/* Placement Controls (Tiny widgets) */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <div className="bg-black text-white p-2 brutal-border text-[10px] font-mono">
                X: {placement.x}%
              </div>
              <div className="bg-black text-white p-2 brutal-border text-[10px] font-mono">
                Y: {placement.y}%
              </div>
            </div>
          </div>

          {/* Scale slider (Manual adjustment) */}
          <div className="brutal-card space-y-4">
            <div className="flex justify-between items-center text-xs font-mono uppercase">
              <span>Ajuste Manual de Tamaño</span>
              <span className="text-brand-dark font-bold">{Math.round(placement.scale * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0.1" 
              max="1" 
              step="0.05"
              value={placement.scale}
              onChange={(e) => setPlacement({...placement, scale: parseFloat(e.target.value)})}
              className="w-full accent-black cursor-pointer"
            />
          </div>

          <div className="flex items-start gap-4 p-4 bg-neutral-900 text-white brutal-border">
            <Sparkles className="w-8 h-8 text-brand shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase mb-1">Tecnología de Estilo IA</p>
              <p className="text-[10px] text-neutral-400">
                Nuestra IA analiza las líneas de costura y el equilibrio visual para asegurar que tu diseño se vea profesional.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-black text-neutral-400 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
             <span className="text-white text-xl font-display font-bold uppercase tracking-tighter">
              Estilo<span className="text-brand">Pro</span>
            </span>
            <p className="text-[10px] font-mono">© 2026 ESTILOPRO. TODOS LOS DERECHOS RESERVADOS.</p>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 brutal-border border-neutral-700 bg-neutral-800 flex items-center justify-center hover:bg-neutral-700 transition-colors">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="w-10 h-10 brutal-border border-neutral-700 bg-neutral-800 flex items-center justify-center hover:bg-neutral-700 transition-colors">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
