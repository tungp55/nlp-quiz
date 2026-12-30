# NLP Ôn tập – Quiz & Flashcard

Câu hỏi trắc nghiệm (theo slide và bổ sung kiến thức) và phần tóm tắt kiến thức từng bài cho môn Xử lý ngôn ngữ tự nhiên.

- Chế độ: Quiz, Flashcard, Ôn câu sai, Bảng ôn, Tóm tắt. Công thức hiển thị bằng KaTeX 0.16.47 (js, css và font đặt sẵn trong repo; nâng cấp thì thay cả bộ).
- Lọc theo bài, độ khó, nguồn câu hỏi; chọn số câu mỗi lượt. Lượt đang làm dở được lưu lại.
- Mobile: vuốt trái/phải để sang câu tiếp sau khi trả lời; flashcard vuốt phải = đã thuộc, trái = chưa thuộc.
- PWA: cài ra màn hình chính, dùng offline. Tiến độ lưu trong trình duyệt của từng người.
- Dữ liệu: `data/q<bài>.js` (câu hỏi), `data/n<bài>.js` (tóm tắt). Giữ nguyên `id` khi sửa câu để không mất tiến độ người học.
- Cú pháp trong `q`, `a`, `w`, `e`: `$công thức$`, `$$công thức riêng dòng$$`, `` `code` ``, khối code ba dấu backtick, `\n` để xuống dòng. HTML luôn được escape.
- Giao diện: `css/app.css`, `js/app.js`. Thêm bài: thêm một dòng vào `js/lessons.js` và hai file dữ liệu.
- Khi cập nhật: chạy `node tools/check.js`, rồi đổi `VERSION` trong `sw.js`.
