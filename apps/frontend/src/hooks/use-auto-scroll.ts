import { useCallback, useEffect, useRef } from "react";

const NEAR_BOTTOM_THRESHOLD = 120;

export function useAutoScroll<T extends HTMLElement>(deps: unknown[]) {
  const containerRef = useRef<T>(null);
  const shouldStickRef = useRef(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldStickRef.current = distanceFromBottom < NEAR_BOTTOM_THRESHOLD;
  }, []);

  useEffect(() => {
    if (shouldStickRef.current) {
      scrollToBottom(deps.length > 0 ? "auto" : "smooth");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps drive scroll triggers
  }, deps);

  return {
    containerRef,
    handleScroll,
    scrollToBottom,
  };
}
