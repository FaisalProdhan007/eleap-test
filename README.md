# E-LEAP® Pouches — Landing Page

Static landing page (HTML + CSS + vanilla JS). It has no build step and no dependencies, and runs as-is on **GitHub Pages**.

```
.
├── index.html          # page markup
├── css/style.css       # all styles
├── js/config.js        # ← products, prices, contact, order settings (edit this)
├── js/main.js          # age gate, catalog, order form logic
├── assets/img/         # product photos (.webp + .jpg), logo, favicon, OG image
└── .nojekyll           # tells GitHub Pages to serve files as-is
```

## 1. Publish on GitHub Pages

1. Create a new repository on GitHub (e.g. `eleap-pouches`), **Public**.
2. Upload every file in this folder to the repository root (or run these commands):
   ```bash
   git init
   git add .
   git commit -m "E-LEAP landing page"
   git branch -M main
   git remote add origin https://github.com/<your-username>/eleap-pouches.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main** and folder to **/ (root)**, then **Save**.
4. After about a minute, the site is live at `https://<your-username>.github.io/eleap-pouches/`.

**Custom domain (optional):** under Settings → Pages → Custom domain, enter your domain, add the DNS records GitHub shows you, and tick **Enforce HTTPS**.

## 2. Edit products, prices and contact

Everything you need to change is in `js/config.js`:

- `products`: name, strength, `price` (Taka, a number), description, image.
  `price: null` shows "শীঘ্রই", and the total reads "কলে জানানো হবে".
- `delivery`: delivery areas and their charges.
- `phone`, `email`, `facebookUrl`: shown in the footer. Anything left empty stays hidden.

To add a product, put `name.webp` and `name.jpg` (4:5 ratio, ~960×1200) in `assets/img/`, then add an entry with `img: "assets/img/name"`.

## 3. Receive orders (important)

GitHub Pages cannot store form data. **Until you set one of these, the order form will not take orders.** Instead it tells customers to call or use Facebook.

### Option A — Google Sheets (free, recommended)

1. Create a Google Sheet and add this header row: `time | product | strength | qty | area | deliveryFee | total | name | phone | address`
2. Open **Extensions → Apps Script** and paste in:
   ```js
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const p = e.parameter;
     sheet.appendRow([p.time, p.product, p.strength, p.qty, p.area, p.deliveryFee, p.total, p.name, "'" + p.phone, p.address]);
     return ContentService.createTextOutput("ok");
   }
   ```
3. Click **Deploy → New deployment → Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then click **Deploy** and copy the URL.
4. In `js/config.js`:
   ```js
   orderEndpoint: "https://script.google.com/macros/s/XXXX/exec",
   orderEndpointType: "google-sheets",
   ```

### Option B — Formspree (orders by email)
Create a form at formspree.io, then set `orderEndpoint: "https://formspree.io/f/xxxx"` and `orderEndpointType: "formspree"`.

### Option C — WhatsApp
Set `whatsappNumber: "8801XXXXXXXXX"`. On confirm, the customer's WhatsApp opens with the order already typed. You can use this on its own or as a backup alongside A or B.

## 4. Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
