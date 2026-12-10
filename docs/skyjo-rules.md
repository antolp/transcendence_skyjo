# SKYJO Classic — rules implemented

## Authority and scope

This is an implementation-oriented paraphrase of the published Magilano Classic rules, not SKYJO Action or Junior. Sources: [English Magilano instruction sheet, pp. 2–3 (retailer-hosted scan)](https://debordspelbar.nl/wp-content/uploads/2025/01/Skyjo-rules-of-the-game-EN.pdf), [French Magilano/Blackrock instruction sheet (card distribution and cross-check)](https://media.play-in.com/pdf/rules_games/skyjo_regles_fr.pdf), and [publisher product page](https://magilano.com/en/products/skyjo). The English sheet specifies the next-round starter; that rule is used here. Sources checked 2026-11-25.

## Equipment and objective

- Two to eight players; 150 cards: five −2s, fifteen zeros, and ten of every other integer from −1 through 12.
- Minimize your cumulative score. Finish the round in which someone reaches at least 100; the lowest overall total wins.

## Round setup

Shuffle the complete deck anew. Deal twelve unseen cards to each player in a 3-row by 4-column grid. Turn one undealt card face up as the discard; the remainder is the draw pile. Each player chooses exactly two distinct cards to expose. In round one, compare the sums of those pairs; the largest starts. In subsequent rounds, the previous round's finisher starts. The ordered lobby seats represent clockwise seating.

## Turn

Choose one pile. Taking the discard commits you to replacing an occupied slot of your own grid. A blind draw may instead be rejected. For either replacement, put the acquired card face up in the chosen slot and discard the displaced card face up; do not inspect a hidden target beforehand. On rejection, put the drawn card on the discard, then expose one still-hidden card of your grid. Play advances clockwise only after this action is completed.

## Matching columns

Whenever a column contains three exposed cards with identical numerical values, remove all three and place them on the discard. This is compulsory, including during the scoring reveal. On a swap the displaced card goes onto the pile first. Removed slots remain empty; horizontal and diagonal matches are irrelevant.

## Closing and scoring

The first player whose remaining grid has no hidden cards is the finisher. Every other player receives exactly one further turn; the finisher receives none. Reveal all remaining hidden cards, resolve newly formed matching columns, and sum each player's remaining cards. Removed cards contribute nothing. If the finisher's raw score is positive and another player has an equal or lower raw score, double only the finisher's round score. For example, raw totals of 10, 24, 10 with the first player finishing become 20, 24, 10. Negative and zero totals are never doubled. Add the resulting round scores to the cumulative totals. If all totals remain below 100, start another round; otherwise declare the lowest cumulative score the winner.

## Digital conventions (not additional official rules)

The cited sheets do not prescribe all operational edge cases. This app chooses the earliest seat among tied initial sums, reports all tied lowest final totals as co-winners, and replenishes an exhausted draw pile by shuffling the discard except its top card. Anyone seated may advance from the round score screen; the server still selects the proper starter. A late guest spectates until the next match. The game does not impose a turn timer, forfeits or bot substitution. All hidden values and blind draws are kept on the server; the drawing player alone sees their pending card.

```mermaid
flowchart TB
A([Start])-->B{Does a player have 100 points}
B --no --> C[Dealt 12 cards to every playersand place theme in a 4x3 grid face down]
C --> D[Each player get to choose 2 cards they want to reveal]
D--> E[The player with the biggest sum starts]
E-->F{Is there cards on the discard pile ?}
F-- no -->G[Draw from the draw pile]
F-- yes -->H{Where does the player want's to draw}
H-- draw pile -->G
H-- discard pile -->I[Draw from discard pile]
G--->J{Does the player want to discard the card ?}
J-- yes -->K[The player place the card on the discard pile and flip one of there own facedown cards]
J-- no -->L[The player replace one his own the cards with the new one and place the old one on the discard pile]
I-->L
K-->M{Is there the same 3 cards on a column}
M-- yes -->N[Put the three cards on the discard pile]
N-->O{Is this the last player of the game turn and one player have all of its cards visible ?}
M-- no -->O
O-- yes -->P[The round is finished and every player gets the value of his cards added to their score]
O-- no -->Q[The next player plays]
Q-->F
P-->R{Does the player that stopped the the game have less points than the other players}
R-- no -->S[Its points of the round double]
R-- yes -->B
S-->B
B-- yes -->T[The player with the smallest score wins]
T-->U(End of the game) 
```