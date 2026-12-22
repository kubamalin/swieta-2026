# Święta 2026

Świąteczny planer: terminarz, menu z przepisami i lista zakupów. Strona działa na GitHub Pages, a wspólne dane i logowanie na Firebase.

- `index.html` – aplikacja
- osoby: kto robi dany etap i kto co odhaczył (kolekcja `people`)
- `config.js` – dane projektu Firebase (nie są tajne, dostępu pilnują reguły Firestore)
- `cloud.js` – zbudowany z `src/cloud.js` i pakietu `firebase` 13.5.0
- `src/firestore.rules` – wzór reguł dostępu, bez adresu właściciela

W repozytorium nie ma danych: przepisy i listy są w Firestore.

Budowanie: `npx esbuild src/cloud.js --bundle --minify --format=iife --target=es2020 --outfile=cloud.js`

Przy każdej nowej wersji zwiększ o 1: `V` w `index.html`, `version.json` i `?v=` przy skryptach. Otwarte apki same zaproponują odświeżenie.

## Nowy wygląd (podgląd)

`nowa/` to nowa szata graficzna na tych samych danych. Zasady ruchu i dotyku wzorowane na https://github.com/emilkowalski/skills, krój pisma Figtree (OFL, `nowa/figtree-LICENSE.txt`).
