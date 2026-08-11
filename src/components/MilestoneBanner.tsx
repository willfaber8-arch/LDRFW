export default function MilestoneBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl2 border border-amber-300 bg-amber-100/80 px-5 py-3 text-amber-900 shadow-soft">
      <span className="text-xl" aria-hidden>
        ✨
      </span>
      <p className="font-serif text-base">{message}</p>
    </div>
  );
}
