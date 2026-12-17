# Eko City Phase 5: new lines for review

**Status: drafted, switched OFF in the game.** None of these lines appears until you approve them.

The Phase 1 plan says: *"English, Pidgin and Yoruba lines by role, place and time, kept short. You review every line before it ships."* So every new line is listed here. Each one has an English gloss and a note on when it is said.

**How the switch works**

- The lines live in `EKO_LINES` in `src/eko/e5_life.js`.
- The game shows them only when `EKO_LINES.approved` is `true`. It is `false` now.
- Until then, hawkers and viewing-centre crowds make no speech bubbles. You still hear the crowd and market sounds.

**How to review**

- Tick (✅), cross out (❌) or rewrite each line.
- Correct the Yoruba tone marks wherever they are wrong; I am not certain of every one.
- Add any lines you'd rather hear.
- Once a list is right, I will switch it on.

Lines that were already in the game (the reactions in `SAY_EKO` in `src/sys/s3_people.js`) are not changed here.

## Hawkers calling out from their corner
Said now and then while she waits at the junction, only when you are within about 30 m.

| Line | Language | Gloss | OK? |
|---|---|---|---|
| Pure water! Pure water! | English (Lagos) | Sachet water for sale | |
| Gala! Buy your Gala! | English | Gala sausage rolls | |
| Plantain chips dey! | Pidgin | There are plantain chips | |
| Cold water, cold! | English | | |
| Omi tútù! | Yoruba | Cold water! | |
| Ẹ ra gala! | Yoruba | Buy gala! (polite/plural *ẹ*) | |

## Hawker at your car window
Said once when she reaches your window. This happens only for your car, not for traffic.

| Line | Language | Gloss | OK? |
|---|---|---|---|
| Oga, buy water na. | Pidgin | Boss, buy some water. | |
| Aunty, gala? Na two hundred. | Pidgin | Madam, gala? It's two hundred (naira). | |
| E dey cold well well. | Pidgin | It's really cold. | |
| Oya, take one. | Pidgin | Come on, take one. | |
| Ẹ jọ̀ọ́, ẹ ra omi. | Yoruba | Please, buy water. | |

**Question for you:** should "Aunty" and "Oga" depend on which character you're playing? At the moment the line is picked at random.

## Hawker leaving your window
Said when you drive off while she is at your window.

| Line | Language | Gloss | OK? |
|---|---|---|---|
| Thank you sir! | English | | |
| God go bless you. | Pidgin | God will bless you. | |
| Next time o! | Pidgin/English | Next time, then! | |
| Ẹ ṣé o! | Yoruba | Thank you! | |

## Viewing-centre crowd
Said when the crowd roars, if you are close.

| Line | Language | Gloss | OK? |
|---|---|---|---|
| Goal! Goaaal! | English | | |
| Referee, you dey whine us! | Pidgin | Referee, you're cheating us! | |
| Na offside! | Pidgin | That's offside! | |
| Pass am! Pass am! | Pidgin | Pass it! | |
| Ó ti wọlé! | Yoruba | It's gone in! | |

## Signs added in Phase 5 (already showing)
These are painted signs, not speech, so they are on now. They can be changed in `PL_HAND_X` in `src/eko/e2c_streets.js`. The clubs are made up.

- BABA TEE VIEWING CENTRE
- GOOD LUCK VIEWING CENTRE
- OLUWASEUN SPORTS VIEWING CENTRE
- LAGOON UTD vs MAINLAND FC · N300
- EKO STARS vs HARBOUR CITY · N200
