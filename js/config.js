/**
 * E-LEAP site settings — edit this file only; you don't need to touch main.js.
 * After editing, commit and push: GitHub Pages updates in about a minute.
 */
window.ELEAP_CONFIG = {
  /* ---------- Products ----------
   * price: number in Taka (e.g. 60). Leave null to show "শীঘ্রই" and keep the product orderable
   * without a total. badge: short label on the photo, or "" for none.
   */
  products: [
    {
      id: "dry-blueberry",
      name: "Dry Blueberry",
      strength: "Light",
      pack: "৫ পাউচ",
      price: 60,
      badge: "Light",
      desc: "হালকা স্ট্রেংথ, ড্রাই ব্লুবেরির ফ্রুটি ফ্লেভার।",
      img: "assets/img/dry-blueberry"
    },
    {
      id: "coffee",
      name: "Coffee",
      strength: "Medium",
      pack: "৫ পাউচ",
      price: null, // TODO: set price
      badge: "Medium",
      desc: "মাঝারি স্ট্রেংথ, রোস্টেড কফির ফ্লেভার।",
      img: "assets/img/coffee"
    },
    {
      id: "raw-tobacco",
      name: "Raw Tobacco",
      strength: "Strong",
      pack: "৫ পাউচ",
      price: null, // TODO: set price
      badge: "Strong",
      desc: "স্ট্রং স্ট্রেংথ, খাঁটি তামাকের স্বাদ।",
      img: "assets/img/raw-tobacco"
    }
  ],

  /* ---------- Delivery ---------- */
  delivery: [
    { id: "dhaka", label: "ঢাকার ভেতরে", fee: 90 },
    { id: "outside", label: "ঢাকার বাইরে", fee: 250 }
  ],
  maxQty: 10,

  /* ---------- Contact (empty = hidden) ---------- */
  phone: "",        // e.g. "01XXXXXXXXX"
  email: "",        // e.g. "hello@eleap.com"
  facebookUrl: "",  // e.g. "https://facebook.com/yourpage"

  /* ---------- Where orders go ----------
   * GitHub Pages has no server, so the form must send orders somewhere. Pick ONE:
   *
   * 1) Google Sheets (free): set orderEndpoint to your Apps Script web-app URL and
   *    orderEndpointType to "google-sheets". See README.md for the script.
   * 2) Formspree (free tier): set orderEndpoint to "https://formspree.io/f/xxxxxx"
   *    and orderEndpointType to "formspree". Orders arrive by email.
   * 3) WhatsApp only: leave orderEndpoint empty and set whatsappNumber.
   *    The customer's WhatsApp opens with the order already typed.
   *
   * If both orderEndpoint and whatsappNumber are set, the order is saved first,
   * then WhatsApp opens as a backup.
   */
  orderEndpoint: "",
  orderEndpointType: "google-sheets", // "google-sheets" | "formspree"
  whatsappNumber: "" // international format, no +, e.g. "8801XXXXXXXXX"
};
