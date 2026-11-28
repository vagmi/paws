import { useEffect, useState } from "react";

// Phones and tablets: a coarse pointer and no hover. Laptops with touch screens keep the keyboard UI.
const QUERY = "(hover: none) and (pointer: coarse)";

export function isTouchDevice() {
  return typeof window !== "undefined" && window.matchMedia?.(QUERY).matches === true;
}

export function useIsTouch() {
  const [touch, setTouch] = useState(isTouchDevice);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setTouch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return touch;
}
