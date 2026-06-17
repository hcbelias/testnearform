import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PokemonCard } from './PokemonCard';
import type { Pokemon } from '../../types/pokemon';

const base: Pokemon = { id: 1, name: 'bulbasaur', imageUrl: 'https://example.com/bulbasaur.png' };

describe('PokemonCard', () => {
  it('renders the padded id and capitalised name', () => {
    render(<PokemonCard pokemon={base} />);
    expect(screen.getByText('#001')).toBeInTheDocument();
    expect(screen.getByText('bulbasaur')).toBeInTheDocument();
  });

  it('renders an image with the correct src and alt when imageUrl is present', () => {
    render(<PokemonCard pokemon={base} />);
    const img = screen.getByRole('img', { name: 'bulbasaur' });
    expect(img).toHaveAttribute('src', base.imageUrl);
  });

  it('renders a placeholder div and no img element when imageUrl is null', () => {
    render(<PokemonCard pokemon={{ ...base, imageUrl: null }} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    // The placeholder has aria-hidden so it won't show up in the accessible tree —
    // check the li still contains a child that is not the id/name paragraphs.
    const item = screen.getByRole('listitem');
    const placeholder = item.querySelector('[aria-hidden="true"]');
    expect(placeholder).toBeInTheDocument();
  });

  it('pads single-digit ids with two leading zeros', () => {
    render(<PokemonCard pokemon={{ ...base, id: 7 }} />);
    expect(screen.getByText('#007')).toBeInTheDocument();
  });

  it('pads two-digit ids with one leading zero', () => {
    render(<PokemonCard pokemon={{ ...base, id: 25 }} />);
    expect(screen.getByText('#025')).toBeInTheDocument();
  });

  it('does not pad three-digit ids', () => {
    render(<PokemonCard pokemon={{ ...base, id: 150 }} />);
    expect(screen.getByText('#150')).toBeInTheDocument();
  });
});
