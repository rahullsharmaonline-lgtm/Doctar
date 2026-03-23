import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, User, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { navigationCategories as categories } from "@/data/categories";
import featuredList from "@/data/featuredList";
import NavDropdownPanel from "@/components/NavDropdownPanel";
import { searchContent } from "@/lib/searchIndex";

type NavLinkItem = {
  title: string;
  href: string;
};

function flattenCategoryLinks(category: (typeof categories)[0]): NavLinkItem[] {
  const items: NavLinkItem[] = [];

  for (const link of category.extraLinks || []) {
    const item = link as unknown as {
      title: string;
      href?: string;
      subLinks?: Array<{ title: string; href: string }>;
    };

    if (Array.isArray(item.subLinks)) {
      items.push(...item.subLinks.map((subLink) => ({ title: subLink.title, href: subLink.href })));
    } else {
      items.push({ title: item.title, href: item.href || "#" });
    }
  }

  return items;
}

function SearchBox({
  query,
  setQuery,
  suggestOpen,
  setSuggestOpen,
  suggestions,
  onKeyDown,
  navigate,
  compact = false,
}: {
  query: string;
  setQuery: (value: string) => void;
  suggestOpen: boolean;
  setSuggestOpen: (open: boolean) => void;
  suggestions: Array<{ title: string; href: string; type: string; category: string }>;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  navigate: ReturnType<typeof useNavigate>;
  compact?: boolean;
}) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <Input
        type="search"
        placeholder="Search health topics..."
        className={cn(
          "w-full rounded-full border-gray-300 bg-white pl-10 pr-4 shadow-sm",
          compact ? "py-2.5 text-sm" : "py-2"
        )}
        value={query}
        onFocus={() => setSuggestOpen(true)}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => setTimeout(() => setSuggestOpen(false), 200)}
      />

      {suggestOpen && suggestions.length > 0 && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute top-full left-0 z-[9999] mt-2 w-full overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl max-h-80"
        >
          <div className="p-2">
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
              Search Suggestions
            </div>
            <div className="space-y-1">
              {suggestions.map((suggestion, index) => (
                <a
                  key={index}
                  href={suggestion.href}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery(suggestion.title);
                    setSuggestOpen(false);
                    navigate(suggestion.href);
                  }}
                  className="group flex items-center justify-between rounded-xl bg-white px-3 py-2 text-left text-gray-900 transition-colors hover:bg-gray-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-gray-900">{suggestion.title}</div>
                    <div className="text-xs capitalize text-gray-500">
                      {suggestion.type} • {suggestion.category.replace("-", " ")}
                    </div>
                  </div>
                  <div className="ml-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-xs text-blue-600">→</span>
                  </div>
                </a>
              ))}
            </div>
            {suggestions.length >= 10 && (
              <div className="mt-3 border-t border-gray-100 pt-2">
                <Link
                  to={`/search?q=${encodeURIComponent(query)}`}
                  onClick={() => setSuggestOpen(false)}
                  className="block rounded-xl bg-white px-3 py-2 text-left text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50"
                >
                  View all results for "{query}"
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const spotlight = [
    { title: "Controlling Ulcerative Colitis", icon: "/icons/colitis.svg", link: "/sponsored-topics" },
    { title: "Navigating Life with Bipolar Disorder", icon: "/icons/bipolar.svg", link: "/sponsored-topics" },
    { title: "Mastering Geographic Atrophy", icon: "/icons/atrophy.svg", link: "/sponsored-topics" },
    { title: "Managing Type 2 Diabetes", icon: "/icons/diabetes.svg", link: "/sponsored-topics" },
  ];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [dropdownHiddenByFooter, setDropdownHiddenByFooter] = useState(false);
  const [suppressDropdown, setSuppressDropdown] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [panelTop, setPanelTop] = useState<number | undefined>(undefined);
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | null>(null);

  const isSubPage = location.pathname !== "/";

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback((delay = 250) => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      setHovered(null);
    }, delay) as unknown as number;
  }, [clearCloseTimer]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    if (!hovered) return;

    const compute = () => {
      const el = headerRef.current;
      if (!el) return setPanelTop(72);
      const rect = el.getBoundingClientRect();
      setPanelTop(Math.round(rect.bottom));
    };

    const closeOnScroll = () => {
      setHovered(null);
      setSuppressDropdown(true);
    };

    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", closeOnScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", closeOnScroll);
    };
  }, [hovered]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      setSuggestOpen(false);
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return searchContent(q)
      .slice(0, 10)
      .map((item) => ({ title: item.title, href: item.url, type: item.type, category: item.category }));
  }, [query]);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setDropdownHiddenByFooter(entry.isIntersecting);
        }
      },
      { root: null, threshold: 0 }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setHovered(null);
      setSuppressDropdown(false);
      setSuggestOpen(false);
      setMobileMenuOpen(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  return (
    <>
      <div className="hidden border-b border-gray-200 bg-white lg:block">
        <div className="site-container">
          <div className="flex min-h-[56px] items-center gap-6 py-2">
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <Link to="/about" className="hover:text-gray-900">About</Link>
              <Link to="/contact" className="hover:text-gray-900">Contact</Link>
              <Link to="/newsletter" className="hover:text-gray-900">Newsletter</Link>
            </div>

            <div className="flex-1">
              <SearchBox
                query={query}
                setQuery={setQuery}
                suggestOpen={suggestOpen}
                setSuggestOpen={setSuggestOpen}
                suggestions={suggestions}
                onKeyDown={handleSearch}
                navigate={navigate}
              />
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <User className="mr-2 h-4 w-4" />
                Sign In
              </Button>
              <Button size="sm" className="rounded-full bg-blue-600 px-5 hover:bg-blue-700 text-white">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>

      <header ref={headerRef} className="sticky top-0 z-50 bg-black" style={{ overflow: "visible" }}>
        <div className="relative mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-4 sm:h-[72px] sm:px-6" style={{ overflow: "visible" }}>
          <Link to="/" className="text-xl font-bold text-white sm:text-2xl">
            Doctar
          </Link>

          <nav className="hidden lg:absolute lg:inset-x-0 lg:top-0 lg:flex lg:h-full lg:items-center lg:justify-center" style={{ overflow: "visible" }}>
            <ul className="hidden lg:flex lg:h-full lg:items-center lg:gap-6 text-sm font-semibold text-white" style={{ overflow: "visible" }}>
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex h-full items-center"
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setSuppressDropdown(false);
                    setHovered(category.id);
                  }}
                  onMouseLeave={() => scheduleClose()}
                >
                  <button className="flex h-full items-center px-2 text-white transition-colors hover:text-[#f4b400]">
                    {category.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {hovered && (
            (() => {
              const active = categories.find((category) => category.id === hovered);
              if (!active) return null;

              let columns: NavLinkItem[][] = [];
              if (active.id === "featured") {
                const entries = Object.entries(featuredList).map(([slug, title]) => ({ title, href: `/featured/${slug}` }));
                const colCount = 4;
                const perCol = Math.max(1, Math.ceil(entries.length / colCount));
                columns = Array.from({ length: colCount }, (_, i) => entries.slice(i * perCol, (i + 1) * perCol));
              } else {
                const allLinks = flattenCategoryLinks(active);
                const colCount = 3;
                const perCol = Math.max(1, Math.ceil(allLinks.length / colCount));
                columns = Array.from({ length: colCount }, (_, i) => allLinks.slice(i * perCol, (i + 1) * perCol));
              }

              const gridColsClass = active.id === "featured" || active.id === "health-conditions" ? "grid-cols-4" : "grid-cols-3";
              const isOpen = Boolean(hovered && !dropdownHiddenByFooter && !suppressDropdown);

              return (
                <div className="hidden lg:block">
                  <NavDropdownPanel
                    onMouseEnter={() => clearCloseTimer()}
                    onMouseLeave={() => scheduleClose()}
                    topOverride={panelTop}
                    className={cn("transition-all duration-200", {
                      "pointer-events-none translate-y-2 opacity-0": !isOpen,
                      "pointer-events-auto translate-y-0 opacity-100": isOpen,
                    })}
                    panelClassName="w-full rounded-md bg-[#f5efe6] px-10 py-8 shadow-[0_8px_20px_rgba(0,0,0,0.08)] xl:px-16"
                  >
                    <div className={cn("grid gap-8 xl:gap-10", gridColsClass)}>
                      {active.id === "featured" ? (
                        columns.map((column, index) => (
                          <div key={index}>
                            <h5 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-900">
                              {["Health News", "This Just In", "Top Reads", "Video Series"][index] || `Column ${index + 1}`}
                            </h5>
                            <div className="space-y-1">
                              {column?.map((link) => (
                                <Link
                                  key={link.title}
                                  to={link.href}
                                  onClick={() => {
                                    setHovered(null);
                                    setSuppressDropdown(true);
                                  }}
                                  className="block py-1.5 text-sm font-medium text-gray-700 transition duration-150 ease-out hover:-translate-y-1 hover:text-[#0b5fff]"
                                >
                                  {link.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <>
                          {columns.map((column, index) => (
                            <div key={index}>
                              <h5 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-900">
                                {index === 0 ? active.title : `Column ${index + 1}`}
                              </h5>
                              <div className="space-y-1">
                                {column?.map((link) => (
                                  <Link
                                    key={link.title}
                                    to={link.href}
                                    onClick={() => {
                                      setHovered(null);
                                      setSuppressDropdown(true);
                                    }}
                                    className="block py-1.5 text-sm font-medium text-gray-700 transition duration-150 ease-out hover:-translate-y-1 hover:text-[#0b5fff]"
                                  >
                                    {link.title}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ))}
                          {active.id === "health-conditions" && (
                            <div>
                              <h5 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-900">Condition Spotlight</h5>
                              <div className="space-y-3">
                                {spotlight.map((item) => (
                                  <Link
                                    to={item.link}
                                    key={item.title}
                                    onClick={() => {
                                      setHovered(null);
                                      setSuppressDropdown(true);
                                    }}
                                    className="flex items-center gap-3 py-2 transition duration-150 ease-out hover:translate-x-1 hover:underline"
                                  >
                                    <img src={item.icon} alt={item.title} className="h-12 w-12 rounded-full bg-white p-1 object-contain" />
                                    <span className="text-sm font-medium text-gray-900">{item.title}</span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </NavDropdownPanel>
                </div>
              );
            })()
          )}

          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="text-white hover:bg-white/10 hover:text-white"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white lg:hidden">
          <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
            <SearchBox
              query={query}
              setQuery={setQuery}
              suggestOpen={suggestOpen}
              setSuggestOpen={setSuggestOpen}
              suggestions={suggestions}
              onKeyDown={handleSearch}
              navigate={navigate}
              compact
            />

            <div className="mt-4 flex flex-col gap-3 border-b border-slate-200 pb-4">
              <Button variant="outline" className="justify-center rounded-full">
                <User className="mr-2 h-4 w-4" />
                Sign In
              </Button>
              <Button className="justify-center rounded-full bg-blue-600 hover:bg-blue-700">
                Subscribe
              </Button>
            </div>

            <nav className="mt-4 space-y-1">
              {categories.map((category) => (
                <MobileNavCategory
                  key={category.id}
                  category={category}
                  onNavigate={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>
          </div>
        </div>
      )}

      {isSubPage && (
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="site-container">
            <nav className="overflow-x-auto py-3 text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex min-w-max items-center gap-2">
                <Link to="/" className="text-blue-600 hover:text-blue-800">Home</Link>
                <span className="text-gray-400">/</span>
                <span className="capitalize text-gray-700">{location.pathname.split("/").filter(Boolean).join(" / ")}</span>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

function MobileNavCategory({
  category,
  onNavigate,
}: {
  category: (typeof categories)[0];
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const links = flattenCategoryLinks(category);

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between py-3 text-left"
      >
        <span className="font-medium text-gray-900">{category.title}</span>
        <span className={cn("text-sm text-gray-400 transition-transform", open && "rotate-45")}>+</span>
      </button>

      {open && (
        <div className="space-y-1 pb-4 pl-4">
          {links.map((link) => (
            <Link
              key={`${category.id}-${link.title}`}
              to={link.href}
              onClick={onNavigate}
              className="block rounded-lg py-2 text-sm text-gray-600 transition-colors hover:text-blue-600"
            >
              {link.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
