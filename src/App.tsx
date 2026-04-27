import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from "react-router-dom";
import LoadingSpinner from "@/components/blog/LoadingSpinner";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Layout } from "@/components/layout";
import pageConfig from "./pages/pageConfig";

const Home = lazy(() => import("@/pages/Home"));
const BlogList = lazy(() => import("@/pages/BlogList"));
const CMSPage = lazy(() => import("@/pages/CMSPage"));
const Post = lazy(() => import("@/pages/Post"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const PageTemplate = lazy(() => import("./pages/PageTemplate"));

const DynamicPage = () => {
  const { pageName } = useParams();
  const page = pageConfig[pageName as keyof typeof pageConfig];
  if (!page) {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4 text-center">
        <h1 className="text-3xl font-bold mb-2">404 - Page Not Found</h1>
        <p className="text-gray-600">Sorry, the page you are looking for does not exist.</p>
      </div>
    );
  }
  return <PageTemplate {...page} />;
};

const FeaturedRedirect = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  return <Navigate to={`/post/${slug}`} replace />;
};

const BlogRedirect = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  return <Navigate to={`/post/${slug}`} replace />;
};

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<CMSPage slug={["about", "about-us"]} />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogRedirect />} />
            <Route path="/post/:slug" element={<Post />} />
            <Route path="/conditions/:condition" element={<CategoryPage />} />
            <Route path="/conditions" element={<CategoryPage />} />
            <Route path="/wellness/:topic" element={<CategoryPage />} />
            <Route path="/wellness" element={<CategoryPage />} />
            <Route path="/tools/:tool" element={<CategoryPage />} />
            <Route path="/tools" element={<CategoryPage />} />
            <Route path="/featured/:slug" element={<FeaturedRedirect />} />
            <Route path="/featured" element={<BlogList />} />
            <Route path="/page/:pageName" element={<DynamicPage />} />
            <Route path="/not-found" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/not-found" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
}

export default App;
