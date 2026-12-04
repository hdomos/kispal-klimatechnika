# Kispál Klímatechnika – honlap

Statikus oldal, build nélkül. GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

- `index.html` – főoldal
- `adatkezeles.html` – adatkezelési tájékoztató
- `css/style.css`, `js/form.js`, `fonts/`, `images/`

## Űrlap
Az ajánlatkérő űrlap a Static Forms szolgáltatásra küld (`apiKey` az `index.html`-ben), Google reCAPTCHA v2 védelemmel
(`data-sitekey` az `index.html`-ben). A reCAPTCHA titkos kulcsát a Static Forms felületén kell megadni
(Security → reCAPTCHA → v2), a Google reCAPTCHA adminban pedig fel kell venni az oldal domainjét.

## Saját domain
Saját domainhez hozz létre egy `CNAME` fájlt a gyökérben a domain nevével, és add hozzá a domaint a reCAPTCHA adminban is.
