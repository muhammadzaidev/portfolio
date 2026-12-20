import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Draws a post written in Markdown. HTML inside it is shown as text, never run. */
export function Article({ body }: { body: string }) {
  return (
    <div className="article">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // The page title is the only h1
          h1: ({ children }) => <h2>{children}</h2>,
          // eslint-disable-next-line @next/next/no-img-element -- the size of a pasted picture is not known here
          img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}
