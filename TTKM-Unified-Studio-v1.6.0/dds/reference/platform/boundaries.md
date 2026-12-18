# 2. Tách tầng đúng chức năng

~~~text
Game Platform — packages/platform
  Node Editor / Project Store / Graph Compiler / Graph Runtime / Preview
                     |
                     v
SDK — packages/sdk
  Function Registry / Type Schema / Validate / Execute
                     |
                     v
Engine — packages/engine
  30 hàm toán học và thuật toán TTKM
~~~

Platform dùng local SDK package: đọc Catalog thật tại runtime và gọi SDK.execute; không gọi thẳng engine, không tạo server SDK phụ, không mở database Engine. Platform chạy độc lập trên loopback, cổng mặc định 6980. Mọi công thức tính toán vẫn ở Engine.
