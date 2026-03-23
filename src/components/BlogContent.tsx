import { processContent } from "@/lib/sanitize";

type Props = {
  content: string;
};

export default function BlogContent({ content }: Props) {
  const processedContent = processContent(content);

  return (
    <div
      className="article-prose"
      dangerouslySetInnerHTML={{ __html: processedContent }}
    />
  );
}
