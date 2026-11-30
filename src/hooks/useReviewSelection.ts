import { useEffect, useMemo, useRef, useState } from "react";

import type { ReviewItem } from "@/types/review";

type ReviewSelectionMode = "default" | "manual";

interface UseReviewSelectionOptions {
  /** Itens carregados que podem ser selecionados no filtro atual. */
  items: ReviewItem[];
  /** Muda quando filtro/origem/provedor/busca mudam, zerando a seleção. */
  scopeKey: string;
}

/**
 * Seleção da fila de revisão.
 *
 * O modo `default` mantém apenas matches 100% prontos selecionados — os itens
 * que precisam de validação ou já existem na biblioteca só entram por ação
 * explícita. Ao primeiro clique a seleção é materializada e passa a ser
 * `manual`, preservando o que estava marcado.
 */
export function useReviewSelection({ items, scopeKey }: UseReviewSelectionOptions) {
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [mode, setMode] = useState<ReviewSelectionMode>("default");
  const [allSelected, setAllSelected] = useState(false);
  const scopeRef = useRef(scopeKey);

  useEffect(() => {
    if (scopeRef.current === scopeKey) return;
    scopeRef.current = scopeKey;
    setSelectedKeys(new Set());
    setMode("default");
    setAllSelected(false);
  }, [scopeKey]);

  const defaultKeys = useMemo(
    () =>
      new Set(
        items
          .filter((item) => item.match === "ready")
          .map((item) => item.key)
      ),
    [items]
  );
  const effectiveKeys = mode === "default" ? defaultKeys : selectedKeys;

  const materialize = () => new Set(effectiveKeys);

  const toggle = (key: string) => {
    const next = materialize();
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelectedKeys(next);
    setMode("manual");
    setAllSelected(false);
  };

  const selectMany = (keys: string[]) => {
    const next = materialize();
    for (const key of keys) next.add(key);
    setSelectedKeys(next);
    setMode("manual");
    setAllSelected(false);
  };

  const deselectMany = (keys: string[]) => {
    const next = materialize();
    for (const key of keys) next.delete(key);
    setSelectedKeys(next);
    setMode("manual");
    setAllSelected(false);
  };

  /** Aplica a seleção vinda do servidor (todos os itens do filtro). */
  const selectKeys = (keys: string[]) => {
    setSelectedKeys(new Set(keys));
    setMode("manual");
    setAllSelected(true);
  };

  const clear = () => {
    setSelectedKeys(new Set());
    setMode("manual");
    setAllSelected(false);
  };

  return {
    keys: [...effectiveKeys],
    selectedCount: effectiveKeys.size,
    allSelected,
    isSelected: (key: string) => effectiveKeys.has(key),
    toggle,
    selectMany,
    deselectMany,
    selectKeys,
    clear,
  };
}
