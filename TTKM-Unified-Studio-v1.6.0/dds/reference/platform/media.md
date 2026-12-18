# Project Media Library

Asset không nhúng base64 vào graph. Node lưu MediaRef:
~~~json
{
  "format": "TTKM.media.ref",
  "projectId": "ttkm-demo",
  "assetId": "<SHA256 của file>",
  "name": "avatar.png",
  "mime": "image/png"
}
~~~
Trong ProgramData/TTKM-Platform/projects/<project-id>/media/ có file byte gốc tên SHA256.<ext> và metadata SHA256.json. Dedup cùng project theo SHA256. Tối đa 16 MiB/file, 500 file và 512 MiB/project. Các loại PNG/JPEG/WebP/GIF, WAV/MP3/OGG, MP4/WebM. Header signature check + giới hạn dung lượng, không nhận SVG/HTML/script, không phải công cụ decode/antivirus hay kiểm tra mọi codec. Chỉ dùng media tin cậy. Audio/video dùng browser với codec hỗ trợ. Role avatar/icon/sprite cần hình ảnh; sound cần audio; video cần video.
Media API lưu và phục vụ file nội bộ same-origin/loopback, có Range. Không nhập đường dẫn tuyệt đối hay URL ngoài. Server kiểm tra reference có thật và cùng project khi save/run. Chỉ có API upload/list/content; không có delete để tránh phá link. Graph JSON export hoặc game data JSON chỉ chứa asset reference; **không tự đóng gói file**. Muốn chuyển project/máy, backup cả thư mục project (media + graphs + templates), giữ project ID. Import graph sang project khác phải chọn lại asset hoặc copy kho đúng ID. Local package chạy pure schema validation, server mới kiểm tra file media có thật.
