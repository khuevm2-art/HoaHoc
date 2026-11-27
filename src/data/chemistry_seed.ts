import rawSeedQuestions from './seed_questions.json';
import { ChapterItem, CognitiveLevel, QuestionType, TheorySection } from '../types';

export interface StaticQuestion {
  id: number;
  chapter_id: number;
  source_part: 'B' | 'C';
  question_type: QuestionType;
  cognitive_level: CognitiveLevel;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  prompt: string;
  options: { label: string; content: string }[];
  correct_answer: string;
  equivalent_answers: string[];
  unit: string;
  tolerance: number;
  explanation: string;
  is_published: number;
  review_status: string;
}

export interface StaticChapterMeta extends ChapterItem {
  part_a_pdf_url: string;
  sections: TheorySection[];
}

export interface StaticExamDef {
  id: string;
  title: string;
  chapter_id: number;
  class_code: string;
  exam_mode: 'STANDARD' | 'PRACTICE';
  duration_minutes: number;
  max_attempts: number;
  release_policy: 'IMMEDIATE' | 'AFTER_CLOSE' | 'SCORE_ONLY';
  show_explanation_policy: 'IMMEDIATE' | 'MANUAL_TEACHER' | 'HIDDEN';
  status: 'PUBLISHED' | 'DRAFT';
  question_ids: number[];
}

export const STATIC_CHAPTERS: StaticChapterMeta[] = [
  {
    id: 1,
    subject_id: 1,
    order_index: 1,
    code: 'CD6-ESTER-LIPID',
    title: 'Chủ đề 6: Ester – Lipid',
    description:
      'Cấu tạo, danh pháp, tính chất vật lí, hóa học của Ester, Lipid (chất béo), Xà phòng và Chất giặt rửa tổng hợp.',
    cover_image: '/src/assets/images/chapter_ester_lipid_1795743153258.jpg',
    is_published: 1,
    subject_name: 'Hóa học 12',
    section_count: 3,
    exam_count: 2,
    part_a_pdf_url: '/assets/part-a/ch6_part_a.pdf',
    sections: [
      {
        id: 101,
        chapter_id: 1,
        section_key: '6.1',
        title: '1. Ester: Cấu tạo, danh pháp & tính chất',
        order_index: 1,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo & danh pháp
Ester là hợp chất hữu cơ được tạo thành từ hai hợp phần: gốc acid và gốc hydrocarbon (RCOOR').
Trên phổ hồng ngoại (IR), nhóm carbonyl C=O trong nhóm chức ester hấp thụ mạnh ở vùng số sóng khoảng 1700 cm⁻¹.
Tên gọi của ester = Tên gốc hydrocarbon (R') + Tên gốc acid (RCOO⁻). Ví dụ: CH₃COOC₂H₅ (ethyl acetate), HCOOC₃H₇ (propyl formate), CH₃CH₂COOCH₃ (methyl propionate).

b) Tính chất vật lí
• Phân tử ester không có nguyên tử H linh động nên không tạo được liên kết hydrogen giữa các phân tử → nhiệt độ sôi thấp hơn nhiều so với alcohol và carboxylic acid có phân tử khối tương đương.
• Ester ít tan trong nước; các ester có ít carbon (C₁–C₄) tan được một phần nhờ tạo liên kết hydrogen yếu với nước.
• Nhiều ester có mùi thơm hoa quả đặc trưng (ethyl butyrate: mùi dứa; isoamyl acetate: mùi chuối chín; benzyl acetate: mùi hoa nhài).

c) Tính chất hoá học & ứng dụng
• Thuỷ phân trong môi trường acid (thuận nghịch):
  CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH  (H₂SO₄, t°)
• Thuỷ phân trong môi trường kiềm – phản ứng xà phòng hoá (một chiều):
  CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH  (t°)
• Ứng dụng: làm hương liệu thực phẩm, mĩ phẩm, dung môi hữu cơ, sản xuất dược phẩm (aspirin, methyl salicylate), chất dẻo (poly(methyl methacrylate)).`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý tránh bẫy thi',
            items: [
              'Đọc tên ester RCOOR′ luôn đọc gốc R′ trước (gốc từ alcohol), gốc RCOO⁻ sau — không đọc ngược thứ tự.',
              'Số đồng phân ester no, đơn chức, mạch hở: C₂H₄O₂ (1), C₃H₆O₂ (2), C₄H₈O₂ (4). Đếm thiếu HCOOCH(CH₃)₂ là lỗi rất hay gặp!',
            ],
          },
          {
            type: 'tip',
            title: 'Mẹo ghi nhớ nhanh',
            items: [
              'Thứ tự nhiệt độ sôi (cùng phân tử khối): Ester < Aldehyde/Ketone < Alcohol < Carboxylic acid (do ester không tạo liên kết hydrogen liên phân tử).',
            ],
          },
        ],
      },
      {
        id: 102,
        chapter_id: 1,
        section_key: '6.2',
        title: '2. Lipid & Chất béo (Triglyceride)',
        order_index: 2,
        updated_at: '2026-01-01',
        content: `a) Khái niệm & công thức thường gặp
Lipid là các hợp chất hữu cơ có trong tế bào sống, không tan trong nước nhưng tan trong dung môi hữu cơ không phân cực (gồm chất béo, sáp, steroid, phospholipid...).
Chất béo là triester (ester ba chức) của glycerol C₃H₅(OH)₃ với các acid béo (acid carboxylic đơn chức, mạch carbon dài chẵn C₁₂–C₂₄, không phân nhánh), gọi chung là triglyceride:
• Tripalmitin: (C₁₅H₃₁COO)₃C₃H₅ — từ palmitic acid (C₁₅H₃₁COOH, no)
• Tristearin: (C₁₇H₃₅COO)₃C₃H₅ — từ stearic acid (C₁₇H₃₅COOH, no)
• Triolein: (C₁₇H₃₃COO)₃C₃H₅ — từ oleic acid (C₁₇H₃₃COOH, không no, 1 nối đôi C=C)
• Trilinolein: (C₁₇H₃₁COO)₃C₃H₅ — từ linoleic acid (C₁₇H₃₁COOH, không no, 2 nối đôi C=C)

b) Tính chất vật lí & hoá học
• Nhẹ hơn nước và không tan trong nước. Chất béo chứa nhiều gốc acid béo no thường ở thể rắn (mỡ động vật); chứa nhiều gốc acid béo không no thường ở thể lỏng (dầu thực vật, dầu cá).
• Phản ứng xà phòng hoá: (C₁₅H₃₁COO)₃C₃H₅ + 3NaOH → 3C₁₅H₃₁COONa + C₃H₅(OH)₃
• Phản ứng hydrogen hoá (lỏng → rắn, sản xuất bơ thực vật):
  (C₁₇H₃₃COO)₃C₃H₅ + 3H₂ → (C₁₇H₃₅COO)₃C₃H₅  (xúc tác Ni, t°)
• Hiện tượng ôi mỡ: các gốc acid béo không no bị oxi hoá chậm bởi O₂ không khí tạo hợp chất có mùi khó chịu.
• Acid béo omega-3 và omega-6 có liên kết đôi C=C đầu tiên ở vị trí carbon số 3 và số 6 tính từ nhóm methyl (-CH₃) cuối mạch.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý trọng tâm',
            items: [
              'Triolein (C₁₇H₃₃COO)₃C₃H₅ có 3 liên kết đôi C=C (ở 3 gốc oleate) → cộng tối đa 3H₂ hoặc 3Br₂. Trilinolein cộng tối đa 6H₂.',
              'Đánh số vị trí omega-3/omega-6 tính từ đầu nhóm -CH₃ (cuối mạch), KHÔNG tính từ nhóm -COOH!',
            ],
          },
          {
            type: 'tip',
            title: 'Mẹo tính nhanh chất béo',
            items: [
              'Xà phòng hoá 1 mol triglyceride luôn cần đúng 3 mol NaOH (hoặc KOH) và sinh ra 1 mol glycerol (M = 92).',
            ],
          },
        ],
      },
      {
        id: 103,
        chapter_id: 1,
        section_key: '6.3',
        title: '3. Xà phòng và Chất giặt rửa tổng hợp',
        order_index: 3,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo & cơ chế giặt rửa
• Xà phòng là muối sodium hoặc potassium của acid béo (ví dụ C₁₇H₃₅COONa, C₁₅H₃₁COOK).
• Chất giặt rửa tổng hợp thường là muối sodium alkylsulfate (R-OSO₃Na) hoặc sodium alkylbenzene sulfonate (R-C₆H₄-SO₃Na).
• Cả hai đều gồm 2 hợp phần: Đầu ưa nước (-COONa, -OSO₃Na, -SO₃Na) và Đuôi kị nước (gốc hydrocarbon mạch dài R).
• Cơ chế: Đuôi kị nước thâm nhập vào vết dầu mỡ, đầu ưa nước quay ra ngoài kéo vết bẩn phân tán vào nước để rửa trôi.

b) Sản xuất & so sánh ưu – nhược điểm
• Sản xuất xà phòng: xà phòng hoá chất béo với NaOH/KOH, hoặc oxi hoá alkane mạch dài từ dầu mỏ thành acid béo rồi trung hoà bằng kiềm.
• Xà phòng: dễ phân huỷ sinh học, thân thiện môi trường; nhưng giảm hoạt tính trong nước cứng (tạo kết tủa với Ca²⁺, Mg²⁺) và môi trường acid.
• Chất giặt rửa tổng hợp: tan nhanh, dùng tốt với nhiều nguồn nước kể cả nước cứng; nhưng khó phân huỷ sinh học nếu mạch hydrocarbon phân nhánh, có nguy cơ gây ô nhiễm nguồn nước.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý phân biệt',
            items: [
              'Xà phòng bị mất tác dụng trong nước cứng (do tạo kết tủa Ca²⁺, Mg²⁺) và nước có pH acid (tái tạo acid béo không tan).',
              'Không phải mọi phản ứng thuỷ phân ester trong kiềm đều tạo xà phòng — chỉ muối Na/K của acid béo mới gọi là xà phòng.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    subject_id: 1,
    order_index: 2,
    code: 'CD7-CARBOHYDRATE',
    title: 'Chủ đề 7: Carbohydrate',
    description:
      'Phân loại carbohydrate; cấu tạo và phản ứng đặc trưng của Glucose, Fructose, Saccharose, Maltose, Tinh bột và Cellulose.',
    cover_image: '/src/assets/images/chapter_carbohydrate_1795743154318.jpg',
    is_published: 1,
    subject_name: 'Hóa học 12',
    section_count: 4,
    exam_count: 1,
    part_a_pdf_url: '/assets/part-a/ch7_part_a.pdf',
    sections: [
      {
        id: 201,
        chapter_id: 2,
        section_key: '7.1',
        title: '1. Khái niệm và phân loại Carbohydrate',
        order_index: 1,
        updated_at: '2026-01-01',
        content: `Carbohydrate là hợp chất hữu cơ tạp chức, thường có công thức chung là Cₙ(H₂O)ₘ.
Được chia làm 3 nhóm chính:
1) Monosaccharide (đơn vị đường đơn, không bị thuỷ phân): Glucose và Fructose — đều có công thức phân tử C₆H₁₂O₆.
2) Disaccharide (thuỷ phân cho 2 phân tử monosaccharide): Saccharose và Maltose — đều có công thức phân tử C₁₂H₂₂O₁₁.
3) Polysaccharide (thuỷ phân hoàn toàn cho nhiều phân tử monosaccharide): Tinh bột và Cellulose — công thức (C₆H₁₀O₅)ₙ.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý tránh nhầm lẫn',
            items: [
              'Monosaccharide (Glucose, Fructose) KHÔNG bị thuỷ phân trong môi trường acid. Đừng nhầm với phản ứng lên men hoặc tráng bạc!',
              'Glucose & Fructose là đồng phân của nhau (C₆H₁₂O₆); Saccharose & Maltose là đồng phân (C₁₂H₂₂O₁₁); nhưng Tinh bột & Cellulose KHÔNG phải đồng phân (do hệ số n khác nhau).',
            ],
          },
        ],
      },
      {
        id: 202,
        chapter_id: 2,
        section_key: '7.2',
        title: '2. Glucose và Fructose (C₆H₁₂O₆)',
        order_index: 2,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo phân tử
• Glucose tồn tại đồng thời ở dạng mạch hở CH₂OH[CHOH]₄CH=O (5 nhóm -OH, 1 nhóm aldehyde) và hai dạng mạch vòng (α-glucose và β-glucose).
• Fructose tồn tại đồng thời ở dạng mạch hở (5 nhóm -OH, 1 nhóm ketone) và hai dạng mạch vòng (α và β).
• Trong môi trường kiềm, glucose và fructose có thể chuyển hoá qua lại lẫn nhau.

b) Tính chất hoá học
• Tính chất polyalcohol: hoà tan Cu(OH)₂ ở điều kiện thường tạo dung dịch phức màu xanh lam:
  2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O
• Tính chất aldehyde (phản ứng oxi hoá):
  - Glucose và fructose đều phản ứng với Cu(OH)₂/NaOH đun nóng tạo kết tủa đỏ gạch Cu₂O, và đều tham gia phản ứng tráng bạc với thuốc thử Tollens [Ag(NH₃)₂]OH (tạo 2Ag).
  - Chỉ có glucose làm mất màu nước bromine (Br₂ + H₂O), tạo gluconic acid CH₂OH[CHOH]₄COOH. Fructose không làm mất màu nước bromine (dùng để phân biệt glucose và fructose).
• Tính chất nhóm -OH hemiacetal: glucose tác dụng với CH₃OH (xúc tác HCl khan) tạo methyl glucoside.
• Phản ứng lên men rượu của glucose: C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ (enzyme).

c) Trạng thái tự nhiên: Glucose có nhiều trong quả chín (đặc biệt quả nho), máu người (~0,1%). Fructose có nhiều trong mật ong và trái cây ngọt.`,
        notes: [
          {
            type: 'warning',
            title: 'Bẫy đề thi rất hay gặp',
            items: [
              'Fructose KHÔNG có nhóm -CHO nhưng VẪN tráng bạc (2Ag) và tạo kết tủa đỏ gạch Cu₂O trong môi trường kiềm do chuyển hoá thành glucose.',
              'Để phân biệt Glucose và Fructose, dùng nước bromine (Br₂): Glucose làm mất màu nâu đỏ của Br₂, còn Fructose thì KHÔNG.',
            ],
          },
          {
            type: 'tip',
            title: 'Mẹo ghi nhớ',
            items: [
              '1 mol Glucose hoặc 1 mol Fructose tham gia phản ứng tráng bạc đều cho 2 mol Ag.',
            ],
          },
        ],
      },
      {
        id: 203,
        chapter_id: 2,
        section_key: '7.3',
        title: '3. Saccharose và Maltose (C₁₂H₂₂O₁₁)',
        order_index: 3,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo phân tử
• Saccharose được cấu tạo từ 1 đơn vị α-glucose liên kết với 1 đơn vị β-fructose qua liên kết α-1,2-glycoside. Phân tử saccharose KHÔNG còn nhóm -OH hemiacetal tự do → không mở vòng được, không có tính khử.
• Maltose cấu tạo từ 2 đơn vị glucose qua liên kết α-1,4-glycoside, phân tử VẪN còn 1 nhóm -OH hemiacetal → mở vòng được và có phản ứng tráng bạc, làm mất màu nước bromine.

b) Tính chất hoá học & ứng dụng
• Tính chất polyalcohol: cả saccharose và maltose đều hoà tan Cu(OH)₂ tạo dung dịch xanh lam.
• Thuỷ phân trong môi trường acid hoặc enzyme:
  - Saccharose + H₂O → Glucose + Fructose.
  - Maltose + H₂O → 2 Glucose.
• Saccharose có nhiều trong cây mía, củ cải đường, hoa thốt nốt; maltose tạo ra khi thuỷ phân tinh bột (mạch nha, sản xuất bia).`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý tính khử',
            items: [
              'Saccharose KHÔNG tráng bạc trực tiếp; nhưng nếu đun nóng với H₂SO₄ loãng rồi trung hoà acid mới cho tráng bạc thì có phản ứng (tạo 4Ag từ 1 mol saccharose).',
              'Cả Saccharose và Maltose đều hoà tan Cu(OH)₂ ở nhiệt độ thường tạo dung dịch xanh lam (do có nhiều nhóm -OH liền kề).',
            ],
          },
        ],
      },
      {
        id: 204,
        chapter_id: 2,
        section_key: '7.4',
        title: '4. Tinh bột và Cellulose (C₆H₁₀O₅)ₙ',
        order_index: 4,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo phân tử
• Tinh bột gồm amylose (chuỗi không phân nhánh các gốc α-glucose nối qua liên kết α-1,4-glycoside, xoắn lò xo) và amylopectin (có nhánh qua liên kết α-1,6-glycoside).
• Cellulose cấu tạo từ các gốc β-glucose nối qua liên kết β-1,4-glycoside thành chuỗi dài không phân nhánh, tạo bó sợi bền chắc. Mỗi mắt xích cellulose còn 3 nhóm -OH tự do: [C₆H₇O₂(OH)₃]ₙ.

b) Tính chất hoá học & ứng dụng
• Thuỷ phân hoàn toàn tinh bột hoặc cellulose đều thu được glucose: (C₆H₁₀O₅)ₙ + nH₂O → nC₆H₁₂O₆.
• Phản ứng màu với iodine: amylose dạng xoắn của tinh bột tương tác với I₂ cho màu xanh tím đặc trưng.
• Phản ứng riêng của cellulose: tác dụng với HNO₃ đặc (xúc tác H₂SO₄ đặc) tạo cellulose trinitrate [C₆H₇O₂(ONO₂)₃]ₙ (thuốc súng không khói). Cellulose tan được trong nước Schweizer [Cu(NH₃)₄](OH)₂.
• Quang hợp tổng hợp tinh bột và cellulose: 6nCO₂ + 5nH₂O → (C₆H₁₀O₅)ₙ + 6nO₂ (ánh sáng, chlorophyll).`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý cấu trúc & tính tan',
            items: [
              'Tinh bột và Cellulose đều KHÔNG tan trong nước lạnh; chỉ riêng Cellulose tan được trong nước Schweizer [Cu(NH₃)₄](OH)₂.',
              'Cellulose mạch không phân nhánh (β-1,4-glycoside); Amylose cũng không phân nhánh (α-1,4-glycoside), chỉ có Amylopectin mới phân nhánh (α-1,4 và α-1,6).',
            ],
          },
          {
            type: 'tip',
            title: 'Mẹo làm bài tập cellulose trinitrate',
            items: [
              'Mỗi mắt xích C₆H₇O₂(OH)₃ (M = 162) tác dụng với 3HNO₃ tạo C₆H₇O₂(ONO₂)₃ (M = 297).',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    subject_id: 1,
    order_index: 3,
    code: 'CD8-NITROGEN',
    title: 'Chủ đề 8: Hợp chất chứa Nitrogen',
    description:
      'Amine, Amino acid (tính lưỡng tính, điện di), Peptide (thuỷ phân, màu biuret), Protein (đông tụ) và Enzyme.',
    cover_image: '/src/assets/images/chapter_nitrogen_1795743153916.jpg',
    is_published: 1,
    subject_name: 'Hóa học 12',
    section_count: 3,
    exam_count: 1,
    part_a_pdf_url: '/assets/part-a/ch8_part_a.pdf',
    sections: [
      {
        id: 301,
        chapter_id: 3,
        section_key: '8.1',
        title: '1. Amine: Cấu tạo, danh pháp & tính chất',
        order_index: 1,
        updated_at: '2026-01-01',
        content: `a) Cấu tạo, phân loại & danh pháp
• Amine có nguyên tử N còn cặp electron tự do nên có tính base. Bậc của amine bằng số gốc hydrocarbon liên kết trực tiếp với nguyên tử N (bậc I: RNH₂; bậc II: R-NH-R'; bậc III: R-N(R')-R").
• Phân loại theo gốc hydrocarbon: alkylamine (mạch hở) và arylamine (nhân thơm, như aniline C₆H₅NH₂).
• Trên phổ hồng ngoại (IR), nhóm -NH amine hấp thụ mạnh ở vùng 3300–3000 cm⁻¹.
• Danh pháp gốc-chức & thay thế: CH₃CH₂CH₂NH₂ (propylamine / propan-1-amine), CH₃CH₂NHCH₃ (ethylmethylamine / N-methylethanamine).

b) Tính chất vật lí & hoá học
• Các amine khí (methylamine, dimethylamine, trimethylamine, ethylamine) có mùi khai, tan tốt trong nước nhờ liên kết hydrogen. Aniline ít tan, độc.
• Tính base: Alkylamine làm quỳ tím hoá xanh, phenolphthalein hoá hồng; tác dụng với acid tạo muối RNH₃Cl, tác dụng với dung dịch muối FeCl₃ tạo kết tủa Fe(OH)₃. Aniline có tính base rất yếu, KHÔNG làm đổi màu quỳ tím hay phenolphthalein.
• Tạo phức: methylamine/ethylamine hoà tan Cu(OH)₂ tạo phức xanh lam [Cu(CH₃NH₂)₄](OH)₂.
• Phản ứng với HNO₂: alkylamine bậc 1 tạo alcohol + N₂↑; aniline phản ứng ở 0–5°C tạo muối diazonium [C₆H₅N₂⁺Cl⁻].
• Aniline tác dụng với nước bromine tạo kết tủa trắng 2,4,6-tribromoaniline.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý tính base & đổi màu quỳ',
            items: [
              'Aniline (C₆H₅NH₂) có tính base rất yếu (yếu hơn NH₃), KHÔNG làm đổi màu quỳ tím hay phenolphthalein.',
              'So sánh lực base trong dung dịch nước: Alkylamine bậc 2 > Alkylamine bậc 1 > NH₃ > Arylamine (Aniline).',
            ],
          },
          {
            type: 'tip',
            title: 'Mẹo nhận biết nhanh',
            items: [
              'Phân biệt CH₃NH₂ và C₆H₅NH₂: dùng quỳ tím ẩm (CH₃NH₂ hoá xanh) hoặc nước Br₂ (C₆H₅NH₂ tạo kết tủa trắng).',
            ],
          },
        ],
      },
      {
        id: 302,
        chapter_id: 3,
        section_key: '8.2',
        title: '2. Amino acid & Tính chất điện di',
        order_index: 2,
        updated_at: '2026-01-01',
        content: `a) Khái niệm, cấu tạo & danh pháp thường gặp
Amino acid là hợp chất hữu cơ tạp chức chứa đồng thời nhóm amino (-NH₂) và nhóm carboxyl (-COOH). Trong tinh thể và dung dịch, amino acid tồn tại chủ yếu ở dạng ion lưỡng cực (⁺H₃N-R-COO⁻), nên là chất rắn có nhiệt độ nóng chảy cao và dễ tan trong nước.
5 α-amino acid quan trọng cần nhớ:
• Glycine (Gly, M = 75): H₂N-CH₂-COOH (aminoethanoic acid) — trung tính
• Alanine (Ala, M = 89): CH₃-CH(NH₂)-COOH (2-aminopropanoic acid) — trung tính
• Valine (Val, M = 117): (CH₃)₂CH-CH(NH₂)-COOH (2-amino-3-methylbutanoic acid) — trung tính
• Lysine (Lys, M = 146): H₂N-[CH₂]₄-CH(NH₂)-COOH (2,6-diaminohexanoic acid) — 2 nhóm NH₂, 1 COOH → làm quỳ tím hoá xanh
• Glutamic acid (Glu, M = 147): HOOC-[CH₂]₂-CH(NH₂)-COOH (2-aminopentane-1,5-dioic acid) — 1 NH₂, 2 COOH → làm quỳ tím hoá hồng

b) Tính chất hoá học & điện di
• Tính lưỡng tính: tác dụng cả với acid mạnh (HCl) và base mạnh (NaOH).
• Phản ứng ester hoá nhóm -COOH với alcohol khi có HCl hoặc H₂SO₄ đặc.
• Phản ứng trùng ngưng của ε- và ω-amino acid (như 6-aminohexanoic acid → tơ capron).
• Tính chất điện di: tuỳ pH môi trường, amino acid tồn tại ở dạng cation (pH thấp, dịch chuyển về cực âm), ion lưỡng cực (pH = pI, hầu như không di chuyển) hoặc anion (pH cao, dịch chuyển về cực dương) → ứng dụng để tách hỗn hợp amino acid.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý điện di & quỳ tím',
            items: [
              'Tại pH = 6,0 (trung tính): Lysine (pI ≈ 9,7) tích điện dương nên di chuyển về cực âm (−); Glutamic acid (pI ≈ 3,2) tích điện âm nên di chuyển về cực dương (+); Glycine/Alanine gần như đứng yên.',
              'Nhớ chính xác phân tử khối 5 amino acid: Gly (75), Ala (89), Val (117), Lys (146), Glu (147).',
            ],
          },
        ],
      },
      {
        id: 303,
        chapter_id: 3,
        section_key: '8.3',
        title: '3. Peptide, Protein và Enzyme',
        order_index: 3,
        updated_at: '2026-01-01',
        content: `a) Peptide
• Peptide là hợp chất tạo bởi các đơn vị α-amino acid liên kết qua liên kết peptide (-CO-NH-). Thứ tự viết bắt đầu từ amino acid đầu N (còn -NH₂) và kết thúc là amino acid đầu C (còn -COOH).
• Số liên kết peptide trong n-peptide mạch hở = n − 1.
• Phản ứng thuỷ phân: trong môi trường acid, base hoặc enzyme tạo các peptide ngắn hơn hoặc α-amino acid (muối tương ứng nếu môi trường kiềm/acid).
• Phản ứng màu biuret: các peptide có TỪ 2 LIÊN KẾT PEPTIDE TRỞ LÊN (tức từ tripeptide trở lên) tác dụng với Cu(OH)₂/kiềm tạo phức màu TÍM đặc trưng (dipeptide KHÔNG cho màu biuret).

b) Protein & Enzyme
• Protein gồm protein dạng hình sợi (keratin ở tóc/móng, collagen — không tan) và protein dạng hình cầu (albumin lòng trắng trứng, hemoglobin máu — tan tạo dung dịch keo).
• Tính chất hoá học protein: thuỷ phân tạo α-amino acid; phản ứng màu biuret (tím) với Cu(OH)₂/OH⁻; tạo chất rắn màu VÀNG với HNO₃ đặc; bị ĐÔNG TỤ bởi nhiệt, acid, base hoặc ion kim loại nặng (như nấu riêu cua, luộc trứng).
• Enzyme: phần lớn là protein có vai trò xúc tác sinh học với tính chọn lọc cực cao và tốc độ phản ứng vượt trội xúc tác hoá học.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý bẫy Peptide – Protein',
            items: [
              'Dipeptide (ví dụ Gly-Ala) chỉ có 1 liên kết peptide nên KHÔNG cho phản ứng màu biuret! Phải từ tripeptide (≥ 2 liên kết peptide) trở lên mới tạo phức màu tím.',
              'Số liên kết peptide trong n-peptide mạch hở = n − 1. Đếm kỹ tên gọi: Gly-Ala-Val là tripeptide (3 gốc, 2 liên kết peptide).',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 4,
    subject_id: 1,
    order_index: 4,
    code: 'CD9-POLYMER',
    title: 'Chủ đề 9: Polymer',
    description:
      'Đại cương về polymer, phản ứng trùng hợp/trùng ngưng, và vật liệu polymer (chất dẻo, composite, tơ, cao su).',
    cover_image: '/src/assets/images/chapter_polymer_1795743154399.jpg',
    is_published: 1,
    subject_name: 'Hóa học 12',
    section_count: 3,
    exam_count: 1,
    part_a_pdf_url: '/assets/part-a/ch9_part_a.pdf',
    sections: [
      {
        id: 401,
        chapter_id: 4,
        section_key: '9.1',
        title: '1. Đại cương về Polymer',
        order_index: 1,
        updated_at: '2026-01-01',
        content: `a) Khái niệm & tính chất vật lí
Polymer là hợp chất có phân tử khối rất lớn do nhiều đơn vị nhỏ (mắt xích) liên kết với nhau tạo nên.
• Polymer nhiệt dẻo: bị nóng chảy khi đun nóng (PE, PP, PVC, PS).
• Polymer nhiệt rắn: không bị nóng chảy mà bị phân huỷ bởi nhiệt (nhựa PPF – poly(phenol formaldehyde)).
• Hầu hết polymer không bay hơi, không tan trong nước, một số tan được trong dung môi hữu cơ thích hợp.

b) Tính chất hoá học (3 loại phản ứng)
1) Phản ứng cắt mạch polymer: phân huỷ nhiệt (depolymer hoá PP → propylene, PS → styrene) hoặc thuỷ phân tinh bột/cellulose/polyamide/polyester tạo monomer.
2) Phản ứng tăng mạch polymer: khâu mạch tạo mạng lưới không gian (lưu hoá cao su bằng lưu huỳnh tạo cầu nối -S-S-).
3) Phản ứng giữ nguyên mạch polymer: tác dụng vào nhóm thế hoặc nối đôi không làm đổi chiều dài mạch (ví dụ thuỷ phân nhóm acetate của poly(vinyl acetate) thành poly(vinyl alcohol), hoặc chlorine hoá PVC).

c) Hai phương pháp tổng hợp chính
• Trùng hợp: kết hợp các monomer có liên kết bội (C=C) hoặc vòng kém bền (caprolactam) → chỉ tạo polymer.
• Trùng ngưng: kết hợp các monomer có ít nhất 2 nhóm chức phản ứng được với nhau, kèm tách ra phân tử nhỏ (thường là H₂O) — như điều chế nylon-6,6, tơ lapsan (PET), nhựa PPF.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý phân biệt phản ứng',
            items: [
              'Tơ capron có thể điều chế bằng CẢ HAI cách: trùng ngưng 6-aminohexanoic acid HOOC-[CH₂]₅-NH₂ HOẶC trùng hợp mở vòng caprolactam.',
              'Phản ứng giữ nguyên mạch polymer (như thuỷ phân poly(vinyl acetate) → PVA) KHÔNG làm đứt mạch chính.',
            ],
          },
        ],
      },
      {
        id: 402,
        chapter_id: 4,
        section_key: '9.2',
        title: '2. Chất dẻo và Vật liệu Composite',
        order_index: 2,
        updated_at: '2026-01-01',
        content: `a) Chất dẻo
Chất dẻo là vật liệu polymer có tính dẻo.
• Điều chế bằng trùng hợp: Polyethylene (PE), Polypropylene (PP), Poly(vinyl chloride) (PVC), Polystyrene (PS), Poly(methyl methacrylate) (thuỷ tinh hữu cơ plexiglas).
• Điều chế bằng trùng ngưng: Poly(phenol formaldehyde) (PPF).
• Vấn đề môi trường: chất dẻo khó phân huỷ sinh học → cần hạn chế rác thải nhựa, ưu tiên tái chế (không khuyến khích đốt bừa bãi vì sinh khí độc như HCl từ PVC, dioxin) và phát triển polymer phân huỷ sinh học (PLA).

b) Vật liệu composite
• Gồm 2 thành phần chính: Vật liệu cốt (sợi thuỷ tinh, sợi carbon, bột gỗ, hạt...) đảm bảo độ bền cơ học và Vật liệu nền (polymer nhiệt dẻo/nhiệt rắn) giúp kết dính và tạo tính thống nhất.
• Ứng dụng: composite cốt sợi chế tạo vỏ máy bay, tàu thuyền, xe đạp, bồn chứa; composite cốt hạt sản xuất gỗ nhựa, bê tông nhựa.`,
        notes: [
          {
            type: 'tip',
            title: 'Ghi nhớ nhanh Chất dẻo & Composite',
            items: [
              'Nhựa nhiệt dẻo (PE, PP, PVC, PS, PMMA) tái chế được bằng cách nấu chảy; nhựa nhiệt rắn (PPF) không nóng chảy khi đun.',
              'Mắt xích PVC: -CH₂-CH(Cl)- (M = 62,5); PS: -CH₂-CH(C₆H₅)- (M = 104); PE: -CH₂-CH₂- (M = 28).',
            ],
          },
        ],
      },
      {
        id: 403,
        chapter_id: 4,
        section_key: '9.3',
        title: '3. Tơ và Cao su',
        order_index: 3,
        updated_at: '2026-01-01',
        content: `a) Tơ
Tơ là polymer có dạng sợi mảnh, bền nhất định, mạch không phân nhánh xếp song song. Phân loại 3 nguồn gốc:
• Tơ tự nhiên: bông, len, đay, tơ tằm.
• Tơ bán tổng hợp (nhân tạo): chế biến hoá học từ polymer thiên nhiên (cellulose) → tơ visco, tơ cellulose acetate.
• Tơ tổng hợp:
  - Tơ nylon-6,6 (poly(hexamethylene adipamide)): trùng ngưng hexamethylenediamine + adipic acid.
  - Tơ capron (polycaproamide): trùng ngưng 6-aminohexanoic acid hoặc trùng hợp mở vòng caprolactam.
  - Tơ nitron (olon, polyacrylonitrile): trùng hợp acrylonitrile (CH₂=CH-CN), dai, giữ nhiệt tốt dùng may áo ấm.

b) Cao su
Cao su là vật liệu polymer có tính đàn hồi:
• Cao su tự nhiên: cấu tạo từ các mắt xích isoprene có cấu hình cis-1,4. Khi lưu hoá với S tạo cầu nối disulfide giúp tăng độ đàn hồi, chịu nhiệt và chống mài mòn.
• Cao su tổng hợp:
  - Cao su buna: trùng hợp buta-1,3-diene (CH₂=CH-CH=CH₂).
  - Cao su buna-S: đồng trùng hợp buta-1,3-diene + styrene (C₆H₅CH=CH₂).
  - Cao su buna-N: đồng trùng hợp buta-1,3-diene + acrylonitrile (CH₂=CH-CN) — làm găng tay nitrile y tế.
  - Cao su chloroprene & cao su isoprene.`,
        notes: [
          {
            type: 'warning',
            title: 'Lưu ý phân loại Tơ & Cao su',
            items: [
              'Tơ visco và tơ cellulose acetate thuộc loại TƠ BÁN TỔNG HỢP (nhân tạo), KHÔNG phải tơ tổng hợp và KHÔNG phải tơ tự nhiên.',
              'Tơ nitron (olon) điều chế từ trùng hợp acrylonitrile CH₂=CH-CN (thuộc loại tơ tổng hợp, KHÔNG phải trùng ngưng).',
              'Tơ nylon-6,6, tơ capron kém bền trong môi trường acid mạnh và kiềm mạnh do có liên kết peptide/amide -CO-NH- dễ bị thuỷ phân.',
            ],
          },
        ],
      },
    ],
  },
];

function buildStaticQuestions(): StaticQuestion[] {
  const byKey = rawSeedQuestions as Record<
    string,
    {
      MCQ: any[];
      TRUE_FALSE: any[];
      SHORT_ANSWER: any[];
    }
  >;
  const chapterKeyMap: Record<string, { id: number; title: string }> = {
    '6': { id: 1, title: 'Chủ đề 6: Ester – Lipid' },
    '7': { id: 2, title: 'Chủ đề 7: Carbohydrate' },
    '8': { id: 3, title: 'Chủ đề 8: Hợp chất chứa Nitrogen' },
    '9': { id: 4, title: 'Chủ đề 9: Polymer' },
  };
  const list: StaticQuestion[] = [];
  let qId = 1;

  for (const key of ['6', '7', '8', '9']) {
    const ch = chapterKeyMap[key];
    const group = byKey[key];
    if (!group) continue;

    for (const m of group.MCQ || []) {
      const diff = m.cognitive_level === 'BIET' ? 'EASY' : m.cognitive_level === 'VAN_DUNG_CAO' ? 'HARD' : 'MEDIUM';
      list.push({
        id: qId++,
        chapter_id: ch.id,
        source_part: m.part || 'C',
        question_type: 'MCQ',
        cognitive_level: m.cognitive_level || 'BIET',
        difficulty: diff,
        topic: ch.title,
        prompt: m.prompt,
        options: ['A', 'B', 'C', 'D'].map((lbl) => ({ label: lbl, content: m.options?.[lbl] || '' })),
        correct_answer: m.answer,
        equivalent_answers: [],
        unit: '',
        tolerance: 0,
        explanation: m.explanation || '',
        is_published: 1,
        review_status: 'APPROVED',
      });
    }

    for (const tf of group.TRUE_FALSE || []) {
      const diff = tf.cognitive_level === 'BIET' ? 'EASY' : tf.cognitive_level === 'VAN_DUNG_CAO' ? 'HARD' : 'MEDIUM';
      list.push({
        id: qId++,
        chapter_id: ch.id,
        source_part: tf.part || 'C',
        question_type: 'TRUE_FALSE',
        cognitive_level: tf.cognitive_level || 'HIEU',
        difficulty: diff,
        topic: ch.title,
        prompt: tf.prompt,
        options: ['a', 'b', 'c', 'd'].map((lbl) => ({ label: lbl, content: tf.statements?.[lbl] || '' })),
        correct_answer: JSON.stringify(tf.answer || {}),
        equivalent_answers: [],
        unit: '',
        tolerance: 0,
        explanation: tf.explanation || '',
        is_published: 1,
        review_status: 'APPROVED',
      });
    }

    for (const sa of group.SHORT_ANSWER || []) {
      const diff = sa.cognitive_level === 'BIET' ? 'EASY' : sa.cognitive_level === 'VAN_DUNG_CAO' ? 'HARD' : 'MEDIUM';
      const dotForm = String(sa.answer || '').replace(',', '.');
      list.push({
        id: qId++,
        chapter_id: ch.id,
        source_part: sa.part || 'C',
        question_type: 'SHORT_ANSWER',
        cognitive_level: sa.cognitive_level || 'VAN_DUNG',
        difficulty: diff,
        topic: ch.title,
        prompt: sa.prompt,
        options: [],
        correct_answer: String(sa.answer || ''),
        equivalent_answers: dotForm !== sa.answer ? [dotForm] : [],
        unit: '',
        tolerance: 0.05,
        explanation: sa.explanation || '',
        is_published: 1,
        review_status: 'APPROVED',
      });
    }
  }

  return list;
}

export const STATIC_QUESTIONS: StaticQuestion[] = buildStaticQuestions();

export function selectExamQuestionsForChapter(
  chapterId: number,
  examMode: 'STANDARD' | 'PRACTICE',
  extraPool: StaticQuestion[] = []
): number[] {
  const pool = [...STATIC_QUESTIONS, ...extraPool].filter((q) => q.chapter_id === chapterId && q.is_published === 1);
  const mcqs = pool.filter((q) => q.question_type === 'MCQ');
  const tfs = pool.filter((q) => q.question_type === 'TRUE_FALSE');
  const shorts = pool.filter((q) => q.question_type === 'SHORT_ANSWER');

  if (examMode === 'STANDARD') {
    return [
      ...mcqs.slice(0, 18).map((q) => q.id),
      ...tfs.slice(0, 4).map((q) => q.id),
      ...shorts.slice(0, 6).map((q) => q.id),
    ];
  }
  return [
    ...mcqs.slice(0, 10).map((q) => q.id),
    ...tfs.slice(0, 2).map((q) => q.id),
    ...shorts.slice(0, 3).map((q) => q.id),
  ];
}

export const STATIC_EXAMS: StaticExamDef[] = [
  {
    id: 'static-exam-ch6',
    title: 'Đề kiểm tra chuẩn – Chủ đề 6: Ester – Lipid (28 câu / 10 điểm)',
    chapter_id: 1,
    class_code: 'HOA12A1',
    exam_mode: 'STANDARD',
    duration_minutes: 45,
    max_attempts: 0,
    release_policy: 'IMMEDIATE',
    show_explanation_policy: 'IMMEDIATE',
    status: 'PUBLISHED',
    question_ids: selectExamQuestionsForChapter(1, 'STANDARD'),
  },
  {
    id: 'static-exam-ch7',
    title: 'Đề kiểm tra chuẩn – Chủ đề 7: Carbohydrate (28 câu / 10 điểm)',
    chapter_id: 2,
    class_code: 'HOA12A1',
    exam_mode: 'STANDARD',
    duration_minutes: 45,
    max_attempts: 0,
    release_policy: 'IMMEDIATE',
    show_explanation_policy: 'IMMEDIATE',
    status: 'PUBLISHED',
    question_ids: selectExamQuestionsForChapter(2, 'STANDARD'),
  },
  {
    id: 'static-exam-ch8',
    title: 'Đề kiểm tra chuẩn – Chủ đề 8: Hợp chất chứa Nitrogen (28 câu / 10 điểm)',
    chapter_id: 3,
    class_code: 'HOA12A1',
    exam_mode: 'STANDARD',
    duration_minutes: 45,
    max_attempts: 0,
    release_policy: 'IMMEDIATE',
    show_explanation_policy: 'IMMEDIATE',
    status: 'PUBLISHED',
    question_ids: selectExamQuestionsForChapter(3, 'STANDARD'),
  },
  {
    id: 'static-exam-ch9',
    title: 'Đề kiểm tra chuẩn – Chủ đề 9: Polymer (28 câu / 10 điểm)',
    chapter_id: 4,
    class_code: 'HOA12A1',
    exam_mode: 'STANDARD',
    duration_minutes: 45,
    max_attempts: 0,
    release_policy: 'IMMEDIATE',
    show_explanation_policy: 'IMMEDIATE',
    status: 'PUBLISHED',
    question_ids: selectExamQuestionsForChapter(4, 'STANDARD'),
  },
  {
    id: 'static-exam-ch6-practice',
    title: 'Luyện tập nhanh – Chủ đề 6: Ester & Lipid (15 câu)',
    chapter_id: 1,
    class_code: 'HOA12A1',
    exam_mode: 'PRACTICE',
    duration_minutes: 20,
    max_attempts: 0,
    release_policy: 'IMMEDIATE',
    show_explanation_policy: 'IMMEDIATE',
    status: 'PUBLISHED',
    question_ids: selectExamQuestionsForChapter(1, 'PRACTICE'),
  },
];

export const STATIC_LIBRARY = [
  ...STATIC_CHAPTERS.map((ch) => ({
    id: `static-lib-ch-${ch.id}`,
    chapter_id: ch.id,
    chapter_title: ch.title,
    subject_name: 'Hóa học 12',
    teacher_name: 'Ban Chuyên môn Hóa 12',
    title: `Tóm tắt Kiến thức Cần nhớ (Phần A) – ${ch.title}`,
    topic: ch.title,
    resource_type: 'PDF_THEORY',
    description: `Tài liệu lý thuyết Phần A được tách an toàn từ giáo án ${ch.title} (không bao gồm phần bài tập GV).`,
    external_url: ch.part_a_pdf_url,
    has_file: true,
    is_public: true,
    is_favorite: false,
    created_at: '2026-01-01T00:00:00Z',
  })),
  {
    id: 'static-lib-formula-aa',
    chapter_id: 3,
    chapter_title: 'Chủ đề 8: Hợp chất chứa Nitrogen',
    subject_name: 'Hóa học 12',
    teacher_name: 'Ban Chuyên môn Hóa 12',
    title: 'Bảng tổng hợp 5 α-Amino acid & Phản ứng màu Biuret',
    topic: 'Amino acid & Peptide',
    resource_type: 'FORMULA_SHEET',
    description:
      'Bảng tra nhanh công thức, phân tử khối (Gly 75, Ala 89, Val 117, Lys 146, Glu 147), tính điện di theo pH và phản ứng đặc trưng.',
    external_url: '/assets/part-a/ch8_part_a.pdf',
    has_file: true,
    is_public: true,
    is_favorite: false,
    created_at: '2026-01-01T00:00:00Z',
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizeShortNumber(raw: string, unit: string): { num: number | null; text: string } {
  let cleaned = (raw || '').trim().toLowerCase();
  if (unit) {
    const u = unit.trim().toLowerCase();
    if (u && cleaned.endsWith(u)) {
      cleaned = cleaned.slice(0, cleaned.length - u.length).trim();
    }
  }
  const normalizedNumStr = cleaned.replace(/\s+/g, '').replace(',', '.');
  if (/^[-+]?\d+(?:\.\d+)?$/.test(normalizedNumStr)) {
    return { num: parseFloat(normalizedNumStr), text: normalizedNumStr };
  }
  return { num: null, text: cleaned };
}

export function gradeExamAttemptQuestions(
  questions: StaticQuestion[],
  answersMap: Record<number, string>,
  examMode: 'STANDARD' | 'PRACTICE'
) {
  const mcqs = questions.filter((q) => q.question_type === 'MCQ');
  const tfs = questions.filter((q) => q.question_type === 'TRUE_FALSE');
  const shorts = questions.filter((q) => q.question_type === 'SHORT_ANSWER');

  const mcqScorePerQ = examMode === 'STANDARD' ? 0.25 : round2(4.5 / Math.max(1, mcqs.length));
  const tfScorePerQ = examMode === 'STANDARD' ? 1.0 : round2(4.0 / Math.max(1, tfs.length));
  const shortScorePerQ = examMode === 'STANDARD' ? 0.25 : round2(1.5 / Math.max(1, shorts.length));
  const tfRules: Record<string, number> = { '1': 0.1, '2': 0.25, '3': 0.5, '4': 1.0 };

  let part1Score = 0;
  let part2Score = 0;
  let part3Score = 0;
  let correctCount = 0;

  const cogStats: Record<string, { total: number; correct: number; earned: number; max: number }> = {
    BIET: { total: 0, correct: 0, earned: 0, max: 0 },
    HIEU: { total: 0, correct: 0, earned: 0, max: 0 },
    VAN_DUNG: { total: 0, correct: 0, earned: 0, max: 0 },
    VAN_DUNG_CAO: { total: 0, correct: 0, earned: 0, max: 0 },
  };

  const itemResults: {
    question: StaticQuestion;
    section_part: 1 | 2 | 3;
    max_score: number;
    student_answer: string;
    is_correct: boolean;
    score_awarded: number;
  }[] = [];

  for (const q of questions) {
    const payload = answersMap[q.id] || '';
    const sectionPart: 1 | 2 | 3 = q.question_type === 'MCQ' ? 1 : q.question_type === 'TRUE_FALSE' ? 2 : 3;
    const maxScore = sectionPart === 1 ? mcqScorePerQ : sectionPart === 2 ? tfScorePerQ : shortScorePerQ;
    const cog = cogStats[q.cognitive_level] || cogStats.BIET;
    cog.total += 1;
    cog.max = round2(cog.max + maxScore);

    let awarded = 0;
    let isCorrect = false;

    if (q.question_type === 'MCQ') {
      if (payload.trim().toUpperCase() === q.correct_answer.trim().toUpperCase()) {
        isCorrect = true;
        awarded = maxScore;
      }
      part1Score = round2(part1Score + awarded);
    } else if (q.question_type === 'TRUE_FALSE') {
      let stuObj: Record<string, string> = {};
      let keyObj: Record<string, string> = {};
      try {
        stuObj = payload ? JSON.parse(payload) : {};
      } catch {
        stuObj = {};
      }
      try {
        keyObj = q.correct_answer ? JSON.parse(q.correct_answer) : {};
      } catch {
        keyObj = {};
      }
      let rightSub = 0;
      for (const k of ['a', 'b', 'c', 'd']) {
        if (stuObj[k] && keyObj[k] && stuObj[k] === keyObj[k]) rightSub++;
      }
      if (rightSub > 0) {
        const ruleScore = tfRules[String(rightSub)] || 0;
        awarded = round2(ruleScore * maxScore);
        if (rightSub === 4) isCorrect = true;
      }
      part2Score = round2(part2Score + awarded);
    } else {
      const stu = normalizeShortNumber(payload, q.unit);
      const candidates = [q.correct_answer, ...(q.equivalent_answers || [])];
      for (const cand of candidates) {
        const key = normalizeShortNumber(String(cand || ''), q.unit);
        if (stu.num !== null && key.num !== null) {
          if (Math.abs(stu.num - key.num) <= Math.max(0.05, q.tolerance || 0)) {
            isCorrect = true;
            break;
          }
        } else if (stu.text && key.text && stu.text === key.text) {
          isCorrect = true;
          break;
        }
      }
      if (isCorrect) awarded = maxScore;
      part3Score = round2(part3Score + awarded);
    }

    if (isCorrect) {
      correctCount += 1;
      cog.correct += 1;
    }
    cog.earned = round2(cog.earned + awarded);

    itemResults.push({
      question: q,
      section_part: sectionPart,
      max_score: maxScore,
      student_answer: payload,
      is_correct: isCorrect,
      score_awarded: awarded,
    });
  }

  const totalScore = Math.min(10, round2(part1Score + part2Score + part3Score));
  return {
    total_score: totalScore,
    part1_score: part1Score,
    part2_score: part2Score,
    part3_score: part3Score,
    correctCount,
    cognitive_breakdown: cogStats,
    itemResults,
  };
}
