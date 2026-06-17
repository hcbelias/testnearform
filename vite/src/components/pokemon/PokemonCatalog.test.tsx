import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PokemonCatalog } from './PokemonCatalog';
import * as api from '../../api/pokemon';

vi.mock('../../api/pokemon');

const mockFetchList = vi.mocked(api.fetchPokemonList);
const mockFetchDetail = vi.mocked(api.fetchPokemonDetail);

const makeListResult = (count = 40) => ({
  items: Array.from({ length: 20 }, (_, i) => ({
    name: `pokemon-${i + 1}`,
    url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/`,
  })),
  total: count,
});

const makeDetail = (id: number) => ({
  id,
  name: `pokemon-${id}`,
  imageUrl: `https://example.com/${id}.png`,
});

beforeEach(() => {
  vi.resetAllMocks();
});

describe('PokemonCatalog — loading state', () => {
  it('shows a loading spinner while the API call is in flight', () => {
    mockFetchList.mockReturnValue(new Promise(() => {})); // never resolves
    render(<PokemonCatalog />);
    expect(screen.getByRole('status', { name: /loading pokémon/i })).toBeInTheDocument();
  });
});

describe('PokemonCatalog — error state', () => {
  it('shows the error message when fetchPokemonList rejects', async () => {
    mockFetchList.mockRejectedValue(new Error('Network error'));
    render(<PokemonCatalog />);
    await screen.findByText(/network error/i);
  });

  it('shows a generic message when the thrown value is not an Error', async () => {
    mockFetchList.mockRejectedValue('oops');
    render(<PokemonCatalog />);
    await screen.findByText(/failed to load pokémon/i);
  });

  it('shows a "Try again" button that retries the API call', async () => {
    mockFetchList.mockRejectedValueOnce(new Error('Network error'));
    mockFetchList.mockResolvedValue(makeListResult(20));
    mockFetchDetail.mockImplementation(async (name) => makeDetail(Number(String(name).split('-')[1])));

    render(<PokemonCatalog />);
    await screen.findByText(/network error/i);

    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    await screen.findByText('Pokémon Catalog');
  });
});

describe('PokemonCatalog — success state', () => {
  beforeEach(() => {
    mockFetchList.mockResolvedValue(makeListResult(40));
    mockFetchDetail.mockImplementation(async (name) => makeDetail(Number(String(name).split('-')[1])));
  });

  it('renders the catalog heading and pokemon cards', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Pokémon Catalog');
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
  });

  it('does not show the failure banner when all details load', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Pokémon Catalog');
    expect(screen.queryByText(/could not be loaded/i)).not.toBeInTheDocument();
  });

  it('shows the failure banner with correct count when some details fail', async () => {
    mockFetchDetail.mockImplementation(async (name) => {
      const id = Number(String(name).split('-')[1]);
      if (id <= 3) throw new Error('detail fail');
      return makeDetail(id);
    });

    render(<PokemonCatalog />);
    await screen.findByText(/3 pokémon could not be loaded/i);
  });

  it('shows cards without images for pokemon with null imageUrl', async () => {
    mockFetchDetail.mockResolvedValue({ id: 1, name: 'missingno', imageUrl: null });
    render(<PokemonCatalog />);
    await screen.findByText('Pokémon Catalog');
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    // all 20 listitems still render
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
  });
});

describe('PokemonCatalog — pagination', () => {
  beforeEach(() => {
    mockFetchList.mockResolvedValue(makeListResult(40)); // 2 pages
    mockFetchDetail.mockImplementation(async (name) => makeDetail(Number(String(name).split('-')[1])));
  });

  it('disables the Previous button on the first page', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Pokémon Catalog');
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
  });

  it('enables Next when there are more pages', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Pokémon Catalog');
    expect(screen.getByRole('button', { name: /next/i })).not.toBeDisabled();
  });

  it('advances to page 2 and disables Next on the last page', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Page 1 of 2');

    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Page 2 of 2');

    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /previous/i })).not.toBeDisabled();
  });

  it('goes back to page 1 after navigating forward', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Page 1 of 2');

    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Page 2 of 2');

    await userEvent.click(screen.getByRole('button', { name: /previous/i }));
    await screen.findByText('Page 1 of 2');
  });

  it('calls fetchPokemonList with the correct offset on page 2', async () => {
    render(<PokemonCatalog />);
    await screen.findByText('Page 1 of 2');

    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(mockFetchList).toHaveBeenCalledWith(20, 20, expect.any(AbortSignal));
    });
  });
});
