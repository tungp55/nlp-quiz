NOTE("3",String.raw`
<h3>1. Bài toán phát hiện đạo văn</h3>
<ul><li>Đầu vào: văn bản cần kiểm tra + tập văn bản → <b>độ tương tự</b>. Ví dụ hệ thống DoIT (UET).</li>
<li>Bài toán khó của <b>thu hồi thông tin</b>; bài toán con: tương đồng mức câu. Thách thức: văn bản dài, đa dạng cấu trúc/từ vựng, cần cả <b>ngữ nghĩa</b> và <b>cú pháp</b>.</li></ul>
$$\cos(\mathbf a,\mathbf b)=\frac{\mathbf a\cdot\mathbf b}{\lVert\mathbf a\rVert\,\lVert\mathbf b\rVert}$$
<h3>2. Nhắc lại cách biểu diễn</h3>
<ul><li>BoW, ma trận đồng xuất hiện (cửa sổ trượt, ô $(i,j)$ = số lần từ hàng đồng xuất hiện với từ cột), TF-IDF.</li>
<li><b>One-hot</b>: số chiều = $|V|$, thưa, mọi cặp từ trực giao ⇒ không thể hiện tương đồng.</li></ul>
<h3>3. Word2Vec (Mikolov và cs., 2013)</h3>
<table><tr><th>CBOW</th><th>Skip-gram</th></tr>
<tr><td>Dự đoán <b>từ trung tâm</b> từ các từ ngữ cảnh</td><td>Dự đoán <b>các từ ngữ cảnh</b> từ từ trung tâm</td></tr></table>
<ul><li>CBOW lấy <b>trung bình</b> vector các từ ngữ cảnh làm lớp ẩn (không quan tâm thứ tự). $W^{(1)}$: $|V|\times N$, $W^{(2)}$: $N\times|V|$.</li>
<li>Duyệt corpus với cửa sổ trượt; lớp ra <b>softmax</b> trên từ vựng:</li></ul>
$$P(w_O\mid w_I)=\frac{\exp(\mathbf v'_{w_O}{}^{\top}\mathbf v_{w_I})}{\sum_{w=1}^{|V|}\exp(\mathbf v'_{w}{}^{\top}\mathbf v_{w_I})}$$
<ul><li>Sau huấn luyện, <b>mỗi hàng của ma trận $W^{(1)}$</b> là vector của một từ. Vector mã hóa quan hệ ngữ nghĩa: $\vec{king}-\vec{man}+\vec{woman}\approx\vec{queen}$.</li>
<li><span class="ext">Mở rộng</span> Softmax tốn $O(|V|)$ → negative sampling / hierarchical softmax.</li></ul>
<h3>4. GloVe – Global Vectors</h3>
<ul><li>Kết hợp <b>global context</b> (thống kê đồng xuất hiện toàn corpus, phân tích ma trận) và <b>local context</b> (cửa sổ trượt). Huấn luyện chỉ trên ma trận đồng xuất hiện.</li>
<li>Ký hiệu: $X_{ij}$ = số lần từ $j$ xuất hiện trong ngữ cảnh từ $i$; $X_i=\sum_k X_{ik}$; $P_{ij}=P(j\mid i)=X_{ij}/X_i$.</li>
<li>Ý tưởng tỉ lệ $P_{ik}/P_{jk}$ (ví dụ ice/steam): $k$=solid → lớn (8,9); $k$=gas → rất nhỏ (0,085); $k$=water/fashion → ≈ 1 (1,36 / 0,96).</li>
<li>$F(i,j,k)=P_{ik}/P_{jk}$ không dùng trực tiếp được (vector nhiều chiều vs vô hướng, 3 thành phần) → dùng hiệu vector, tích vô hướng, hàm $\exp$ (đồng hình), thêm 2 bias:</li></ul>
$$\mathbf w_i^{\top}\tilde{\mathbf w}_k+b_i+\tilde b_k=\log X_{ik}$$
<ul><li>Hàm chi phí có trọng số:</li></ul>
$$J=\sum_{i,j=1}^{|V|} f(X_{ij})\left(\mathbf w_i^{\top}\tilde{\mathbf w}_j+b_i+\tilde b_j-\log X_{ij}\right)^2$$
<p>Yêu cầu với $f$: $f(0)=0$ (bỏ qua cặp không đồng xuất hiện), không giảm, không quá lớn với cặp rất phổ biến. <span class="ext">Mở rộng</span> $f(x)=(x/x_{max})^{\alpha}$ nếu $x\lt x_{max}$, ngược lại 1 ($x_{max}=100,\ \alpha=3/4$).</p>
<ul><li><b>Ưu</b>: huấn luyện nhanh (chỉ phân tích ma trận), ổn định trên dữ liệu lớn, tốt cả với dữ liệu/vector nhỏ, dừng sớm được. <b>Nhược</b>: tốn bộ nhớ lưu $X$, nhạy với khởi tạo learning rate.</li></ul>
<h3>5. FastText (Facebook)</h3>
<ul><li>Mở rộng word2vec (kiểu <b>skip-gram</b>) với <b>n-gram ký tự</b> (sub-word): "difference" ← di, dif, diff, …; vector từ = <b>tổng</b> vector các n-gram.</li>
<li>Biểu diễn tiền tố/hậu tố, <b>từ hiếm</b>, suy ra vector cho <b>từ mới</b> (dioxide). Nhược: tốn bộ nhớ (lưu theo ký tự).</li></ul>
<h3>6. ELMo – Embeddings from Language Models</h3>
<ul><li>Kiến trúc: <b>char-CNN</b> tạo raw word vector → <b>2 tầng biLM</b> (LSTM xuôi + ngược) → vector tầng giữa.</li>
<li>Biểu diễn cuối = <b>tổ hợp có trọng số</b> của vector ban đầu và 2 tầng biLM:</li></ul>
$$\text{ELMo}_k=\gamma\sum_{j=0}^{L}s_j\,\mathbf h_{k,j}$$
<ul><li><b>Ưu</b>: biểu diễn <b>theo ngữ cảnh</b> (cùng từ "read" khác vector), tốt hơn word2vec/GloVe, xử lý tốt từ hiếm (ký tự). <b>Nhược</b>: tốn bộ nhớ.</li></ul>
<h3>7. So sánh nhanh</h3>
<table><tr><th>Mô hình</th><th>Cơ chế</th><th>Ngữ cảnh</th><th>OOV / từ hiếm</th></tr>
<tr><td>Word2Vec</td><td>Dự đoán (CBOW/SG)</td><td>Tĩnh</td><td>Không</td></tr>
<tr><td>GloVe</td><td>Phân tích ma trận đồng xuất hiện</td><td>Tĩnh</td><td>Không</td></tr>
<tr><td>FastText</td><td>Skip-gram + n-gram ký tự</td><td>Tĩnh</td><td>Có</td></tr>
<tr><td>ELMo</td><td>char-CNN + biLSTM LM</td><td>Động</td><td>Có</td></tr></table>
<h3>8. Lưu ý khi dùng</h3>
<ul><li>Vector gần nhau nghĩa là <b>dùng trong ngữ cảnh giống nhau</b>, không chắc đồng nghĩa ("tốt" và "xấu" cũng gần nhau).</li>
<li>Phát hiện đạo văn: TF-IDF, Jaccard bắt được chép nguyên văn; embedding bắt được thay từ đồng nghĩa. Nên so theo câu/đoạn. Tăng ngưỡng cosine → ít báo nhầm, bỏ sót nhiều hơn.</li></ul>
<h3>9. Xây dựng mô hình</h3>
<p>Thu thập dữ liệu lớn (Wikipedia) → chọn mô hình phù hợp → huấn luyện (thường cần GPU) → áp dụng (vd. vector câu = trung bình vector từ → cosine để phát hiện đạo văn).</p>
`);
