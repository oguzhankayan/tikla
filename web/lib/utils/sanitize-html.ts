import sanitize from "sanitize-html";

/**
 * Sanitize HTML content for safe rendering.
 * Allows common blog/article formatting tags while
 * stripping scripts, event handlers, and dangerous content.
 */
export function sanitizeBlogHtml(html: string): string {
  return sanitize(html, {
    allowedTags: [
      // Headings
      "h1", "h2", "h3", "h4", "h5", "h6",
      // Block elements
      "p", "div", "blockquote", "pre", "code", "hr", "br",
      // Lists
      "ul", "ol", "li",
      // Inline elements
      "a", "strong", "b", "em", "i", "u", "s", "del", "ins",
      "span", "sub", "sup", "mark", "small",
      // Media
      "img", "figure", "figcaption", "picture", "source",
      "video", "audio",
      // Tables
      "table", "thead", "tbody", "tfoot", "tr", "th", "td",
      "caption", "colgroup", "col",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      video: ["src", "poster", "controls", "width", "height"],
      audio: ["src", "controls"],
      source: ["src", "type"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      code: ["class"], // for syntax highlighting
      pre: ["class"],
      span: ["class"],
      div: ["class"],
      p: ["class"],
      blockquote: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    // Force all links to open in new tab safely
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      video: (tagName, attribs) => {
        const { autoplay, ...rest } = attribs;
        return { tagName, attribs: rest };
      },
    },
  });
}
