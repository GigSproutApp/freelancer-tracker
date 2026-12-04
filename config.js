/* ==================================================================
   EDIT ONLY THIS FILE (usually).
   ================================================================== */

window.SITE_CONFIG = {

  /* The link to your product. A Polar Checkout Link looks like
     https://polar.sh/... and opens the checkout ON this page.
     Payhip and Gumroad links also work — those send the buyer to
     their own checkout page instead.
     Leave it as-is and the buy buttons just scroll to the pricing
     section — nothing breaks, but nobody can buy yet.            */
  checkoutUrl: "https://buy.polar.sh/polar_cl_KwTyVvkOout6ZpC53KBbFzQt1Hg2LZFLyZpK33f2VMX",

  /* "overlay"  = the checkout opens in a window on top of this page,
                 so the buyer never leaves the site. Works with
                 Polar (real checkout on the page) and Gumroad
                 (product window, then their checkout).
     "redirect" = plain link to the hosted checkout page. Payhip
                 always behaves this way.                          */
  checkoutMode: "overlay",

  /* What the price reads as everywhere on the page.               */
  priceLabel: "$12",

  /* Symbol used by the interactive calculator.                   */
  currency: "$"
};
