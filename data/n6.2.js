NOTE("6.2",String.raw`
<h3>1. Bối cảnh</h3>
<table><tr><th></th><th>ELMo (2018)</th><th>OpenAI GPT (2018/6)</th><th>BERT (2018/10)</th></tr>
<tr><td>Kiến trúc</td><td>2 LSTM LM một chiều riêng (L→R, R→L)</td><td>Transformer decoder, L→R</td><td>Transformer <b>encoder</b>, <b>hai chiều</b></td></tr>
<tr><td>Cách dùng</td><td>Feature-based</td><td>Fine-tuning</td><td>Fine-tuning</td></tr>
<tr><td>Dữ liệu</td><td>Câu đơn, 1B Word</td><td>512 token, BooksCorpus</td><td>Wikipedia 2,5B + BooksCorpus 0,8B</td></tr></table>
<ul><li><b>Feature-based</b>: dùng biểu diễn tiền huấn luyện làm đặc trưng cho mô hình riêng. <b>Fine-tuning</b>: thêm tối thiểu tham số, cập nhật toàn bộ → không cần kiến trúc riêng, mạnh hơn.</li>
<li>BERT: NAACL 2019 best paper. Cần ngữ cảnh 2 phía: "river <b>bank</b>" vs "go to <b>bank</b> to make a deposit".</li></ul>
<h3>2. Masked Language Modeling (MLM)</h3>
<ul><li>Không thể dùng LM thường cho mô hình hai chiều (từ "nhìn thấy chính nó") → che rồi dự đoán.</li>
<li>Chọn <b>15%</b> token (lấy mẫu đều). Quá ít: tốn tính toán; quá nhiều: thiếu ngữ cảnh. Cải tiến: span masking (SpanBERT, T5), PMI masking.</li>
<li><b>80-10-10</b>: 80% → [MASK], 10% → từ ngẫu nhiên, 10% giữ nguyên — vì [MASK] không xuất hiện khi fine-tune.</li></ul>
$$\mathcal L_{MLM}=-\sum_{i\in\mathcal M}\log P(x_i\mid \tilde{\mathbf x})$$
<h3>3. Next Sentence Prediction (NSP)</h3>
<ul><li>Động cơ: NLI, paraphrase, QA cần quan hệ 2 câu. 50% đoạn liền kề (IsNext), 50% đoạn ngẫu nhiên (NotNext).</li>
<li><b>[CLS]</b> luôn ở đầu (tiền huấn luyện cho NSP); <b>[SEP]</b> ngăn 2 đoạn. MLM và NSP huấn luyện cùng lúc.</li></ul>
<h3>4. Cấu hình</h3>
<ul><li>Từ vựng <b>30.000 WordPiece</b>. Input = token + segment + position embedding.</li></ul>
<table><tr><th></th><th>Tầng</th><th>Hidden</th><th>Head</th><th>Tham số</th></tr>
<tr><td>BERT-base</td><td>12</td><td>768</td><td>12</td><td>110M (= GPT)</td></tr>
<tr><td>BERT-large</td><td>24</td><td>1024</td><td>16</td><td>340M</td></tr></table>
<p>Tối đa 512 word piece (~256 + 256); 1M bước, batch 128k token.</p>
<h3>5. Fine-tuning – "Pretrain once, finetune many times"</h3>
<ul><li><b>Cấp câu</b> (MNLI: entailment/contradiction/neutral; QQP: duplicate?; SST-2: cảm xúc): bộ phân lớp tuyến tính trên <b>[CLS]</b>, thêm $C\times h$ tham số.</li>
<li><b>Cấp token</b> (NER CoNLL-2003 BIO; QA trích xuất SQuAD – dự đoán vị trí bắt đầu/kết thúc): bộ phân lớp trên biểu diễn ẩn từng token.</li>
<li>GLUE: 6 bài cặp câu + 2 bài câu đơn.</li></ul>
<h3>6. Ablation</h3>
<ul><li>MLM ≫ LM trái→phải; NSP giúp một số bài (sau này RoBERTa, SpanBERT cho rằng không cần).</li>
<li>Càng lớn càng tốt. MLM hội tụ chậm hơn chút vì chỉ dự đoán 15% token.</li></ul>
<h3>7. Sau BERT</h3>
<table><tr><th>Mô hình</th><th>Điểm chính</th></tr>
<tr><td>RoBERTa</td><td>Dữ liệu ×10, lâu hơn, bỏ NSP; SQuAD 94,6 vs 90,9</td></tr>
<tr><td>ALBERT</td><td>Chia sẻ tham số giữa các tầng: ít bộ nhớ, mạnh nhưng chậm</td></tr>
<tr><td>ELECTRA</td><td>Học trên 100% token (replaced token detection)</td></tr>
<tr><td>Longformer, BigBird</td><td>Ngữ cảnh dài ≫ 512</td></tr>
<tr><td>mBERT</td><td>104 ngôn ngữ, 110k WordPiece chung</td></tr>
<tr><td>SciBERT, BioBERT, FinBERT, ClinicalBERT</td><td>Chuyên ngành</td></tr>
<tr><td>DistilBERT, TinyBERT</td><td>Nhỏ gọn (chưng cất)</td></tr></table>
<ul><li>BERT không hợp sinh văn bản; các mô hình lớn nhất hiện nay là một chiều (decoder-only) – dễ sinh, học trên mọi token.</li>
<li><span class="ext">Mở rộng</span> Tiếng Việt: PhoBERT (RoBERTa, cần tách từ trước), XLM-R; bi-encoder (SBERT) vs cross-encoder cho truy hồi.</li></ul>
`);
