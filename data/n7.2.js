NOTE("7.2",String.raw`
<h3>1. Ba họ Transformer và MoE</h3>
<ul><li>Encoder–decoder (T5): văn bản → văn bản. Encoder-only (BERT): hiểu văn bản. <b>Decoder-only</b> (GPT, Llama): sinh văn bản, là dạng chủ đạo của LLM hiện nay.</li>
<li><b>Sparse MoE</b>: thay FFN bằng nhiều expert; router chọn top-k expert <b>cho từng token</b>, đầu ra là tổng có trọng số:</li></ul>
$$\hat y=\sum_{i\in\mathcal I_k}G(x)_i\,E_i(x)$$
<ul><li>"80B total, 3B active": tính toán theo 3B, nhưng vẫn phải lưu đủ 80B.</li>
<li><b>Shared expert</b> xử lý mọi token; <b>routed expert</b> do router chọn. <b>LatentMoE</b>: chiếu xuống không gian nén, expert tính ở đó rồi chiếu ngược lên.</li></ul>
<h3>2. Các cơ chế attention</h3>
<table><tr><th>Cơ chế</th><th>Ý tưởng</th><th>Bộ nhớ quá khứ</th></tr>
<tr><td>MHA</td><td>Mỗi head query có K/V riêng</td><td>Lớn nhất, tăng theo N</td></tr>
<tr><td>GQA</td><td>H head query chia thành G nhóm dùng chung K/V</td><td>Nhỏ hơn H/G lần</td></tr>
<tr><td>MQA</td><td>Mọi head query dùng chung 1 head K/V</td><td>Nhỏ hơn H lần, dễ giảm chất lượng</td></tr>
<tr><td>MLA</td><td>Cache một latent nén, khôi phục K/V khi tính</td><td>Rất nhỏ, chất lượng gần MHA</td></tr>
<tr><td>SWA</td><td>Chỉ nhìn w token gần nhất, chi phí O(N·w)</td><td>Bị chặn bởi w</td></tr>
<tr><td>Linear attention</td><td>Nén quá khứ vào trạng thái S, chi phí O(N)</td><td>Cố định, không cần KV cache</td></tr></table>
<h3>3. Từ linear attention tới Gated DeltaNet</h3>
<ul><li><b>Linear attention</b>: $S_t=S_{t-1}+k_tv_t^\top$. Chỉ ghi thêm, không sửa được.</li>
<li><b>+ Delta rule</b>: xóa giá trị cũ của key rồi mới ghi, $S_t=(I-\beta_tk_tk_t^\top)S_{t-1}+\beta_tk_tv_t^\top$.</li>
<li><b>+ Forget gate</b> $\alpha_t$ nhân vào trạng thái cũ: chủ động quên. Đọc bằng $o_t=S_t^\top q_t$. KDA dùng gate riêng theo kênh.</li>
<li>Mô hình <b>lai 3:1</b> (Qwen3-Next): 3 tầng linear + 1 tầng full attention để truy hồi chính xác.</li></ul>
<h3>4. MTP và đa phương thức</h3>
<ul><li><b>MTP</b>: mô hình chính dự đoán token t+1, module phụ thứ nhất dự đoán t+2… Tín hiệu huấn luyện dày hơn, khi suy luận dùng làm token nháp.</li>
<li><b>Encoder-free</b>: chiếu patch ảnh/âm thanh thô gần như trực tiếp vào không gian embedding, bỏ encoder riêng.</li></ul>
<h3>5. Prefill, decode và KV cache</h3>
<table><tr><th></th><th>Prefill</th><th>Decode</th></tr>
<tr><td>Xử lý</td><td>Cả prompt song song</td><td>Từng token</td></tr>
<tr><td>Nút thắt</td><td>Tính toán</td><td>Băng thông bộ nhớ</td></tr>
<tr><td>Người dùng thấy</td><td>Thời gian chờ token đầu</td><td>Tốc độ hiện chữ</td></tr></table>
<ul><li>Roofline: hiệu năng = min(đỉnh tính toán, AI × băng thông), với AI = FLOPs / byte đọc. Decode có AI ≈ 1.</li></ul>
$$\text{KV mỗi token}=2\times L\times H_{kv}\times d_{head}\times \text{số byte}$$
<ul><li>Llama-3 70B, FP16: $2\cdot80\cdot8\cdot128\cdot2\approx327$ KB/token; 32K token ≈ 10,5 GB. Cache tăng <b>tuyến tính</b> theo độ dài ngữ cảnh.</li></ul>
<h3>6. Bốn tầng tối ưu suy luận</h3>
<table><tr><th>Tầng</th><th>Kỹ thuật</th><th>Điểm chính</th></tr>
<tr><td>Kiến trúc</td><td>GQA, MLA, SWA</td><td>Giảm KV cache từ thiết kế</td></tr>
<tr><td>Kernel</td><td>FlashAttention</td><td>Chia khối trong SRAM, online softmax, kết quả <b>chính xác</b></td></tr>
<tr><td rowspan="3">KV cache</td><td>Lượng tử hóa</td><td>INT8: 2×, INT4: 4×. KIVI: key theo kênh, value theo token</td></tr>
<tr><td>H2O</td><td>Giữ token có attention tích lũy cao và attention sink</td></tr>
<tr><td>Prefix caching</td><td>Dùng lại K/V của phần đầu <b>giống hệt</b>; đặt phần cố định lên trước</td></tr>
<tr><td rowspan="3">Phục vụ</td><td>Speculative decoding</td><td>Nháp K token → kiểm tra một lượt → chấp nhận/bác; phân phối không đổi</td></tr>
<tr><td>PagedAttention</td><td>Cấp phát KV theo block như bộ nhớ ảo, gần như hết lãng phí</td></tr>
<tr><td>Continuous batching</td><td>Chèn yêu cầu ngay khi có chỗ; chunked prefill trộn prefill với decode</td></tr></table>
<ul><li>Điểm khởi đầu tốt: <b>GQA + FlashAttention + PagedAttention</b>.</li>
<li><span class="ext">Mở rộng</span> Số token trung bình mỗi vòng speculative (xác suất chấp nhận $\alpha$, độc lập): $\dfrac{1-\alpha^{K+1}}{1-\alpha}$. Với $K=8,\ \alpha=0{,}75$ được khoảng 3,7.</li></ul>
<h3>7. Scaling laws</h3>
<ul><li><b>Kaplan (2020)</b>: loss theo luật lũy thừa của N, D, C (thẳng trên thang log–log), ví dụ $L\propto N^{-0{,}076}$.</li>
<li><b>Chinchilla (2022)</b>: tối ưu compute khi $D\approx20N$. Với $C\approx6ND$ thì $N\propto\sqrt C$. Chinchilla 70B vượt Gopher 280B.</li>
<li><b>Sau Chinchilla</b>: huấn luyện vượt xa 20:1 (Llama 3 8B ≈ 1.875:1) vì mô hình nhỏ rẻ hơn khi phục vụ.</li>
<li><b>MoE</b>: thêm biến granularity (nhiều expert nhỏ hơn). Dense cần khoảng 20–40× FLOPs để đạt cùng loss, khoảng cách rộng dần theo quy mô.</li>
<li><b>Test-time scaling</b>: tuần tự (nghĩ dài hơn, tự sửa), song song (bỏ phiếu, best-of-N), tìm kiếm (verifier/PRM). Lợi nhất với câu dễ và khối lượng suy luận nhỏ; câu khó thường vẫn cần pretraining.</li></ul>
`);
