NOTE("7.1",String.raw`
<h3>1. Bức tranh chung</h3>
<ul><li><b>AI ⊃ Machine Learning ⊃ Deep Learning ⊃ LLM</b>. GenAI là nhánh AI <b>tạo ra dữ liệu mới</b> (văn bản, ảnh, nhạc…).</li>
<li><b>Unimodal</b>: một loại dữ liệu. <b>Multimodal</b>: nhiều loại (văn bản, ảnh, âm thanh).</li></ul>
<table><tr><th>Khái niệm</th><th>Ý chính</th></tr>
<tr><td>AI agent</td><td>Quan sát, ra quyết định, dùng công cụ để đạt mục tiêu</td></tr>
<tr><td>Agentic AI</td><td>Nhiều agent chủ động lập kế hoạch và phối hợp</td></tr>
<tr><td>Physical AI</td><td>AI gắn trong hệ vật lý: robot, xe tự hành</td></tr></table>
<h3>2. Mô hình ngôn ngữ và LLM</h3>
<ul><li>Mô hình ngôn ngữ gán xác suất cho mọi chuỗi hữu hạn, theo quy tắc chuỗi:</li></ul>
$$P(w_1\dots w_n)=\prod_{t=1}^{n}P(w_t\mid w_1\dots w_{t-1}),\qquad P(w_n\mid w_1\dots w_{n-1})=\frac{P(w_1\dots w_n)}{P(w_1\dots w_{n-1})}$$
<ul><li><b>LLM</b>: hàng tỷ tham số trở lên, tiền huấn luyện trên dữ liệu khổng lồ, đa dụng qua prompt, cửa sổ ngữ cảnh lớn. Phần lớn là <b>decoder-only</b>.</li>
<li>Các bước xây dựng: kiến trúc + tokenizer → pre-training → SFT (làm theo chỉ dẫn) → preference alignment → đánh giá.</li>
<li>Không có mô hình tốt nhất cho mọi việc: thứ hạng đổi theo benchmark, nên đánh giá trên dữ liệu của bài toán thật.</li></ul>
<h3>3. LLM sinh câu trả lời thế nào</h3>
<p>Văn bản → <b>token ID</b> → embedding + thông tin vị trí → các tầng Transformer (masked self-attention) → hidden state ở <b>vị trí cuối</b> → lớp tuyến tính → softmax trên từ vựng → chọn token → nối vào đầu vào và lặp lại đến khi gặp điều kiện dừng.</p>
<h3>4. Tokenization</h3>
<table><tr><th></th><th>Word</th><th>Subword</th><th>Character</th></tr>
<tr><td>Từ vựng</td><td>Rất lớn</td><td>Vừa (20K–100K, có thể hơn)</td><td>Rất nhỏ</td></tr>
<tr><td>OOV</td><td>Hay gặp</td><td>Hiếm</td><td>Gần như không</td></tr>
<tr><td>Độ dài chuỗi</td><td>Ngắn</td><td>Vừa</td><td>Rất dài</td></tr></table>
<ul><li><b>BPE</b>: gộp cặp kề nhau <b>nhiều nhất</b>, <b>đếm lại</b> sau mỗi lần gộp. Ví dụ hug×10, pug×5, pun×12, bun×4, hugs×5: gộp ug (20) → un (16) → hug (15).</li>
<li><b>Byte-level BPE</b> (GPT-2 trở đi): bắt đầu từ 256 byte nên không cần &lt;unk&gt;. "é" = 2 byte, "☕" = 3 byte.</li>
<li><b>WordPiece</b> (BERT): chọn cặp gắn kết mạnh nhất, không chỉ nhiều nhất:</li></ul>
$$\text{score}(A,B)=\frac{P(AB)}{P(A)\,P(B)}$$
<ul><li><b>SentencePiece</b>: học từ văn bản thô, coi dấu cách là ký hiệu ▁; huấn luyện được BPE hoặc Unigram.</li></ul>
<h3>5. Giải mã (decoding)</h3>
<table><tr><th>Cách</th><th>Ý chính</th></tr>
<tr><td>Greedy</td><td>Luôn lấy token xác suất cao nhất; có thể bỏ lỡ chuỗi tốt hơn</td></tr>
<tr><td>Beam search</td><td>Giữ k nhánh. The dog has: 0,4 × 0,9 = 0,36 thắng The nice woman: 0,5 × 0,4 = 0,20</td></tr>
<tr><td>Top-k</td><td>Giữ k token cao nhất, chuẩn hóa lại rồi lấy mẫu; k = 1 tương đương greedy</td></tr>
<tr><td>Top-p</td><td>Giữ tập nhỏ nhất có tổng xác suất đạt p</td></tr></table>
$$P(w_i)=\frac{\exp(x_i/T)}{\sum_j \exp(x_j/T)},\qquad \frac{P_1}{P_2}=\exp\left(\frac{x_1-x_2}{T}\right)$$
<p>T thấp: phân phối nhọn, ổn định (trích xuất, hỏi đáp). T cao: phẳng, đa dạng (sáng tạo).</p>
<h3>6. Bốn giới hạn cần nhớ</h3>
<ul><li><b>Hallucination</b>: trôi chảy nhưng sai hoặc bịa, vì mô hình sinh theo xác suất chứ không tự kiểm chứng.</li>
<li><b>Reasoning</b>: suy luận nhiều bước có thể không ổn định.</li>
<li><b>Memory</b>: LLM không tự nhớ giữa các lần gọi; ứng dụng phải lưu và gửi lại.</li>
<li><b>Context</b>: ngữ cảnh dài không bảo đảm hiểu hết.</li></ul>
<h3>7. Prompting</h3>
<table><tr><th>Kỹ thuật</th><th>Cách làm</th></tr>
<tr><td>Zero / one / few-shot</td><td>0 / 1 / vài ví dụ trong prompt; <b>không cập nhật trọng số</b></td></tr>
<tr><td>Chain-of-thought</td><td>Ví dụ kèm lời giải từng bước trước đáp số</td></tr>
<tr><td><span class="ext">Mở rộng</span> Zero-shot CoT</td><td>Thêm "Hãy suy nghĩ từng bước"</td></tr>
<tr><td><span class="ext">Mở rộng</span> Self-consistency</td><td>Lấy mẫu nhiều chuỗi suy luận, bỏ phiếu đa số</td></tr>
<tr><td><span class="ext">Mở rộng</span> Structured output</td><td>Ràng buộc theo JSON schema; đúng định dạng chưa chắc đúng nội dung</td></tr>
<tr><td><span class="ext">Mở rộng</span> Prompt chaining</td><td>Chia tác vụ thành các bước nhỏ, kiểm tra từng bước</td></tr></table>
<ul><li>Mô hình càng lớn càng tận dụng tốt ví dụ trong prompt; mô tả tác vụ giúp nhiều nhất khi có ít ví dụ.</li>
<li>Prompt tốt: rõ tác vụ, định dạng, độ dài, đối tượng; tách chỉ dẫn và dữ liệu bằng dấu phân cách.</li></ul>
<h3>8. Thực hành với mô hình chat</h3>
<ul><li>Role: <b>system</b> (vai trò, quy tắc), <b>user</b> (người dùng), <b>assistant</b> (mô hình). <b>apply_chat_template</b> ghép chúng thành prompt đúng định dạng.</li>
<li><b>max_new_tokens</b>: chỉ phần sinh mới. <b>max_length</b>: cả prompt lẫn phần sinh. <b>Context length</b>: số token mô hình xử lý được.</li>
<li><b>do_sample=False</b>: greedy; temperature, top_p, top_k không còn tác dụng.</li>
<li>Hội thoại: gửi lại lịch sử mỗi lượt. Khi quá dài, giữ system và câu hỏi mới nhất, bỏ các cặp hỏi–đáp cũ nhất.</li>
<li>finish_reason = "length": dừng vì chạm giới hạn token. Ở mô hình reasoning, token suy luận thường cũng bị tính.</li></ul>
<h3>9. Hệ hỏi đáp với LLM</h3>
<ul><li><b>Closed-book</b>: chỉ dựa vào trọng số, dễ cũ (knowledge cutoff) hoặc bịa. <b>Dựa trên ngữ cảnh</b>: đưa tài liệu vào prompt.</li>
<li>Chỉ dẫn nên có: chỉ trả lời theo tài liệu, không có thì nói không biết. So sánh prompt trên cùng một tập câu hỏi có đáp án.</li>
<li><span class="ext">Mở rộng</span> <b>Prompt injection</b>: lệnh độc hại nằm trong dữ liệu mô hình đọc; coi nội dung ngoài là không tin cậy, giới hạn quyền.</li>
<li><span class="ext">Mở rộng</span> <b>Lost in the middle</b>: đặt thông tin quan trọng gần đầu hoặc cuối ngữ cảnh. Phép tính chính xác thì giao cho công cụ.</li></ul>
`);
