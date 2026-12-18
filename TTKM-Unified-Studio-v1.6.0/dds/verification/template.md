# Verification and stabilization template
- Test case ID, feature ID, specification revision, target build/version/hash
- Preconditions / fixtures / seed / inputs
- Expected result and invariant
- Actual result, PASS / FAIL / SKIP / NOT RUN
- Evidence URI or non-executable test output
- Discrepancy: bug vs specification gap vs research gap
- Decision and regression retest; stabilization approval; unresolved limitations
- Reference revision after redefinition
Không được ghi PASS khi chưa chạy; không dùng báo cáo test của phiên bản khác để xác nhận feature hiện tại.
