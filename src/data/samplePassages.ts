import type { ReadingTest } from '../types/ielts';

export const SAMPLE_PASSAGES: ReadingTest[] = [
  {
    id: 'vertical-farming-11-types',
    part: 3,
    title: 'The Rise of Vertical Farming in Megacities',
    subtitle: 'Full 11-Type IELTS Academic Reading Practice & Distractor Analysis',
    topic: 'Environment & Technology',
    bandLevel: 'Band 7.5 - 8.5',
    source: 'IELTS Reading Master Sample',
    paragraphs: [
      {
        id: 'A',
        text: 'As global urban populations are projected to exceed six billion by 2045, traditional horizontal agriculture faces unprecedented strain from soil degradation, erratic rainfall, and sprawling city boundaries. Vertical farming—the practice of growing crops in vertically stacked layers indoors—has emerged as a promising supplement rather than a complete replacement for conventional rural farms. Unlike open-field cultivation, these controlled-environment facilities can operate year-round regardless of frost or drought, delivering fresh leafy greens within hours of harvest.',
      },
      {
        id: 'B',
        text: 'A pivotal breakthrough in indoor cultivation came from Dr. Dickson Despommier, a professor of public health at Columbia University, who popularized the modern skyscraper farm concept in 1999. While early skeptics dismissed his classroom designs as architecturally extravagant, Dr. Helena Lindqvist of the Nordic Agri-Tech Institute later demonstrated through pilot trials in Stockholm that stacked hydroponic racks could cut water consumption by up to 95 percent compared with open-field irrigation. Meanwhile, economist Marcus Vance warned that without cheaper renewable electricity, high energy bills for artificial LED lighting would restrict commercial farms to fast-growing, high-margin herbs.',
      },
      {
        id: 'C',
        text: 'Inside a typical hydroponic tower, plant roots are suspended in nutrient-rich mineral water rather than soil, eliminating the need for chemical pesticides. The growing cycle begins when seeds are placed into biodegradable coconut-husk plugs inside a climate-controlled germination chamber. Once seedlings sprout, robotic arms transfer them to vertical LED-lit shelves where sensors continuously monitor humidity and carbon dioxide levels. Finally, automated harvesters trim the mature produce and route it directly to cold-storage packaging lines.',
      },
      {
        id: 'D',
        text: 'Nevertheless, critics contend that the environmental benefits of vertical farms are frequently overstated when fossil fuels power their lighting and HVAC systems. A 2023 life-cycle assessment revealed that a kilogram of indoor-grown lettuce can generate nearly triple the carbon footprint of field-grown lettuce transported from neighboring regions if the facility relies on a coal-heavy grid. Consequently, industry leaders are increasingly co-locating vertical farms next to solar parks or capturing waste heat from nearby data centers to offset energy costs.',
      },
      {
        id: 'E',
        text: 'Looking ahead, researchers agree that vertical farming will not feed the world with calorie-dense staple grains such as wheat, rice, or maize, because those crops require vast amounts of light energy per kilogram of edible yield. Instead, urban planners view these facilities as vital resilience hubs that stabilize local supply chains for perishable vegetables during extreme weather events and geopolitical disruptions.',
      },
    ],
    questions: [
      {
        id: 'Q1',
        number: 1,
        type: 'True / False / Not Given',
        prompt: 'Vertical farming is expected to completely replace traditional outdoor agriculture in the near future.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        paragraphId: 'A',
        evidenceQuote:
          'Vertical farming—the practice of growing crops in vertically stacked layers indoors—has emerged as a promising supplement rather than a complete replacement for conventional rural farms.',
        explanationVi:
          'Đoạn A nêu rõ canh tác thẳng đứng nổi lên như một "promising supplement rather than a complete replacement" (sự bổ sung đầy hứa hẹn chứ KHÔNG phải sự thay thế hoàn toàn) cho nông trại truyền thống. Thông tin câu hỏi trái ngược hoàn toàn với bài đọc nên đáp án là FALSE.',
        distractorsVi:
          'Bẫy từ khóa (Keyword Trap): Câu hỏi dùng cụm "completely replace" ăn khớp với "complete replacement" trong bài. Người học đọc lướt thấy cụm từ giống hệt rất dễ chọn nhầm TRUE nếu bỏ sót từ phủ định "rather than" (thay vì) đứng ngay trước đó.',
      },
      {
        id: 'Q2',
        number: 2,
        type: 'Yes / No / Not Given',
        prompt: 'The writer believes that vertical farms are currently capable of supplying the world with staple grain crops like wheat and rice.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        paragraphId: 'E',
        evidenceQuote:
          'Looking ahead, researchers agree that vertical farming will not feed the world with calorie-dense staple grains such as wheat, rice, or maize, because those crops require vast amounts of light energy per kilogram of edible yield.',
        explanationVi:
          'Đoạn E khẳng định các nhà nghiên cứu đồng thuận rằng canh tác thẳng đứng "will not feed the world with calorie-dense staple grains such as wheat, rice, or maize". Quan điểm này trái ngược với nhận định trong câu hỏi nên chọn NO.',
        distractorsVi:
          'Bẫy đồng nghĩa & đối lập: Bài đọc có nhắc đủ các từ "wheat, rice, staple grains, feed the world", khiến thí sinh tìm kiếm từ khóa dễ bị đánh lừa. Tuy nhiên cụm "will not" + lý do "require vast amounts of light energy" phủ nhận hoàn toàn khả năng này.',
      },
      {
        id: 'Q3',
        number: 3,
        type: 'Multiple Choice',
        prompt: 'According to the 2023 life-cycle assessment in Paragraph D, what factor determines whether indoor lettuce has a much higher carbon footprint than field-grown lettuce?',
        options: [
          'A. The distance required to transport the lettuce to supermarkets',
          'B. The reliance of the facility on an electricity grid powered heavily by coal',
          'C. The use of automated harvesters and cold-storage packaging',
          'D. The type of coconut-husk plugs used during germination',
        ],
        correctAnswer: 'B',
        paragraphId: 'D',
        evidenceQuote:
          'A 2023 life-cycle assessment revealed that a kilogram of indoor-grown lettuce can generate nearly triple the carbon footprint of field-grown lettuce transported from neighboring regions if the facility relies on a coal-heavy grid.',
        explanationVi:
          'Đoạn D chỉ ra rau xà lách trồng trong nhà tạo lượng khí thải carbon gấp gần 3 lần "if the facility relies on a coal-heavy grid" (nếu cơ sở phụ thuộc vào lưới điện dùng nhiều than đá). Đáp án B diễn giải chính xác điều kiện này.',
        distractorsVi:
          'Bẫy nhiễu (Distractor): Phương án A nhắc đến "transported from neighboring regions" — cụm này có thật trong câu nhưng chỉ dùng để mô tả rau ngoài đồng làm đối tượng so sánh, không phải nguyên nhân gây phát thải cao của rau trồng trong nhà. Phương án C và D lấy chi tiết từ đoạn C (lạc đoạn).',
      },
      {
        id: 'Q4',
        number: 4,
        type: 'Matching Headings',
        prompt: 'Choose the most suitable heading for Paragraph D.',
        options: [
          'i. Hidden environmental costs linked to power sources',
          'ii. How robotic arms harvest indoor crops',
          'iii. The history of skyscraper farm architecture',
          'iv. Why leafy greens taste better when grown indoors',
        ],
        correctAnswer: 'i',
        paragraphId: 'D',
        evidenceQuote:
          'Nevertheless, critics contend that the environmental benefits of vertical farms are frequently overstated when fossil fuels power their lighting and HVAC systems.',
        explanationVi:
          'Câu chủ đề đoạn D nói về việc lợi ích môi trường bị thổi phồng khi dùng nhiên liệu hóa thạch cho hệ thống chiếu sáng và HVAC, kèm số liệu khí thải carbon cao và giải pháp năng lượng mặt trời/nhiệt thải. Tiêu đề (i) "Chi phí môi trường ẩn giấu gắn liền với nguồn điện" bao quát trọn vẹn ý chính đoạn D.',
        distractorsVi:
          'Bẫy chi tiết phụ vs Ý chính: Tiêu đề (ii) nhắc "robotic arms" xuất hiện ở đoạn C; tiêu đề (iii) nhắc "skyscraper farm" xuất hiện ở đoạn B. Cả hai đều là bẫy nhớ nhầm đoạn. Tiêu đề (iv) là thông tin không hề có trong bài (Not Given).',
      },
      {
        id: 'Q5',
        number: 5,
        type: 'Matching Information',
        prompt: 'Which paragraph mentions a way of reusing thermal energy from another type of building to lower operating expenses?',
        options: ['A', 'B', 'C', 'D', 'E'],
        correctAnswer: 'D',
        paragraphId: 'D',
        evidenceQuote:
          'Consequently, industry leaders are increasingly co-locating vertical farms next to solar parks or capturing waste heat from nearby data centers to offset energy costs.',
        explanationVi:
          'Đoạn D đề cập việc "capturing waste heat from nearby data centers to offset energy costs" — tương ứng với "reusing thermal energy" (tái sử dụng nhiệt thải) từ "another type of building" (trung tâm dữ liệu) để "lower operating expenses" (bù đắp chi phí năng lượng).',
        distractorsVi:
          'Bẫy Paraphrase: Bài không dùng từ "thermal energy" hay "operating expenses" mà paraphrase thành "waste heat" và "energy costs". Thí sinh chỉ tìm từ khóa y hệt sẽ bỏ sót đoạn D và dễ chọn nhầm đoạn B (nói về "high energy bills").',
      },
      {
        id: 'Q6',
        number: 6,
        type: 'Matching Features',
        prompt: 'Match the statement with the correct person: "Demonstrated through real-world testing that indoor hydroponic systems dramatically reduce water usage."',
        options: [
          'A. Dr. Dickson Despommier',
          'B. Dr. Helena Lindqvist',
          'C. Marcus Vance',
        ],
        correctAnswer: 'B',
        paragraphId: 'B',
        evidenceQuote:
          'Dr. Helena Lindqvist of the Nordic Agri-Tech Institute later demonstrated through pilot trials in Stockholm that stacked hydroponic racks could cut water consumption by up to 95 percent compared with open-field irrigation.',
        explanationVi:
          'Đoạn B nêu rõ Tiến sĩ Helena Lindqvist đã chứng minh qua các thử nghiệm thực tế (pilot trials) tại Stockholm rằng giá thủy canh xếp tầng giảm tới 95% lượng nước tiêu thụ.',
        distractorsVi:
          'Bẫy nhiều tên riêng trong cùng 1 đoạn: Đoạn B có cả 3 nhân vật. Despommier là người phổ biến khái niệm (1999), còn Marcus Vance là nhà kinh tế học cảnh báo về giá điện LED. Nếu không đọc kỹ chủ ngữ từng câu trong đoạn B, rất dễ nối nhầm sang Despommier.',
      },
      {
        id: 'Q7',
        number: 7,
        type: 'Matching Sentence Endings',
        prompt: 'Complete the sentence: "According to economist Marcus Vance, expensive electricity for LED lighting could..."',
        options: [
          'A. ...force indoor farms to focus only on profitable, quick-harvest crops.',
          'B. ...eliminate the need for chemical pesticides in urban towers.',
          'C. ...cause urban populations to exceed six billion by 2045.',
          'D. ...make coconut-husk plugs too expensive for germination.',
        ],
        correctAnswer: 'A',
        paragraphId: 'B',
        evidenceQuote:
          'Meanwhile, economist Marcus Vance warned that without cheaper renewable electricity, high energy bills for artificial LED lighting would restrict commercial farms to fast-growing, high-margin herbs.',
        explanationVi:
          'Vế câu gốc nói về hệ quả của hóa đơn điện cao cho đèn LED. Đoạn B viết điều này sẽ "restrict commercial farms to fast-growing, high-margin herbs" (giới hạn các trang trại ở những loại rau thơm mọc nhanh, lợi nhuận cao) — khớp chính xác với phương án A ("profitable, quick-harvest crops").',
        distractorsVi:
          'Bẫy ngữ pháp & ghép mảnh: Phương án B, C, D đều là các cụm từ có thật trong bài đọc (lấy từ đoạn C và A) nhưng sai về quan hệ nhân quả với phát biểu của Marcus Vance.',
      },
      {
        id: 'Q8',
        number: 8,
        type: 'Summary Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Complete the summary: "In hydroponic towers, crops grow without soil because their roots sit in water enriched with minerals, which removes the requirement for ________."',
        correctAnswer: 'chemical pesticides',
        paragraphId: 'C',
        evidenceQuote:
          'Inside a typical hydroponic tower, plant roots are suspended in nutrient-rich mineral water rather than soil, eliminating the need for chemical pesticides.',
        explanationVi:
          'Đoạn C viết "eliminating the need for chemical pesticides" tương ứng với "removes the requirement for ________". Giới hạn cho phép tối đa 2 từ (NO MORE THAN TWO WORDS), cụm "chemical pesticides" gồm 2 từ, đúng ngữ pháp và chính xác từng chữ từ bài đọc.',
        distractorsVi:
          'Bẫy đếm từ & từ loại: Nếu thí sinh viết "any chemical pesticides" (3 từ) hoặc chỉ viết "pesticides" (thiếu tính từ bổ nghĩa chính xác trong ngữ cảnh dù 1 từ), hoặc viết "mineral water" (đã có trong câu tóm tắt), đều mất điểm hoặc không tối ưu.',
      },
      {
        id: 'Q9',
        number: 9,
        type: 'Sentence Completion',
        wordLimit: 'ONE WORD ONLY',
        prompt: 'Complete the sentence: "Indoor vertical farms can continue producing vegetables throughout the year without being affected by ________ or drought."',
        correctAnswer: 'frost',
        paragraphId: 'A',
        evidenceQuote:
          'Unlike open-field cultivation, these controlled-environment facilities can operate year-round regardless of frost or drought, delivering fresh leafy greens within hours of harvest.',
        explanationVi:
          'Đoạn A có cụm "operate year-round regardless of frost or drought". Sau giới từ "by" và trước "or drought" cần một danh từ đơn (ONE WORD ONLY) là "frost" (sương giá).',
        distractorsVi:
          'Bẫy danh từ gần nghĩa: Trong đoạn A cũng có cụm "erratic rainfall" (mưa thất thường) ở câu đầu tiên, dễ khiến người đọc lướt chọn nhầm "rainfall" (nhưng lại không đi với cấu trúc "____ or drought" ở câu cuối).',
      },
      {
        id: 'Q10',
        number: 10,
        type: 'Note / Flow-chart Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Flow-chart (Step 2): "Seeds sprout in chamber -> ________ move young plants onto vertical LED shelves -> Sensors track humidity & CO2 -> Automated harvesters cut mature crops."',
        correctAnswer: 'robotic arms',
        paragraphId: 'C',
        evidenceQuote:
          'Once seedlings sprout, robotic arms transfer them to vertical LED-lit shelves where sensors continuously monitor humidity and carbon dioxide levels.',
        explanationVi:
          'Trong quy trình ở đoạn C, ngay sau bước hạt nảy mầm ("Once seedlings sprout"), đối tượng thực hiện hành động "transfer them to vertical LED-lit shelves" là "robotic arms" (cánh tay robot). Đáp án 2 từ, khớp giới hạn NO MORE THAN TWO WORDS.',
        distractorsVi:
          'Bẫy nhầm bước quy trình: Ở bước sau có "automated harvesters" (máy thu hoạch tự động) nhưng đó là bước cuối cùng ("trim the mature produce"). Thí sinh không theo dõi thứ tự mũi tên (flow-chart) rất dễ điền nhầm "automated harvesters" hoặc "sensors".',
      },
      {
        id: 'Q11',
        number: 11,
        type: 'Short-answer Questions',
        wordLimit: 'NO MORE THAN THREE WORDS AND/OR A NUMBER',
        prompt: 'In what year did Dr. Dickson Despommier bring the modern skyscraper farm idea into public awareness?',
        correctAnswer: '1999',
        paragraphId: 'B',
        evidenceQuote:
          'A pivotal breakthrough in indoor cultivation came from Dr. Dickson Despommier, a professor of public health at Columbia University, who popularized the modern skyscraper farm concept in 1999.',
        explanationVi:
          'Đoạn B nêu rõ Tiến sĩ Dickson Despommier đã phổ biến khái niệm trang trại nhà chọc trời hiện đại vào năm 1999 ("popularized the modern skyscraper farm concept in 1999").',
        distractorsVi:
          'Bẫy con số khác trong bài: Bài đọc có các mốc năm khác như "2045" (dự báo dân số đô thị ở đoạn A) và "2023" (báo cáo đánh giá vòng đời ở đoạn D). Đọc lướt tìm số năm mà không đối chiếu tên Dickson Despommier rất dễ ghi nhầm 2023.',
      },
    ],
  },
  {
    id: 'sleep-memory-consolidation',
    part: 2,
    title: 'The Architecture of Sleep & Memory Consolidation',
    subtitle: 'How Slow-Wave and REM Stages Sculpt Long-Term Recall',
    topic: 'Neuroscience & Psychology',
    bandLevel: 'Band 7.0 - 8.0',
    source: 'Pariris Academic Collection',
    paragraphs: [
      {
        id: 'A',
        text: 'For centuries, sleep was regarded by physicians as a passive interlude during which the brain simply powered down to conserve metabolic fuel. Modern polysomnography, however, reveals an intensely active nocturnal orchestra divided into recurring ninety-minute cycles of non-rapid eye movement (NREM) and rapid eye movement (REM) sleep. Rather than shutting off, neural circuits replay daytime experiences at accelerated speeds, transferring fragile short-term traces from the hippocampus into durable cortical networks.',
      },
      {
        id: 'B',
        text: 'During deep slow-wave sleep—the third stage of NREM—synchronized bursts of electrical activity known as sleep spindles act as biological gatekeepers. Neuroscientist Dr. Matthew Walker demonstrated at UC Berkeley that individuals who generated higher spindle densities after memorizing word pairs recalled significantly more items the following morning. Crucially, these spindles also shield the sleeping brain from minor external noises, preventing premature awakening.',
      },
      {
        id: 'C',
        text: 'While slow-wave sleep stabilizes factual knowledge, REM sleep appears specialized for emotional regulation and creative problem-solving. In a landmark 2018 experiment, participants who entered REM sleep between solving word-association puzzles outperformed those kept awake by nearly 40 percent, because loose cortical connectivity during dreaming allows distant concepts to merge in novel ways.',
      },
    ],
    questions: [
      {
        id: 'Q1',
        number: 1,
        type: 'True / False / Not Given',
        prompt: 'Earlier doctors believed that the brain remained completely inactive during sleep.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        paragraphId: 'A',
        evidenceQuote:
          'For centuries, sleep was regarded by physicians as a passive interlude during which the brain simply powered down to conserve metabolic fuel.',
        explanationVi:
          'Đoạn A nêu rõ suốt nhiều thế kỷ, các bác sĩ coi giấc ngủ là khoảng thời gian thụ động ("passive interlude") khi não bộ tắt nguồn ("powered down"). Điều này khớp với nhận định trong câu hỏi nên chọn TRUE.',
        distractorsVi:
          'Bẫy chuyển thì: Ngay câu sau bài đọc dùng "Modern polysomnography, however, reveals..." nói về quan điểm hiện đại. Người đọc lướt không để ý cụm "For centuries" dễ nhầm sang FALSE.',
      },
      {
        id: 'Q2',
        number: 2,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Sleep spindles help protect sleepers from waking up early due to minor ________.',
        correctAnswer: 'external noises',
        paragraphId: 'B',
        evidenceQuote:
          'Crucially, these spindles also shield the sleeping brain from minor external noises, preventing premature awakening.',
        explanationVi:
          'Đoạn B viết "shield the sleeping brain from minor external noises, preventing premature awakening" — tương ứng với "protect sleepers from waking up early due to minor ________". Đáp án 2 từ là "external noises".',
        distractorsVi:
          'Bẫy đếm từ: Nếu chép cả "minor external noises" (3 từ) sẽ vượt quá giới hạn NO MORE THAN TWO WORDS (và từ "minor" đã có sẵn trước chỗ trống).',
      },
      {
        id: 'Q3',
        number: 3,
        type: 'Multiple Choice',
        prompt: 'Why did participants who experienced REM sleep perform better on word-association puzzles?',
        options: [
          'A. They memorized word pairs during slow-wave sleep',
          'B. Their brains could connect unrelated ideas more freely while dreaming',
          'C. They slept for longer ninety-minute cycles than other groups',
          'D. Their hippocampus transferred facts faster during REM',
        ],
        correctAnswer: 'B',
        paragraphId: 'C',
        evidenceQuote:
          'In a landmark 2018 experiment, participants who entered REM sleep between solving word-association puzzles outperformed those kept awake by nearly 40 percent, because loose cortical connectivity during dreaming allows distant concepts to merge in novel ways.',
        explanationVi:
          'Đoạn C giải thích lý do là "loose cortical connectivity during dreaming allows distant concepts to merge in novel ways" (sự kết nối lỏng lẻo ở vỏ não khi mơ cho phép các khái niệm xa nhau hòa trộn theo cách mới) — khớp với phương án B.',
        distractorsVi:
          'Bẫy trộn giai đoạn: Phương án A và D nhắc đến "memorized word pairs" (đoạn B) và "hippocampus" (đoạn A), đều không phải cơ chế của giấc ngủ REM ở đoạn C.',
      },
    ],
  },
  {
    id: 'rewilding-scottish-highlands',
    part: 1,
    title: 'Rewilding the Scottish Highlands',
    subtitle: 'Restoring Native Caledonian Pinewoods and Trophic Cascades',
    topic: 'Ecology & Conservation',
    bandLevel: 'Band 6.5 - 7.5',
    source: 'Pariris Academic Collection',
    paragraphs: [
      {
        id: 'A',
        text: 'Across the windswept glens of northern Scotland, vast expanses of treeless moorland are often mistaken by tourists for pristine wilderness. In reality, ecological surveys indicate that less than two percent of the ancient Caledonian pine forest remains, following centuries of timber felling, sheep grazing, and deliberate burning to create sporting estates.',
      },
      {
        id: 'B',
        text: 'To reverse this long-term decline, conservation alliances have launched ambitious rewilding corridors that link isolated forest fragments across more than 200,000 hectares. Rather than planting uniform rows of commercial spruce, ecologists prioritize natural regeneration by erecting temporary fencing to keep red deer populations from nibbling young Scots pine saplings.',
      },
      {
        id: 'C',
        text: 'Early results are encouraging: within a decade of deer exclusion, wildflower meadows return, attracting pollinating insects and insectivorous songbirds such as the Scottish crossbill. Supporters argue that eco-tourism centered on restored habitats now generates more stable rural employment than traditional upland sheep farming.',
      },
    ],
    questions: [
      {
        id: 'Q1',
        number: 1,
        type: 'Yes / No / Not Given',
        prompt: 'Tourists generally recognize that the treeless Scottish moorlands are the result of human activity.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        paragraphId: 'A',
        evidenceQuote:
          'Across the windswept glens of northern Scotland, vast expanses of treeless moorland are often mistaken by tourists for pristine wilderness.',
        explanationVi:
          'Đoạn A viết du khách thường nhầm lẫn ("often mistaken by tourists") vùng đất trống không cây là thiên nhiên hoang sơ nguyên vẹn ("pristine wilderness"), tức là họ KHÔNG nhận ra đó là hệ quả tác động của con người. Đáp án là NO.',
        distractorsVi:
          'Bẫy từ phủ định ngầm: Động từ "mistaken ... for" mang nghĩa nhầm tưởng cái này thành cái khác, trái ngược hoàn toàn với "recognize" trong câu hỏi.',
      },
      {
        id: 'Q2',
        number: 2,
        type: 'Short-answer Questions',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Which animal is prevented from eating young pine trees by temporary fences?',
        correctAnswer: 'red deer',
        paragraphId: 'B',
        evidenceQuote:
          'Rather than planting uniform rows of commercial spruce, ecologists prioritize natural regeneration by erecting temporary fencing to keep red deer populations from nibbling young Scots pine saplings.',
        explanationVi:
          'Đoạn B nêu rõ hàng rào tạm thời được dựng lên "to keep red deer populations from nibbling young Scots pine saplings". Với giới hạn tối đa 2 từ, đáp án chính xác là "red deer".',
        distractorsVi:
          'Bẫy động vật ở đoạn khác: Đoạn A có nhắc "sheep grazing" (cừu), nhưng đối tượng bị hàng rào tạm ngăn ở đoạn B là "red deer".',
      },
      {
        id: 'Q3',
        number: 3,
        type: 'Matching Headings',
        prompt: 'Choose the most suitable heading for Paragraph C.',
        options: [
          'i. Ecological recovery and new economic benefits for local communities',
          'ii. Why commercial spruce plantations failed in Scotland',
          'iii. Historical causes of deforestation in northern Europe',
        ],
        correctAnswer: 'i',
        paragraphId: 'C',
        evidenceQuote:
          'Supporters argue that eco-tourism centered on restored habitats now generates more stable rural employment than traditional upland sheep farming.',
        explanationVi:
          'Đoạn C vừa nêu sự phục hồi sinh thái (hoa dại, côn trùng, chim) vừa nhấn mạnh lợi ích kinh tế từ du lịch sinh thái tạo việc làm ổn định hơn nghề nuôi cừu truyền thống. Tiêu đề (i) bao quát đầy đủ cả hai vế.',
        distractorsVi:
          'Bẫy ý phiến diện / lạc đoạn: Tiêu đề (ii) bóp méo chi tiết "commercial spruce" ở đoạn B; tiêu đề (iii) nói quá rộng ("northern Europe") và thuộc nội dung đoạn A.',
      },
    ],
  },
];
