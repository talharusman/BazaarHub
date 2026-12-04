# Status

## Incomplete

- **Live deployment:** the earlier Vercel addresses no longer load. Both projects need to be deployed again.
- **Real device testing:** layouts were checked in desktop Chrome at 360px and 1280px. Swiping and installing were not tested on a real Android phone or iPhone.
- **Demo photos:** the bed photos show a third-party brand logo and should be replaced with unbranded pictures.
- **Colour pictures:** only the photographed colour has a real photo. Other colours show a tinted placeholder.
- **Placeholder buttons:** reviews, wishlist, messages, payouts, tracking and similar buttons only say the feature is not implemented.

## Known limits

- Editing an approved product does not send it back to the admin for approval.
- Blocking a seller stops them adding or editing products, but their approved products stay visible until the admin hides them.
- The basket shows the price saved when the item was added. Checkout calculates it again.
- Sellers cannot delete a product.
- The login token is kept in localStorage, which is simple but exposed if the site ever has a script injection bug.
- There is no limit on repeated login or AI requests.
- Product lists are not split into pages.
- There are no automated tests in the repository.

## A change from the original plan

The AI feature uses Groq through a normal `fetch` call, not the Anthropic SDK.

## With two more weeks

1. Deploy again and test on real phones.
2. Re-approve products after important edits, and hide a blocked seller's products.
3. Add automated tests for pricing, access rules and checkout.
4. Add login rate limiting and move the token to a secure cookie.
5. Let sellers upload one photo per colour in the product form, and delete products.
6. Add pagination, then real payments and order emails.
