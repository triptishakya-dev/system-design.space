# Geist fonts

These files are the variable Geist and Geist Mono WOFF2 subsets previously
fetched by the site's Next.js font loader. They are stored in the repository
so production builds and visitors do not need to request fonts from Google.

- Geist version 1.800; Geist Mono version 1.701.
- The subsets cover Latin, Latin Extended, Vietnamese, Cyrillic, and Cyrillic
  Extended. Geist Mono also includes box-drawing symbols.
- The faces support weights 100–900. `app/fonts.css` keeps each face's Unicode
  coverage separate so browsers only download subsets needed by the page.
- The font files are licensed under the SIL Open Font License 1.1. See
  `OFL.txt` in this directory. The original font project is
  https://github.com/vercel/geist-font.
