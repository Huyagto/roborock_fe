# FE Known Issues

## High

1. `src/features/customer/profile/ProfilePage/ProfilePage.jsx`
   - Lint error: `Pencil` is used but not imported.
   - Impact: build/lint failure.
   - Suggestion: import missing icon or replace with imported icon.
   - Codex task: fix missing import and re-run lint for profile page.

2. `src/features/customer/profile/ProfilePage/ProfilePage.jsx`
   - Lint errors: refs inside `sectionRefs` object are accessed during render in a way React lint rejects.
   - Impact: lint/build gate failure and fragile render pattern.
   - Suggestion: declare refs as standalone `const addressRef = useRef(null)` style variables.
   - Codex task: refactor ref declarations without changing UI behavior.

3. `src/features/customer/api/customerServerData.js`
   - Server-side API base defaults to `http://localhost:5000/api`, while client-side base defaults to `/api`.
   - Impact: SSR/CSR can hit different backends in non-local environments.
   - Suggestion: unify base strategy across FE runtime layers.
   - Codex task: align API base resolution after backend/environment verification.

4. `src/features/workbench/api/contentApi.js`
   - Calls `createWithMedia` and `updateWithMedia` on `ApiResource`, but those methods do not exist in `src/shared/api/resource.js`.
   - Impact: runtime crash if those paths are used.
   - Suggestion: either implement the methods or remove dead calls.
   - Codex task: verify usage sites and reconcile API helper surface.

5. `src/features/customer/home/HomeSection.jsx`
   - Lint error: synchronous `setState` inside effect.
   - Impact: fails current lint gate; pattern repeats in multiple customer sections.
   - Suggestion: derive initial state directly or move state transitions out of effect.
   - Codex task: fix this page and extract repeatable pattern.

## Medium

6. `src/features/customer/cart/hooks/useCart.js`
   - Lint error: synchronous `setState` inside effect.
   - Impact: hook is central to cart UX; risky for render churn and lint gate.
   - Suggestion: use derived initial state or guarded async state flow.
   - Codex task: rewrite initialization effect safely.

7. `src/features/customer/api/customerData.js`
   - Lint errors/warnings around synchronous setState in effect and unstable dependency list.
   - Impact: data caching hook behavior may be inconsistent.
   - Suggestion: stabilize dependencies and move cache hydration logic out of effect-driven sync state.
   - Codex task: repair hook and add smoke test coverage if test setup exists.

8. `src/features/customer/store/StoreLocatorSection/StoreLocatorSection.jsx`
   - Multiple synchronous `setState` in effects.
   - Impact: lint gate failure and possible UI churn when filters change.
   - Suggestion: compute derived active store from state instead of effect resets where possible.
   - Codex task: convert to derived state model.

9. `src/features/customer/checkout/CheckoutPage/CheckoutPage.jsx`
   - Branch lookup sends `items` as JSON string in query params and expects first branch as chosen branch.
   - Impact: FE/backend contract is implicit and brittle.
   - Suggestion: document or formalize request/response contract with backend.
   - Codex task: add contract comments/types after backend verification.

10. `src/features/workbench/views/RoleWorkbenchPage.jsx`
    - Very large file handling loading, orchestration, actions, and UI state for many roles/features.
    - Impact: hard to maintain, high regression risk, difficult code review.
    - Suggestion: split by domain hook/controller once current lint errors are stabilized.
    - Codex task: incremental extraction plan, starting from data-loading clusters.

## Low

11. `src/services/product.service.js` and `src/hooks/useProducts.js`
    - Uses legacy `/products` endpoints instead of `/client/products`.
    - Impact: duplicated API surface, possible stale contract.
    - Suggestion: verify if still in active use and converge on one customer API layer.
    - Codex task: inventory usages and prepare migration plan.

12. `src/features/customer/profile/ProfilePage/ProfilePage.jsx`
    - Direct `fetch` calls to provinces API live inside page component instead of external-data hook/service.
    - Impact: not critical, but mixes data-loading concerns into view.
    - Suggestion: move external geo data logic into feature hook if reused.
    - Codex task: extract `useVietnamAddressData` hook.

13. Many customer/workbench components
    - Repeated `<img>` warnings from Next ESLint.
    - Impact: potential LCP/perf loss.
    - Suggestion: migrate important above-the-fold images to `next/image` first.
    - Codex task: prioritize homepage hero, navbar, product detail media.

14. `src/components/login/AuthContext.jsx`
    - Polls `/auth/me` every 60s while also opening realtime event connection.
    - Impact: redundant traffic and duplicated session sync logic.
    - Suggestion: decide whether SSE or polling is canonical.
    - Codex task: design auth session sync simplification proposal.

15. Mixed encoding artifacts in several files
    - Example visible in module labels/output strings from some files.
    - Impact: readability and potential UI text corruption.
    - Suggestion: standardize UTF-8 handling and fix corrupted literals gradually.
    - Codex task: audit affected files and repair text safely.

## Lint snapshot
- `pnpm lint` on July 5, 2026 failed with `13 errors` and `42 warnings`.
- Highest-signal error clusters:
  - `react-hooks/set-state-in-effect`
  - `react-hooks/refs`
  - `react/jsx-no-undef`
  - `react-hooks/preserve-manual-memoization`

## Backend verification needed
- Exact request/response shapes for checkout branch recommendation.
- Auth refresh token lifecycle contract.
- Workbench import receipt payload containing `suppliers`.
- Role/permission naming stability guarantees.
