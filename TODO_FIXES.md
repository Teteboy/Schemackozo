# TODO_FIXES

## Portfolio items / admin settings parity
- [ ] Add `user_manual_url` to `backend/src/database/migrations/portfolio_items` via new migration.
- [ ] Wire `user_manual_url` through `backend/src/controllers/portfolioController.ts` create/update schemas & persistence.
- [ ] Update `src/pages/admin/portfolio/page.tsx` modal to render and save:
  - overview
  - challenge
  - solution
  - live_url
  - user_manual_url
- [ ] Ensure `openEdit` pre-fills these fields so reload shows updated values.
- [ ] Build frontend.

