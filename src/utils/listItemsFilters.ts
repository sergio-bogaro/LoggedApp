import { MediaTypeEnum } from "@/types/media";
import type { MediaListItem } from "@/types/mediaList";

export type ListItemsSort =
  | "recent"
  | "oldest"
  | "title"
  | "release_desc"
  | "release_asc";

export const DEFAULT_LIST_ITEMS_SORT: ListItemsSort = "recent";

export const LIST_ITEMS_SORTS: ListItemsSort[] = [
  "recent",
  "oldest",
  "title",
  "release_desc",
  "release_asc",
];

export interface ListItemsFilter {
  types?: MediaTypeEnum[];
  query?: string;
}

/** Compara sem diferenciar maiúsculas, acentos ou espaços nas pontas. */
export function normalizeListSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterListItems(
  items: MediaListItem[],
  { types, query }: ListItemsFilter = {}
): MediaListItem[] {
  const normalizedQuery = normalizeListSearch(query ?? "");

  return items.filter((item) => {
    if (types && !types.includes(item.mediaType)) return false;
    if (!normalizedQuery) return true;
    const title = normalizeListSearch(item.media?.title ?? "");
    return title.includes(normalizedQuery);
  });
}

function releaseTime(item: MediaListItem): number | null {
  const value = item.media?.releaseDate;
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

export function sortListItems(
  items: MediaListItem[],
  sort: ListItemsSort,
  locale?: string
): MediaListItem[] {
  const sorted = [...items];

  sorted.sort((a, b) => {
    if (sort === "recent" || sort === "oldest") {
      const byDate = (a.dateLog ?? "").localeCompare(b.dateLog ?? "");
      if (byDate !== 0) {
        return sort === "recent" ? -byDate : byDate;
      }
      return sort === "recent" ? b.id - a.id : a.id - b.id;
    }

    if (sort === "title") {
      return (a.media?.title ?? "").localeCompare(b.media?.title ?? "", locale, {
        sensitivity: "base",
      });
    }

    const aTime = releaseTime(a);
    const bTime = releaseTime(b);
    if (aTime === null && bTime === null) return a.id - b.id;
    if (aTime === null) return 1;
    if (bTime === null) return -1;
    const byRelease = aTime - bTime;
    if (byRelease !== 0) {
      return sort === "release_desc" ? -byRelease : byRelease;
    }
    return a.id - b.id;
  });

  return sorted;
}

export function countListTypes(
  items: MediaListItem[]
): Partial<Record<MediaTypeEnum, number>> {
  const counts: Partial<Record<MediaTypeEnum, number>> = {};
  for (const item of items) {
    counts[item.mediaType] = (counts[item.mediaType] ?? 0) + 1;
  }
  return counts;
}

export function getListItemTypes(items: MediaListItem[]): MediaTypeEnum[] {
  const counts = countListTypes(items);
  return Object.values(MediaTypeEnum).filter((type) => (counts[type] ?? 0) > 0);
}

export function parseListItemsSort(value: string | null): ListItemsSort {
  return LIST_ITEMS_SORTS.includes(value as ListItemsSort)
    ? (value as ListItemsSort)
    : DEFAULT_LIST_ITEMS_SORT;
}

/**
 * `null` = todos os tipos disponíveis; `"none"` = seleção vazia explícita.
 */
export function parseListTypes(
  value: string | null,
  availableTypes: MediaTypeEnum[]
): MediaTypeEnum[] {
  if (value === null) return availableTypes;
  if (value === "none") return [];

  const requested = new Set(value.split(","));
  const selected = availableTypes.filter((type) => requested.has(type));
  return selected.length > 0 ? selected : availableTypes;
}

/**
 * Omite o parâmetro quando todos os tipos estão selecionados; usa `"none"`
 * quando o usuário desmarca todos.
 */
export function serializeListTypes(
  types: MediaTypeEnum[],
  availableTypes: MediaTypeEnum[]
): string | null {
  if (types.length === 0) return "none";
  const allSelected =
    availableTypes.length === types.length &&
    availableTypes.every((type) => types.includes(type));
  return allSelected ? null : types.join(",");
}
