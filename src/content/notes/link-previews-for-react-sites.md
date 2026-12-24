---
title: Why links to a React site all show the same preview
date: 2026-12-24
description: A single-page app sends the same HTML for every address, so shared links and some crawlers see only the home page. Building one HTML file per page fixes it.
tags: React, Web, SEO
---

Share a link to the Projects page of a typical React site and the preview often shows the title of the **home page**. The page itself works fine in a browser, which makes the problem easy to miss. This site had it too.

## What goes wrong

A single-page app has one `index.html`. The server sends that same file for `/projects`, `/about` and every other address, and JavaScript then draws the right page and changes the title.

Tools that build link previews generally read the HTML and stop there. They don't run the JavaScript, so they never see the new title. A quick way to check any site is to look at what the server really sends:

```bash
curl -s https://example.com/projects | grep "<title>"
```

If that prints the home page's title, so will the preview.

## The fix: one HTML file per page

The content of a portfolio only changes when it is deployed, so there is no need for a server that renders pages on demand. The build can do it once:

1. Build the site as usual.
2. Build a second version of the app that runs in Node.
3. For each address, render the app to HTML and save it as a file, with that page's title, description and preview image.

In the browser, React then *hydrates* the page: it takes over the HTML that is already there instead of drawing it again.

## Things to watch for

- **The first render has to match.** Anything that depends on the visitor, such as a saved theme or the screen size, is unknown during the build. Render a neutral version first and update it after hydration.
- **Unknown addresses need a real 404.** With one file per page, the host can answer with a "not found" status instead of sending the home page with status 200.
- **Inline scripts and a strict Content-Security-Policy don't mix.** React can add small inline scripts when it streams HTML. Rendering each page as one complete piece avoids them.

## Was it worth it?

For a site whose links are shared on LinkedIn or WhatsApp, yes. Each project now has its own address, title and preview image, and nothing changes for people who browse the site.
