NOTE("2",String.raw`
<h3>1. Bài toán lọc thư rác</h3>
<ul>
<li>Spam: thư điện tử không mong muốn (đặc biệt quảng cáo). Lọc thư rác = <b>phân loại văn bản</b> nhị phân: <b>spam</b> / <b>ham</b>.</li>
<li>Dữ liệu: <b>Ling Spam</b>, <b>Enron</b> (33.716 email, 6 thư mục; 17.171 spam, 16.545 ham; slide ghi ngược hai số này).</li>
<li>Phân loại văn bản: đầu vào văn bản $d$, tập lớp $C=\{c_1,\dots,c_J\}$, (học có giám sát) tập huấn luyện $(d_1,c_1),\dots,(d_m,c_m)$ → bộ phân lớp $\gamma: d \to c$.</li>
<li><b>Luật thủ công</b> (vd. <i>black-list-address OR ("dollars" AND "have been selected")</i>): chính xác nếu chuyên gia thiết kế kỹ, nhưng <b>tốn kém xây dựng/duy trì</b>.</li>
<li><b>Học máy</b>: Naive Bayes, Logistic regression, SVM, Neural network…</li>
</ul>
<h3>2. Đặc trưng (features)</h3>
<ul>
<li>Đặc trưng: biến đo lường được, có tính phân biệt. Cần đủ nhưng <b>không quá nhiều</b>.</li>
<li>Thủ công (feature engineering): thống kê (độ dài, vị trí), từ điển (SentiWordNet, SentiWords, MPQA), cú pháp (POS), đặc thù bài toán (số emoji).</li>
<li><b>Vector hóa</b>: biến văn bản thành vector số thực. Tokenization + counting + normalization = <b>Bag of Words</b> (CountVectorizer).</li>
</ul>
<h3>3. Các cách biểu diễn</h3>
<table><tr><th>Phương pháp</th><th>Ý tưởng</th><th>Hạn chế</th></tr>
<tr><td>BoW / Count</td><td>Đếm số lần xuất hiện mỗi từ trong từ vựng</td><td>Mất thứ tự từ; vector rất lớn, thưa (~80.000 chiều)</td></tr>
<tr><td>N-grams</td><td>Đặc trưng là chuỗi n từ liên tiếp; "I am learning NLP" → bi-gram: I am, am learning, learning NLP</td><td>Số chiều tăng mạnh</td></tr>
<tr><td>Ma trận đồng xuất hiện</td><td>Đếm số lần cặp từ xuất hiện cùng nhau (trong cửa sổ)</td><td>Kích thước $|V|\times|V|$</td></tr>
<tr><td>TF-IDF</td><td>Trọng số cao cho từ nhiều trong văn bản nhưng hiếm trong tập</td><td>Vẫn thưa, không ngữ nghĩa</td></tr></table>
<p>Câu $n$ token có $n-k+1$ k-gram. Ví dụ tập "I like deep learning. I like NLP. I enjoy flying." (cửa sổ 1): $X(\text{I},\text{like})=2$, $X(\text{I},\text{enjoy})=1$.</p>
$$\text{tf-idf}(t,d)=\text{tf}(t,d)\times \log\frac{N}{\text{df}(t)}$$
<p>Từ xuất hiện trong mọi văn bản: $\text{idf}=\log 1=0$. <span class="ext">Mở rộng</span> scikit-learn mặc định dùng $\ln\frac{1+N}{1+\text{df}}+1$ nên từ đó có idf = 1.</p>
<h3>4. Naive Bayes</h3>
<ul><li>Chọn lớp có <b>xác suất hậu nghiệm lớn nhất</b> (MAP):</li></ul>
$$\hat c=\arg\max_c P(c\mid d)=\arg\max_c P(d\mid c)\,P(c)$$
<ul><li><b>Giả định naive</b>: các từ độc lập có điều kiện khi biết lớp; BoW (thứ tự không quan trọng):</li></ul>
$$P(d\mid c)=P(w_1,\dots,w_n\mid c)=\prod_{i=1}^{n}P(w_i\mid c)$$
<ul><li>Tham số: <b>prior</b> $P(c)$ và <b>likelihood</b> $P(w\mid c)$. Ước lượng <b>Maximum Likelihood</b> bằng đếm:</li></ul>
$$P(w\mid c)=\frac{\text{count}(w,c)}{\sum_{w'}\text{count}(w',c)}$$
<ul><li><b>Laplace smoothing</b> (tránh xác suất 0 khi từ chưa xuất hiện trong lớp), $V$ = số từ khác nhau:</li></ul>
$$P(w\mid c)=\frac{\text{count}(w,c)+1}{\sum_{w'}\text{count}(w',c)+V}$$
<ul>
<li>Thực tế cộng $\log$ thay vì nhân để tránh underflow.</li>
<li>Spam nếu $P(\text{spam}\mid m) > P(\neg\text{spam}\mid m)$.</li>
<li>Học = cực đại $P(x,y)=P(x\mid y)P(y)$ bằng <b>đếm</b>. NB là mô hình <b>sinh</b> (generative); mô hình <b>phân biệt</b> (logistic regression) tính trực tiếp $P(y\mid x)$.</li>
<li>Vấn đề: giả định độc lập sai ("beautiful" và "gorgeous" phụ thuộc nhau).</li>
<li>Ứng dụng: chẩn đoán y tế, phân lớp văn bản, lọc spam. Banko & Brill: <b>đủ dữ liệu thì bộ phân loại ít quan trọng</b>.</li>
</ul>
<h3>5. Thực hành lọc spam</h3>
<p>Chuẩn bị dữ liệu (Ling Spam/Enron) → tiền xử lý (regex, đơn vị nhỏ nhất là từ) → vector hóa (BoW/TF-IDF/n-gram) → huấn luyện (NB, linear SVM, LR – hợp với rất nhiều đặc trưng) → đánh giá. Cải tiến chủ yếu ở <b>feature engineering</b>.</p>
<ul><li>Bỏ email trùng <b>trước</b> khi chia tập; chia bằng <code>stratify=y</code> để giữ tỉ lệ lớp.</li>
<li><code>fit_transform</code> trên train, chỉ <code>transform</code> trên test: từ vựng và IDF không được học từ test (tránh rò rỉ dữ liệu).</li>
<li>Tham số TF-IDF: <code>ngram_range=(1,2)</code>, <code>min_df=2</code> (bỏ từ có ở dưới 2 văn bản), <code>max_df=0.95</code>, <code>sublinear_tf=True</code> ($1+\log \text{tf}$). <code>MultinomialNB(alpha=1.0)</code> là Laplace.</li>
<li>Lưu cả vectorizer lẫn mô hình, hoặc gói vào một <code>Pipeline</code>.</li>
<li>Từ đặc trưng cho spam: xếp theo $\log P(w\mid spam)-\log P(w\mid ham)$.</li>
<li>Regex: <code>.*</code> tham lam, <code>.*?</code> khớp ngắn nhất. <code>str.replace</code> của Python không hiểu regex, phải dùng <code>re.sub</code>.</li></ul>
`);
