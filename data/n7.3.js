NOTE("7.3",String.raw`
<h3>1. Vòng đời LLM và chọn hướng giải quyết</h3>
<table><tr><th>Giai đoạn</th><th>Dữ liệu</th><th>Học được gì</th></tr>
<tr><td>Pre-training</td><td>Hàng nghìn tỷ token (web, sách, mã nguồn)</td><td>Tri thức, ngôn ngữ → <b>base model</b> (chỉ biết viết tiếp)</td></tr>
<tr><td>SFT</td><td>Cặp prompt–response</td><td>Trả lời theo chỉ dẫn, định dạng → instruct model</td></tr>
<tr><td>Alignment (RLHF, DPO)</td><td>Bộ ba prompt, chosen, rejected</td><td>Hữu ích, trung thực, an toàn (HHH)</td></tr></table>
<ul><li><b>PEFT/LoRA</b> không phải mục tiêu học mà là <b>cách cập nhật tham số</b>; dùng được cho cả SFT và DPO.</li>
<li>Thử <b>prompt</b> trước → thiếu kiến thức, dữ liệu hay đổi, cần trích dẫn: <b>RAG</b> → cần đổi hành vi, định dạng, văn phong: <b>fine-tuning</b>. Có thể kết hợp.</li></ul>
<h3>2. Dữ liệu pre-training</h3>
<ul><li>Quy trình: crawl → lọc chất lượng → loại trùng → lọc an toàn, thông tin cá nhân → tokenize → tập nhị phân.</li>
<li><b>Lọc</b>: luật (độ dài từ, tỷ lệ ký tự đặc biệt, lặp n-gram); mô hình (fastText, <b>perplexity cao thì loại</b> – ngưỡng quá chặt dễ loại nhầm văn bản hiếm).</li>
<li><b>Loại trùng</b> để giảm học thuộc, overfit, phí tính toán. Trùng y hệt: SHA-256. Gần giống: <b>MinHash + LSH</b>, không phải so $O(N^2)$ cặp.</li></ul>
$$J(A,B)=\frac{|A\cap B|}{|A\cup B|}$$
<ul><li>Subword (BPE, WordPiece, Unigram): cân bằng cỡ từ vựng và độ dài chuỗi, xử lý được từ lạ.</li></ul>
<h3>3. Causal LM và perplexity</h3>
$$\mathcal L_{CLM}=-\frac1T\sum_{t=1}^{T}\log P(x_t\mid x_{&lt;t}),\qquad PPL=e^{\mathcal L_{nat}}=2^{\mathcal L_{bit}}$$
<ul><li>PPL = 10: phân vân như chọn đều giữa 10 token. Mô hình đoán đều trên từ vựng $V$: loss $=\ln V$, PPL $=V$.</li>
<li>Không so PPL theo token giữa hai tokenizer khác nhau. Loss vọt lên: nghi batch lỗi hoặc learning rate.</li>
<li><b>Causal mask</b> chặn nhìn token tương lai; bỏ mask thì mô hình chỉ chép đáp án.</li></ul>
<h3>4. SFT</h3>
$$\mathcal L_{SFT}=-\sum_{t=1}^{|y|}\log P(y_t\mid x,\,y_{&lt;t})$$
<ul><li><b>Loss masking</b>: labels = -100 cho prompt. Mô hình vẫn <b>đọc</b> prompt (attention), chỉ không bị chấm. Trung bình chỉ tính trên token trả lời.</li>
<li><b>Chat template</b> (ChatML: &lt;|im_start|&gt;role … &lt;|im_end|&gt;) phải giống hệt giữa huấn luyện và suy luận; lệch thì trả lời kém hoặc không dừng.</li>
<li><b>LIMA</b>: 1.000 mẫu tốt, đa dạng hơn nhiều mẫu nhiễu. Dữ liệu tổng hợp: Self-Instruct; Evol-Instruct (in-depth: khó hơn; in-breadth: chủ đề mới).</li>
<li><b>Bài thực hành</b> (Qwen2.5-1.5B, QLoRA, TRL): mỗi lượt assistant thành một mẫu prompt–completion (12 trace → 24 mẫu); kết quả tool nằm trong phần bị mask; batch 1 × tích lũy 8 = batch hiệu dụng 8. Train loss giảm mà hold-out loss tăng là overfitting.</li></ul>
<h3>5. LoRA</h3>
$$h=W_0x+\frac{\alpha}{r}BAx,\quad B\in\mathbb R^{d\times r},\ A\in\mathbb R^{r\times k},\qquad \#\text{tham số}=r(d+k)$$
<ul><li>Ví dụ $4096\times4096$, $r=16$: 131.072 tham số ≈ 0,78%. Khởi tạo $B=0$ nên lúc đầu $\Delta W=0$.</li>
<li>Hệ số $\alpha/r$: tăng $r$ mà giữ $\alpha$ thì hệ số giảm. Nên gắn vào mọi tầng tuyến tính (attention + MLP).</li>
<li><b>Merge</b> $W=W_0+\frac{\alpha}{r}BA$: không còn chi phí thêm khi suy luận. Phục vụ nhiều adapter thì <b>không merge</b>.</li>
<li>Chống quên: trộn 10–20% dữ liệu chung, LR và rank thấp, dừng sớm theo cả tập chuyên ngành lẫn tổng quát.</li></ul>
<h3>6. QLoRA</h3>
<ul><li>Base <b>4-bit NF4 đóng băng</b> + adapter 16-bit. NF4: các mức theo phân vị của phân phối chuẩn, hợp với trọng số mạng.</li>
<li>Trọng số được giải nén về compute dtype khi nhân, nên tiết kiệm bộ nhớ chứ không nhất thiết nhanh hơn LoRA.</li>
<li><b>Double quantization</b>: 0,5 → 0,127 bit/tham số (65B tiết kiệm ≈ 3 GB). <b>Paged optimizer</b>: chuyển tạm trạng thái sang RAM CPU, tránh OOM.</li></ul>
<h3>7. Bộ nhớ và độ chính xác số</h3>
<table><tr><th>Mô hình 8B (theo slide)</th><th>Full FT, FP16</th><th>LoRA, FP16</th><th>QLoRA, NF4</th></tr>
<tr><td>Trọng số</td><td>16 GB</td><td>16 GB</td><td>4,5 GB</td></tr>
<tr><td>Gradient + AdamW</td><td>16 + 32 GB</td><td>≈ 0,3 GB</td><td>≈ 0,3 GB</td></tr>
<tr><td>Tổng</td><td>≈ 80 GB</td><td>≈ 24 GB</td><td>≈ 9 GB</td></tr></table>
<ul><li>Cột Full FT giả định AdamW lưu ở FP16 (4 byte/tham số). Mixed precision chuẩn: 2 (FP16) + 4 (bản chính FP32) + 4 (gradient FP32) + 8 (m, v) = <b>18 byte/tham số</b> → 8B ≈ 144 GB, chưa kể activation.</li>
<li>Activation tăng theo batch size và độ dài chuỗi.</li></ul>
<table><tr><th></th><th>Bit mũ</th><th>Bit định trị</th><th>Đặc điểm</th></tr>
<tr><td>FP32</td><td>8</td><td>23</td><td>Bản chính, optimizer</td></tr>
<tr><td>FP16</td><td>5</td><td>10</td><td>Dải hẹp, cần loss scaling</td></tr>
<tr><td>BF16</td><td>8</td><td>7</td><td>Dải như FP32, kém chính xác hơn FP16</td></tr></table>
<ul><li><b>Gradient checkpointing</b>: tính lại activation để giảm VRAM. <b>FlashAttention</b>: kết quả chính xác, bộ nhớ tuyến tính, số phép tính vẫn $O(N^2)$.</li></ul>
<h3>8. Huấn luyện phân tán</h3>
<table><tr><th>Cách</th><th>Chia gì</th><th>Lưu ý</th></tr>
<tr><td>DDP</td><td>Dữ liệu; mỗi GPU một bản mô hình</td><td>Mô hình phải vừa một GPU</td></tr>
<tr><td>FSDP</td><td>Dữ liệu + mảnh trọng số, gradient, optimizer</td><td>All-gather khi tính, thêm truyền thông</td></tr>
<tr><td>Tensor parallel</td><td>Phép nhân trong một tầng</td><td>Cần liên kết rất nhanh (NVLink)</td></tr>
<tr><td>Pipeline parallel</td><td>Nhóm tầng</td><td>Có bubble; giảm bằng micro-batch</td></tr></table>
<h3>9. Alignment</h3>
<ul><li><b>RLHF</b>: SFT → reward model học từ so sánh, $P(A\succ B)=\sigma(r_A-r_B)$ → PPO tối ưu điểm, <b>phạt KL</b> để không lệch xa mô hình SFT.</li>
<li>PPO cần 4 mô hình: actor, critic (được học); reward, reference (đóng băng). <b>Reward hacking</b>: điểm tăng mà chất lượng thật giảm.</li>
<li><span class="ext">Mở rộng</span> <b>DPO</b>: học trực tiếp từ cặp sở thích, không cần reward model và vòng lặp RL, vẫn cần mô hình tham chiếu.</li></ul>
$$\mathcal L_{DPO}=-\log\sigma\left(\beta\log\frac{\pi_\theta(y_w\mid x)}{\pi_{ref}(y_w\mid x)}-\beta\log\frac{\pi_\theta(y_l\mid x)}{\pi_{ref}(y_l\mid x)}\right)$$
<h3>10. Đánh giá và lỗi thường gặp</h3>
<ul><li>MMLU (kiến thức), GSM8K/MATH (toán), HumanEval/MBPP (mã, pass@k = có ít nhất một trong k mẫu qua test). BLEU/ROUGE yếu với câu trả lời mở. LLM-as-a-Judge: chấm điểm hoặc so cặp, cần đảo thứ tự để giảm position bias.</li>
<li>Luôn so với mô hình gốc, trên cả tập chuyên ngành và tổng quát.</li></ul>
<table><tr><th>Lỗi</th><th>Cách sửa</th></tr>
<tr><td>Overfit trên dữ liệu ít, kém</td><td>Rank thấp, trộn dữ liệu, dừng sớm</td></tr>
<tr><td>Lệch chat template</td><td>Dùng cùng template khi huấn luyện và suy luận</td></tr>
<tr><td>Chỉ gắn LoRA vào q, v</td><td>Gắn vào mọi tầng tuyến tính</td></tr>
<tr><td>Quên mask prompt</td><td>labels = -100 cho token prompt</td></tr></table>
`);
