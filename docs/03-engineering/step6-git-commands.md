# Git bước6 — Ảnh RFQ, badge và luồng báo giá

Chạy tại gốc repo D:/All_project/vCraft-Quote-backend sau khi áp patch/review diff. Lệnh literal dùng được Git Bash/PowerShell, không biến shell. Chọn A hoặc B, không cảhai. Không tự push. Kiểm staged hiện có trước, tránh đưa file ngoài phạm vi vào commit.

```sh
git status
git --no-pager diff --cached --stat
git diff --name-only
```
Nếu đang merge hãy giải quyết/kết thúc merge trước. Nếu file có sửa khác hoặc đã chép bước7 thì git add cảfile sẽ gom chúng; dùng git add -p để chọn hunk khi cần. Không commit bí mật; fullbuild/HTTP/DB chưa xác minh ở môi trường AI. Có thể build trên máy trướccommit.

## A — Đã commit P0 và bước1–5

Code ảnh RFQ/badge cùng chạm service/repository nên gom1commit chức năng để không thiếu phụ thuộc V10/media guard; commit2 tài liệu. V10 bắt buộc đi cùng source, không stage riêng migration rồi bỏ guard.

```sh
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ArtisanQuoteController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/MediaResponseHeaders.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestBadgeResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/MediaRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/QuoteMatchingRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/MediaService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/QuoteRequestService.java"
git add -- "backend/src/main/resources/db/migration/V10__quote_reference_media_and_reads.sql"
git add -- "backend/tests/sql/step6_schema_checks.sql"
git add -- "postman/vCraft-Step6-Quote-Workflow.postman_collection.json"
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
git commit -m "feat(quote): bổ sung ảnh tham khảo riêng tư và badge yêu cầu mới"
```

```sh
git add -- "docs/01-requirements/traceability.md"
git add -- "docs/02-design/api-contract.md"
git add -- "docs/02-design/data-model.md"
git add -- "docs/02-design/quote-state-machine.md"
git add -- "docs/03-engineering/backend-continuation.md"
git add -- "docs/03-engineering/backend-database-audit-2026-11-30.md"
git add -- "docs/03-engineering/quote-backend.md"
git add -- "docs/03-engineering/quote-verification.md"
git add -- "docs/03-engineering/step6-git-commands.md"
git add -- "docs/03-engineering/step6-quote-workflow.md"
git add -- "docs/03-engineering/testing.md"
git add -- "docs/03-engineering/verification/step6-quote-build.txt"
git add -- "docs/04-plan/roadmap.md"
git add -- "docs/04-plan/status.md"
git add -- "docs/decisions/0012-quote-reference-media-and-workshop-unread.md"
git add -- "docs/decisions/README.md"
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
git commit -m "docs(quote): cập nhật API, schema và flow báo giá bước 6"
```

## B — Còn thay đổi tích lũy các bước trước chưa commit

Danh sách tích lũy đảm bảo source/DTO/V7–V10/media/lịch được stage đủ; file đã commit không sinhdiff. frontend/nginx.conf là thay đổi bảo vệ media từ bước2, không phải UI mới. Chỉ dùng nếu muốn gom các thay đổi tích lũy còn lại thành chức năng+tài liệu.

```sh
git add -- "backend/src/main/java/vn/vcraft/backend/config/MediaConfig.java"
git add -- "backend/src/main/java/vn/vcraft/backend/config/SecurityConfig.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/AdminBatchReadController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/AdminMediaController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/AdminWorkshopProfileReadController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ArtisanBatchController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ArtisanProductController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ArtisanQuoteController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ArtisanWorkshopProfileController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/AuthController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/BatchController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/MediaFileController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/MediaResponseHeaders.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/ProductController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/controller/WorkshopController.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/BatchCreateInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/BatchDetailResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/BatchUpdateInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/CurrentUserResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/MilestoneInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/OtpDeliveryResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ProductCreateInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ProductDetailResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ProductSearchQuery.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ProductSummaryResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ProductUpdateInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestBadgeResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/QuoteRequestResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/RegisterRequest.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/RegisterResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/ResendOtpRequest.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/StepInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/VerifyEmailRequest.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopClosureResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopDetailResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopHourInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopProfileInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopScheduleExceptionInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopScheduleExceptionResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopScheduleResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopSearchQuery.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopTimeRangeInput.java"
git add -- "backend/src/main/java/vn/vcraft/backend/dto/WorkshopTimeRangeResponse.java"
git add -- "backend/src/main/java/vn/vcraft/backend/model/Category.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/AccountRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/BatchRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/CatalogRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/MediaRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/OtpRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/ProcessStepRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/ProductTagRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/QuoteMatchingRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/WorkshopHourRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/repository/WorkshopRepository.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/AdminService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/AuthService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/BatchService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/CatalogQueryRules.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/HomeService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/LocalMediaStorage.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/MediaService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/MediaStorage.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/OtpService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/ProductService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/QuoteRequestService.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/WorkshopScheduleRules.java"
git add -- "backend/src/main/java/vn/vcraft/backend/service/WorkshopService.java"
git add -- "backend/src/main/resources/application.properties"
git add -- "backend/src/main/resources/db/migration/V10__quote_reference_media_and_reads.sql"
git add -- "backend/src/main/resources/db/migration/V7__email_otp_limits_and_delivery.sql"
git add -- "backend/src/main/resources/db/migration/V8__media_privacy_and_cleanup.sql"
git add -- "backend/src/main/resources/db/migration/V9__workshop_schedule_intervals_and_exceptions.sql"
git add -- "backend/tests/compile_current_source.py"
git add -- "backend/tests/java/vn/vcraft/backend/service/OwnerPriceServiceCheck.java"
git add -- "backend/tests/m1_extension.py"
git add -- "backend/tests/media.py"
git add -- "backend/tests/owner_price_service.py"
git add -- "backend/tests/sql/step1_preflight.sql"
git add -- "backend/tests/sql/step2_preflight.sql"
git add -- "backend/tests/sql/step3_preflight.sql"
git add -- "backend/tests/sql/step4_catalog_explain.sql"
git add -- "backend/tests/sql/step6_schema_checks.sql"
git add -- "frontend/nginx.conf"
git add -- "postman/vCraft-P0-owner-price.postman_collection.json"
git add -- "postman/vCraft-P0-owner-price.postman_environment.json"
git add -- "postman/vCraft-Step1-Auth-OTP.postman_collection.json"
git add -- "postman/vCraft-Step2-Media-Privacy.postman_collection.json"
git add -- "postman/vCraft-Step3-Workshop-Schedule.postman_collection.json"
git add -- "postman/vCraft-Step4-Product-Catalog.postman_collection.json"
git add -- "postman/vCraft-Step5-Batch-Trace-QR.postman_collection.json"
git add -- "postman/vCraft-Step6-Quote-Workflow.postman_collection.json"
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
git commit -m "feat(backend): bổ sung chức năng tích lũy đến bước 6"
```

```sh
git add -- "docs/01-requirements/functional-requirements.md"
git add -- "docs/01-requirements/non-functional.md"
git add -- "docs/01-requirements/open-questions.md"
git add -- "docs/01-requirements/roles-permissions.md"
git add -- "docs/01-requirements/traceability.md"
git add -- "docs/02-design/api-contract.md"
git add -- "docs/02-design/architecture.md"
git add -- "docs/02-design/data-model.md"
git add -- "docs/02-design/quote-state-machine.md"
git add -- "docs/03-engineering/backend-continuation.md"
git add -- "docs/03-engineering/backend-database-audit-2026-11-30.md"
git add -- "docs/03-engineering/p0-owner-price.md"
git add -- "docs/03-engineering/quote-backend.md"
git add -- "docs/03-engineering/quote-verification.md"
git add -- "docs/03-engineering/step1-auth-otp.md"
git add -- "docs/03-engineering/step2-media-privacy.md"
git add -- "docs/03-engineering/step3-workshop-schedule.md"
git add -- "docs/03-engineering/step4-git-commands.md"
git add -- "docs/03-engineering/step4-product-catalog.md"
git add -- "docs/03-engineering/step5-batch-trace-qr.md"
git add -- "docs/03-engineering/step5-git-commands.md"
git add -- "docs/03-engineering/step6-git-commands.md"
git add -- "docs/03-engineering/step6-quote-workflow.md"
git add -- "docs/03-engineering/testing.md"
git add -- "docs/03-engineering/verification/backend-db-audit-2026-11-30.txt"
git add -- "docs/03-engineering/verification/p0-owner-price-results.txt"
git add -- "docs/03-engineering/verification/step1-auth-build.txt"
git add -- "docs/03-engineering/verification/step2-media-build.txt"
git add -- "docs/03-engineering/verification/step3-workshop-build.txt"
git add -- "docs/03-engineering/verification/step4-catalog-build.txt"
git add -- "docs/03-engineering/verification/step5-batch-build.txt"
git add -- "docs/03-engineering/verification/step6-quote-build.txt"
git add -- "docs/04-plan/roadmap.md"
git add -- "docs/04-plan/status.md"
git add -- "docs/decisions/0005-chot-pham-vi-backend-m2.md"
git add -- "docs/decisions/0006-chot-cac-quyet-dinh-con-lai.md"
git add -- "docs/decisions/0007-uu-tien-trien-khai-chuc-nang.md"
git add -- "docs/decisions/0008-media-access-and-file-lifecycle.md"
git add -- "docs/decisions/0009-workshop-schedule-and-profile.md"
git add -- "docs/decisions/0010-product-catalog-and-step-identity.md"
git add -- "docs/decisions/0011-batch-trace-content-and-milestone-identity.md"
git add -- "docs/decisions/0012-quote-reference-media-and-workshop-unread.md"
git add -- "docs/decisions/README.md"
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
git commit -m "docs(backend): đồng bộ hiện trạng và flow đến bước 6"
```

Cuối cùng:
```sh
git status
git --no-pager log --oneline -3
```
Không stage .env, target/, __pycache__, STEP6_*metadata ở gốcZIP. Không git add . Nếu thấy (END) nhấn q; --no-pager tránh pager. File ngoài staging vẫn còn ở workingtree, không tự mất hoặc được commit.
