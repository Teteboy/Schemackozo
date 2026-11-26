# TODO — Connection fixes (frontend↔backend)

## Priority 0 — Verify (no logic changes)
- [ ] Validate env + reachability

## Priority 1 — Fix broken contracts (non-breaking)
- [x] Billing subscription UI: fix response nesting
- [x] Notifications: replace mock-only notifications with backend API + wire markRead/markAllRead

- [x] Profile/company persistence: align frontend fields + backend `me()` response



## Priority 2 — Realtime correctness
- [ ] Add Socket.IO client integration

## Priority 3 — Defensive contract alignment
- [ ] Audit assumptions in dashboards/projects/tickets/invoices

## Verification
- [ ] Login flow works
- [ ] Protected route loads
- [ ] Client dashboard non-empty
- [ ] Billing shows subscription
- [ ] Notifications show real backend data
- [ ] Profile/company persists (or gracefully disabled)

