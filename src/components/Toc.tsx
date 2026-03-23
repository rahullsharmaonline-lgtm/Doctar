interface TocItem {
  id: string;
  label: string;
}

interface TocProps {
  items: TocItem[];
}

export const Toc = ({ items }: TocProps) => {
  return (
    <div className="hidden xl:block">
      <nav className="space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">Contents</p>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="block rounded-xl px-3 py-2 text-sm leading-6 text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
