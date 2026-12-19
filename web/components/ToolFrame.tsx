// Tam ekran düzende çalışan tek parça araçlar (3B kalp, kateter simülasyonları, hemodinami):
// kendi içlerinde ekran yüksekliğine göre yerleştikleri için içeriğe göre büyüyen çerçeve yerine
// sayfa genişliğinde, ekran yüksekliğinde sabit bir çerçevede gösterilir.
export function ToolFrame({ src, title, bg = "#080e1c" }: { src: string; title: string; bg?: string }) {
  return (
    <div className="relative left-1/2 w-screen -translate-x-1/2 px-2 sm:px-4">
      <iframe
        src={src}
        title={title}
        allow="fullscreen"
        allowFullScreen
        style={{ background: bg }}
        className="mx-auto block h-[calc(100dvh-8rem)] min-h-[600px] w-full max-w-[1680px] rounded-2xl border border-slate-800"
      />
    </div>
  );
}
