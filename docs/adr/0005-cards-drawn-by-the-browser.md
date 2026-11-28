# Cards are drawn by the browser, not rendered as images on the server

Each design is a React component styled with CSS and drawn by the browser, which shapes Bengali text correctly. The same component powers the live preview in the event form and the guest page. We did not render cards as images with Next.js `ImageResponse`. The Satori version bundled with Next 16.4.6 (0.29.0) uses opentype.js with no Indic shaping, so Bengali conjuncts and reordered vowel signs come out broken (vercel/satori#215, still open; #538 for Bengali). Satori added HarfBuzz shaping in 0.33.0, but nobody has confirmed that Bengali works, so for now WhatsApp link previews use a fixed image per design.

## Update: link preview pictures

Link preview pictures are no longer a fixed picture per design. ADR 0007 draws one per invitation on the server with `@napi-rs/canvas`, which shapes Bengali correctly. Cards on the page are still drawn by the browser.
