# Cross Repo Contract

## Repo boundary
- Repo này là frontend repo của hệ thống RoboPremium.
- Không chứa backend controller/service/model source.
- Mọi thay đổi contract request/response phải được xác nhận từ backend repo hoặc backend owner.

## Frontend depends on these backend domains
- Auth
  - `/auth/*`
- Customer public commerce
  - `/client/products`
  - `/client/categories`
  - `/client/banners`
  - `/client/videos`
  - `/client/page-sections`
  - `/client/branches`
  - `/client/orders`
  - `/client/notifications`
  - `/client/tickets`
- Profile / cart / payment
  - `/profiles/*`
  - `/cart/*`
  - `/payment/zalopay/create`
  - `/payment/vnpay/create`
- Backoffice
  - `/content-management/*`
  - `/access-management/*`
  - `/workbench/*`
  - `/hr/*`
  - `/tech/*`
  - `/bod/*`

## Frontend assumptions that need backend confirmation
- Auth login/register/refresh response shape:
  - FE expects access token, optional refresh token, optional user object
  - backend verification needed
- `/auth/me` may return:
  - `data.user`
  - `data.account`
  - `data.profile`
  - direct user object
  - backend verification needed
- `/client/branches` in checkout:
  - FE sends `items`, `address`, optional `latitude`, `longitude`
  - FE uses first branch in response as recommended branch
  - backend verification needed
- Payment create endpoints:
  - FE expects `orderUrl` for ZaloPay
  - FE expects `paymentUrl` for VNPAY
  - backend verification needed
- Workbench list endpoints:
  - FE often accepts raw arrays, but some screens expect `{ items, pagination }`
  - backend verification needed
- Import receipt response:
  - FE may expect both `items` and `suppliers`
  - backend verification needed
- Role and permission string names:
  - FE hard-codes several role names and permission keys
  - backend verification needed

## Contract rules
- Không đổi endpoint path một phía.
- Không đổi method một phía.
- Không đổi enum/status/role/permission string một phía.
- Không đổi response envelope một phía.
- Không đổi field name request/response một phía.
- Nếu FE phải support multiple backend shapes tạm thời, ghi rõ là compatibility layer.

## Safe change workflow
1. Xác nhận contract mới từ backend owner hoặc backend source of truth.
2. Cập nhật FE API map / docs.
3. Cập nhật FE parser/mapper.
4. Manual test theo role/route bị ảnh hưởng.
5. Chỉ xoá backward compatibility khi cả hai repo đã đồng bộ.

## When to write `backend verification needed`
- Không thấy field schema rõ trong FE.
- FE đang suy luận response bằng fallback nhiều shape.
- Endpoint có behavior business quan trọng như:
  - auth
  - payment
  - branch recommendation
  - permission / role
  - workbench status transitions
