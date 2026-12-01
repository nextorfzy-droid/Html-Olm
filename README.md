# AUTO OLM — Free polished edition

## Triển khai giao diện online miễn phí (Netlify)
1. Giải nén ZIP.
2. Đưa toàn bộ thư mục vào một GitHub repository.
3. Netlify → Add new site → Import from Git.
4. Giữ cấu hình trong `netlify.toml`: Publish directory `public`, Functions `netlify/functions`.
5. Deploy. Giao diện sẽ chạy online; các chức năng API vẫn ở trạng thái chưa cấu hình cho đến khi có API OLM chính thức tương thích.

## Cấu trúc
- `public/index.html`: một trang, đúng 3 tab ngang: Hướng dẫn / Tự động làm bài / Lấy đáp án.
- `public/assets/video.mp4`: video gốc, tự phát không tiếng, lặp, không có điều khiển và không nhận thao tác chạm.
- Tab Tự động làm bài có thêm trình đọc Response JSON của `list-courseware-of-student`: dán JSON từ Rest API Inspector để xem tên bài, môn, khóa học, lớp, trạng thái và liên kết OLM. Trình đọc bỏ qua danh sách thành viên và các định danh cá nhân.
- Có chế độ xem JSON cục bộ không cần đăng nhập vào backend; chức năng đăng nhập/backend cũ vẫn giữ nguyên và chỉ hoạt động khi được cấu hình, xác minh.
- `public/assets/css` và `public/assets/js`: tài nguyên giao diện.
- `netlify/functions`: các hàm backend hiện có.
- `netlify.toml`: định tuyến Netlify.

## Lưu ý bảo mật và API
- Không có cookie tài khoản thật trong ZIP tải lên; không tự trích xuất cookie từ trình duyệt.
- Không có API OLM chính thức/tài liệu API tương thích trong các tệp đầu vào. Không thể cam kết đăng nhập hoặc tải bài chạy được chỉ bằng đóng gói.
- Backend hiện mặc định kết nối `https://olm.vn`; có thể khai báo `OLM_LOGIN_URL=https://olm.vn/login` trong Netlify → Site configuration → Environment variables. Cấu hình cũ `OLM_PANEL_BASE_URL` vẫn được hỗ trợ. Chỉ chấp nhận HTTPS trên tên miền `olm.vn` hoặc subdomain của OLM. Không gửi mật khẩu/cookie đến máy chủ bên thứ ba.
- Backend sử dụng luồng đăng nhập form/CSRF qua `/login` và kiểm tra phiên qua `/panel`. OLM có thể thay đổi cơ chế xác thực; vì vậy việc hết lỗi biến môi trường không đảm bảo đăng nhập thành công nếu luồng hiện tại không còn tương thích.
- Các endpoint tự động lấy đáp án riêng tư và tự động nộp bài bị vô hiệu hóa. Tab Lấy đáp án là khu vực ghi chú học tập, không scrape nội dung riêng tư.
- Việc xóa tên đăng nhập khỏi mã giao diện không xóa tài khoản OLM thật. Tài khoản thật chỉ có thể được quản lý qua OLM.

## Chi phí
Netlify có gói miễn phí với giới hạn sử dụng. “Miễn phí” không có nghĩa là không giới hạn và không bao gồm dịch vụ API trả phí bên ngoài.


## Cập nhật đăng nhập
- Backend ưu tiên `OLM_LOGIN_URL`; cấu hình cũ `OLM_PANEL_BASE_URL` vẫn hoạt động.
- Nếu không khai báo biến, backend dùng `https://olm.vn` làm máy chủ mặc định.
- Nếu triển khai trên Netlify, có thể thêm `OLM_LOGIN_URL` trong Site configuration → Environment variables rồi deploy lại.
- Chỉ nhập mật khẩu trên website đã xác minh đúng tên miền của bạn. Bản sửa này không thể xác nhận thay cho OLM rằng endpoint đăng nhập/CSRF hiện tại còn tương thích.
