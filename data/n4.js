NOTE("4",String.raw`
<h3>1. RNN</h3>
<ul><li>Trạng thái ẩn truyền qua các bước → phù hợp dữ liệu chuỗi:</li></ul>
$$\mathbf h_t=\tanh(W_{hh}\mathbf h_{t-1}+W_{xh}\mathbf x_t+\mathbf b)$$
<ul><li>Vấn đề: <b>phụ thuộc xa</b>, "quên thông tin cũ" do <b>vanishing gradient</b>:</li></ul>
$$\frac{\partial \mathbf h_t}{\partial \mathbf x_0}=\frac{\partial \mathbf h_t}{\partial \mathbf h_{t-1}}\cdot\frac{\partial \mathbf h_{t-1}}{\partial \mathbf h_{t-2}}\cdots\frac{\partial \mathbf h_0}{\partial \mathbf x_0}$$
<ul><li>Các thừa số có độ lớn &lt; 1 → tích tiến về 0 theo hàm mũ. Giải pháp: đổi hàm kích hoạt (giảm nhưng không hết, có thể ảnh hưởng hiệu năng) hoặc đổi kiến trúc: <b>LSTM, GRU</b>.</li>
<li>Trọng số dùng chung ở mọi bước nên số tham số không phụ thuộc độ dài chuỗi. Các bước phải tính tuần tự.</li>
<li><span class="ext">Mở rộng</span> Exploding gradient → gradient clipping; huấn luyện bằng BPTT.</li></ul>
<h3>2. LSTM</h3>
<ul><li>Ý tưởng: <b>đường truyền trực tiếp</b> (cell state $C_t$) từ quá khứ đến hiện tại. 3 cổng: <b>quên</b> $f$, <b>vào</b> $i$, <b>ra</b> $o$ – nơ-ron $\sigma$ (giá trị $[0,1]$), nhân từng phần tử ⊙ để lọc thông tin.</li></ul>
$$\begin{aligned}
f_t&=\sigma(W_f[\mathbf h_{t-1},\mathbf x_t]+b_f)\\
i_t&=\sigma(W_i[\mathbf h_{t-1},\mathbf x_t]+b_i)\\
\tilde C_t&=\tanh(W_C[\mathbf h_{t-1},\mathbf x_t]+b_C)\\
C_t&=f_t\odot C_{t-1}+i_t\odot\tilde C_t\\
o_t&=\sigma(W_o[\mathbf h_{t-1},\mathbf x_t]+b_o)\\
\mathbf h_t&=o_t\odot\tanh(C_t)
\end{aligned}$$
<ul><li>$i_t$ quyết định thành phần nào được cập nhật; $\tilde C_t$ cung cấp nội dung mới; $o_t$ quyết định phần nào của cell state sinh đầu ra.</li>
<li>Theo đường cell state, $\partial C_t/\partial C_{t-1}\approx f_t$: khi $f_t\approx 1$ gradient đi được xa. LSTM giảm chứ không xóa hẳn vanishing gradient.</li>
<li><span class="ext">Mở rộng</span> Số tham số LSTM: $4\,(h(h+d)+h)$ với $d$ là số chiều đầu vào, $h$ là số chiều trạng thái ẩn.</li></ul>
<h3>3. GRU</h3>
$$\begin{aligned}
z_t&=\sigma(W_z[\mathbf h_{t-1},\mathbf x_t]+b_z)\\
r_t&=\sigma(W_r[\mathbf h_{t-1},\mathbf x_t]+b_r)\\
\tilde{\mathbf h}_t&=\tanh(W[r_t\odot\mathbf h_{t-1},\mathbf x_t]+b)\\
\mathbf h_t&=(1-z_t)\odot\mathbf h_{t-1}+z_t\odot\tilde{\mathbf h}_t
\end{aligned}$$
<ul><li><b>Cổng cập nhật</b> $z_t$: gần 0 thì giữ trạng thái cũ, gần 1 thì thay bằng ứng viên. <b>Cổng reset</b> $r_t$: gần 0 thì bỏ qua trạng thái cũ khi tính ứng viên. (Một số tài liệu và PyTorch đổi vai trò $z_t$ và $1-z_t$.)</li></ul>
<table><tr><th></th><th>LSTM</th><th>GRU</th></tr>
<tr><td>Cổng</td><td>3: quên, vào, ra</td><td>2: cập nhật, reset</td></tr>
<tr><td>Bộ nhớ</td><td>$C_t$ riêng và $\mathbf h_t$</td><td>chỉ $\mathbf h_t$</td></tr>
<tr><td>Giữ cũ / ghi mới</td><td>$f_t$ và $i_t$ học độc lập</td><td>ràng buộc $1-z_t$ và $z_t$</td></tr>
<tr><td>Khối trọng số</td><td>4</td><td>3 (khoảng 3/4 số tham số)</td></tr></table>
<ul><li>Không bên nào luôn tốt hơn; GRU gọn hơn, nên thử cả hai trên tập validation.</li></ul>
<h3>4. Mô hình ngôn ngữ</h3>
$$P(W)=\prod_{i=1}^{n}P(w_i\mid w_1,\dots,w_{i-1})$$
<ul><li>Ứng dụng: dịch máy (P(high winds tonight) &gt; P(large winds tonight)), sửa lỗi (minutes vs minuets), nhận dạng giọng nói (I saw a van vs eyes awe of an), tóm tắt, hỏi đáp.</li>
<li>RNN/LSTM: tại mỗi bước, softmax dự đoán từ tiếp theo. Không dùng Bi-LSTM thông thường cho việc này vì chiều ngược đã nhìn thấy từ cần đoán.</li>
<li><span class="ext">Mở rộng</span> Perplexity $PP(W)=P(w_1\dots w_N)^{-1/N}$ – càng thấp càng tốt.</li></ul>
<h3>5. LSTM cho dịch máy (seq2seq)</h3>
<ul><li>Ước lượng $P(e\mid f)$: <b>encoder</b> RNN nén câu nguồn thành vector, <b>decoder</b> RNN là mô hình ngôn ngữ sinh câu đích có điều kiện.</li>
<li>Giải mã tham lam không quay lại được → <b>beam search</b> giữ $k$ bản dịch tốt nhất (k ≈ 5–10). Chi tiết ở Bài 5.</li></ul>
<h3>6. LSTM cho phân loại</h3>
<ul><li>LSTM một chiều: dùng đầu ra <b>từ cuối</b> $\mathbf h_n$ làm đặc trưng.</li>
<li>Bi-LSTM: kết hợp (Sum) đầu ra mọi từ → bộ phân lớp tuyến tính. Cũng có thể nối trạng thái cuối của hai chiều.</li>
<li>Batch có PAD: lấy trạng thái tại từ thật cuối cùng (hoặc dùng packed sequence), không lấy tại vị trí PAD.</li></ul>
<h3>7. Gán nhãn chuỗi</h3>
<ul><li>POS tagging ("John saw the saw…": saw/VBD vs saw/NN), trích chọn thông tin, <b>NER</b>, Semantic Role Labeling, gán nhãn chuỗi gen.</li>
<li>Bi-LSTM: vector mỗi token = <b>nối</b> trạng thái xuôi và ngược → phân lớp từng token. <span class="ext">Mở rộng</span> thêm CRF + Viterbi (Bi-LSTM-CRF).</li></ul>
<h3>8. NER</h3>
<ul><li>Mục tiêu: xác định tên và phân nhóm: <b>người, địa điểm, tổ chức</b>; mở rộng: ngày, email, độ đo, tên thuốc, gen…</li>
<li>Ứng dụng: dịch máy, hỏi đáp, truy vấn thông tin, tổng hợp giọng nói.</li>
<li>Khó khăn: nhiều dạng (John Smith, Mr Smith, John), nhập nhằng loại (May: người/tháng; Washington: người/địa điểm), nhập nhằng với từ thường, định dạng.</li>
<li>Học máy: thu thập dữ liệu, gán nhãn mỗi từ là lớp thực thể hoặc <b>O</b>, trích đặc trưng, huấn luyện. Lược đồ BIO: <i>John/B-PER Smith/I-PER lives/O in/O New/B-LOC York/I-LOC</i>.</li>
<li>Lược đồ <b>IO</b> không tách được hai thực thể cùng loại đứng liền nhau; <b>IOB</b> tách được nhờ nhãn B: <i>Sue/B-PER Mengqiu/B-PER Huang/I-PER</i>.</li>
<li><span class="ext">Mở rộng</span> Đánh giá bằng F1 mức thực thể: chỉ đúng khi khớp cả ranh giới và loại.</li></ul>
`);
