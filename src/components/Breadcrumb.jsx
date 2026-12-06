import RouteLink from './RouteLink';

export default function Breadcrumb({ items }) {
  const list = items.filter(Boolean);
  return <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink/70">
    {list.map((it, i) => <span key={i} className="flex items-center gap-2">
      {i > 0 && <span aria-hidden>›</span>}
      {it.href && i < list.length - 1 ? <RouteLink href={it.href} className="font-medium text-leaf hover:underline">{it.label}</RouteLink>
        : <span className="font-semibold text-forest" aria-current="page">{it.label}</span>}</span>)}
  </nav>;
}
