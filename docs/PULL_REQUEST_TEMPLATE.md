# 📋 Frontend & React Code Review Checklist

> **Nguyên tắc vàng:** Code chạy đúng trên máy dev mới chỉ là 50% chặng đường. 50% còn lại nằm ở khả năng bảo trì, xử lý tình huống biên và trải nghiệm thực tế của người dùng.

---

## 1. Kiến trúc & Tổ chức (Architecture & Structure)

- [ ] **Phân tách trách nhiệm (Separation of Concerns):** UI component chỉ lo hiển thị; logic gọi API, biến đổi dữ liệu được tách vào custom hooks (`useCategories`) hoặc services.
- [ ] **Cấu trúc thư mục & Import:** Import được sắp xếp gọn gàng (Thư viện ngoài ➔ Feature nội bộ ➔ Shared UI/Utils).
- [ ] **Tính nhất quán (Consistency):** Thống nhất quy ước đặt tên file và kiểu export (`named export` vs `default export`) xuyên suốt codebase.

## 2. Quản lý State & Type Safety

- [ ] **Loại bỏ trạng thái bất khả thi:** Dùng Discriminated Union (`status: 'closed' | 'create' | 'edit'`) thay cho nhiều biến boolean rời rạc (`isOpen`, `isEdit`).
- [ ] **An toàn kiểu dữ liệu lúc Runtime:** Không dùng ép kiểu mù (`as SomeType`) cho dữ liệu từ API hoặc external input. Sử dụng **Type Guard** (`isApiErrorResponse`) hoặc thư viện validation (Zod).
- [ ] **Cập nhật state an toàn:** Dùng functional update (`setPage((prev) => prev - 1)`) khi state mới phụ thuộc vào giá trị state cũ.

## 3. UX & Xử lý Trường hợp Biên (Edge Cases)

- [ ] **Dọn dẹp vòng đời dữ liệu:** Đã gọi `.reset()` cho các mutation/form state trước khi mở lại Modal/Dialog cho đối tượng mới (tránh hiển thị nhầm thông báo lỗi của thao tác cũ).
- [ ] **Chống thao tác trùng lặp (Double-submit):** Vô hiệu hóa nút bấm (`disabled={isPending}`) và chặn đóng Modal/Dialog khi API đang xử lý.
- [ ] **Biên độ phân trang & Dữ liệu rỗng:**
  - Tự động lùi trang nếu xóa item cuối cùng của trang hiện tại (`page > 1`).
  - Có giao diện rõ ràng cho trạng thái Loading, Empty State và Error State (kèm nút Retry).
- [ ] **Giữ trạng thái điều hướng:** Các bộ lọc hoặc phân trang quan trọng được đồng bộ lên URL query params (nếu cần giữ trạng thái khi F5).

## 4. Hiệu năng (Performance)

- [ ] **Dùng `useCallback` / `useMemo` có chủ đích:** Chỉ bọc khi hàm/biến được truyền xuống component con nặng đã bọc `React.memo` hoặc nằm trong dependency array của hook khác.
- [ ] **Mảng Dependencies chuẩn xác:** Không bỏ sót dependency gây lỗi _stale closure_, cũng không truyền cả object lớn (`[mutation]`) khi chỉ cần một hàm ổn định (`[mutation.reset]`).
- [ ] **Tránh khởi tạo lặp lại trong Render:** Các cấu hình tĩnh hoặc cấu trúc cột của bảng (`columns`) được bọc `useMemo` hoặc đưa ra ngoài component.

## 5. Clean Code & Accessibility (a11y)

- [ ] **Tránh lặp logic (DRY):** Các thao tác lặp lại ở nhiều nơi (như mở modal + reset lỗi) được gom thành hàm helper rõ nghĩa (`openCreateModal`, `openEditModal`).
- [ ] **Đặt tên rõ ràng, chính xác:** Không có tên biến/ID vô nghĩa hoặc gõ nhầm (`id: 'is'` ➔ `id: 'description'`), không thừa toán tử `?.` ở nơi TypeScript đã thu hẹp kiểu.
- [ ] **Hỗ trợ Accessibility:**
  - Các nút chỉ có icon đều có `aria-label` mô tả hành động cụ thể.
  - Các icon trang trí đều có `aria-hidden="true"`.
