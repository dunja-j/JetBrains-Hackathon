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
| `quiz:submit` | quiz -> server | `{ name, answers: [] }`, odgovor servera `{ ok, error? }` |
| `host:result` | server -> host | `{ playerId, name, answers: [], sentAt }` |
