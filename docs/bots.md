# How the AIs work :

The front-end treats bots as normal playes, bots interact with the internal Skyjo engine through normal commands.
Bots reveal two random cards at setup. They see the same cards as a human and value hidden cards at the average of the configured deck. The bot's strategy is centered around "swap gain".

Swap gain is the old card’s estimated value minus the incoming value. Replacing a 9 with a 2 gains 7 points. Clearing a column adds the value of its three cards. If a swap would close the round, the bot factors in the doubling penalty when an opponent’s estimated score ties or beats its positive total.

The bot takes the visible discard for a gain of at least 3, or whenever the draw pile is empty. Otherwise it draws blind. It discards a blind draw if revealing a random hidden card is at least as good as swapping. Tied swaps favor hidden cards, then the bot picks at random.

With Deck peek enabled, the bot draws the lower of the two visible cards. On a tie it takes the deck card, which it can still discard. Without a peek, it takes the visible discard for a gain of at least 3 or when the draw pile is empty. Otherwise it draws from the deck.