# ROOP

Online store for a Gen Z streetwear brand selling premium printed oversized and regular fit t-shirts.

**[Live site](https://roop-alpha.vercel.app)**

![ROOP homepage](docs/screenshot.jpg)

## Features

- Shop by category, product pages, search and wishlist
- Cart drawer, checkout and order confirmation
- Customer accounts with saved addresses, backed by Wix
- Falls back to local product data when Wix is not configured
- GSAP animations and Lenis smooth scrolling

## Built with

React 19, Vite, React Router, Wix SDK, GSAP, Lenis

## Run it locally

```bash
npm install
npm run dev
```

To connect Wix, create a `.env` file with `VITE_WIX_CLIENT_ID`. Anything starting with `VITE_` is visible in the browser, so never put a private API key there on a deployed site.
