# Codex Task Rules

## Scope
- Đây là frontend repo.
- Chỉ phân tích và chỉnh sửa frontend code trong repo này.
- Không giả định có backend source trong repo.
- Không tạo backend module/file trong repo này.
- Không sửa backend API implementation.

## Standard task format
Khi giao task cho Codex, nên ghi rõ:
1. Goal
2. Scope in
3. Scope out
4. Files/areas likely involved
5. Constraints
6. Acceptance criteria
7. Manual test steps

### Suggested template
```md
Goal:
- ...

Scope in:
- ...

Scope out:
- No backend changes
- No route changes
- No API contract changes without backend verification

Constraints:
- Keep existing UX unless requested
- Use existing API/service layer
- Do not refactor unrelated files

Acceptance criteria:
- ...

Manual test:
- ...
```

## Allowed files to inspect
- `src/app/**`
- `src/features/**`
- `src/shared/**`
- `src/components/**`
- `src/hooks/**`
- `src/services/**`
- `README.md`
- `package.json`
- `next.config.mjs`
- `docs/**`
- `AGENTS.md`

## Allowed files to edit
- `src/**` frontend code
- `docs/**`
- `AGENTS.md`
- config files clearly belonging to FE runtime/tooling when task explicitly requires it

## Do not touch
- `node_modules/**`
- `.next/**`
- `dist/**`
- `build/**`
- `coverage/**`
- `public/images/**`
- `public/videos/**`
- Any backend repo/file not present here

## Default FE constraints
- Không refactor component ngoài scope nếu task không yêu cầu.
- Không đổi route public/admin/staff nếu task không yêu cầu.
- Không đổi API call/contract nếu chưa có backend verification.
- Không tạo fake backend adapter để “bù” phần backend thiếu.
- Nếu thiếu thông tin backend: ghi `backend verification needed`.

## API rules
- Ưu tiên dùng:
  - `src/shared/api/client.js`
  - `src/shared/api/resource.js`
  - feature API modules trong `src/features/**/api`
- Không gọi `fetch` trực tiếp cho API nội bộ trong page/component nếu đã có service layer.
- Nếu phát hiện API cũ và API mới cùng tồn tại, không tự ý xoá một phía nếu chưa xác nhận usage.

## RBAC rules
- Ưu tiên permission-based rendering.
- Cẩn trọng với hard-coded role names.
- Không đổi rule redirect/dashboard path nếu chưa rà tác động admin/staff/customer.

## Acceptance criteria checklist
- Code nằm đúng FE scope.
- Không đổi contract một phía.
- Không phá route hiện có.
- Lint/type/build impact đã được kiểm tra trong mức có thể.
- Tài liệu cập nhật nếu thay đổi cấu trúc hoặc contract FE.

## Manual test expectations
- Nêu rõ route cần test.
- Nêu rõ persona/role cần test.
- Nêu rõ network/API path chịu tác động.
- Nêu rõ success state, error state, loading state nếu có UI async.
