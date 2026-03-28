import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Layout } from "@/components/layout";

import Home from "@/pages/Home";
import BlogList from "@/pages/BlogList";
import CMSPage from "@/pages/CMSPage";
import Post from "@/pages/Post";
import NotFound from "@/pages/NotFound";
import CategoryPage from "@/pages/CategoryPage";

import PageTemplate from "./pages/PageTemplate";
import pageConfig from "./pages/pageConfig";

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

// Redirect /featured/:slug → /blog/:slug (featured items are real WP posts)
const FeaturedRedirect = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  return <Navigate to={`/blog/${slug}`} replace />;
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<CMSPage slug={["about", "about-us"]} />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/blog/:slug" element={<Post />} />

          {/* Category routes — all resolve to filtered article grid */}
          <Route path="/conditions/:condition" element={<CategoryPage />} />
          <Route path="/conditions" element={<CategoryPage />} />
          <Route path="/wellness/:topic" element={<CategoryPage />} />
          <Route path="/wellness" element={<CategoryPage />} />
          <Route path="/tools/:tool" element={<CategoryPage />} />
          <Route path="/tools" element={<CategoryPage />} />

          {/* Featured items are real WP post slugs → redirect to /blog/:slug */}
          <Route path="/featured/:slug" element={<FeaturedRedirect />} />
          <Route path="/featured" element={<BlogList />} />

          <Route path="/page/:pageName" element={<DynamicPage />} />
          <Route path="/not-found" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/not-found" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
