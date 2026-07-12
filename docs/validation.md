# Frontend validation

The frontend uses Zod at trust boundaries instead of relying on HTML attributes or ad-hoc type checks.

## Boundaries

- `src/shared/api/client.js` validates outbound query params, JSON request bodies, API payload shapes, and optional endpoint-specific request/response schemas.
- `src/shared/validation/env.js` validates public environment variables once at module initialization.
- `src/shared/validation/storage.js` safely parses and validates persisted JSON before it enters React state.
- `src/shared/validation/searchParams.js` validates server-side route search params and rejects unsafe internal redirects.
- Feature schemas live beside their feature API/domain modules and are reused by forms and service calls.

## API contracts

Pass schemas through the service layer:

```js
apiResource.post(path, body, {
  requestSchema: createItemSchema,
  responseSchema: itemSchema,
});
```

Do not parse internal API responses directly inside pages or components.

Several legacy endpoints return either `{ success, data }` envelopes or raw JSON. The shared payload schema supports both formats to preserve the current contract. Exact response DTO schemas for workbench, permissions, content management, and shipping require **backend verification needed** before they can be made strict without changing the contract unilaterally.

## Forms

Use the same feature schema for submit-time UI validation and API request validation. Display the first issue near the form and keep the full `issues` array when field-level errors are needed. Native attributes such as `required`, `minLength`, and `inputMode` remain progressive-enhancement hints, not the source of truth.

Current UI schema groups:

- Auth: login, registration, forgot password, reset password.
- Customer: profile/address, support request, contact forms, search, AI assistant input, cart/order/payment service payloads and media attachments.
- Content management: products, categories, variants, page sections, banners, videos and product image uploads.
- Operations: staff accounts, customers, service tickets, technical diagnostics/evidence, warehouse transfers/imports/stocktaking/faulty products and procurement requests.
- System admin: users and branches.

`CheckoutPage.jsx` and `usePosWorkbench.js` currently contain unresolved merge markers. Their UI handlers cannot be safely migrated or parsed until the owning merge is resolved.

## Manual test matrix

- Public/customer: login, registration, forgot/reset password; invalid email, phone, OTP, password mismatch, success and API error.
- Customer profile: invalid phone, incomplete/overlong address, create/update success and API error.
- Cart/checkout: corrupt `guest_cart`, invalid quantity/product ID, missing shipping data, each payment method, response contract mismatch.
- Routes: malformed `portal`, external/protocol-relative `redirect`, repeated `search`, invalid order identifiers.
- Environment: missing optional Google keys, relative API fallback, explicit API URL.
- Staff/admin: malformed query/body receives `ValidationError`; exact response DTO validation remains pending backend verification.
