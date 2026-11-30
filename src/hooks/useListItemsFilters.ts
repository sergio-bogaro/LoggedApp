import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import type { MediaTypeEnum } from "@/types/media";
import type { MediaListItem } from "@/types/mediaList";
import {
  countListTypes,
  DEFAULT_LIST_ITEMS_SORT,
  filterListItems,
  getListItemTypes,
  parseListItemsSort,
  parseListTypes,
  serializeListTypes,
  sortListItems,
  type ListItemsSort,
} from "@/utils/listItemsFilters";

const TYPE_PARAM = "type";
const QUERY_PARAM = "q";
const SORT_PARAM = "sort";

/** Janela curta de feedback visual; a filtragem em si é imediata. */
const FILTER_FEEDBACK_MS = 350;

/**
 * Filtros das listas de itens (Backlog/Favoritos). O estado fica na URL para
 * sobreviver ao abrir um detalhe e voltar.
 */
export function useListItemsFilters(items: MediaListItem[], locale?: string) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFiltering, setIsFiltering] = useState(false);
  const feedbackTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (feedbackTimer.current !== null) {
        window.clearTimeout(feedbackTimer.current);
      }
    },
    []
  );

  const signalFiltering = () => {
    setIsFiltering(true);
    if (feedbackTimer.current !== null) {
      window.clearTimeout(feedbackTimer.current);
    }
    feedbackTimer.current = window.setTimeout(() => {
      setIsFiltering(false);
      feedbackTimer.current = null;
    }, FILTER_FEEDBACK_MS);
  };

  const availableTypes = useMemo(() => getListItemTypes(items), [items]);
  const selectedTypes = useMemo(
    () => parseListTypes(searchParams.get(TYPE_PARAM), availableTypes),
    [availableTypes, searchParams]
  );
  const query = searchParams.get(QUERY_PARAM) ?? "";
  const sort = parseListItemsSort(searchParams.get(SORT_PARAM));

  // Contagens dos chips refletem a busca, mas não o filtro de tipo atual.
  const searchMatchedItems = useMemo(
    () => filterListItems(items, { query }),
    [items, query]
  );
  const typeCounts = useMemo(
    () => countListTypes(searchMatchedItems),
    [searchMatchedItems]
  );
  const filteredItems = useMemo(
    () =>
      sortListItems(
        filterListItems(items, { types: selectedTypes, query }),
        sort,
        locale
      ),
    [items, locale, query, selectedTypes, sort]
  );

  const updateParams = (mutate: (next: URLSearchParams) => void) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        mutate(next);
        return next;
      },
      { replace: true }
    );
  };

  const setSelectedTypes = (types: MediaTypeEnum[]) => {
    signalFiltering();
    updateParams((next) => {
      const serialized = serializeListTypes(types, availableTypes);
      if (serialized === null) next.delete(TYPE_PARAM);
      else next.set(TYPE_PARAM, serialized);
    });
  };

  const setQuery = (value: string) => {
    updateParams((next) => {
      if (value.trim()) next.set(QUERY_PARAM, value);
      else next.delete(QUERY_PARAM);
    });
  };

  const setSort = (value: ListItemsSort) => {
    signalFiltering();
    updateParams((next) => {
      if (value === DEFAULT_LIST_ITEMS_SORT) next.delete(SORT_PARAM);
      else next.set(SORT_PARAM, value);
    });
  };

  const clear = () => {
    signalFiltering();
    updateParams((next) => {
      next.delete(TYPE_PARAM);
      next.delete(QUERY_PARAM);
      next.delete(SORT_PARAM);
    });
  };

  const allTypesSelected =
    selectedTypes.length === availableTypes.length &&
    availableTypes.every((type) => selectedTypes.includes(type));
  const active =
    query.trim().length > 0 ||
    !allTypesSelected ||
    sort !== DEFAULT_LIST_ITEMS_SORT;

  return {
    availableTypes,
    selectedTypes,
    typeCounts,
    query,
    sort,
    filteredItems,
    totalCount: items.length,
    active,
    isFiltering,
    setSelectedTypes,
    setQuery,
    setSort,
    clear,
  };
}
