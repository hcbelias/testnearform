import { useEffect, useState } from "react";
import { fetchPokemonDetail, fetchPokemonList } from "../../api/pokemon";
import type { Pokemon } from "../../types/pokemon";
import { PokemonCard } from "./PokemonCard";
import styles from "./PokemonCatalog.module.css";
import PokemonDeck from "./PokemonDeck";
import usePokemonDeck from "../../hooks/usePokemonDeck/usePokemonDeck";

const PAGE_SIZE = 20;

type PageCacheEntry = {
  pokemon: Pokemon[];
  failureCount: number;
  total: number;
};
const pageCache = new Map<number, PageCacheEntry>();

type CatalogState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      pokemon: Pokemon[];
      failureCount: number;
      total: number;
    };

export function PokemonCatalog() {
  const [page, setPage] = useState(0);
  const [state, setState] = useState<CatalogState>({ status: "loading" });
  const [retryKey, setRetryKey] = useState(0);
  const { deck, addPokemonToDeck, removePokemonFromDeck } = usePokemonDeck();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      const cached = pageCache.get(page);
      if (cached) {
        setState({ status: "success", ...cached });
        return;
      }

      setState({ status: "loading" });

      let listResult: Awaited<ReturnType<typeof fetchPokemonList>>;
      try {
        listResult = await fetchPokemonList(
          PAGE_SIZE,
          page * PAGE_SIZE,
          signal,
        );
      } catch (err) {
        if (!signal.aborted) {
          setState({
            status: "error",
            message:
              err instanceof Error ? err.message : "Failed to load Pokémon.",
          });
        }
        return;
      }

      if (signal.aborted) return;

      const pokemon: Pokemon[] = [];
      let failureCount = 0;

      const updates = listResult.items.map((item) =>
        fetchPokemonDetail(item.name, signal)
          .then((p) => {
            if (signal.aborted) return;
            pokemon.push(p);
            setState({
              status: "success",
              pokemon: [...pokemon],
              failureCount,
              total: listResult.total,
            });
          })
          .catch(() => {
            if (signal.aborted) return;
            failureCount++;
            setState({
              status: "success",
              pokemon: [...pokemon],
              failureCount,
              total: listResult.total,
            });
          }),
      );

      await Promise.allSettled(updates);

      if (!signal.aborted) {
        pageCache.set(page, { pokemon, failureCount, total: listResult.total });
      }
    }

    load();
    return () => {
      controller.abort();
    };
  }, [page, retryKey]);

  const totalPages =
    state.status === "success" ? Math.ceil(state.total / PAGE_SIZE) : 0;

  return (
    <div aria-live="polite" aria-busy={state.status === "loading"}>
      {state.status === "loading" && (
        <div className={styles.loading}>
          <div
            className={styles.spinner}
            role="status"
            aria-label="Loading Pokémon"
          />
          <p>Loading Pokémon…</p>
        </div>
      )}
      {state.status === "error" && (
        <div className={styles.error}>
          <p className={styles.errorMessage}>{state.message}</p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => {
              pageCache.delete(page);
              setRetryKey((k) => k + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      {state.status === "success" && (
        <div className={styles.catalogContainer}>
          <section className={styles.catalog}>
            <PokemonDeck
              pokemon={Object.values(deck)}
              onRemovePokemon={(p) => removePokemonFromDeck(p)}
            />
          </section>
          <section className={styles.catalog}>
            <h1 className={styles.title}>Pokémon Catalog</h1>
            {state.failureCount > 0 && (
              <p className={styles.banner}>
                {state.failureCount} Pokémon could not be loaded.
              </p>
            )}
            <ul className={styles.grid}>
              {state.pokemon.map((p, i) => (
                <PokemonCard
                  key={p.id}
                  pokemon={p}
                  isPriority={i < 6}
                  onClick={() => {
                    addPokemonToDeck(p);
                  }}
                />
              ))}
            </ul>
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageButton}
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 0}
              >
                Previous
              </button>
              <span className={styles.pageInfo}>
                Page {page + 1} of {totalPages}
              </span>
              <button
                type="button"
                className={styles.pageButton}
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages - 1}
              >
                Next
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
