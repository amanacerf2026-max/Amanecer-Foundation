# Amanecer Foundation website

Next.js, React, Tailwind CSS, three.js (React Three Fiber) and GSAP. English at `/`, Bengali at `/bn/`, Hindi at `/hi/`.
The look and the rules behind it are in [DESIGN.md](DESIGN.md).

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3210.

`npm run build` writes the finished website to `out/`. It is plain files, so any web host can serve it.

## Change it

| What | Where |
| --- | --- |
| Phone, email, address, CIN, 80G, social links, domain | `src/content/details.ts` (anything left empty stays hidden) |
| Words | `src/content/en.ts`, `bn.ts`, `hi.ts` |
| Search engines and AI: `sitemap.xml`, `robots.txt`, `llms.txt`, organisation data | `src/app/sitemap.ts`, `robots.ts`, `llms.txt/route.ts`, `src/components/Facts.tsx`; all are written from the site's own words |
| Schools | `src/content/schools.ts` |
| Gallery photos | put the photo in `public/images/gallery/`, then add it in `src/content/gallery.ts` |
| Colours, letters, spacing | `src/app/globals.css` |
| 3D: pond, lotus, school | `src/scenes/dawn.ts`, `lotus.ts`, `village.ts` |
| 3D: classroom | `src/scenes/room.ts` |

`public/images/dawn-wide.webp`, `dawn-tall.webp` and `room.webp` are pictures of the 3D scenes. They show first, and stay on devices without 3D. Take them again when a scene changes. `share.jpg` (1200 x 630) is the picture WhatsApp and Facebook show with the link.
