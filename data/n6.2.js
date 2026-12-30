NOTE("6.2",String.raw`
<h3>1. Học chuyển giao (transfer learning)</h3>
<ul><li>Học tri thức từ tác vụ nguồn nhiều dữ liệu, dùng lại cho tác vụ đích ít dữ liệu. Với BERT: <b>tiền huấn luyện</b> tự giám sát trên văn bản không nhãn → <b>fine-tune</b> trên ít dữ liệu có nhãn.</li>
<li>Các mức sử dụng: đóng băng mô hình, chỉ học lớp mới (nhanh, ít tham số) → mở băng dần → fine-tune toàn bộ (thường tốt nhất khi đủ dữ liệu).</li>
<li>Fine-tune cả BERT: learning rate nhỏ (2e-5 đến 5e-5), 2–4 epoch. Chỉ học lớp mới trên BERT đóng băng: nên dùng learning rate lớn hơn.</li>
<li><span class="ext">Mở rộng</span> <b>Catastrophic forgetting</b>: quên tri thức cũ khi học tác vụ mới. <b>Negative transfer</b>: miền nguồn quá khác làm tác vụ đích kém đi. Nhiều văn bản cùng miền nhưng không nhãn: huấn luyện tiếp MLM trước rồi mới fine-tune.</li></ul>
<h3>2. Bối cảnh</h3>
<table><tr><th></th><th>ELMo (2018)</th><th>OpenAI GPT (2018/6)</th><th>BERT (2018/10)</th></tr>
<tr><td>Kiến trúc</td><td>2 LSTM LM một chiều riêng (L→R, R→L)</td><td>Transformer decoder, L→R</td><td>Transformer <b>encoder</b>, <b>hai chiều</b></td></tr>
<tr><td>Cách dùng</td><td>Feature-based</td><td>Fine-tuning</td><td>Fine-tuning</td></tr>
<tr><td>Dữ liệu</td><td>Câu đơn, 1B Word</td><td>512 token, BooksCorpus</td><td>Wikipedia 2,5B + BooksCorpus 0,8B</td></tr></table>
<ul><li><b>Feature-based</b>: dùng biểu diễn tiền huấn luyện làm đặc trưng cho mô hình riêng. <b>Fine-tuning</b>: thêm tối thiểu tham số, cập nhật toàn bộ → không cần kiến trúc riêng, mạnh hơn.</li>
<li>BERT cần ngữ cảnh 2 phía: "river <b>bank</b>" vs "go to <b>bank</b> to make a deposit".</li></ul>
<h3>3. Masked Language Modeling (MLM)</h3>
<ul><li>Không thể dùng LM thường cho mô hình hai chiều (từ "nhìn thấy chính nó") → che rồi dự đoán.</li>
<li>Chọn <b>15%</b> token (lấy mẫu đều). Quá ít: tốn tính toán; quá nhiều: thiếu ngữ cảnh. Cải tiến: span masking (SpanBERT, T5), PMI masking.</li>
<li><b>80-10-10</b>: 80% → [MASK], 10% → từ ngẫu nhiên, 10% giữ nguyên — vì [MASK] không xuất hiện khi fine-tune.</li></ul>
$$\mathcal L_{MLM}=-\sum_{i\in\mathcal M}\log P(x_i\mid \tilde{\mathbf x})$$
<h3>4. Next Sentence Prediction (NSP)</h3>
<ul><li>Động cơ: NLI, paraphrase, QA cần quan hệ 2 câu. 50% đoạn liền kề (IsNext), 50% đoạn ngẫu nhiên (NotNext).</li>
<li><b>[CLS]</b> luôn ở đầu (tiền huấn luyện cho NSP); <b>[SEP]</b> ngăn 2 đoạn. MLM và NSP huấn luyện cùng lúc.</li></ul>
<h3>5. Cấu hình</h3>
<ul><li>Từ vựng <b>30.000 WordPiece</b>. Input = token + segment + position embedding.</li></ul>
<table><tr><th></th><th>Tầng</th><th>Hidden</th><th>Head</th><th>Tham số</th></tr>
<tr><td>BERT-base</td><td>12</td><td>768</td><td>12</td><td>110M (= GPT)</td></tr>
<tr><td>BERT-large</td><td>24</td><td>1024</td><td>16</td><td>340M</td></tr></table>
<p>Tối đa 512 word piece (~256 + 256); 1M bước, batch 128k token.</p>
<h3>6. Fine-tuning – "Pretrain once, finetune many times"</h3>
<ul><li><b>Cấp câu</b> (MNLI: entailment/contradiction/neutral; QQP: duplicate?; SST-2: cảm xúc): bộ phân lớp tuyến tính trên <b>[CLS]</b>, thêm $C\times h$ tham số.</li>
<li><b>Cấp token</b> (NER CoNLL-2003 BIO; QA trích xuất SQuAD – dự đoán vị trí bắt đầu/kết thúc): bộ phân lớp trên biểu diễn ẩn từng token.</li>
</ul>
<h3>7. Ablation</h3>
<ul><li>MLM ≫ LM trái→phải; NSP giúp một số bài (sau này RoBERTa, SpanBERT cho rằng không cần).</li>
<li>Càng lớn càng tốt. MLM hội tụ chậm hơn chút vì chỉ dự đoán 15% token.</li></ul>
<h3>8. Sau BERT</h3>
<table><tr><th>Mô hình</th><th>Điểm chính</th></tr>
<tr><td>RoBERTa</td><td>Dữ liệu ×10, lâu hơn, bỏ NSP; SQuAD 94,6 vs 90,9</td></tr>
<tr><td>ALBERT</td><td>Chia sẻ tham số giữa các tầng: ít bộ nhớ, mạnh nhưng chậm</td></tr>
<tr><td>ELECTRA</td><td>Học trên 100% token (replaced token detection)</td></tr>
<tr><td>Longformer, BigBird</td><td>Ngữ cảnh dài ≫ 512</td></tr>
<tr><td>mBERT</td><td>104 ngôn ngữ, 110k WordPiece chung</td></tr>
<tr><td>SciBERT, BioBERT, FinBERT, ClinicalBERT</td><td>Chuyên ngành (huấn luyện tiếp từ BERT hoặc từ đầu trên corpus của ngành)</td></tr>
<tr><td>DistilBERT, TinyBERT</td><td>Nhỏ gọn (chưng cất)</td></tr></table>
<ul><li>BERT không hợp sinh văn bản; các mô hình lớn nhất hiện nay là một chiều (decoder-only) – dễ sinh, học trên mọi token.</li>
<li><span class="ext">Mở rộng</span> Tiếng Việt: PhoBERT (RoBERTa, cần tách từ trước), XLM-R; bi-encoder (SBERT) vs cross-encoder cho truy hồi.</li></ul>
<h3>9. Thực hành với encoder-only</h3>
<table><tr><th>Bài toán</th><th>Đầu ra dùng</th><th>Lớp thêm vào</th></tr>
<tr><td>Phân loại (spam, cảm xúc)</td><td>pooled_output ([CLS] qua tuyến tính + tanh)</td><td>Linear(h, C)</td></tr>
<tr><td>NER</td><td>last_hidden_state (từng token)</td><td>Linear(h, C) dùng chung</td></tr>
<tr><td>Hỏi đáp trích xuất</td><td>last_hidden_state (từng token)</td><td>Linear(h, 2): điểm đầu, điểm cuối</td></tr></table>
<ul><li><b>NER</b>: tách WordPiece rồi căn nhãn theo từ; token đệm (và thường cả các subword không đứng đầu từ) bị bỏ qua khi tính loss. Tra thẳng từ vào từ vựng sẽ biến từ hiếm thành [UNK]. Đánh giá bằng F1 mức thực thể.</li>
<li><b>Hỏi đáp</b>: đầu vào [CLS] câu hỏi [SEP] đoạn văn [SEP]; chọn span có tổng điểm lớn nhất với đầu ≤ cuối; dùng offset_mapping để cắt câu trả lời từ văn bản gốc.</li></ul>
$$(\hat s,\hat e)=\arg\max_{s\le e}\big(\text{start}_s+\text{end}_e\big)$$
<ul><li>Đoạn văn dài: chia cửa sổ có chồng lấn để câu trả lời ở ranh giới không bị cắt đôi.</li>
<li>Đánh giá: Exact Match (khớp hoàn toàn) và F1 theo token (cho điểm khớp một phần).</li></ul>
`);
