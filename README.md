# Święta 2026

Świąteczny planer: terminarz, menu z przepisami i lista zakupów. Strona działa na GitHub Pages, a wspólne dane i logowanie na Firebase.

- `index.html`, `style.css`, `app.js` – aplikacja
- `scena/` – nagłówek: choinka, na której przybywa lampek i prezentów razem ze zrobionymi etapami (obrazy generuje kod z `src/scena/`)
- `config.js` – dane projektu Firebase (nie są tajne, dostępu pilnują reguły Firestore)
- `cloud.js` – logowanie, dostęp i baza; zbudowany z `src/cloud.js` i pakietu `firebase` 13.5.0
- `src/firestore.rules` – wzór reguł dostępu, bez adresu właściciela
- krój pisma Figtree na licencji OFL (`figtree-LICENSE.txt`)

W repozytorium nie ma danych: przepisy i listy są w Firestore.

Budowanie `cloud.js`: `npx esbuild src/cloud.js --bundle --minify --format=iife --target=es2020 --outfile=cloud.js`

Przy każdej nowej wersji zwiększ o 1: `V` w `app.js`, `version.json` i `?v=` w `index.html`. Otwarte apki same zaproponują odświeżenie.

Zasady ruchu i dotyku wzorowane na https://github.com/emilkowalski/skills.
