import { useState } from "react";
import type { Pokemon } from "../../types/pokemon";

const extractDeckFromLocalStorage = () => {
    try {
        const deck = localStorage.getItem('deck');
        return deck ? JSON.parse(deck) : {};
    } catch (error) {
        console.error('Error extracting deck from local storage:', error);
        return {};
    }
}

export default function usePokemonDeck() {
    const [deck, setDeck] = useState<Record<string, Pokemon>>(extractDeckFromLocalStorage());

    const addPokemonToDeck = (pokemon: Pokemon) => {
        setDeck((prev)=> { 
            const newDeck = { ...prev, [pokemon.id]: pokemon };
            localStorage.setItem('deck', JSON.stringify(newDeck));
            return newDeck;
        });
    }

    const removePokemonFromDeck = (pokemon: Pokemon) => {
        setDeck((prev)=> { 
            const newDeck = { ...prev };
            delete newDeck[pokemon.id];
            localStorage.setItem('deck', JSON.stringify(newDeck));
            return newDeck;
        });
    }


    return { deck, addPokemonToDeck, removePokemonFromDeck };
}