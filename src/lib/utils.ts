import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/*
 * `rounded-control` is a semantic token, but tailwind-merge only knows the
 * stock radius scale. Teach it the token so a caller can override a default
 * radius (for example a skeleton) instead of shipping both classes and
 * relying on CSS order.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["control"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
