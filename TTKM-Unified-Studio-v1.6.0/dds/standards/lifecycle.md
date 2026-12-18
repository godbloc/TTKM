# TTKM-RDL 1.0 — Research-first
## Chu trình
1. Pre-design research: problem, mục tiêu, dữ kiện, giả thuyết, phương án, giới hạn, sai lệch và câu hỏi mở.
2. Conceptual design: thực thể, quan hệ, ranh giới trách nhiệm.
3. Formal specification: input/output, schema, quy tắc, invariants, pre/postconditions, failure semantics, tiêu chí kiểm thử.
4. Design approval: chủ dự án duyệt revision cụ thể; quyết định lưu ADR.
5. Implementation: phần mềm triển khai theo revision đã duyệt; không đưa mã vào DDS.
6. Verification: test case ID, điều kiện, expected/actual, PASS/FAIL/SKIP, build/hash, bằng chứng.
7. Stabilization: giải quyết sai lệch và kiểm thử lại. Nếu sai mô hình, quay về Research; sai đặc tả, quay về Specification; sai implementation, sửa code.
8. Document redefinition: tái định nghĩa Reference dựa trên thiết kế được duyệt và hành vi đã xác minh; không sửa tài liệu chỉ để hợp thức hóa bug.
9. Release: khóa revision và hash, liên kết Research → Specification → Verification → Reference, công bố giới hạn và compatibility.
## Gate
Research không mặc nhiên là specification; specification chưa duyệt không là contract release. Không đánh dấu STABILIZED khi thiếu test evidence; không đánh dấu RELEASED khi thiếu reference đã xác minh và release manifest. Mỗi lần thay đổi contract phải ghi ADR, impact và test regression. Bản Reference đã release không bị ghi đè bởi draft; lưu revision cũ trong kho version control hoặc immutable release ZIP. Mỗi feature có ID ổn định và các tài liệu riêng, trạng thái implementation độc lập với documentationStatus.
## AI
Nghiên cứu đọc Canon index, Research, Decisions và Reference tương ứng. Tích hợp chỉ căn cứ Reference đúng baseline; nếu thiếu dữ liệu nêu UNKNOWN. Không tạo API giả, không tự ý sửa công thức. Chất lượng đầy đủ trước số lượng.
