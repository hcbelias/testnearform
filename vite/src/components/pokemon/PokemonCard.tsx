import type { Pokemon } from '../../types/pokemon';
import styles from './PokemonCard.module.css';

interface Props {
  pokemon: Pokemon;
}

export function PokemonCard({ pokemon }: Props) {
  return (
    <li className={styles.card}>
      {pokemon.imageUrl ? (
        <img
          src={pokemon.imageUrl}
          alt={pokemon.name}
          className={styles.image}
          width={96}
          height={96}
          loading="lazy"
        />
      ) : (
        <div className={styles.placeholder} aria-hidden="true" />
      )}
      <p className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</p>
      <p className={styles.name}>{pokemon.name}</p>
    </li>
  );
}
