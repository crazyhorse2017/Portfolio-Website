import { Link } from "react-router-dom";
import type { MdxComponent } from "../types/content";

const mdxComponents = {
  a: ({ href = "", children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    if (href.startsWith("/")) {
      return (
        <Link to={href} className="mdx-link">
          {children}
        </Link>
      );
    }
    const isExternal = /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        className="mdx-link"
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  },
};

/** Unsaved page bodies in the editor's live preview: published body -> draft. Empty for visitors. */
export const draftBodies = new Map<MdxComponent, MdxComponent>();

export default function MdxBody({ Component }: { Component: MdxComponent }) {
  const Body = draftBodies.get(Component) ?? Component;
  return (
    <div className="mdx-prose">
      <Body components={mdxComponents} />
    </div>
  );
}
