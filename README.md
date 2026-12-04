# ShopNest — Interactive E-commerce App

JavaScript Module End Assignment 2 (Week 8, Session 24).
A single-page shopping app built with plain HTML, CSS and JavaScript (no frameworks).

## Features

- Products loaded with **Fetch API + async/await** from `products.json` (14 products; each has `id`, `name`, `category`, `price`, `originalPrice`, `rating`, `imageUrl`)
- Products rendered dynamically with DOM methods — `index.html` has no product markup
- **Live search** (`input` event) by product name
- **Category filters** (All, Electronics, Clothing, Footwear, Books) that combine with the search
- "No products found" message when nothing matches
- **Cart**: Add to Cart, `+` / `–` quantity, Remove, Clear Cart, live total price
- **localStorage**: cart is saved on every change and restored on page load
- **Live cart count** badge in the header
- Image fallback and a friendly error message if the data fails to load

## Run locally

`fetch()` does not work on `file://` URLs, so serve the folder:

```bash
# Option 1: VS Code -> right-click index.html -> "Open with Live Server"
# Option 2:
python -m http.server 8000     # then open http://localhost:8000
# Option 3:
npx serve
```

## Project structure

```
index.html     page skeleton (header, filters, grid container, cart panel)
style.css      styling and responsive layout
app.js         all application logic
products.json  product data loaded via fetch
```

## Code organisation (app.js)

| Area | Functions |
| --- | --- |
| Data | `fetchProducts`, `showStatus` |
| Filtering | `getFilteredProducts` |
| Product UI | `createProductCard`, `renderProducts`, `renderCategoryButtons` |
| Cart logic | `addToCart`, `changeQuantity`, `removeFromCart`, `clearCart`, `getCartCount`, `getCartTotal`, `saveCart`, `loadCart` |
| Cart UI | `createCartItem`, `renderCart`, `updateCart`, `openCart`, `closeCart` |
| Events | `handleSearchInput`, `handleCategoryClick`, `handleProductGridClick`, `handleCartClick`, `bindEvents` |
| Startup | `init` |

## Deploy (optional)

Enable GitHub Pages (Settings -> Pages -> Deploy from branch `main` / root) to get a live link.
