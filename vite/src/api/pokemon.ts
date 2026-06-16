import type { Pokemon, PokemonDetailResponse, PokemonListItem, PokemonListResponse } from '../types/pokemon';

const BASE = 'https://pokeapi.co/api/v2';

export async function fetchPokemonList(
  limit = 20,
  offset = 0,
  signal?: AbortSignal,
): Promise<{ items: PokemonListItem[]; total: number }> {
  const res = await fetch(`${BASE}/pokemon/?limit=${limit}&offset=${offset}`, { signal });
  if (!res.ok) throw new Error(`Failed to fetch Pokémon list: ${res.status} ${res.statusText}`);
  const data: PokemonListResponse = await res.json();
  return { items: data.results, total: data.count };
}

export async function fetchPokemonDetail(idOrName: string | number, signal?: AbortSignal): Promise<Pokemon> {
  const res = await fetch(`${BASE}/pokemon/${idOrName}`, { signal });
  if (!res.ok) throw new Error(`Failed to fetch Pokémon "${idOrName}": ${res.status} ${res.statusText}`);
  const data: PokemonDetailResponse = await res.json();
  return {
    id: data.id,
    name: data.name,
    imageUrl: data.sprites.front_default,
  };
}
