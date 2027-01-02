# Mathesso Online — nabosilka.zsvilekula.cz

Přesun hry z Google Apps Scriptu na vlastní doménu (varianta B).

- **`index.html`** — celá hra (frontend + logika) běžící v prohlížeči. Jeden soubor, nasaditelný na jakýkoli statický hosting.
- **`apps-script/Code.gs`** — zredukovaný Apps Script: jen `doPost`, který zapíše výsledek do listu **„Game Log"** (zbytek logiky se přesunul do prohlížeče).

## Jak to funguje po migraci

1. Hra běží celá na `nabosilka.zsvilekula.cz` (statický web).
2. Na konci hry pošle `fetch` POST na Apps Script web app (`SAVE_ENDPOINT` v `index.html`).
3. `doPost` zapíše řádek do tabulky — stejný list i sloupce jako dřív.

CORS: POST jde jako `text/plain` („pošli a zapomeň"). Požadavek projde a `doPost`
řádek zapíše i v případě, že prohlížeč kvůli přesměrování Googlu nepřečte odpověď.

## Nasazení — krok za krokem

### 1) Apps Script (zápis ponechat)
1. V projektu Apps Scriptu nahraď obsah `Kód.gs` souborem `apps-script/Code.gs`.
   Soubor **`Index.html` v Apps Scriptu můžeš smazat** (UI už je na doméně).
2. **Spravovat nasazení** → u stávajícího nasazení tužka → **Verze: Nová verze** → **Nasadit**.
   - „Spustit jako: já", „Má přístup: Kdokoli".
   - URL `/exec` zůstane stejná → `SAVE_ENDPOINT` v `index.html` není třeba měnit.
   - (Kdybys vytvořil nové nasazení, zkopíruj novou `/exec` URL do `SAVE_ENDPOINT`.)

### 2) Hosting statického webu (vyber jedno)

**Cloudflare Pages**
1. Pages → Create → nahraj složku `nabosilka/` (nebo napoj repo, root = `nabosilka`).
2. Custom domain → `nabosilka.zsvilekula.cz`.

**Vercel (samostatný projekt)**
1. New Project → framework **Other** → Root Directory `nabosilka`.
2. Domains → přidej `nabosilka.zsvilekula.cz`.

### 3) DNS (forpsi)
- Přidej **CNAME `nabosilka`** na cíl dle hostingu
  (Cloudflare Pages: `<projekt>.pages.dev`; Vercel: `cname.vercel-dns.com`).
- Apex, `www` i `nilsson.` zůstávají beze změny.

## Ověření
- Otevři `nabosilka.zsvilekula.cz`, dohraj krátkou hru (varianta Atto).
- Zkontroluj, že v tabulce přibyl řádek v listu „Game Log".

## Poznámky
- Opraven původní bug: UI „Mikro" × data „Micro" (teď se normalizuje, varianta funguje).
- Skórování i párování probíhá v prohlížeči; serverové `calculatePlayerScore`
  a `initializeGame` už nejsou potřeba (přeneseno do `index.html`).
