NOTE("8",String.raw`
<h3>1. Vì sao cần RAG?</h3>
<ul><li>LLM thuần: hallucination, tri thức cũ, yếu ở miền chuyên sâu, khó truy vết nguồn.</li>
<li><b>RAG</b> = truy hồi thông tin liên quan từ kho ngoài → ghép vào prompt → LLM trả lời. Giảm hallucination chứ <b>không loại bỏ</b>.</li>
<li>Hợp với: dữ liệu hay đổi, long-tail, miền chuyên biệt, cần dẫn nguồn, dữ liệu riêng tư.</li></ul>
<table><tr><th></th><th>RAG</th><th>Fine-tuning</th></tr>
<tr><td>Cập nhật tri thức</td><td>Sửa kho, không huấn luyện lại</td><td>Phải huấn luyện lại</td></tr>
<tr><td>Thế mạnh</td><td>Bổ sung tri thức, truy vết nguồn</td><td>Chỉnh hành vi, văn phong, định dạng</td></tr>
<tr><td>Độ trễ</td><td>Cao hơn (truy hồi + prompt dài)</td><td>Thấp hơn</td></tr></table>
<h3>2. Pipeline và ba thế hệ</h3>
<ul><li><b>Indexing</b> (offline): đọc tài liệu → chunk → embedding → vector DB. <b>Retrieval</b>: embed câu hỏi, lấy Top-k. <b>Generation</b>: câu hỏi + chunk (dạng văn bản) → LLM.</li>
<li>Câu hỏi và chunk phải dùng <b>cùng mô hình embedding</b>; đổi mô hình thì embed lại cả kho.</li></ul>
<table><tr><th>Thế hệ</th><th>Đặc điểm</th></tr>
<tr><td>Naive</td><td>Index → Retrieve → Generate, LLM đóng băng</td></tr>
<tr><td>Advanced</td><td>Thêm tối ưu chỉ mục, <b>pre-retrieval</b> (rewrite, routing), <b>post-retrieval</b> (rerank, lọc, nén)</td></tr>
<tr><td>Modular</td><td>Mô-đun lắp ghép, có thể lặp hoặc rẽ nhánh</td></tr></table>
<h3>3. Ba câu hỏi then chốt</h3>
<ul><li><b>Truy hồi gì?</b> Token, cụm từ, chunk, thực thể, đồ thị tri thức. Chunk: phủ rộng nhưng nhiều nội dung thừa.</li>
<li><b>Khi nào?</b> Một lần; mỗi N token; <b>thích ứng</b> (FLARE, Self-RAG). Câu hỏi multi-hop → truy hồi lặp (IRCoT, ITER-RETGEN).</li>
<li><b>Dùng thế nào?</b> Tầng đầu vào (ghép prompt, đơn giản), tầng giữa (phải huấn luyện), tầng đầu ra (kNN-LM).</li></ul>
<h3>4. Chunking</h3>
<ul><li>Nhỏ: khớp chính xác nhưng thiếu ngữ cảnh. Lớn: đủ ngữ cảnh nhưng embedding loãng, nhiều nhiễu.</li>
<li><b>Overlap</b> giữ ý ở ranh giới, đổi lại nhiều chunk hơn. Văn bản dài $L$, kích thước $s$, overlap $o$ (với $L>s$):</li></ul>
$$N=\left\lceil\frac{L-o}{s-o}\right\rceil$$
<ul><li><b>Small-to-big</b>: tìm bằng đơn vị nhỏ, đưa cho LLM đoạn lớn. <b>Summary → document</b>: tìm trên tóm tắt rồi lấy chunk. <b>Metadata</b>: lọc và trích dẫn.</li></ul>
<h3>5. Tìm kiếm</h3>
<ul><li>Vector đã chuẩn hóa: cosine = tích vô hướng. Chroma (cosine) trả về <b>khoảng cách</b> $=1-\cos$, càng nhỏ càng gần.</li>
<li><span class="ext">Mở rộng</span> <b>ANN</b>: đổi một ít recall lấy tốc độ. HNSW: đồ thị nhiều tầng; IVF: chia cụm, quét nprobe cụm.</li>
<li><span class="ext">Mở rộng</span> <b>BM25</b> khớp từ (mã, tên riêng); <b>dense</b> bắt nghĩa (đồng nghĩa). <b>Hybrid</b> kết hợp, thường trộn bằng RRF ($k=60$):</li></ul>
$$\mathrm{RRF}(d)=\sum_{r}\frac{1}{k+\mathrm{rank}_r(d)}$$
<ul><li><b>Rerank</b>: bi-encoder lấy rộng (Top-20) → cross-encoder chấm lại → giữ Top-k. Không cứu được chunk nằm ngoài tập ứng viên.</li></ul>
<h3>6. Tối ưu truy vấn, đồ thị, fine-tuning</h3>
<ul><li><b>Query rewriting</b>: làm rõ truy vấn trước khi tìm; phải giữ ý định, thực thể, con số, điều kiện. Tốn thêm một lần gọi LLM.</li>
<li><b>HyDE</b>: LLM viết đoạn trả lời giả định, dùng embedding của nó để tìm tài liệu thật. <b>Query clarification</b>: tách câu mơ hồ thành các câu cụ thể.</li>
<li><b>GraphRAG</b>: trích thực thể → lấy đồ thị con (ví dụ 2 hop) → LLM.</li>
<li>Kết hợp fine-tuning: chỉnh retriever/adapter, chỉnh LLM, hoặc cả hai (RA-DIT).</li></ul>
<h3>7. Đánh giá</h3>
<table><tr><th>Chỉ số</th><th>Ý nghĩa</th></tr>
<tr><td>Hit Rate@k</td><td>Tỉ lệ câu hỏi có ít nhất một chunk đúng trong Top-k</td></tr>
<tr><td>MRR@k</td><td>Trung bình 1/hạng của chunk đúng đầu tiên (trượt = 0)</td></tr>
<tr><td>Recall@k / Precision@k</td><td>Số chunk đúng lấy được chia cho tổng số chunk đúng / chia cho k</td></tr>
<tr><td>Context relevance</td><td>Ngữ cảnh ↔ câu hỏi</td></tr>
<tr><td>Faithfulness (fidelity)</td><td>Câu trả lời ↔ ngữ cảnh</td></tr>
<tr><td>Answer relevance</td><td>Câu trả lời ↔ câu hỏi</td></tr></table>
$$\mathrm{MRR}=\frac1{|Q|}\sum_{i=1}^{|Q|}\frac1{\mathrm{rank}_i}$$
<ul><li>Bốn năng lực: chịu nhiễu, <b>từ chối</b> khi thiếu tri thức, tổng hợp nhiều nguồn, nhận ra dữ kiện sai trong tài liệu.</li></ul>
<h3>8. Chẩn đoán lỗi (thực hành)</h3>
<table><tr><th>Triệu chứng</th><th>Hướng xử lý</th></tr>
<tr><td>Chunk đúng không có trong Top-20</td><td>Sửa trích xuất/chunking, embedding, hybrid, viết lại truy vấn</td></tr>
<tr><td>Có trong Top-20 nhưng hạng thấp</td><td>Rerank</td></tr>
<tr><td>Có trong ngữ cảnh nhưng trả lời sai</td><td>Sửa prompt, giảm nhiễu, dùng LLM tốt hơn</td></tr>
<tr><td>Bỏ sót chunk ở giữa (lost in the middle)</td><td>Giảm k, đưa chunk quan trọng ra đầu/cuối, nén</td></tr>
<tr><td>Bảng bị trải phẳng</td><td>Trích xuất giữ quan hệ hàng – cột</td></tr></table>
<ul><li>Thí nghiệm: mỗi lần chỉ đổi <b>một</b> tham số, giữ nguyên embedding, LLM, bộ câu hỏi; greedy decoding để lặp lại được.</li>
<li>Tăng Top-k: Hit Rate không giảm, nhưng câu trả lời có thể kém đi vì nhiễu.</li></ul>
`);
