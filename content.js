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

            Stuff on repeat lately:

            1. Some album I can't stop playing
            2. A band my friend recommended
            3. Lo-fi beats to write code to

            > "Without music, life would be a mistake." — Nietzsche
          `,
        },
        {
          name: "Books.txt",
          date: "2026-11-02",
          content: `
            # Books 📚

            - **A great novel** — read it in one weekend
            - **A non-fiction book** — changed how I think about work
            - **A sci-fi classic** — still holds up

            Currently reading: *something long and ambitious*.
          `,
        },
        {
          name: "Movies & TV.txt",
          date: "2026-10-21",
          content: `
            # Movies & TV 🎬

            - A cozy comfort show
            - That one movie I quote too much
            - A documentary everyone should watch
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

            Things I've made. Add a file here for each one!

            - **This website** — a personal site that looks like a file explorer
          `,
        },
      ],
    },

    { name: "GitHub", url: "https://github.com" },
  ],
};
