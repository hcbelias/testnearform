import type { Pokemon } from '../../types/pokemon';
import styles from './PokemonCard.module.css';

interface PokemonCardProps {
  pokemon: Pokemon;
  isPriority?: boolean;
  onClick?: () => void;
}

export function PokemonCard({ pokemon, isPriority = false, onClick }: PokemonCardProps) {
  return (
    <li className={styles.card} onClick={onClick}>
      {pokemon.imageUrl ? (
        <img
          src={pokemon.imageUrl}
          alt={pokemon.name}
          className={styles.image}
          width={96}
          height={96}
          loading={isPriority ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <div className={styles.placeholder} aria-hidden="true" />
      )}
      <p className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</p>
      <p className={styles.name}>{pokemon.name}</p>
    </li>
  );
}
