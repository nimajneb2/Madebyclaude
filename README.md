# My file-explorer website

A personal website that looks like a retro desktop file explorer. It has no build step and no dependencies.

```
index.html   page skeleton        (no need to edit)
app.js       explorer engine      (no need to edit)
style.css    look & colors        (edit the variables at the top to re-theme)
content.js   ALL YOUR CONTENT     <- edit this
images/      put your photos here
```

## Preview it
Double-click `index.html` to open it in your browser. That's it.

## Edit a page
Open `content.js` and change the text between the backticks. Text is written in Markdown
(`# Heading`, `**bold**`, `- list item`, `[link](https://...)`).

## Add a page
Copy a block like this into any `files:` or `children:` list:

```js
{
  name: "Games.txt",
  date: "2026-12-18",          // optional, shown in Details view
  content: `
    # Games I like
    - Something cozy
    - Something hard
  `,
},
```

## Add a folder
```js
{ name: "Travel", children: [ /* pages go here */ ] },
```

## Other kinds of items
```js
{ name: "My GitHub", url: "https://github.com/you" }   // opens a link
{ name: "me.jpg", src: "images/me.jpg" }              // shows a picture
{ name: "Food.txt", icon: "🍜", content: `...` }       // custom emoji icon
```

## Link between pages
Every file and folder has its own address:
`[see my music](#/Things I Like/Music.txt)` or `[open Projects](#/Projects)`.

## Put it online (free)
- **GitHub Pages**: make a repo, upload these files, then go to Settings → Pages → Deploy from branch `main`.
- **Netlify Drop / Cloudflare Pages**: drag the folder onto app.netlify.com/drop, or onto a Cloudflare Pages project.
