import type { Pokemon } from "../../types/pokemon";
import { PokemonCard } from "./PokemonCard";
import styles from "./PokemonDeck.module.css";

interface PokemonDeckProps {
  pokemon: Pokemon[];
  onRemovePokemon: (pokemon: Pokemon) => void;
}

export default function PokemonDeck({ pokemon, onRemovePokemon }: PokemonDeckProps) {
  return (
    <div className={styles.pokemonDeck}>
      <h2 className={styles.title}>Deck</h2>
      <div className={styles.deck}>
        { pokemon.length > 0 ? pokemon.map((p) => (
          <PokemonCard key={p.id} pokemon={p} onClick={()=>{
            onRemovePokemon(p);
          }}/>
        )): <p>No pokemon found</p>}
      </div>
    </div>
  );
}
