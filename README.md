# Minimal Portfolio

A clean, minimal personal portfolio built with vanilla HTML, CSS, and JavaScript.

## Preview

[Live Demo](https://lucasdt456.github.io/Web-Portfolio/)

## Features

- Light / dark mode with system preference detection and localStorage persistence
- EN / ES client-side translation toggle with localStorage persistence
- Page loader animation with a purple dot reveal
- Hero section with name reveal animation and accent underline
- Bento grid experience layout
- Dynamic projects loaded from JSON with static HTML fallback
- Certifications horizontal carousel with credential verification links
- Active nav highlighting via IntersectionObserver
- Mobile-responsive with slide-out nav
- SEO optimized with Open Graph and JSON-LD structured data
- Accessible — skip link, ARIA labels, reduced motion support
- URL personalization via `URLSearchParams` (`?lang=es|en`, `?theme=dark|light`, `?focus=ai|web|all`, `?visitor=Name`, `?section=id`) — easily automated for CVs, LinkedIn, or application trackers (Google Sheets, Excel, Notion, Obsidian...)

## Structure

```
├── index.html
├── 404.html
├── css/
│   └── styles.css
├── js/
│   ├── certifications.js
│   ├── i18n.js
│   └── main.js
├── data/
│   └── projects.json
├── docs/
│   ├── CV_EN.pdf
│   └── CV_ES.pdf
├── icons/
│   ├── sprite.svg
│   └── l-bot.svg
└── images/
    ├── avatar/
    └── certifications/
```

## Customization

1. Personal info in `index.html` (name, links, bio)
2. Projects in `data/projects.json`
3. Images in `images/` (avatars, logos, certifications)
4. Style and logic in `css/styles.css`, `js/main.js`
5. SVG in `icons/sprite.svg`

## License

MIT

