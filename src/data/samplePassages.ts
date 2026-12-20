import type { ReadingTest } from '../types/ielts';

export const SAMPLE_PASSAGES: ReadingTest[] = [
  {
    id: 'rewilding-scottish-highlands',
    part: 1,
    title: 'Rewilding the Scottish Highlands',
    subtitle: 'Restoring Native Caledonian Pinewoods and Trophic Cascades',
    topic: 'Ecology & Conservation',
    bandLevel: 'Band 6.5 - 7.5',
    source: 'Pariris Academic Full Test • Part 1 (Q1–13)',
    paragraphs: [
      {
        id: 'A',
        text: 'Across the windswept glens of northern Scotland, vast expanses of treeless moorland are often mistaken by tourists for pristine wilderness. In reality, ecological surveys indicate that less than two percent of the ancient Caledonian pine forest remains, following centuries of timber felling, sheep grazing, and deliberate burning to create sporting estates. Where dense woodland once sheltered lynx, wolves, and capercaillie, exposed peatlands now erode rapidly under winter gales.',
      },
      {
        id: 'B',
        text: 'To reverse this long-term decline, conservation alliances have launched ambitious rewilding corridors that link isolated forest fragments across more than 200,000 hectares. Rather than planting uniform rows of commercial spruce, ecologists prioritize natural regeneration by erecting temporary fencing to keep red deer populations from nibbling young Scots pine saplings. Where seed trees are too distant, volunteers hand-plant native birch, rowan, and willow along riverbanks to stabilize soil.',
      },
      {
        id: 'C',
        text: 'Early results are encouraging: within a decade of deer exclusion, wildflower meadows return, attracting pollinating insects and insectivorous songbirds such as the Scottish crossbill. Supporters argue that eco-tourism centered on restored habitats now generates more stable rural employment than traditional upland sheep farming. Wildlife photographers and hikers increasingly book year-round stays in Highland villages, supporting local bakeries, guiding businesses, and guesthouses.',
      },
      {
        id: 'D',
        text: 'Not everyone welcomes the transformation, however. Several tenant farmers worry that expanding woodland could reduce summer pasture for livestock and harbor ticks that transmit disease to flocks. Others object to proposals for reintroducing the Eurasian beaver or the lynx, fearing predation on lambs despite compensation schemes funded by conservation charities.',
      },
      {
        id: 'E',
        text: 'To bridge this divide, project directors now invite landowners to co-design land-management plans that blend productive grazing with riparian tree belts. In Glen Affric, joint monitoring teams composed of estate gamekeepers and university botanists track sapling survival rates every autumn, proving that rural livelihoods and ecological recovery can advance together.',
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
          'Đoạn A viết du khách thường nhầm lẫn ("often mistaken by tourists") vùng đất trống là thiên nhiên hoang sơ nguyên vẹn, tức họ không nhận ra đó là hệ quả tác động của con người.',
        distractorsVi:
          'Bẫy từ phủ định ngầm: "mistaken ... for" trái ngược hoàn toàn với "recognize".',
      },
      {
        id: 'Q2',
        number: 2,
        type: 'Yes / No / Not Given',
        prompt: 'More than half of the original Caledonian pine forest has survived into the modern era.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        paragraphId: 'A',
        evidenceQuote:
          'In reality, ecological surveys indicate that less than two percent of the ancient Caledonian pine forest remains, following centuries of timber felling, sheep grazing, and deliberate burning to create sporting estates.',
        explanationVi:
          'Đoạn A chỉ rõ chưa tới 2% ("less than two percent") rừng thông cổ còn sót lại, trái ngược với "more than half".',
        distractorsVi:
          'Bẫy tỷ lệ phần trăm: "less than two percent" bị biến đổi thành "more than half".',
      },
      {
        id: 'Q3',
        number: 3,
        type: 'Yes / No / Not Given',
        prompt: 'Ecologists prefer to let native forests regenerate naturally rather than planting rows of commercial spruce.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'YES',
        paragraphId: 'B',
        evidenceQuote:
          'Rather than planting uniform rows of commercial spruce, ecologists prioritize natural regeneration by erecting temporary fencing to keep red deer populations from nibbling young Scots pine saplings.',
        explanationVi:
          'Đoạn B khẳng định các nhà sinh thái học ưu tiên tái sinh tự nhiên ("prioritize natural regeneration") thay vì trồng hàng thông thương mại.',
        distractorsVi:
          'Bẫy cụm "Rather than": cần xác định đúng vế được ưu tiên ("prioritize natural regeneration").',
      },
      {
        id: 'Q4',
        number: 4,
        type: 'Yes / No / Not Given',
        prompt: 'All Highland tenant farmers strongly support the immediate reintroduction of the Eurasian lynx.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        paragraphId: 'D',
        evidenceQuote:
          'Others object to proposals for reintroducing the Eurasian beaver or the lynx, fearing predation on lambs despite compensation schemes funded by conservation charities.',
        explanationVi:
          'Đoạn D nêu rõ nhiều người phản đối ("object to proposals") việc tái thả hải ly và linh miêu vì lo ngại cho đàn cừu.',
        distractorsVi:
          'Bẫy từ tuyệt đối "All": chỉ cần có nhóm phản đối là nhận định "All ... strongly support" đã sai (NO).',
      },
      {
        id: 'Q5',
        number: 5,
        type: 'Yes / No / Not Given',
        prompt: 'Compensation payments for lamb losses have already bankrupted several conservation charities.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NOT GIVEN',
        paragraphId: 'D',
        evidenceQuote:
          'Others object to proposals for reintroducing the Eurasian beaver or the lynx, fearing predation on lambs despite compensation schemes funded by conservation charities.',
        explanationVi:
          'Đoạn D có nhắc các chương trình bồi thường do tổ chức bảo tồn tài trợ, nhưng hoàn toàn không đề cập việc chúng có bị phá sản hay không.',
        distractorsVi:
          'Bẫy suy diễn: thấy "compensation schemes funded by conservation charities" dễ tự suy diễn về tình hình tài chính của họ.',
      },
      {
        id: 'Q6',
        number: 6,
        type: 'Short-answer Questions',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Which animal is prevented from eating young pine trees by temporary fences?',
        correctAnswer: 'red deer',
        paragraphId: 'B',
        evidenceQuote:
          'Rather than planting uniform rows of commercial spruce, ecologists prioritize natural regeneration by erecting temporary fencing to keep red deer populations from nibbling young Scots pine saplings.',
        explanationVi:
          'Đoạn B nêu hàng rào tạm ngăn "red deer" gặm cây thông non.',
        distractorsVi:
          'Bẫy động vật ở đoạn khác: đoạn A có "sheep", nhưng đối tượng bị hàng rào ngăn ở đoạn B là "red deer".',
      },
      {
        id: 'Q7',
        number: 7,
        type: 'Short-answer Questions',
        wordLimit: 'ONE WORD ONLY',
        prompt: 'Which season’s strong winds accelerate the erosion of exposed peatlands?',
        correctAnswer: 'winter',
        paragraphId: 'A',
        evidenceQuote:
          'Where dense woodland once sheltered lynx, wolves, and capercaillie, exposed peatlands now erode rapidly under winter gales.',
        explanationVi:
          'Đoạn A viết đất than bùn lộ thiên xói mòn nhanh dưới những cơn gió mạnh mùa đông ("winter gales").',
        distractorsVi:
          'Bẫy từ loại: không điền "gales" vì câu hỏi đã có "strong winds".',
      },
      {
        id: 'Q8',
        number: 8,
        type: 'Short-answer Questions',
        wordLimit: 'ONE WORD ONLY',
        prompt: 'What do volunteers plant along riverbanks to help stabilize the soil?',
        correctAnswer: 'native birch',
        paragraphId: 'B',
        evidenceQuote:
          'Where seed trees are too distant, volunteers hand-plant native birch, rowan, and willow along riverbanks to stabilize soil.',
        explanationVi:
          'Đoạn B liệt kê "native birch, rowan, and willow" được trồng dọc bờ sông (có thể điền 1 loài hoặc "birch" / "rowan" / "willow").',
        distractorsVi:
          'Chú ý giới hạn từ nếu đề yêu cầu ONE WORD ONLY thì chỉ chọn 1 danh từ như "birch" hoặc "willow".',
      },
      {
        id: 'Q9',
        number: 9,
        type: 'Short-answer Questions',
        wordLimit: 'ONE WORD ONLY',
        prompt: 'Which parasites are farmers concerned could spread to sheep from expanding woodland?',
        correctAnswer: 'ticks',
        paragraphId: 'D',
        evidenceQuote:
          'Several tenant farmers worry that expanding woodland could reduce summer pasture for livestock and harbor ticks that transmit disease to flocks.',
        explanationVi:
          'Đoạn D nêu nông dân lo ngại rừng mở rộng sẽ chứa ve ("ticks") truyền bệnh cho đàn gia súc.',
        distractorsVi:
          'Bẫy danh từ gần nghĩa: "flocks" là đàn cừu, không phải ký sinh trùng.',
      },
      {
        id: 'Q10',
        number: 10,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Within ten years of keeping deer out, ________ reappear and draw in pollinating insects.',
        correctAnswer: 'wildflower meadows',
        paragraphId: 'C',
        evidenceQuote:
          'Early results are encouraging: within a decade of deer exclusion, wildflower meadows return, attracting pollinating insects and insectivorous songbirds such as the Scottish crossbill.',
        explanationVi:
          'Đoạn C viết trong vòng một thập kỷ loại trừ hươu, "wildflower meadows" quay trở lại và thu hút côn trùng thụ phấn.',
        distractorsVi:
          'Bẫy số từ: chỉ dùng "wildflower meadows" (2 từ).',
      },
      {
        id: 'Q11',
        number: 11,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'In Glen Affric, estate gamekeepers and ________ work together to check how many saplings survive.',
        correctAnswer: 'university botanists',
        paragraphId: 'E',
        evidenceQuote:
          'In Glen Affric, joint monitoring teams composed of estate gamekeepers and university botanists track sapling survival rates every autumn, proving that rural livelihoods and ecological recovery can advance together.',
        explanationVi:
          'Đoạn E nêu đội giám sát chung gồm "estate gamekeepers and university botanists".',
        distractorsVi:
          'Bẫy bỏ sót tính từ: cần giữ "university botanists" (2 từ) để đúng nghĩa đầy đủ.',
      },
      {
        id: 'Q12',
        number: 12,
        type: 'Matching Headings',
        prompt: 'Choose the most suitable heading for Paragraph C.',
        options: [
          'i. Ecological recovery and new economic benefits for local communities',
          'ii. Why commercial spruce plantations failed in Scotland',
          'iii. Historical causes of deforestation in the Highlands',
          'iv. Collaborative land management uniting conservationists and estates',
          'v. How winter gales erode exposed Highland peatlands',
        ],
        correctAnswer: 'i',
        paragraphId: 'C',
        evidenceQuote:
          'Supporters argue that eco-tourism centered on restored habitats now generates more stable rural employment than traditional upland sheep farming.',
        explanationVi:
          'Đoạn C vừa nêu sự phục hồi sinh thái vừa nhấn mạnh lợi ích việc làm ổn định từ du lịch sinh thái.',
        distractorsVi:
          'Bẫy lạc đoạn: (ii) lấy từ đoạn B, (iii) và (v) lấy từ đoạn A, (iv) thuộc đoạn E.',
      },
      {
        id: 'Q13',
        number: 13,
        type: 'Matching Headings',
        prompt: 'Choose the most suitable heading for Paragraph E.',
        options: [
          'i. Ecological recovery and new economic benefits for local communities',
          'ii. Why commercial spruce plantations failed in Scotland',
          'iii. Historical causes of deforestation in the Highlands',
          'iv. Collaborative land management uniting conservationists and estates',
          'v. How winter gales erode exposed Highland peatlands',
        ],
        correctAnswer: 'iv',
        paragraphId: 'E',
        evidenceQuote:
          'To bridge this divide, project directors now invite landowners to co-design land-management plans that blend productive grazing with riparian tree belts.',
        explanationVi:
          'Đoạn E nói về mô hình hợp tác giữa chủ đất, người gác rừng và nhà thực vật học (tiêu đề iv).',
        distractorsVi:
          'Các phương án (iii) và (v) thuộc nội dung đoạn A, còn (i) là tiêu đề của đoạn C.',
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
    source: 'Pariris Academic Full Test • Part 2 (Q14–26)',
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
        text: 'While slow-wave sleep stabilizes factual knowledge, REM sleep appears specialized for emotional regulation and creative problem-solving. In a landmark 2018 experiment, Dr. Sara Mednick found that participants who entered REM sleep between solving word-association puzzles outperformed those kept awake by nearly 40 percent, because loose cortical connectivity during dreaming allows distant concepts to merge in novel ways.',
      },
      {
        id: 'D',
        text: 'Sleep architecture also shifts dramatically across the human lifespan. Infants spend nearly half of their total sleep in REM, fueling rapid synaptic wiring, whereas older adults experience a steep decline in deep slow-wave sleep after age sixty. Researchers at Harvard Medical School observed that this age-related loss of slow-wave amplitude correlates closely with reduced overnight memory retention, independent of daytime alertness.',
      },
      {
        id: 'E',
        text: 'These discoveries carry immediate implications for shift workers and secondary schools. Pulling an all-nighter before an examination impairs the hippocampus’s capacity to encode new facts by up to 40 percent the next day, even if caffeine masks subjective fatigue. Consequently, sleep clinicians increasingly advocate later school start times and targeted acoustic stimulation to gently amplify slow-wave oscillations.',
      },
    ],
    questions: [
      {
        id: 'Q14',
        number: 14,
        type: 'True / False / Not Given',
        prompt: 'Earlier doctors believed that the brain remained largely inactive during sleep.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        paragraphId: 'A',
        evidenceQuote:
          'For centuries, sleep was regarded by physicians as a passive interlude during which the brain simply powered down to conserve metabolic fuel.',
        explanationVi:
          'Đoạn A nêu suốt nhiều thế kỷ, các bác sĩ coi giấc ngủ là khoảng thời gian thụ động khi não bộ tắt nguồn.',
        distractorsVi:
          'Bẫy chuyển thì: câu sau nói về quan điểm hiện đại, đừng nhầm với quan điểm xưa ở câu đầu.',
      },
      {
        id: 'Q15',
        number: 15,
        type: 'True / False / Not Given',
        prompt: 'Each NREM and REM sleep cycle lasts approximately three hours.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        paragraphId: 'A',
        evidenceQuote:
          'Modern polysomnography, however, reveals an intensely active nocturnal orchestra divided into recurring ninety-minute cycles of non-rapid eye movement (NREM) and rapid eye movement (REM) sleep.',
        explanationVi:
          'Đoạn A ghi chu kỳ lặp lại kéo dài 90 phút ("ninety-minute cycles"), tức 1,5 giờ chứ không phải 3 giờ.',
        distractorsVi:
          'Bẫy quy đổi thời gian: 90 minutes = 1.5 hours, trái với 3 hours.',
      },
      {
        id: 'Q16',
        number: 16,
        type: 'True / False / Not Given',
        prompt: 'Higher sleep spindle density is linked to better recall of memorized word pairs.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        paragraphId: 'B',
        evidenceQuote:
          'Neuroscientist Dr. Matthew Walker demonstrated at UC Berkeley that individuals who generated higher spindle densities after memorizing word pairs recalled significantly more items the following morning.',
        explanationVi:
          'Đoạn B khẳng định người có mật độ sleep spindle cao hơn nhớ được nhiều cặp từ hơn vào sáng hôm sau.',
        distractorsVi:
          'Không có bẫy phủ định, cần đối chiếu đúng tên nghiên cứu của Dr. Matthew Walker.',
      },
      {
        id: 'Q17',
        number: 17,
        type: 'True / False / Not Given',
        prompt: 'Older adults experience an increase in deep slow-wave sleep after the age of sixty.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        paragraphId: 'D',
        evidenceQuote:
          'Infants spend nearly half of their total sleep in REM, fueling rapid synaptic wiring, whereas older adults experience a steep decline in deep slow-wave sleep after age sixty.',
        explanationVi:
          'Đoạn D viết người lớn tuổi bị suy giảm mạnh ("steep decline") giấc ngủ sóng chậm sau tuổi 60, trái ngược với "increase".',
        distractorsVi:
          'Bẫy đảo chiều tăng/giảm: "decline" vs "increase".',
      },
      {
        id: 'Q18',
        number: 18,
        type: 'True / False / Not Given',
        prompt: 'Drinking caffeine completely restores the hippocampus’s ability to encode new facts after an all-nighter.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        paragraphId: 'E',
        evidenceQuote:
          'Pulling an all-nighter before an examination impairs the hippocampus’s capacity to encode new facts by up to 40 percent the next day, even if caffeine masks subjective fatigue.',
        explanationVi:
          'Đoạn E nêu caffeine chỉ che giấu cảm giác mệt mỏi chủ quan ("masks subjective fatigue"), không khôi phục khả năng ghi nhớ bị suy giảm tới 40%.',
        distractorsVi:
          'Bẫy từ "even if": nhắc tới caffeine nhưng không có nghĩa caffeine chữa được suy giảm trí nhớ.',
      },
      {
        id: 'Q19',
        number: 19,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'During sleep, fragile short-term memories are moved from the hippocampus to durable ________.',
        correctAnswer: 'cortical networks',
        paragraphId: 'A',
        evidenceQuote:
          'Rather than shutting off, neural circuits replay daytime experiences at accelerated speeds, transferring fragile short-term traces from the hippocampus into durable cortical networks.',
        explanationVi:
          'Đoạn A viết ký ức ngắn hạn được chuyển từ hồi hải mã vào "durable cortical networks".',
        distractorsVi:
          'Không lặp lại từ "durable" vì đã có sẵn trước chỗ trống.',
      },
      {
        id: 'Q20',
        number: 20,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Sleep spindles help protect sleepers from waking up early due to minor ________.',
        correctAnswer: 'external noises',
        paragraphId: 'B',
        evidenceQuote:
          'Crucially, these spindles also shield the sleeping brain from minor external noises, preventing premature awakening.',
        explanationVi:
          'Đoạn B viết "shield the sleeping brain from minor external noises, preventing premature awakening".',
        distractorsVi:
          'Bẫy đếm từ: không chép kèm từ "minor" (đã có trong đề).',
      },
      {
        id: 'Q21',
        number: 21,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'High amounts of REM sleep in infants support rapid ________.',
        correctAnswer: 'synaptic wiring',
        paragraphId: 'D',
        evidenceQuote:
          'Infants spend nearly half of their total sleep in REM, fueling rapid synaptic wiring, whereas older adults experience a steep decline in deep slow-wave sleep after age sixty.',
        explanationVi:
          'Đoạn D nêu trẻ sơ sinh dành gần nửa thời gian ngủ cho REM để thúc đẩy "rapid synaptic wiring".',
        distractorsVi:
          'Không chép từ "rapid" vì đề bài đã có sẵn.',
      },
      {
        id: 'Q22',
        number: 22,
        type: 'Sentence Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Sleep clinicians propose using ________ to gently boost slow-wave brain oscillations.',
        correctAnswer: 'acoustic stimulation',
        paragraphId: 'E',
        evidenceQuote:
          'Consequently, sleep clinicians increasingly advocate later school start times and targeted acoustic stimulation to gently amplify slow-wave oscillations.',
        explanationVi:
          'Đoạn E đề cập giải pháp "targeted acoustic stimulation" để khuếch đại sóng chậm.',
        distractorsVi:
          'Giới hạn 2 từ: chọn danh từ ghép chính "acoustic stimulation".',
      },
      {
        id: 'Q23',
        number: 23,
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
          'In a landmark 2018 experiment, Dr. Sara Mednick found that participants who entered REM sleep between solving word-association puzzles outperformed those kept awake by nearly 40 percent, because loose cortical connectivity during dreaming allows distant concepts to merge in novel ways.',
        explanationVi:
          'Đoạn C giải thích do kết nối vỏ não lỏng lẻo khi mơ giúp các khái niệm xa nhau hòa trộn theo cách mới.',
        distractorsVi:
          'Phương án A và D lấy chi tiết từ đoạn B và A (lạc đoạn).',
      },
      {
        id: 'Q24',
        number: 24,
        type: 'Multiple Choice',
        prompt: 'What did Harvard Medical School researchers find about age-related loss of slow-wave amplitude?',
        options: [
          'A. It only affects adults who work night shifts',
          'B. It is directly caused by excessive caffeine consumption',
          'C. It is closely linked to poorer overnight memory retention',
          'D. It disappears when daytime alertness improves',
        ],
        correctAnswer: 'C',
        paragraphId: 'D',
        evidenceQuote:
          'Researchers at Harvard Medical School observed that this age-related loss of slow-wave amplitude correlates closely with reduced overnight memory retention, independent of daytime alertness.',
        explanationVi:
          'Đoạn D nêu sự suy giảm biên độ sóng chậm theo tuổi tương quan chặt chẽ với khả năng lưu giữ trí nhớ qua đêm bị giảm.',
        distractorsVi:
          'Phương án D nói ngược lại cụm "independent of daytime alertness".',
      },
      {
        id: 'Q25',
        number: 25,
        type: 'Matching Features',
        prompt: 'Match the finding with the correct researcher/institution: "Showed that sleep spindles correlate with higher word-pair recall."',
        options: [
          'A. Dr. Matthew Walker (UC Berkeley)',
          'B. Dr. Sara Mednick',
          'C. Harvard Medical School',
        ],
        correctAnswer: 'A',
        paragraphId: 'B',
        evidenceQuote:
          'Neuroscientist Dr. Matthew Walker demonstrated at UC Berkeley that individuals who generated higher spindle densities after memorizing word pairs recalled significantly more items the following morning.',
        explanationVi:
          'Đoạn B gắn thí nghiệm cặp từ và sleep spindles với Dr. Matthew Walker tại UC Berkeley.',
        distractorsVi:
          'Bẫy nhầm tên: Dr. Sara Mednick nghiên cứu REM & câu đố ghép từ ở đoạn C.',
      },
      {
        id: 'Q26',
        number: 26,
        type: 'Matching Features',
        prompt: 'Match the finding with the correct researcher/institution: "Found a ~40% advantage on word-association puzzles after REM sleep."',
        options: [
          'A. Dr. Matthew Walker (UC Berkeley)',
          'B. Dr. Sara Mednick',
          'C. Harvard Medical School',
        ],
        correctAnswer: 'B',
        paragraphId: 'C',
        evidenceQuote:
          'In a landmark 2018 experiment, Dr. Sara Mednick found that participants who entered REM sleep between solving word-association puzzles outperformed those kept awake by nearly 40 percent, because loose cortical connectivity during dreaming allows distant concepts to merge in novel ways.',
        explanationVi:
          'Đoạn C nêu Dr. Sara Mednick thực hiện thí nghiệm câu đố ghép từ năm 2018.',
        distractorsVi:
          'Cẩn thận con số 40% cũng xuất hiện ở đoạn E (suy giảm do thức trắng đêm).',
      },
    ],
  },
  {
    id: 'vertical-farming-11-types',
    part: 3,
    title: 'The Rise of Vertical Farming in Megacities',
    subtitle: 'Controlled-Environment Agriculture, Energy Trade-offs & Urban Resilience',
    topic: 'Environment & Technology',
    bandLevel: 'Band 7.5 - 8.5',
    source: 'Pariris Academic Full Test • Part 3 (Q27–40)',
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
        id: 'Q27',
        number: 27,
        type: 'True / False / Not Given',
        prompt: 'Vertical farming is expected to completely replace traditional outdoor agriculture in the near future.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        paragraphId: 'A',
        evidenceQuote:
          'Vertical farming—the practice of growing crops in vertically stacked layers indoors—has emerged as a promising supplement rather than a complete replacement for conventional rural farms.',
        explanationVi:
          'Đoạn A nêu canh tác thẳng đứng chỉ là sự bổ sung ("supplement rather than a complete replacement").',
        distractorsVi:
          'Bẫy từ khóa "complete replacement": thí sinh bỏ sót "rather than" sẽ chọn nhầm TRUE.',
      },
      {
        id: 'Q28',
        number: 28,
        type: 'True / False / Not Given',
        prompt: 'Stacked hydroponic racks tested in Stockholm reduced water use by as much as 95 percent compared with open-field irrigation.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        paragraphId: 'B',
        evidenceQuote:
          'Dr. Helena Lindqvist of the Nordic Agri-Tech Institute later demonstrated through pilot trials in Stockholm that stacked hydroponic racks could cut water consumption by up to 95 percent compared with open-field irrigation.',
        explanationVi:
          'Đoạn B xác nhận thử nghiệm tại Stockholm giảm tới 95% lượng nước tiêu thụ.',
        distractorsVi:
          'Cẩn thận kiểm tra đúng thành phố Stockholm và con số 95 percent.',
      },
      {
        id: 'Q29',
        number: 29,
        type: 'Yes / No / Not Given',
        prompt: 'The writer believes that vertical farms are currently capable of supplying the world with staple grain crops like wheat and rice.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        paragraphId: 'E',
        evidenceQuote:
          'Looking ahead, researchers agree that vertical farming will not feed the world with calorie-dense staple grains such as wheat, rice, or maize, because those crops require vast amounts of light energy per kilogram of edible yield.',
        explanationVi:
          'Đoạn E khẳng định canh tác thẳng đứng "will not feed the world" bằng các loại ngũ cốc chủ lực như lúa mì, gạo, ngô.',
        distractorsVi:
          'Đủ từ khóa wheat, rice, staple grains nhưng có từ phủ định "will not".',
      },
      {
        id: 'Q30',
        number: 30,
        type: 'Multiple Choice',
        multiSelect: 2,
        prompt: 'Choose TWO letters, A–E. According to Paragraph D, which TWO strategies are vertical farming leaders using to reduce high energy costs and carbon emissions?',
        options: [
          'A. Transporting field-grown lettuce from neighboring rural regions',
          'B. Building vertical farms adjacent to solar energy parks',
          'C. Switching back to coal-heavy electricity grids during winter',
          'D. Replacing automated harvesters with manual cold-storage lines',
          'E. Capturing and reusing waste heat from nearby data centers',
        ],
        correctAnswer: 'B, E',
        paragraphId: 'D',
        evidenceQuote:
          'Consequently, industry leaders are increasingly co-locating vertical farms next to solar parks or capturing waste heat from nearby data centers to offset energy costs.',
        explanationVi:
          'Đoạn D nêu rõ 2 giải pháp mà các doanh nghiệp đầu ngành đang áp dụng là đặt trang trại cạnh công viên điện mặt trời ("co-locating vertical farms next to solar parks" -> B) và thu hồi nhiệt thải từ trung tâm dữ liệu lân cận ("capturing waste heat from nearby data centers" -> E).',
        distractorsVi:
          'Phương án A và C là các chi tiết dùng để so sánh phát thải trong đánh giá vòng đời 2023 (không phải giải pháp giảm chi phí điện); phương án D lấy từ vựng ở đoạn C.',
      },
      {
        id: 'Q31',
        number: 31,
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
          'Đoạn D tập trung vào chi phí môi trường ẩn giấu khi sử dụng điện từ nhiên liệu hóa thạch.',
        distractorsVi:
          '(ii) thuộc đoạn C, (iii) thuộc đoạn B, (iv) không có trong bài.',
      },
      {
        id: 'Q32',
        number: 32,
        type: 'Matching Information',
        prompt: 'Which paragraph mentions a way of reusing thermal energy from another type of building to lower operating expenses?',
        options: ['A', 'B', 'C', 'D', 'E'],
        correctAnswer: 'D',
        paragraphId: 'D',
        evidenceQuote:
          'Consequently, industry leaders are increasingly co-locating vertical farms next to solar parks or capturing waste heat from nearby data centers to offset energy costs.',
        explanationVi:
          'Đoạn D đề cập "capturing waste heat from nearby data centers to offset energy costs".',
        distractorsVi:
          'Bẫy paraphrase: thermal energy -> waste heat; operating expenses -> energy costs.',
      },
      {
        id: 'Q33',
        number: 33,
        type: 'Matching Information',
        prompt: 'Which paragraph explains why urban planners see vertical farms as protective hubs during supply disruptions?',
        options: ['A', 'B', 'C', 'D', 'E'],
        correctAnswer: 'E',
        evidenceQuote:
          'Instead, urban planners view these facilities as vital resilience hubs that stabilize local supply chains for perishable vegetables during extreme weather events and geopolitical disruptions.',
        explanationVi:
          'Đoạn E nêu rõ vai trò "vital resilience hubs" giúp ổn định chuỗi cung ứng rau củ dễ hỏng.',
        distractorsVi:
          'Đoạn A nhắc giao hàng nhanh nhưng không nói về khủng hoảng địa chính trị.',
      },
      {
        id: 'Q34',
        number: 34,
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
          'Đoạn B gắn thử nghiệm tiết kiệm 95% nước tại Stockholm với Dr. Helena Lindqvist.',
        distractorsVi:
          'Cả 3 nhân vật đều nằm trong đoạn B nên cần đọc kỹ chủ ngữ từng câu.',
      },
      {
        id: 'Q35',
        number: 35,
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
          'Marcus Vance cảnh báo giá điện cao sẽ giới hạn trang trại ở "fast-growing, high-margin herbs" — khớp với A.',
        distractorsVi:
          'B, C, D lấy cụm từ có thật ở đoạn C và A nhưng sai quan hệ nhân quả.',
      },
      {
        id: 'Q36',
        number: 36,
        type: 'Summary Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Complete the summary: "In hydroponic towers, crops grow without soil because their roots sit in water enriched with minerals, which removes the requirement for ________."',
        correctAnswer: 'chemical pesticides',
        paragraphId: 'C',
        evidenceQuote:
          'Inside a typical hydroponic tower, plant roots are suspended in nutrient-rich mineral water rather than soil, eliminating the need for chemical pesticides.',
        explanationVi:
          'Đoạn C viết "eliminating the need for chemical pesticides" (2 từ).',
        distractorsVi:
          'Không thêm mạo từ hay từ thừa làm vượt quá 2 từ.',
      },
      {
        id: 'Q37',
        number: 37,
        type: 'Sentence Completion',
        wordLimit: 'ONE WORD ONLY',
        prompt: 'Complete the sentence: "Indoor vertical farms can continue producing vegetables throughout the year without being affected by ________ or drought."',
        correctAnswer: 'frost',
        paragraphId: 'A',
        evidenceQuote:
          'Unlike open-field cultivation, these controlled-environment facilities can operate year-round regardless of frost or drought, delivering fresh leafy greens within hours of harvest.',
        explanationVi:
          'Đoạn A có cụm "regardless of frost or drought", đáp án 1 từ là "frost".',
        distractorsVi:
          'Đoạn A có "erratic rainfall" ở câu đầu nhưng không đi vào cấu trúc "____ or drought".',
      },
      {
        id: 'Q38',
        number: 38,
        type: 'Note / Flow-chart Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Flow-chart (Step 1): "Seeds are inserted into biodegradable ________ inside a climate-controlled germination chamber."',
        correctAnswer: 'coconut-husk plugs',
        paragraphId: 'C',
        evidenceQuote:
          'The growing cycle begins when seeds are placed into biodegradable coconut-husk plugs inside a climate-controlled germination chamber.',
        explanationVi:
          'Bước 1 ở đoạn C nêu hạt giống được đặt vào "biodegradable coconut-husk plugs". (Từ ghép có gạch nối "coconut-husk" tính là 1 từ trong IELTS).',
        distractorsVi:
          'Không điền lặp lại từ "biodegradable" đã có sẵn trong câu.',
      },
      {
        id: 'Q39',
        number: 39,
        type: 'Note / Flow-chart Completion',
        wordLimit: 'NO MORE THAN TWO WORDS',
        prompt: 'Flow-chart (Step 2): "Once seedlings sprout, ________ move young plants onto vertical LED shelves."',
        correctAnswer: 'robotic arms',
        paragraphId: 'C',
        evidenceQuote:
          'Once seedlings sprout, robotic arms transfer them to vertical LED-lit shelves where sensors continuously monitor humidity and carbon dioxide levels.',
        explanationVi:
          'Bước 2 ở đoạn C: "robotic arms" chuyển cây non lên kệ đèn LED.',
        distractorsVi:
          'Bẫy nhầm bước cuối ("automated harvesters") hoặc thiết bị đo ("sensors").',
      },
      {
        id: 'Q40',
        number: 40,
        type: 'Short-answer Questions',
        wordLimit: 'NO MORE THAN THREE WORDS AND/OR A NUMBER',
        prompt: 'In what year did Dr. Dickson Despommier bring the modern skyscraper farm idea into public awareness?',
        correctAnswer: '1999',
        paragraphId: 'B',
        evidenceQuote:
          'A pivotal breakthrough in indoor cultivation came from Dr. Dickson Despommier, a professor of public health at Columbia University, who popularized the modern skyscraper farm concept in 1999.',
        explanationVi:
          'Đoạn B nêu Tiến sĩ Dickson Despommier phổ biến khái niệm này vào năm 1999.',
        distractorsVi:
          'Bẫy con số khác: 2045 (đoạn A) và 2023 (đoạn D).',
      },
    ],
  },
];
