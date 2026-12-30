NOTE("1",String.raw`
<p class="src">Dự án chưa có slide Bài 1 – phần này tổng hợp theo đề cương học phần và kiến thức nền.</p>
<h3>1. NLP là gì</h3>
<ul>
<li>Lĩnh vực giúp máy tính <b>hiểu, phân tích và sinh</b> ngôn ngữ tự nhiên; giao thoa KHMT – AI – ngôn ngữ học.</li>
<li>Các mức phân tích: <b>hình thái</b> (morphology) → <b>cú pháp</b> (syntax) → <b>ngữ nghĩa</b> (semantics) → <b>ngữ dụng</b> (pragmatics).</li>
<li>Khó khăn cốt lõi: <b>nhập nhằng</b> (từ vựng, cú pháp – "I saw the man with the telescope"), đa dạng, phụ thuộc ngữ cảnh, dữ liệu thưa (định luật Zipf $f \propto 1/r$).</li>
<li>Lịch sử: luật (ELIZA 1966) → thống kê (HMM, CRF, SMT) → neural (word2vec 2013, seq2seq 2014) → tiền huấn luyện (BERT, GPT 2018) → LLM.</li>
</ul>
<h3>2. Ứng dụng (theo đề cương)</h3>
<table><tr><th>Bài toán</th><th>Dạng</th></tr>
<tr><td>Kiểm tra chính tả</td><td>Mô hình ngôn ngữ + khoảng cách chỉnh sửa</td></tr>
<tr><td>Phát hiện đạo văn</td><td>Độ tương tự văn bản (Bài 3)</td></tr>
<tr><td>Phân tích cảm xúc, phân lớp, lọc spam</td><td>Phân lớp văn bản (Bài 2)</td></tr>
<tr><td>Nhận dạng thực thể (NER)</td><td>Gán nhãn chuỗi (Bài 4)</td></tr>
<tr><td>Dịch máy, tóm tắt</td><td>Seq2seq (Bài 5, 6)</td></tr>
<tr><td>Hỏi đáp</td><td>Encoder-only trích xuất (6.2), LLM + RAG (7, 8)</td></tr></table>
<h3>3. Quy trình xây dựng ứng dụng NLP</h3>
<p>Thu thập dữ liệu → Tiền xử lý → Biểu diễn / trích chọn đặc trưng → Huấn luyện mô hình → Đánh giá → Triển khai (lặp lại).</p>
<ul>
<li><b>Tiền xử lý:</b> làm sạch (regex: HTML, URL, email), chuẩn hóa (chữ thường, Unicode, dấu tiếng Việt), tách từ (tokenization), bỏ stopwords, stemming (cắt hậu tố theo luật) / lemmatization (dạng gốc theo từ điển + từ loại).</li>
<li>Tiếng Việt: khoảng trắng tách <b>âm tiết</b>, không tách từ ("học sinh") → cần bộ tách từ (VnCoreNLP, underthesea, pyvi).</li>
<li><b>Thư viện:</b> NLTK (đề cương 1.4.1), spaCy, Gensim, Hugging Face Transformers, scikit-learn.</li>
</ul>
<h3>4. Thực hành: regex và spaCy</h3>
<table><tr><th>Mẫu</th><th>Ý nghĩa</th></tr>
<tr><td><code>\d{9}</code></td><td>Đúng 9 chữ số liên tiếp</td></tr>
<tr><td><code>(?:\+84|0)</code></td><td>+84 hoặc 0, nhóm không bắt giữ (findall trả về cả chuỗi khớp)</td></tr>
<tr><td><code>(?&lt;!\d)</code>, <code>(?!\d)</code></td><td>Ngay trước / ngay sau không phải chữ số; chỉ kiểm tra, không tiêu thụ ký tự</td></tr>
<tr><td><code>\.[A-Za-z]{2,}</code></td><td>Đuôi tên miền, nên "abc@demo" không phải email hợp lệ</td></tr></table>
<ul><li>Thay số điện thoại, email bằng token chung (<code>&lt;PHONE&gt;</code>, <code>&lt;EMAIL&gt;</code>): giảm từ vựng mà vẫn giữ tín hiệu. Thay theo vị trí thì đi <b>từ cuối về đầu</b> để chỉ số không bị lệch.</li>
<li>spaCy <code>Matcher</code> khớp theo token, có sẵn thuộc tính <code>LIKE_EMAIL</code>, <code>LIKE_URL</code>.</li>
<li>NLTK: <code>lemmatize('better')</code> → better (mặc định coi là danh từ); thêm <code>pos='a'</code> → good.</li></ul>
<h3>5. Đánh giá phân lớp</h3>
$$P=\frac{TP}{TP+FP},\qquad R=\frac{TP}{TP+FN}$$
$$F_1=\frac{2PR}{P+R}$$
<ul><li>Dữ liệu mất cân bằng → accuracy gây hiểu lầm; dùng F1, macro-F1 (trung bình đều các lớp).</li>
<li>Chia train / dev / test; dev để chọn siêu tham số, test chỉ dùng đánh giá cuối.</li></ul>
<h3>6. Thông tin học phần</h3>
<ul><li>3 tín chỉ, tiên quyết: Học máy, Học sâu. 8 bài: NLP & ứng dụng; đặc trưng & NB; biểu diễn từ; RNN; seq2seq & attention; encoder-only; LLM; RAG.</li>
<li>Điểm: $DHP = 0{,}1A_1 + 0{,}3A_2 + 0{,}6A_3$ — A2: trắc nghiệm sau Bài 7; A3: trắc nghiệm + vấn đáp bài tập lớn.</li></ul>
`);
