type PageTemplateProps = {
  title: string;
  description?: string;
  content?: string;
};

const PageTemplate = ({ title, description, content }: PageTemplateProps) => {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f9fc_0%,#ffffff_14%,#ffffff_100%)]">
      <section className="border-b border-slate-200/80 bg-[linear-gradient(180deg,#eef7fb_0%,#ffffff_100%)] px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-14">
        <div className="mx-auto max-w-4xl">
          <h1
            className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 lg:text-[4rem]"
            style={{ fontFamily: "var(--font-family-serif)" }}
          >
            {title}
          </h1>
          {description ? (
            <p className="mt-5 max-w-2xl text-[1.05rem] leading-8 text-slate-600 lg:text-[1.125rem]">
              {description}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-[760px] rounded-[32px] border border-slate-200/80 bg-white px-6 py-10 shadow-[0_18px_60px_rgba(15,23,42,0.05)] sm:px-8 lg:px-12 lg:py-12">
          {content ? (
            <div className="article-prose">
              <p>{content}</p>
            </div>
          ) : (
            <div className="min-h-[180px]" />
          )}
        </div>
      </div>
    </div>
  );
};

export default PageTemplate;
