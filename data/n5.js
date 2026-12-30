NOTE("5",String.raw`
<h3>1. Dịch máy & NMT</h3>
<ul><li>MT: câu $x$ (ngôn ngữ nguồn) → câu $y$ (ngôn ngữ đích). NMT dùng một mạng nơ-ron, kiến trúc <b>seq2seq</b> gồm 2 RNN (Sutskever và cs., 2014).</li>
<li>Encoder tổng hợp <b>toàn bộ câu nguồn vào một vector</b>; decoder là mô hình ngôn ngữ có điều kiện; trạng thái decoder chỉ phụ thuộc trạng thái và đầu ra ở bước trước.</li></ul>
$$P(y\mid x)=\prod_{t=1}^{T}P(y_t\mid y_1,\dots,y_{t-1},x)$$
<h3>2. Huấn luyện</h3>
<ul><li>Tối ưu <b>đầu–cuối</b> như một hệ thống; decoder nhận từ đúng ở bước trước (teacher forcing). Loss = trung bình negative log-prob:</li></ul>
$$J=\frac{1}{T}\sum_{t=1}^{T}J_t,\qquad J_t=-\log P(y_t^{*}\mid y^{*}_{\lt t},x)$$
<ul><li>Khi test: đầu ra decoder bước $t$ làm đầu vào bước $t+1$.</li>
<li><span class="ext">Mở rộng</span> <b>Exposure bias</b>: huấn luyện thấy từ đúng, suy luận thấy từ tự sinh → lỗi tích lũy.</li></ul>
<h3>3. Giải mã</h3>
<ul><li><b>Greedy</b>: argmax từng bước – không quay lại sửa được (the poor → <i>are</i> thay vì <i>don't</i>).</li>
<li>Vét cạn: $O(V^T)$ – quá lớn.</li>
<li><b>Beam search</b>: giữ $k$ giả thuyết tốt nhất mỗi bước ($k$ = 5–10). Không đảm bảo tối ưu nhưng rẻ hơn vét cạn rất nhiều; tốn hơn greedy khoảng $k$ lần. $k=1$ chính là greedy. Điểm giả thuyết:</li></ul>
$$\text{score}(y_1,\dots,y_t)=\sum_{i=1}^{t}\log P(y_i\mid y_{\lt i},x)$$
<ul><li>Gặp &lt;END&gt;: giả thuyết hoàn thành, đặt sang bên, tiếp tục. Dừng khi đạt bước $T$ hoặc có $n$ giả thuyết hoàn thành.</li>
<li>Câu dài điểm thấp → <b>chuẩn hóa theo độ dài</b>:</li></ul>
$$\frac{1}{t}\sum_{i=1}^{t}\log P(y_i\mid y_{\lt i},x)$$
<h3>4. NMT vs SMT</h3>
<table><tr><th>Ưu điểm NMT</th><th>Nhược điểm NMT</th></tr>
<tr><td>Trôi chảy hơn, dùng ngữ cảnh và cụm từ tương tự tốt hơn; tối ưu đầu–cuối; ít công sức người, không trích đặc trưng; cùng phương pháp cho mọi cặp ngôn ngữ</td><td>Khó giải thích, khó gỡ lỗi; khó kiểm soát (không áp luật/hướng dẫn dịch); lo ngại an toàn</td></tr></table>
<p>Còn khó: OOV, lệch lĩnh vực, ngữ cảnh dài, cặp ít dữ liệu, common sense.</p>
<h3>5. BLEU</h3>
<ul><li>So sánh bản dịch máy với bản người dịch dựa trên precision <b>n-gram</b> (đến 3–4-gram) + <b>phạt câu quá ngắn</b>. Tốt nhưng không hoàn hảo: bản dịch tốt vẫn có thể BLEU thấp.</li></ul>
<p><span class="ext">Mở rộng</span></p>
$$\text{BLEU}=BP\cdot\exp\Big(\sum_{n=1}^{4}w_n\log p_n\Big)$$
$$BP=\begin{cases}1 & c>r\\ e^{1-r/c} & c\le r\end{cases}$$
<h3>6. Attention</h3>
<ul><li>Vấn đề <b>nút cổ chai</b>: một vector phải chứa mọi thông tin câu nguồn.</li>
<li>Ý tưởng: tại mỗi bước giải mã, <b>tập trung vào một phần</b> câu nguồn.</li></ul>
<p>Với trạng thái encoder $\mathbf h_1,\dots,\mathbf h_N$ và trạng thái decoder $\mathbf s_t$:</p>
<ol>
<li>Điểm attention (dot product): $$\mathbf e^t=[\mathbf s_t^{\top}\mathbf h_1,\dots,\mathbf s_t^{\top}\mathbf h_N]$$</li>
<li>Phân phối attention: $$\boldsymbol\alpha^t=\operatorname{softmax}(\mathbf e^t)$$</li>
<li>Đầu ra attention (tổng có trọng số): $$\mathbf a_t=\sum_{i=1}^{N}\alpha_i^t\,\mathbf h_i$$</li>
<li>Nối $[\mathbf a_t;\mathbf s_t]$ rồi tính đầu ra như seq2seq thường.</li></ol>
<ul><li>Lợi ích: cải thiện mạnh NMT, giải quyết nút cổ chai, giảm vanishing gradient (đường tắt), <b>diễn giải được</b> (alignment tự học).</li>
<li>Mỗi bước giải mã cần một điểm cho mỗi từ nguồn: tổng cộng $S\times T$ điểm.</li></ul>
<table><tr><th></th><th>Bahdanau</th><th>Luong</th></tr>
<tr><td>Hàm điểm</td><td>cộng tính: $\mathbf v^{\top}\tanh(W_1\mathbf h_i+W_2\mathbf s_{t-1})$</td><td>nhân: $\mathbf s_t^{\top}\mathbf h_i$ (dot), $\mathbf s_t^{\top}W\mathbf h_i$ (general)</td></tr>
<tr><td>Trạng thái decoder dùng để chấm</td><td>bước trước $\mathbf s_{t-1}$</td><td>hiện tại $\mathbf s_t$</td></tr>
<tr><td>Ngữ cảnh đi vào</td><td>đầu vào RNN để tính $\mathbf s_t$</td><td>sau RNN, kết hợp với $\mathbf s_t$</td></tr></table>
<p>Dot product cần $\mathbf s_t$ và $\mathbf h_i$ cùng số chiều.</p>
<h3>7. Seq2seq linh hoạt</h3>
<p>Tóm tắt (dài → ngắn), hội thoại (câu trước → câu sau), phân tích cú pháp, sinh mã (NL → Python).</p>
<h3>8. Thực hành dịch máy Anh–Việt</h3>
<ul><li>Quy trình: dữ liệu song ngữ (ví dụ PhoMT) → tokenize, từ vựng → huấn luyện seq2seq không attention / Bahdanau / Luong → chọn checkpoint theo <b>validation</b> → so sánh trên cùng tập test → demo.</li>
<li>Encoder BiGRU: nối hai chiều (256 + 256 = 512); lớp Linear + tanh đưa trạng thái cuối về kích thước của decoder.</li></ul>
<table><tr><th>Kỹ thuật</th><th>Tác dụng</th></tr>
<tr><td>Padding, gom câu gần độ dài</td><td>Ghép batch; gom câu để bớt PAD</td></tr>
<tr><td><code>pack_padded_sequence</code></td><td>RNN encoder bỏ qua PAD, trạng thái cuối đúng</td></tr>
<tr><td>Mask trước softmax</td><td>Attention không rơi vào PAD, trọng số từ thật vẫn có tổng bằng 1</td></tr>
<tr><td><code>ignore_index=PAD</code></td><td>Loss bỏ qua PAD ở câu đích</td></tr>
<tr><td>Nhãn <code>trg[:, 1:]</code></td><td>Lệch một vị trí: đọc &lt;sos&gt;, đoán từ đầu tiên</td></tr>
<tr><td>Teacher forcing 0,5</td><td>Mỗi bước 50% dùng từ đúng, 50% dùng từ tự dự đoán</td></tr></table>
<ul><li>Đánh giá: perplexity $=e^{\text{loss}}$, BLEU, chrF. Chỉ so loss giữa các mô hình khi đo cùng tỉ lệ teacher forcing.</li>
<li>Bản đồ attention: hàng là từ đích, cột là từ nguồn, mỗi hàng có tổng bằng 1.</li></ul>
`);
