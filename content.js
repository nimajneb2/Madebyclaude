/* ==========================================================================
   content.js  —  THE ONLY FILE YOU NEED TO EDIT
   ==========================================================================

   Your whole site is the `files` list below. Each entry is one of:

     FILE     { name: "About Me.txt", content: `...markdown...` }
     FOLDER   { name: "Things I Like", children: [ ...more entries... ] }
     LINK     { name: "GitHub", url: "https://github.com/you" }
     IMAGE    { name: "me.jpg", src: "images/me.jpg" }

   Optional on any entry:
     date: "2026-12-18"   shown in the "Details" view
     icon: "🎸"            use an emoji instead of the default icon

   To ADD A PAGE: copy a FILE block, change the name and the text. Done.
   To ADD A FOLDER: add { name: "...", children: [ ... ] }.

   Page text is Markdown:
     # Heading        **bold**   *italic*   `code`
     - list item      1. numbered item      > quote
     [link text](https://example.com)
     [link to another page](#/Things I Like/Music.txt)
     ![picture](images/photo.jpg)
     ---  (horizontal line)

   Every page gets its own URL, e.g.  yoursite.com/#/Things I Like/Music.txt
   ========================================================================== */

const SITE = {
  // Shown in the window title, the browser tab and the taskbar
  name: "Benjamin",

  // Optional: a page to open automatically when someone first visits
  startup: "About Me.txt",

  files: [
    {
      name: "About Me.txt",
      date: "2026-12-18",
      content: `
        # Hi, I'm Benjamin 👋

        Welcome to my little corner of the internet. Have a look around:
        **double-click** anything to open it (one tap on a phone).

        ## A bit about me
        - I live in a city with too many coffee shops
        - I build things on the web for fun and for work
        - I'm currently learning to play the piano, badly

        ## Where to find me
        - [GitHub](https://github.com)
        - Email: jane@example.com

        ---

        Want to know what I'm into? Open the
        [Things I Like](#/Things I Like) folder.
      `,
    },

    {
      name: "Things I Like",
      children: [
        {
          name: "Music.txt",
          date: "2026-12-10",
          content: `
            # Music 🎧

            Albums that I enjoy:

            1. Pink Floyd - Dark Side of the Moon
            2. Morcheeba - Blood Like Lemonade
            3. Eric Clapton - Slowhand

            Bands that I like:
            1. Sneaker Pimps
            2. Pink Floyd
            3. Morcheeba
            4. Led Zeppelin
            5. Eric Clapton
            6. Olivia Dean
            
            > "Without music, life would be a mistake." — Nietzsche
          `,
        },
        {
          name: "Books.txt",
          date: "2026-11-02",
          content: `
            # Books 📚

            - **I won't lie, I don't read.

            Currently reading: *something very short and ambitious*.
          `,
        },
        {
          name: "Movies & TV.txt",
          date: "2026-10-21",
          content: `
            # Movies & TV 🎬

            - Remarkably Bright Creatures
            - The Art of Racing in the Rain
          `,
        },
        {
          name: "Food.txt",
          icon: "🍜",
          content: `
            # Food

            Ramen, tacos, and anything with too much garlic.
          `,
        },
      ],
    },

    {
      name: "Projects",
      children: [
        {
          name: "Readme.txt",
          content: `
            # Projects

            Setting up Claude Code to manage my homelab.

            - **This website** — a personal site that looks like a file explorer
          `,
        },
      ],
    },

    { name: "GitHub", url: "https://github.com" },
  ],
};
