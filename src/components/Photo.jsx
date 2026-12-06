export default function Photo({ loc, className = '' }) {
  if (loc.photo) return <img src={loc.photo} alt={loc.name} className={`w-full object-cover ${className}`} />;
  return <div role="img" aria-label="Photo placeholder" className={`grid w-full place-items-center bg-gradient-to-br from-forest via-leaf to-lime/70 ${className}`}>
    <svg viewBox="0 0 32 40" className="h-12 w-10 opacity-80"><path d="M16 1 4 17h6L3 29h11v9h4v-9h11L22 17h6z" fill="#fff" /></svg></div>;
}
