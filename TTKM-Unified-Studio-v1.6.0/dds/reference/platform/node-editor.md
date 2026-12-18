# 3. Node Editor
Hai graph mẫu trong project **TTKM Demo** được tạo khi kho project trống:
- Sát thương ngũ hành: Input/Constant → resolveElementalDamage → 3 Graph Output.
- Khởi tạo nhân vật: CharacterInput → create → snapshot → Get Field (HP) → Graph Output.

Mở graph từ Project Explorer. Tạo project và graph mới ở toolbar; có nhiều tab editor hoạt động trong các project. Kéo thả function từ Node Library (hoặc click để thêm), kéo tiêu đề node để di chuyển, kéo nền để pan và cuộn chuột để zoom. Nút Fit đưa toàn graph vào viewport. Nối bằng cách click output rồi input cùng typeId, hoặc kéo từ output tới input; click đường nối rồi Delete, hoặc dùng Inspector để ngắt/xóa. Node hỗ trợ Undo/Redo; Ctrl+S để lưu (trừ khi đang nhập trong trường chỉnh sửa). Inspector có nút Áp dụng cho literal, tên, default, contextId. Nếu cổng chưa kết nối mà có mặc định, validator dùng default SDK hoặc literal; wire ưu tiên giá trị truyền vào. Khi chạy, node đã chạy và lỗi được đánh dấu; Trace cho xem output từng node.

Node Library tự sinh 30 function từ Registry. 4 node do Platform sở hữu:
| Node | Mục đích |
| --- | --- |
| Graph Input | Tham số đầu vào, có default tùy chọn |
| Constant | Literal JSON có kiểu |
| Get Field | Trích field trực tiếp được khai báo trong schema object |
| Graph Output | Kết quả named trả cho game |

Type ID khớp chính xác giữa hai cổng (không auto cast). Type nominal có cùng ID nhưng schema cụ thể vẫn phải kiểm tra khi có giá trị thực. Get Field chỉ hỗ trợ trường trực tiếp khai báo; không cho chạy mã tùy ý. Input chỉ có một nguồn. Output có thể fan-out.
