import { useEffect } from "react";

// Sets the tab title and meta description while a page is mounted, then puts the previous ones back.
// (The base values live in index.html so link previews and crawlers see them without running JS.)
export function usePageMeta({ title, description }) {
  useEffect(() => {
    const prevTitle = document.title;
    let tag = document.head.querySelector('meta[name="description"]');
    const created = !tag;
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    const prevDescription = tag.getAttribute("content");

    document.title = title;
    tag.setAttribute("content", description);

    return () => {
      document.title = prevTitle;
      if (created) tag.remove();
      else if (prevDescription !== null) tag.setAttribute("content", prevDescription);
    };
  }, [title, description]);
}
