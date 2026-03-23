import { useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer hideNewsletter={pathname === "/"} />
    </div>
  );
}
