# How the AIs work :

The front-end treats bots as normal playes, bots interact with the internal Skyjo engine through normal commands.
Bots reveal two random cards at setup. They see the same cards as a human and value hidden cards at the average of the configured deck. The bot's strategy is centered around "swap gain".

Swap gain is the old card’s estimated value minus the incoming value. Replacing a 9 with a 2 gains 7 points. Clearing a column adds the value of its three cards. If a swap would close the round, the bot factors in the doubling penalty when an opponent’s estimated score ties or beats its positive total.

The bot takes the visible discard for a gain of at least 3, or whenever the draw pile is empty. Otherwise it draws blind. It discards a blind draw if revealing a random hidden card is at least as good as swapping. Tied swaps favor hidden cards, then the bot picks at random.

With Deck peek enabled, the bot draws the lower of the two visible cards. On a tie it takes the deck card, which it can still discard. Without a peek, it takes the visible discard for a gain of at least 3 or when the draw pile is empty. Otherwise it draws from the deck.

Nice little mermaid diagram :

```mermaid
flowchart TD
    A[Setup: Reveal 2 random cards] --> B[Start turn]
    B --> C{Deck peek enabled?}

    C -->|Yes| D{Discard strictly lower than deck card?}
    C -->|No| E{Discard gain >= 3 or deck empty?}

    D -->|Yes| F[Take discard]
    D -->|No| G[Draw from deck]

    E -->|Yes| F
    E -->|No| G

    F --> H[Calculate best swap gain]
    G --> I[Calculate best swap gain]

    I --> J{Revealing a hidden card is at least as good?}
    J -->|Yes| K[Discard draw and reveal random hidden card]
    J -->|No| L[Perform best swap]

    H --> L

    L --> M[Clear matching column if applicable]
    M --> N[End turn]
    K --> N

    N --> O{Round over?}
    O -->|No| B
    O -->|Yes| P[End round]

    S["Swap gain calculation:
    • Old estimated value minus incoming value
    • Hidden cards valued at deck average
    • Include column clearing gain
    • Account for round-end doubling risk
    • Ties favor hidden cards, then random"]

    S -.-> H
    S -.-> I
```