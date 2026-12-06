# Kviz

## Pokretanje
    npm install
    npm start

- Quiz: http://localhost:3000/quiz.html
- Host: http://localhost:3000/host.html
- Telefon (ista mreža): http://IP-ADRESA-RAČUNARA:3000/quiz.html

## Dogovor o porukama
| Poruka | Smer | Sadržaj |
|---|---|---|
| `host:join` | host -> server | nema |
| `quiz:submit` | quiz -> server | `(name, question, answer)`; `(name, 0, '')` starts the player, and questions use `1`–`10` with a one-character answer |
| `host:result` | server -> host | `{ playerId, name, question, answer, playerHost: { name, x: 0, y: 0 }, answers: [], sentAt }` for start or `answers: [answer]` for an answer |

The server also accepts the object form `{ name, question, answer }` with an optional acknowledgement callback. It validates non-empty names, non-negative integer question numbers, and one-character answers except for the initial question `0` event, which has an empty answer.
