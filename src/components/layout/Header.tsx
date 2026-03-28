import { Link, useLocation, useNavigate } from "react-router-dom";
import { Brain, Eye, HeartPulse, Mail, Menu, Pill, Search, User, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { navigationCategories as categories } from "@/data/categories";
import featuredList from "@/data/featuredList";
import NavDropdownPanel from "@/components/NavDropdownPanel";
import { fetchPostsBySearch } from "@/lib/wordpress";
import { useNewsletter } from "@/hooks/useNewsletter";

type NavLinkItem = {
  title: string;
  href: string;
};

type SearchSuggestion = {
  id: number;
  title: string;
  slug: string;
  category?: string;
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

function highlightSuggestion(text: string, query: string) {
  if (!query.trim()) return text;

  const normalizedQuery = query.trim();
  const lowerText = text.toLowerCase();
  const lowerQuery = normalizedQuery.toLowerCase();
  const start = lowerText.indexOf(lowerQuery);

  if (start === -1) return text;

  const end = start + normalizedQuery.length;

  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-blue-50 px-0.5 text-gray-900">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

function SearchBox({
  query,
  setQuery,
  debouncedQuery,
  suggestOpen,
  setSuggestOpen,
  suggestions,
  onKeyDown,
  activeIndex,
  setActiveIndex,
  onSelectSuggestion,
  recentSearches,
  compact = false,
}: {
  query: string;
  setQuery: (value: string) => void;
  debouncedQuery: string;
  suggestOpen: boolean;
  setSuggestOpen: (open: boolean) => void;
  suggestions: SearchSuggestion[];
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  activeIndex: number;
  setActiveIndex: (value: number) => void;
  onSelectSuggestion: (suggestion: SearchSuggestion | null, fallbackQuery?: string) => void;
  recentSearches: SearchSuggestion[];
  compact?: boolean;
}) {
  const showRecent = !debouncedQuery && recentSearches.length > 0;
  const visibleSuggestions: SearchSuggestion[] = showRecent ? recentSearches : suggestions;
  const showNoResults = Boolean(debouncedQuery) && suggestions.length === 0;

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <Input
        type="search"
        placeholder="Search health topics..."
        className={cn(
          "w-full rounded-full border-gray-300 bg-white pl-10 pr-4 shadow-sm transition-all duration-200 focus-visible:border-gray-400 focus-visible:ring-2 focus-visible:ring-blue-100",
          compact ? "py-2.5 text-sm" : "py-2.5 text-sm md:py-3 md:text-base"
        )}
        value={query}
        onFocus={() => {
          if (debouncedQuery || recentSearches.length > 0) {
            setSuggestOpen(true);
          }
        }}
        onChange={(e) => {
          const nextValue = e.target.value;
          setQuery(nextValue);
          setSuggestOpen(nextValue.trim().length >= 2 || (nextValue.trim().length === 0 && recentSearches.length > 0));
          setActiveIndex(-1);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setTimeout(() => setSuggestOpen(false), 260)}
        role="combobox"
        aria-expanded={suggestOpen}
        aria-autocomplete="list"
        aria-controls="header-search-suggestions"
        aria-activedescendant={activeIndex >= 0 ? `header-search-option-${activeIndex}` : undefined}
      />

      {suggestOpen && (visibleSuggestions.length > 0 || showNoResults) && (
        <div
          id="header-search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 top-full z-[9999] mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg transition-all duration-200"
        >
          <div className="p-2">
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
              {showRecent ? "Recent Searches" : "Search Suggestions"}
            </div>

            <div className="space-y-1">
              {visibleSuggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.slug}-${suggestion.title}-${index}`}
                  id={`header-search-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectSuggestion(suggestion);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={cn(
                    "group flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-all duration-200 hover:bg-gray-100",
                    activeIndex === index ? "bg-gray-100" : "bg-white"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-gray-900 md:text-[0.95rem]">
                      {highlightSuggestion(suggestion.title, debouncedQuery)}
                    </div>
                    <div className="text-xs capitalize text-gray-500">
                      {showRecent ? "Recent blog post" : suggestion.category || "Blog post"}
                    </div>
                  </div>
                  <div className="ml-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-xs text-blue-600">&rarr;</span>
                  </div>
                </button>
              ))}

              {showNoResults ? (
                <div className="rounded-xl px-3 py-3 text-sm text-gray-500">No results found</div>
              ) : null}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const spotlight = [
    {
      title: "Controlling Ulcerative Colitis",
      icon: HeartPulse,
      iconClassName: "text-emerald-600",
      link: "/sponsored-topics",
    },
    {
      title: "Navigating Life with Bipolar Disorder",
      icon: Brain,
      iconClassName: "text-violet-600",
      link: "/sponsored-topics",
    },
    {
      title: "Mastering Geographic Atrophy",
      icon: Eye,
      iconClassName: "text-amber-600",
      link: "/sponsored-topics",
    },
    {
      title: "Managing Type 2 Diabetes",
      icon: Pill,
      iconClassName: "text-sky-600",
      link: "/sponsored-topics",
    },
  ];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<SearchSuggestion[]>([]);
  const [searchResults, setSearchResults] = useState<SearchSuggestion[]>([]);
  const [dropdownHiddenByFooter, setDropdownHiddenByFooter] = useState(false);
  const [suppressDropdown, setSuppressDropdown] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [panelTop, setPanelTop] = useState<number | undefined>(undefined);
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const openTimer = useRef<number | null>(null);
  const { email, setEmail, state: newsletterState, message, subscribe } = useNewsletter();

  const isSubPage = location.pathname !== "/";

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const clearOpenTimer = useCallback(() => {
    if (openTimer.current) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(
    (delay = 340) => {
      clearOpenTimer();
      clearCloseTimer();
      closeTimer.current = window.setTimeout(() => {
        setHovered(null);
      }, delay) as unknown as number;
    },
    [clearCloseTimer, clearOpenTimer]
  );

  const scheduleOpen = useCallback(
    (categoryId: string, delay = 140) => {
      clearCloseTimer();
      clearOpenTimer();
      openTimer.current = window.setTimeout(() => {
        setSuppressDropdown(false);
        setHovered(categoryId);
      }, delay) as unknown as number;
    },
    [clearCloseTimer, clearOpenTimer]
  );

  useEffect(
    () => () => {
      clearCloseTimer();
      clearOpenTimer();
    },
    [clearCloseTimer, clearOpenTimer]
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [query]);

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

  useEffect(() => {
    const controller = new AbortController();

    async function loadSearchResults() {
      if (debouncedQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      try {
        const { posts } = await fetchPostsBySearch(debouncedQuery.trim(), 1, 6, controller.signal);

        if (controller.signal.aborted) return;

        setSearchResults(
          posts.map((post) => ({
            id: post.id,
            title: post.title.rendered.replace(/<[^>]*>/g, ""),
            slug: post.slug,
            category: "Blog post",
          }))
        );
      } catch {
        if (!controller.signal.aborted) {
          setSearchResults([]);
        }
      }
    }

    void loadSearchResults();

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  const suggestions = useMemo(() => searchResults, [searchResults]);

  function selectSuggestion(suggestion: SearchSuggestion | null, fallbackQuery?: string) {
    const selectedPost =
      suggestion ||
      suggestions.find((post) => post.title.toLowerCase() === (fallbackQuery?.trim().toLowerCase() || query.trim().toLowerCase())) ||
      suggestions[0] ||
      null;

    if (!selectedPost) return;

    setQuery(selectedPost.title);
    setSuggestOpen(false);
    setActiveSuggestionIndex(-1);
    setRecentSearches((prev) => [selectedPost, ...prev.filter((item) => item.slug !== selectedPost.slug)].slice(0, 6));

    navigate(`/post/${selectedPost.slug}`);
  }

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const visibleSuggestions: SearchSuggestion[] =
      !debouncedQuery && recentSearches.length > 0 ? recentSearches : suggestions;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!suggestOpen) setSuggestOpen(true);
      setActiveSuggestionIndex((prev) =>
        visibleSuggestions.length ? (prev + 1 + visibleSuggestions.length) % visibleSuggestions.length : -1
      );
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!suggestOpen) setSuggestOpen(true);
      setActiveSuggestionIndex((prev) =>
        visibleSuggestions.length ? (prev - 1 + visibleSuggestions.length) % visibleSuggestions.length : -1
      );
      return;
    }

    if (e.key === "Escape") {
      setSuggestOpen(false);
      setActiveSuggestionIndex(-1);
      return;
    }

    if (e.key === "Enter" && query.trim()) {
      e.preventDefault();
      const fallbackSuggestion =
        activeSuggestionIndex >= 0 ? visibleSuggestions[activeSuggestionIndex] : visibleSuggestions[0] || null;
      selectSuggestion(fallbackSuggestion, query);
    }
  };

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
      setActiveSuggestionIndex(-1);
      clearOpenTimer();
      clearCloseTimer();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [clearCloseTimer, clearOpenTimer, location.pathname]);

  useEffect(() => {
    if (!subscribeOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSubscribeOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [subscribeOpen]);

  return (
    <>
      <div className="hidden border-b border-gray-200 bg-white lg:block">
        <div className="site-container">
          <div className="flex min-h-[56px] items-center gap-6 py-2">
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <Link to="/about" className="hover:text-gray-900">
                About
              </Link>
              <Link to="/contact" className="hover:text-gray-900">
                Contact
              </Link>
              <Link to="/newsletter" className="hover:text-gray-900">
                Newsletter
              </Link>
            </div>

            <div className="flex-1">
              <SearchBox
                query={query}
                setQuery={setQuery}
                debouncedQuery={debouncedQuery}
                suggestOpen={suggestOpen}
                setSuggestOpen={setSuggestOpen}
                suggestions={suggestions}
                onKeyDown={handleSearch}
                activeIndex={activeSuggestionIndex}
                setActiveIndex={setActiveSuggestionIndex}
                onSelectSuggestion={selectSuggestion}
                recentSearches={recentSearches}
              />
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <User className="mr-2 h-4 w-4" />
                Sign In
              </Button>
              <Button
                size="sm"
                className="rounded-full bg-blue-600 px-5 text-white hover:bg-blue-700"
                onClick={() => setSubscribeOpen(true)}
              >
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>

      <header ref={headerRef} className="sticky top-0 z-50 bg-black" style={{ overflow: "visible" }}>
        <div
          className="relative mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-4 sm:h-[72px] sm:px-6"
          style={{ overflow: "visible" }}
        >
          <Link to="/" className="text-xl font-bold text-white sm:text-2xl">
            Doctar
          </Link>

          <nav
            className="hidden lg:absolute lg:inset-x-0 lg:top-0 lg:flex lg:h-full lg:items-center lg:justify-center"
            style={{ overflow: "visible" }}
          >
            <ul
              className="hidden text-sm font-semibold text-white lg:flex lg:h-full lg:items-center lg:gap-6"
              style={{ overflow: "visible" }}
            >
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex h-full items-center"
                  onMouseEnter={() => {
                    scheduleOpen(category.id);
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

          {hovered &&
            (() => {
              const active = categories.find((category) => category.id === hovered);
              if (!active) return null;

              let columns: NavLinkItem[][] = [];
              if (active.id === "featured") {
                const entries = Object.entries(featuredList).map(([slug, title]) => ({
                  title,
                  href: `/featured/${slug}`,
                }));
                const colCount = 4;
                const perCol = Math.max(1, Math.ceil(entries.length / colCount));
                columns = Array.from({ length: colCount }, (_, i) => entries.slice(i * perCol, (i + 1) * perCol));
              } else {
                const allLinks = flattenCategoryLinks(active);
                const colCount = 3;
                const perCol = Math.max(1, Math.ceil(allLinks.length / colCount));
                columns = Array.from({ length: colCount }, (_, i) => allLinks.slice(i * perCol, (i + 1) * perCol));
              }

              const gridColsClass =
                active.id === "featured" || active.id === "health-conditions" ? "grid-cols-4" : "grid-cols-3";
              const isOpen = Boolean(hovered && !dropdownHiddenByFooter && !suppressDropdown);

              return (
                <div className="hidden lg:block">
                  <NavDropdownPanel
                    onMouseEnter={() => {
                      clearOpenTimer();
                      clearCloseTimer();
                    }}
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
                              {["Health News", "This Just In", "Top Reads", "Video Series"][index] ||
                                `Column ${index + 1}`}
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
                              <h5 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-900">
                                Condition Spotlight
                              </h5>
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
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5">
                                      <item.icon className={cn("h-6 w-6", item.iconClassName)} strokeWidth={2} />
                                    </span>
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
            })()}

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
              debouncedQuery={debouncedQuery}
              suggestOpen={suggestOpen}
              setSuggestOpen={setSuggestOpen}
              suggestions={suggestions}
              onKeyDown={handleSearch}
              activeIndex={activeSuggestionIndex}
              setActiveIndex={setActiveSuggestionIndex}
              onSelectSuggestion={selectSuggestion}
              recentSearches={recentSearches}
              compact
            />

            <div className="mt-4 flex flex-col gap-3 border-b border-slate-200 pb-4">
              <Button variant="outline" className="justify-center rounded-full">
                <User className="mr-2 h-4 w-4" />
                Sign In
              </Button>
              <Button
                className="justify-center rounded-full bg-blue-600 hover:bg-blue-700"
                onClick={() => setSubscribeOpen(true)}
              >
                Subscribe
              </Button>
            </div>

            <nav className="mt-4 space-y-1">
              {categories.map((category) => (
                <MobileNavCategory key={category.id} category={category} onNavigate={() => setMobileMenuOpen(false)} />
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
                <Link to="/" className="text-blue-600 hover:text-blue-800">
                  Home
                </Link>
                <span className="text-gray-400">/</span>
                <span className="capitalize text-gray-700">
                  {location.pathname.split("/").filter(Boolean).join(" / ")}
                </span>
              </div>
            </nav>
          </div>
        </div>
      )}

      {subscribeOpen ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close subscribe popup"
            className="absolute inset-0 bg-black/55"
            onClick={() => setSubscribeOpen(false)}
          />

          <div className="relative z-[121] w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
            <button
              type="button"
              aria-label="Close subscribe popup"
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              onClick={() => setSubscribeOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-[linear-gradient(135deg,#eff6ff_0%,#ffffff_100%)] px-6 pb-4 pt-6 sm:px-7">
              <div className="space-y-2 text-left">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600/10 text-blue-600">
                  <Mail className="h-5 w-5" />
                </div>
                <h2
                  className="text-2xl font-bold text-slate-900"
                  style={{ fontFamily: "var(--font-family-serif)" }}
                >
                  Subscribe to Our Newsletter
                </h2>
                <p className="text-sm leading-6 text-slate-600">
                  Enter your email to get health tips, new articles, and wellness updates delivered to your inbox.
                </p>
              </div>
            </div>

            <form onSubmit={subscribe} className="space-y-4 px-6 pb-6 pt-2 sm:px-7">
              <div className="space-y-2">
                <label htmlFor="header-subscribe-email" className="text-sm font-medium text-slate-700">
                  Email address
                </label>
                <Input
                  id="header-subscribe-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {message ? (
                <div
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm",
                    newsletterState === "success"
                      ? "border border-emerald-100 bg-emerald-50 text-emerald-700"
                      : newsletterState === "error"
                        ? "border border-red-100 bg-red-50 text-red-600"
                        : "border border-slate-200 bg-slate-50 text-slate-600"
                  )}
                >
                  {message}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-slate-200 text-slate-700"
                  onClick={() => setSubscribeOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="rounded-full bg-blue-600 px-6 text-white hover:bg-blue-700"
                  disabled={newsletterState === "loading"}
                >
                  {newsletterState === "loading" ? "Subscribing..." : "Subscribe"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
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
