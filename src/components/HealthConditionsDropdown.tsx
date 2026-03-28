import { Brain, Eye, HeartPulse, Pill } from "lucide-react";
import { Link } from "react-router-dom";
import { navigationCategories } from "@/data/categories";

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

export default function HealthConditionsDropdown() {
  const healthCategory = navigationCategories.find((cat) => cat.id === "health-conditions");
  if (!healthCategory) return null;

  let allLinks: Array<{ title: string; href: string }> = [];
  for (const link of healthCategory.extraLinks || []) {
    if ("subLinks" in link && Array.isArray(link.subLinks)) {
      allLinks = allLinks.concat(link.subLinks);
    } else if ("href" in link && typeof link.href === "string") {
      allLinks.push({ title: link.title, href: link.href });
    }
  }

  const colCount = 3;
  const perCol = Math.ceil(allLinks.length / colCount);
  const columns = Array.from({ length: colCount }, (_, i) => allLinks.slice(i * perCol, (i + 1) * perCol));

  return (
    <div
      className="absolute left-1/2 top-full z-[1000] mt-2 w-full max-w-[1200px] -translate-x-1/2 rounded-lg border border-gray-200 bg-white shadow-2xl"
      style={{
        margin: "0 auto",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        left: "50%",
        transform: "translateX(-50%)",
        maxWidth: "1200px",
      }}
    >
      <div className="flex w-full flex-col items-start gap-8 px-6 py-8 lg:flex-row lg:gap-16">
        <div className="grid flex-1 grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {columns.map((col, idx) => (
            <div key={idx} className="space-y-1">
              {col.map((link) => (
                <Link to={link.href} key={link.title} className="block py-1 text-black hover:underline">
                  {link.title}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="w-full border-t border-gray-200 pt-6 lg:w-[220px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xl font-bold">Condition Spotlight</span>
            <Link to="/sponsored-topics" className="flex items-center gap-1 text-lg font-bold hover:underline">
              ALL <span>&rarr;</span>
            </Link>
          </div>

          {spotlight.map((item) => (
            <Link to={item.link} key={item.title} className="flex items-center gap-3 py-2 hover:underline">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5">
                <item.icon className={`h-5 w-5 ${item.iconClassName}`} strokeWidth={2} />
              </span>
              <span>{item.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
