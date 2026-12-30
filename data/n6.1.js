NOTE("6.1",String.raw`
<h3>1. Attention (nhắc lại)</h3>
<ul><li><b>Cross-attention</b> (Bahdanau 2015): phần tử chuỗi này chú ý tới chuỗi khác. <b>Self-attention</b> (Cheng 2016, Vaswani 2017): chú ý tới chính chuỗi đó → biểu diễn nhạy ngữ cảnh.</li>
<li>Query (trạng thái decoder) – Key (trạng thái encoder) → trọng số → softmax → tổng có trọng số các Value. Ví dụ $a=[2.1,-0.1,0.3,-1.0]\Rightarrow\alpha\approx[0.76,0.08,0.13,0.03]$.</li></ul>
$$\operatorname{Attention}(Q,K,V)=\operatorname{softmax}\!\Big(\frac{QK^{\top}}{\sqrt{d_k}}\Big)V$$
<p><span class="ext">Mở rộng</span> Chia $\sqrt{d_k}$: tích vô hướng có phương sai $d_k$, tránh softmax bão hòa.</p>
<h3>2. Transformer – "Attention is All You Need" (2017)</h3>
<ul><li>Seq2seq <b>hoàn toàn dựa trên attention</b>, bỏ RNN; huấn luyện nhanh vì mọi vị trí tính song song bằng phép nhân ma trận. Khi <b>sinh</b> vẫn phải chạy từng token.</li>
<li>Hai loại: <b>Encoder–Decoder</b> (T5, mBART) và <b>Decoder-only</b> (GPT, LLaMa). (Encoder-only: BERT – 6.2.)</li>
<li>Khối encoder: Multi-Head Attention → Add &amp; Norm → Feed Forward → Add &amp; Norm (×N). Decoder: <b>Masked</b> MHA → (cross) MHA → FFN, đầu vào là câu đích dịch phải một vị trí (shifted right), cuối là Linear + Softmax.</li>
<li><b>Causal mask</b>: đặt điểm của token tương lai thành $-\infty$ <b>trước</b> softmax (đặt bằng 0 là sai vì $e^0=1$). Quên mask: loss thấp giả tạo, sinh văn bản kém.</li>
<li>Chỉ attention trộn thông tin giữa các vị trí; FFN, LayerNorm, residual xử lý từng vị trí riêng.</li>
<li>Đầu vào tách <b>subword</b> (the book _s were improv _ed), tra input embedding.</li></ul>
<h3>3. Multi-head attention</h3>
<ul><li>Trực giác: các phần khác nhau của câu giúp giải nhập nhằng theo cách khác nhau (cú pháp – ngữ cảnh gần; ngữ nghĩa – ngữ cảnh xa), ví dụ các nghĩa của "run".</li></ul>
$$\operatorname{MultiHead}(Q,K,V)=\operatorname{Concat}(\text{head}_1,\dots,\text{head}_h)\,W^{O}$$
$$\text{head}_i=\operatorname{Attention}(QW_i^{Q},\,KW_i^{K},\,VW_i^{V})$$
<p>Code: chiếu tuyến tính → <code>view(nbatches, -1, heads, d_k).transpose(1,2)</code> → attention → transpose, <code>view(nbatches, -1, h*d_k)</code> → $W_o$.</p>
<table><tr><th>Tensor (B câu, dài n, h head)</th><th>Kích thước</th></tr>
<tr><td>Q, K, V sau khi tách head</td><td>(B, h, n, d_k)</td></tr>
<tr><td>Điểm self-attention</td><td>(B, h, n, n)</td></tr>
<tr><td>Điểm cross-attention</td><td>(B, h, n đích, n nguồn)</td></tr></table>
<p>Với $d_k=d_{model}/h$, tăng số head không làm tăng số tham số.</p>
<h3>4. Positional encoding</h3>
<ul><li>Attention thuần không phân biệt thứ tự ("A big dog and a big cat": hai "big" giống hệt) → <b>cộng</b> embedding vị trí: $\mathbf w_{big}+\mathbf w_{pos2}$.</li>
<li><b>Sinusoidal</b> (Vaswani):</li></ul>
$$p_t^{(i)}=\begin{cases}\sin(\omega_k t), & i=2k\\ \cos(\omega_k t), & i=2k+1\end{cases},\qquad \omega_k=\frac{1}{10000^{2k/d}}$$
<ul><li><b>Learned</b> (BERT, GPT-2): linh hoạt, nhưng <b>không ngoại suy</b> được cho chuỗi dài hơn. Slide ghi nguồn Shaw 2018, thực ra bài đó đề xuất vị trí <b>tương đối</b>.</li>
<li><b>Absolute</b>: cộng vào đầu vào, hi vọng mô hình tự nắm vị trí tương đối; <b>Relative</b>: mã hóa tường minh vị trí tương đối.</li>
<li><b>RoPE</b> (Su 2021): tích vô hướng chỉ phụ thuộc vị trí tương đối (xoay query và key, không xoay value):</li></ul>
$$f_q(\mathbf x_m,m)\cdot f_k(\mathbf x_n,n)=g(\mathbf x_m,\mathbf x_n,m-n)$$
<h3>5. Chuẩn hóa & residual</h3>
<ul><li>Transformer nhiều tầng cũng gặp vanishing/exploding gradient như RNN.</li></ul>
$$\operatorname{LayerNorm}(\mathbf x)=\frac{\mathbf g}{\sigma(\mathbf x)}\odot(\mathbf x-\mu(\mathbf x))+\mathbf b$$
$$\mu=\frac1n\sum_i x_i,\qquad \sigma=\sqrt{\frac1n\sum_i(x_i-\mu)^2}$$
$$\operatorname{RMSNorm}(\mathbf x)=\frac{\mathbf x}{\operatorname{RMS}(\mathbf x)}\odot\mathbf g$$
$$\operatorname{RMS}(\mathbf x)=\sqrt{\frac1n\sum_i x_i^2}$$
<ul><li>RMSNorm (Zhang &amp; Sennrich 2019) bỏ trừ trung bình và bias.</li>
<li><b>Residual</b>: $\operatorname{Residual}(\mathbf x,f)=f(\mathbf x)+\mathbf x$ – chống vanishing gradient, $f$ chỉ học phần khác biệt.</li>
<li><b>Pre-LN</b> (norm trước sublayer) tốt hơn cho lan truyền gradient so với Post-LN: $\mathbf x+f(\operatorname{LN}(\mathbf x))$ so với $\operatorname{LN}(\mathbf x+f(\mathbf x))$.</li></ul>
<h3>6. Feed-forward</h3>
$$\operatorname{FFN}(\mathbf x)=f(\mathbf xW_1+\mathbf b_1)W_2+\mathbf b_2$$
<ul><li>Trích đặc trưng tổ hợp từ đầu ra attention. $f$: <b>ReLU</b> (Vaswani) $\max(0,x)$; <b>Swish/SiLU</b> (LLaMA) $x\odot\sigma(\beta x)$.</li></ul>
<h3>7. Thủ thuật tối ưu</h3>
<ul><li>SGD → Adam (momentum + chuẩn hóa theo độ lệch chuẩn) → Adam + lịch learning rate (warmup) → <b>AdamW</b> (weight decay đúng cách).</li></ul>
$$lr=d_{model}^{-0.5}\cdot\min\!\big(s^{-0.5},\ s\cdot w^{-1.5}\big)$$
<p>với $s$ = bước hiện tại, $w$ = số bước warmup. Tăng tuyến tính, đạt đỉnh tại $s=w$, rồi giảm theo $1/\sqrt{s}$.</p>
<ul><li>Huấn luyện độ chính xác thấp (fp16/bf16); theo dõi chuẩn gradient; hỏng thì quay về checkpoint, xáo dữ liệu, chạy tiếp.</li></ul>
<h3>8. Transformer gốc vs LLaMA</h3>
<table><tr><th></th><th>Vaswani et al.</th><th>LLaMA</th></tr>
<tr><td>Vị trí norm</td><td>Post</td><td>Pre</td></tr>
<tr><td>Loại norm</td><td>LayerNorm</td><td>RMSNorm</td></tr>
<tr><td>Phi tuyến</td><td>ReLU</td><td>SiLU</td></tr>
<tr><td>Mã hóa vị trí</td><td>Sinusoidal</td><td>RoPE</td></tr></table>
<p>"Transformer++" (≈ LLaMA) hiệu quả hơn khoảng 10 lần (Gu &amp; Dao 2023). <span class="ext">Mở rộng</span> Transformer-base: 6+6 tầng, $d_{model}=512$, 8 head, $d_k=64$, $d_{ff}=2048$; độ phức tạp self-attention $O(n^2 d)$. Tham số mỗi tầng (bỏ bias): attention $4d^2$, FFN $2\,d\,d_{ff}=8d^2$ khi $d_{ff}=4d$.</p>
`);
