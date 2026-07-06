# AGENTS Rules

## Scope
- Đây là frontend repo.
- Chỉ làm việc trong FE repo này.
- Không giả định có backend source trong repo.
- Không tạo backend module/file.
- Không sửa backend API implementation.

## Inspect / edit scope
- Được inspect: `src/**`, `docs/**`, `README.md`, `package.json`, FE config files.
- Được edit: frontend code trong `src/**`, docs trong `docs/**`, file rules này.

## Do not touch
- `node_modules/**`
- `.next/**`
- `dist/**`
- `build/**`
- `coverage/**`
- `public/images/**`
- `public/videos/**`

## FE constraints
- Không refactor unrelated component nếu task không yêu cầu.
- Không đổi route nếu task không yêu cầu.
- Không đổi API call/contract nếu chưa có backend verification.
- Nếu thiếu thông tin backend, ghi `backend verification needed`.

## API conventions
- Ưu tiên dùng `src/shared/api/client.js`, `src/shared/api/resource.js`, và feature API modules.
- Không gọi `fetch` trực tiếp cho API nội bộ trong page/component nếu đã có service layer.

## RBAC conventions
- Ưu tiên permission-based rendering.
- Cẩn trọng với hard-coded role names và dashboard redirects.

## Task acceptance
- Giữ thay đổi trong FE scope.
- Không phá route hiện có.
- Không đổi contract một phía.
- Nêu manual test rõ route, role/persona, loading/error/success state.
