// Minimal line icons drawn for this prototype (no UC assets copied).
type P = { size?: number; title?: string };
const S = ({ size = 20, title, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? "img" : undefined}>{title ? <title>{title}</title> : null}{children}</svg>
);
export const Check = (p: P) => <S {...p}><path d="M20 6 9 17l-5-5" /></S>;
export const Clock = (p: P) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>;
export const Tool = (p: P) => <S {...p}><path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L2 10l8-8z" /></S>;
export const Warn = (p: P) => <S {...p}><path d="M12 3 2 20h20L12 3z" /><path d="M12 10v4M12 17h.01" /></S>;
export const Help = (p: P) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.7-2.5 2-2.5 4M12 17h.01" /></S>;
export const Close = (p: P) => <S {...p}><path d="M18 6 6 18M6 6l12 12" /></S>;
export const External = (p: P) => <S {...p} size={p.size ?? 14}><path d="M14 4h6v6M20 4 10 14M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" /></S>;
export const Copy = (p: P) => <S {...p} size={p.size ?? 16}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></S>;
export const Camera = (p: P) => <S {...p} size={p.size ?? 18}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></S>;
export const Mic = (p: P) => <S {...p} size={p.size ?? 18}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></S>;
export const Chevron = (p: P) => <S {...p} size={p.size ?? 18}><path d="m9 6 6 6-6 6" /></S>;
export const Home = (p: P) => <S {...p}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></S>;
export const Spark = (p: P) => <S {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></S>;
export const ServiceGlyph = ({ category, size = 24 }: { category: string; size?: number }) => {
  if (category === "ac_service") return <S size={size}><rect x="3" y="5" width="18" height="8" rx="2" /><path d="M7 17c0 1 1 2 1 3M12 17v3M17 17c0 1-1 2-1 3" /></S>;
  if (category === "plumbing") return <S size={size}><path d="M4 9h8a3 3 0 0 1 3 3v1h3v4h-3" /><path d="M4 6v6M17 20c-1 0-2-1-2-2s2-3 2-3 2 2 2 3-1 2-2 2" /></S>;
  if (category === "cleaning") return <S size={size}><path d="M6 21V11h12v10M9 11V5a3 3 0 0 1 6 0v6" /><path d="M6 15h12" /></S>;
  if (category === "electrical") return <S size={size}><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></S>;
  if (category === "pest_control") return <S size={size}><ellipse cx="12" cy="13" rx="4" ry="6" /><path d="M12 7V4M8 10 4 8M16 10l4-2M8 14H3M16 14h5M8 18l-3 2M16 18l3 2" /></S>;
  if (category === "salon_women") return <S size={size}><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 21h6" /><path d="M10 7.5c.8-.8 2.2-.8 3 0" /></S>;
  if (category === "spa_women") return <S size={size}><path d="M12 20c-4.5 0-7.5-3-7.5-7 3 0 5.5 1.2 7.5 3.5 2-2.3 4.5-3.5 7.5-3.5 0 4-3 7-7.5 7z" /><path d="M12 16.5c-2-2.2-2-6 0-9.5 2 3.5 2 7.3 0 9.5z" /></S>;
  if (category === "mens_grooming") return <S size={size}><circle cx="6" cy="7" r="3" /><circle cx="6" cy="17" r="3" /><path d="M8.5 8.6 20 18M8.5 15.4 20 6" /></S>;
  if (category === "water_purifier_ro") return <S size={size}><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" /></S>;
  if (category === "washing_machine") return <S size={size}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 7h16M7.5 5h.01M10.5 5h.01" /><circle cx="12" cy="14" r="4" /></S>;
  if (category === "refrigerator") return <S size={size}><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M6 9h12M9 5v2M9 12v3" /></S>;
  return <Home size={size} />;
};
