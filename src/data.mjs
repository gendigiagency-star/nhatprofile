// Dữ liệu cố định của trang: không gian, hành trình, quan điểm, chuyên môn, khoá học, hợp tác.
// Sửa chữ ở đây rồi chạy `npm run build`.

export const SITE = {
  url: 'https://nhattran.life',
  name: 'Nhật Trần',
  title: 'Nhattran.Life · Nhật Trần',
  tagline: '1% better every day.',
  description: 'Nhật Trần viết về tư duy, tiền và sự nghiệp, AI & marketing, lối sống. Founder & CEO Gendigi, Project Manager LevelUp Việt Nam.',
  zalo: 'https://zalo.me/0382885519',
  zaloText: '0382 885 519',
  facebook: 'https://www.facebook.com/tvnnhattran',
  email: 'tvn.nhattran@gmail.com',
  giftFile: '/files/checklist-15-phut-soat-quang-cao.pdf',
  gift: 'Checklist 15 phút soát tài khoản quảng cáo trước khi tăng ngân sách',
};

export const SPACES = [
  { key: 'tu-duy', name: 'Tư duy', tag: 'Những câu hỏi khiến mình phải dừng lại', icon: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z' },
  { key: 'tien-su-nghiep', name: 'Tiền & Sự nghiệp', tag: 'Kiếm tiền, mất tiền và cách mình học từ cả hai', icon: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18' },
  { key: 'ai-marketing', name: 'AI & Marketing', tag: 'Nghề mình làm mỗi ngày, ghi lại từ thực chiến', icon: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z' },
  { key: 'loi-song', name: 'Lối sống', tag: 'Những chuyến đi và bữa cơm ở nhà', icon: 'M12 20s-7-4.4-9-8.6C1.6 8.3 3.5 5 6.8 5c2 0 3.4 1.1 5.2 3 1.8-1.9 3.2-3 5.2-3 3.3 0 5.2 3.3 3.8 6.4C19 15.6 12 20 12 20z' },
  { key: 'tro-thanh', name: 'Trở thành', tag: 'Người mình đang cố trở thành', icon: 'M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2.5-5 6-5 0 3.5-2.5 5-6 5z' },
];
// tên ngắn dùng trong file nội dung
export const SPACE_ALIAS = { tien: 'tien-su-nghiep', ai: 'ai-marketing' };

export const PERSONAS = [
  { key: 'newbie', label: 'Người mới làm Ads', note: 'Ba bài mình ước có người đưa cho mình hồi năm 2019.', posts: ['5-ky-nang-sinh-ton-newbie-ads', 'nguoi-chi-nhieu-tien-ads', 'nam-2023-ron-vu-tru'] },
  { key: 'owner', label: 'Chủ doanh nghiệp', note: 'Ba bài về lợi nhuận, đơn hàng thật và tiền quảng cáo.', posts: ['profit-first-roi-moi-ai-first', 'don-hang-that-day-minh', 'nguoi-chi-nhieu-tien-ads'] },
  { key: 'student', label: 'Sinh viên', note: 'Ba bài mình hay kể khi đứng trước các bạn sinh viên.', posts: ['10-nam-20-nam-nua', 'nam-2023-ron-vu-tru', '5-ky-nang-sinh-ton-newbie-ads'] },
];

export const JOURNEY = [
  { year: '2019', x: 40, y: 160, badge: 'Từ số 0', title: 'Bắt đầu bước vào ngành marketing', text: 'Chưa biết gì nhiều, chỉ biết mình thích marketing và muốn làm trong lĩnh vực này. Đây là năm mình học mọi thứ từ con số 0, chủ yếu bằng cách tự làm, tự sai rồi tự sửa.', lesson: 'Cách học nhanh nhất mình biết là bắt tay vào làm trước khi thấy mình sẵn sàng.' },
  { year: '2022', x: 170, y: 60, badge: 'Digital Marketing Leader', title: 'Năm mình nghĩ vậy là đã thành công rồi', text: 'Mình làm Digital Marketing Leader cho một công ty dược ở Mỹ, có lúc nhận lương hơn 40 triệu mỗi tháng. Khoa cũ mời mình về thỉnh giảng môn Digital Ads, và mình lập cộng đồng GenZ Chuyện Làm Ads, giờ đã hơn 70.000 thành viên.', lesson: 'Thành công đến sớm dễ làm mình tưởng mình đã hiểu hết, và năm sau đó cho mình thấy điều ngược lại.' },
  { year: '2023', x: 300, y: 196, badge: 'Mất gần 1 tỷ', title: 'Năm mình nghĩ mình là cái rốn của vũ trụ', text: 'Cảm giác chiến thắng khiến mình mù quáng, nhảy vào đủ thứ, đầu tư lung tung, để rồi mất gần 1 tỷ tiền khởi nghiệp. Đây là bài học đắt nhất nhưng cũng đáng giá nhất của mình.', lesson: 'Biết mình không giỏi mọi thứ, và thừa nhận điều đó không phải là yếu đuối.' },
  { year: '2024', x: 430, y: 124, badge: 'Xây lại từ đầu', title: 'Thành lập Gendigi', text: 'Sau cú ngã năm trước, mình xây lại với tư duy khác. Gendigi được xây trên nền tảng hệ thống, không dựa vào may mắn hay cảm hứng nhất thời, và mỗi quyết định đều phải đi qua một câu hỏi.', lesson: '“Cái này có đo lường được không?”' },
  { year: '2025', x: 560, y: 92, badge: 'Giải thưởng thành phố', title: 'Thử, thắng, và thua', text: 'Mình thử một số mô hình mới. Có cái thành công và được nhận giải thưởng của thành phố, có cái thất bại và phải dừng lại giữa chừng.', lesson: 'Không phải ý tưởng nào cũng cần chạy đến cùng, biết dừng đúng lúc cũng là một kỹ năng.' },
  { year: '2026', x: 680, y: 52, badge: 'Hiện tại', title: 'Dấn thân vào thương mại điện tử quốc tế cùng LevelUp Việt Nam', text: 'Cơ duyên đưa mình tới LevelUp Việt Nam ở vai trò Project Manager, vận hành dự án thương mại điện tử bán ra thế giới. Mỗi ngày là một bài toán mới, và chưa bài nào giải được bằng lý thuyết.', lesson: 'Thứ dạy mình nhiều nhất bây giờ là những đơn hàng thật.' },
];

export const VIEWS = [
  ['Về marketing', 'Người chi nhiều tiền nhất chưa chắc là người thắng, người hiểu khách hàng rõ nhất mới là.', 'Mình đã tốn không ít tiền chạy ads trước khi thực sự hiểu điều này. Marketing bắt đầu từ việc hiểu tại sao người ta mua, đâu phải từ việc bấm nút Boost Post.'],
  ['Về xây dựng', 'Chọn một hướng rồi đi tới cùng, thay vì chạy theo cơ hội tiếp theo.', 'Bắt đầu thì ai cũng biết, cái khó là tiếp tục khi chưa thấy kết quả. Mình từng nhảy qua 4, 5 mô hình khác nhau trong 2 năm đầu, cái nào cũng có lý do rất hay để bắt đầu, và cũng có lý do rất hay để bỏ.'],
  ['Về cuộc đời', 'Cuộc đời là quá trình mình trở thành ai trong lúc đi, chứ đâu phải cuộc đua xem ai tới đích trước.', 'Có giai đoạn mình kiếm được rất nhiều tiền nhưng không hạnh phúc, và có giai đoạn mình mất gần hết nhưng lại học được nhiều nhất. Giá trị của một chặng đường nằm ở việc mình có trung thực với bản thân trong suốt quá trình đó hay không.'],
  ['Về mối quan hệ', 'Chọn người đi cùng quan trọng hơn chọn con đường.', 'Nhìn lại mấy năm qua, những lúc mình đi lên thường là lúc ở cạnh những người đang xây thứ gì đó nghiêm túc, và những lúc đi xuống thường là lúc mình ở trong môi trường không ai thúc đẩy ai.'],
  ['Về mindset làm việc', '“Cái gì có thể giết kế hoạch này?”', 'Phần lớn quyết định tệ của mình đến từ việc chỉ tưởng tượng kịch bản thành công, nên giờ trước khi làm gì mình hỏi câu này trước. Thêm một điều: đừng ra quyết định quan trọng lúc đang hưng phấn hoặc đang thất vọng.'],
  ['Về con người', 'Đặt đúng người vào đúng chỗ, thay vì ép một người làm tất cả.', 'Không ai giỏi mọi thứ. Đội ngũ tốt không cần ai hoàn hảo, chỉ cần những người bổ sung cho nhau và đủ tôn trọng nhau để nói thật khi cần.'],
];

export const SKILLS = [
  ['Tâm lý người mua & Thiết kế Offer', 'Mình luôn tò mò điều gì khiến một người bấm mua ngay, và điều gì khiến họ chần chừ rồi lặng lẽ rời đi. Ngồi đọc từng comment, từng tin nhắn hỏi hàng chưa bao giờ là việc nhàm chán. Phải tới khi hiểu người mua cần gì và sợ gì, cách mình thiết kế offer mới thay đổi hoàn toàn.'],
  ['Performance Marketing & Funnel Thinking', 'Mình đã burn đủ tiền để biết chạy ads không phải là đặt ngân sách rồi cầu nguyện. Mỗi đồng phải đo lường được, mỗi bước trong funnel phải biết chuyện gì đang xảy ra, từ lúc khách chưa biết mình là ai cho tới lúc họ trả tiền.'],
  ['Thương mại điện tử Global', 'Bán ra thị trường quốc tế nghe rất oai, thực tế là hàng trăm vấn đề nhỏ mỗi ngày: logistics, payment, chăm khách ở múi giờ khác, làm content cho một thị trường mình chưa từng sống. Mình học từng thứ một, phần lớn bằng cách làm sai trước rồi sửa.'],
  ['System Thinking', 'Giai đoạn đầu mình làm một mình gần hết mọi thứ và nghĩ đó là chăm chỉ. Tới khi quy mô lớn hơn, mình nhận ra nếu mọi thứ phải đi qua mình thì mình chính là nút thắt cổ chai. Giờ mình xây quy trình để mọi người biết cần làm gì mà không cần hỏi mình mỗi ngày.'],
  ['Inspire', 'Mình tin dẫn dắt đâu phải là nói cho người khác làm gì. Điều mình cố làm mỗi ngày là tạo ra một môi trường mà mọi người tự muốn cố gắng và tự biết mình đang đóng góp vào thứ gì.'],
];

export const TALKS = [
  ['unitour-vecom.jpg', 'Unitour 2026 cùng VECOM'],
  ['profit-first.jpg', 'Profit First, rồi mới AI First'],
  ['talkshow-mib.jpg', 'Talkshow cùng MiB, ĐH Kinh tế'],
  ['ai-dong-a.jpg', 'Chia sẻ về AI, ĐH Đông Á'],
  ['vecom-duy-tan.jpg', 'VECOM × Duy Tân'],
  ['affiliate-summit.jpg', 'Social & Affiliate Summit'],
  ['tong-quan-tmdt.jpg', 'Tổng quan Thương mại điện tử'],
  ['khoa-marketing-dong-a.jpg', 'Khoa Marketing, ĐH Đông Á'],
];

export const TRIPS = [
  ['ha-giang.jpg', 'Hà Giang'],
  ['kuala-lumpur.jpg', 'Kuala Lumpur'],
  ['nusa-penida.jpg', 'Nusa Penida'],
  ['hoa-dao.jpg', 'Mùa hoa đào'],
  ['lung-chung-deo.jpg', 'Lưng chừng đèo'],
  ['nhieu-may.jpg', 'Một ngày nhiều mây'],
  ['chieu-nang.jpg', 'Chiều nắng'],
  ['nha-da.jpg', 'Nhà đá vùng cao'],
];

export const COURSES = {
  main: {
    org: 'Gendigi Academy · Đang mở đăng ký',
    name: 'AI Marketing Bootcamp',
    text: 'Khoá học cho người làm marketing muốn đưa AI vào việc hằng ngày: đọc insight khách hàng, viết nội dung, lên kịch bản, chạy và đo quảng cáo. Học trên việc thật của chính bạn, không học trên slide.',
    who: 'Marketer, chủ shop, freelancer',
    format: 'Online, có buổi live',
    schedule: 'Theo từng khoá',
    url: 'https://gendigi.vn',
    img: 'chia-se-sinh-vien.jpg',
  },
  community: { name: 'Gendigi AI Marketing Insiders', text: 'Nơi người làm marketing chia nhau cách dùng AI vào việc thật, có tài liệu dùng ngay và buổi trao đổi định kỳ.', url: 'https://www.skool.com' },
  soon: { name: 'Personal Branding 1.0', text: 'Hành trình 30 ngày xây thương hiệu cá nhân từ con số 0, cho người có chuyên môn nhưng ngại xuất hiện.' },
};

export const COLLAB = [
  ['Coaching & Training', 'Đồng hành 1:1 hoặc đào tạo inhouse cho đội ngũ đang kẹt ở đúng những chỗ mình từng kẹt: hiểu người mua, thiết kế offer, đọc số quảng cáo.'],
  ['Dịch vụ Marketing qua Gendigi', 'Gendigi là Growth Marketing Partner mình sáng lập. Đội ngũ giúp doanh nghiệp hiểu người mua, thiết kế offer đúng và xây funnel chuyển đổi đo lường được. Không hứa phép màu, chỉ cam kết làm đúng quy trình.'],
  ['Diễn giả tại sự kiện', 'Chia sẻ về AI, Digital Marketing, Thương mại điện tử và Chuyển đổi số, từ workshop nhỏ tới hội trường lớn. Mình lên sân khấu để người ngồi dưới mang về được một điều dùng ngay.'],
  ['Một ly cà phê', 'Không cần dự án lớn. Nếu bạn đang xây gì đó và cần một góc nhìn khác, cứ nhắn. Mình ở Đà Nẵng, bạn ở xa thì một cuộc gọi Zalo cũng được.'],
];

// Gợi ý đặt giữa bài, theo không gian của bài
export const SPACE_CTA = {
  'ai-marketing': { eyebrow: 'Khoá học', title: 'Muốn đưa AI vào việc marketing hằng ngày?', text: 'AI Marketing Bootcamp của Gendigi Academy học trên chính việc thật của bạn: đọc insight, viết nội dung, chạy và đo quảng cáo.', cta: 'Xem khoá học', href: '/khoa-hoc/#khoa-hoc' },
  'tien-su-nghiep': { eyebrow: 'Làm cùng nhau', title: 'Đang kẹt ở offer, funnel hay số quảng cáo?', text: 'Mình nhận đồng hành 1:1 và đào tạo inhouse, hoặc đội Gendigi làm cùng doanh nghiệp của bạn.', cta: 'Xem các hình thức hợp tác', href: '/khoa-hoc/#hop-tac' },
  'tu-duy': { eyebrow: 'Thư tuần', title: 'Mỗi sáng Chủ nhật, một câu hỏi để nghĩ cùng mình', text: 'Lá thư ngắn về điều mình học được trong tuần. Đăng ký xong nhận ngay checklist quà tặng.', cta: 'Nhận thư mỗi tuần', href: '#thu-tuan' },
  'tro-thanh': { eyebrow: 'Một ly cà phê', title: 'Bạn đang ở đúng giai đoạn mình từng đi qua?', text: 'Không cần dự án lớn. Cứ mang theo điều bạn đang trăn trở, mình sẽ nghe hết trước khi nói.', cta: 'Hẹn cà phê', href: '/khoa-hoc/#ket-noi' },
  'loi-song': { eyebrow: 'Thư tuần', title: 'Những dòng nhật ký đáng nhớ nhất trong tuần', text: 'Gom lại vào một lá thư ngắn, gửi bạn mỗi sáng Chủ nhật.', cta: 'Nhận thư mỗi tuần', href: '#thu-tuan' },
};
