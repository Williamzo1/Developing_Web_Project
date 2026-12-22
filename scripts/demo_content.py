"""Nội dung chữ cho 6 xưởng demo, dùng bởi scripts/import_demo_content.py.

Xưởng và gia đình trong file này là **hộ giả lập cho demo** (xem docs/04-plan/demo-image-sources.md).
Thông tin về làng Bát Tràng trong tin tức viết lại từ báo chí và trang du lịch công khai;
nguồn liệt kê ở docs/04-plan/demo-content-sources.md. Mã ảnh (C###, O###) lấy từ
docs/04-plan/demo-image-preview.html.
"""

# Tọa độ quanh làng Bát Tràng; địa chỉ chỉ ghi tới thôn, không dùng số nhà thật.
WORKSHOPS = {
    "xuong-men-lam": {
        "address": "Thôn Bát Tràng, xã Bát Tràng, Hà Nội",
        "lat": 20.9787, "lng": 105.9118,
        "description": (
            "Xưởng chuyên gốm men lam: cốt trắng, vẽ tay bằng bút lông dưới lớp men trong rồi nung "
            "khoảng 1.200–1.300°C. Hàng chủ lực là bình, lọ, chậu cảnh và bộ ấm chén vẽ hoa sen, "
            "rồng mây, phong cảnh làng quê.\n\n"
            "Nhận đơn sỉ cho cửa hàng quà tặng, nhà hàng, khách sạn; có thể vẽ theo mẫu khách gửi "
            "và in logo dưới đáy. Đơn từ 50 chiếc, thời gian sản xuất 3–5 tuần tùy độ khó của hoa văn."),
        "family": (
            "Ông nội làm thợ vẽ cho các lò trong làng từ những năm 1960, khi men lam còn pha bằng "
            "kinh nghiệm chứ không có công thức ghi chép. Đến đời bố, gia đình dựng lò riêng và giữ "
            "lối vẽ tay từng nét.\n\n"
            "Hiện xưởng có 9 thợ, phần lớn là người trong họ. Ba chị em gái phụ trách vẽ; người con "
            "trai út lo khuôn, lò và giao hàng."),
        "visitors": True,
        "hours": [(1, "08:00", "11:30"), (1, "13:30", "17:30"), (2, "08:00", "11:30"), (2, "13:30", "17:30"),
                  (3, "08:00", "11:30"), (3, "13:30", "17:30"), (4, "08:00", "11:30"), (4, "13:30", "17:30"),
                  (5, "08:00", "11:30"), (5, "13:30", "17:30"), (6, "08:00", "16:00")],
        "certificates": [("Sản phẩm OCOP 3 sao – Bình men lam vẽ sen", "Hội đồng OCOP cấp huyện (minh họa)", "2024-10-15"),
                         ("Nghệ nhân làng nghề – nghề vẽ men lam", "Hội nghề làng (minh họa)", "2019-03-20")],
        "steps": [
            ("Chuẩn bị đất", "Đất sét trắng lọc qua bể, ngâm và ủ cho dẻo, loại bỏ sạn và tạp chất.", ""),
            ("Tạo hình trên bàn xoay", "Chuốt cốt trên bàn xoay hoặc đổ khuôn; sửa miệng, cổ và chân bình bằng tay.", "O120 O121"),
            ("Sửa cốt và phơi", "Gọt, sửa cốt khi còn ẩm rồi phơi trong bóng râm cho khô đều, tránh nứt.", "C005 C026"),
            ("Vẽ lam", "Vẽ trực tiếp lên cốt mộc bằng bút lông với màu lam; mỗi hoa văn do một thợ vẽ từ đầu đến cuối.", "O382"),
            ("Tráng men và nung", "Nhúng men trong rồi nung lò ga khoảng 1.250°C, để nguội chậm trước khi ra lò.", "C001"),
            ("Kiểm hàng, hoàn thiện", "Mài chân, loại hàng lỗi men, đóng hộp theo đơn.", "O033"),
        ],
        "batches": [
            {"product": "Bình men lam cao vẽ hoa", "code": "ML-2026-11", "name": "Lô bình men lam vẽ sen tháng 11",
             "kind": "IN_STOCK", "quantity": 180, "unit": "chiếc", "price": 420000, "visibility": "PUBLIC",
             "supply": "Khoảng 200 chiếc mỗi tháng", "from": -12,
             "description": "Bình cao 40 cm vẽ sen và chim, men trong. Đã ra lò, kiểm hàng xong, có thể giao ngay.",
             "partner": "Phần khuôn cốt do một hộ làm khuôn trong thôn cung cấp.",
             "milestones": [("Chuốt và sửa cốt 200 bình", -40, "Tạo hình trên bàn xoay", "Cốt đổ khuôn, sửa tay.", "C006"),
                            ("Vẽ hoa sen", -30, "Vẽ lam", "Ba thợ vẽ trong 8 ngày.", "O382"),
                            ("Tráng men, ra lò", -18, "Tráng men và nung", "Tỷ lệ đạt sau lò khoảng 90%.", "C001"),
                            ("Kiểm hàng, đóng hộp", -14, "Kiểm hàng, hoàn thiện", None, "O033")]},
            {"product": "Bộ ấm chén men lam mini", "code": "ML-TET-2027", "name": "Lô ấm chén đặt trước Tết",
             "kind": "MADE_TO_ORDER", "quantity": 400, "unit": "bộ", "price": 350000, "visibility": "PRIVATE",
             "supply": "Nhận tối đa 400 bộ cho đợt Tết", "from": 25,
             "description": "Bộ 1 ấm, 6 chén vẽ lam, có thể in tên doanh nghiệp dưới đáy chén.",
             "partner": None,
             "milestones": [("Nhận đơn và chốt mẫu vẽ", -6, None, "Khách duyệt mẫu sen dây.", None)]},
        ],
    },
    "xuong-dat-nung": {
        "address": "Thôn Giang Cao, xã Bát Tràng, Hà Nội",
        "lat": 20.9741, "lng": 105.9156,
        "description": (
            "Xưởng đất nung giữ cách làm cũ: chuốt tay trên bàn xoay đạp chân, phơi nắng và nung ở "
            "nhiệt độ thấp hơn đồ sứ để giữ màu đỏ gạch tự nhiên. Làm chum, vại, chậu cây, lọ hoa, "
            "nồi đất và đèn gốm đục lỗ.\n\n"
            "Phù hợp quán cà phê, homestay, cửa hàng cây cảnh cần đồ mộc mạc. Có hàng sẵn nhiều cỡ, "
            "nhận vẽ màu hoặc khắc hoa văn theo yêu cầu."),
        "family": (
            "Bà ngoại từng gánh nồi đất đi bán ở các chợ ven sông Hồng. Mẹ học nghề chuốt từ năm "
            "mười hai tuổi và đến nay vẫn chuốt được những chiếc chum cao ngang hông người.\n\n"
            "Gia đình còn giữ một lò đất kiểu cũ trong sân, chỉ đốt vào dịp có đơn đặc biệt hoặc "
            "khi có đoàn khách muốn xem cách nung truyền thống."),
        "visitors": True,
        "hours": [(d, "07:30", "17:00") for d in range(0, 7)],
        "certificates": [("Hộ sản xuất đạt chuẩn làng nghề", "UBND xã (minh họa)", "2022-06-01")],
        "steps": [
            ("Chọn và ủ đất", "Đất sét đỏ đưa về kho, ngâm nước và ủ trong bao vài ngày cho dẻo.", "C250 O325"),
            ("Nhào đất", "Nhào bằng chân và tay để đẩy hết bọt khí, chia thành từng nắm theo cỡ hàng.", "O340"),
            ("Chuốt trên bàn xoay", "Thợ chuốt vừa đạp bàn xoay vừa vuốt thân, tạo miệng bằng tay.", "O345 O128"),
            ("Phơi mộc", "Phơi hàng mộc ngoài sân từ 3 đến 7 ngày tùy thời tiết.", "O337 O339"),
            ("Nung lò", "Xếp hàng vào lò, nung chậm cho đến khi đất chín đỏ rồi để nguội trong lò.", "O361 O404"),
        ],
        "batches": [
            {"product": "Chậu cây đất nung nhiều cỡ", "code": "DN-CHAU-12", "name": "Lô chậu cây đất nung tháng 12",
             "kind": "IN_STOCK", "quantity": 600, "unit": "chiếc", "price": 85000, "visibility": "PUBLIC",
             "supply": "Khoảng 1.000 chậu mỗi tháng", "from": -5,
             "description": "Chậu đường kính 15–40 cm, có lỗ thoát nước, không men. Giá tham khảo cho cỡ 25 cm.",
             "partner": None,
             "milestones": [("Ủ đất cho đợt chậu mới", -35, "Chọn và ủ đất", None, "O325"),
                            ("Chuốt 600 chậu", -28, "Chuốt trên bàn xoay", "Hai thợ chuốt trong 10 ngày.", "O357"),
                            ("Phơi mộc", -15, "Phơi mộc", "Trời hanh, phơi 4 ngày.", "O339"),
                            ("Ra lò", -8, "Nung lò", None, "O361")]},
        ],
    },
    "lo-men-ran": {
        "address": "Thôn Giang Cao, xã Bát Tràng, Hà Nội",
        "lat": 20.9752, "lng": 105.9102,
        "description": (
            "Lò chuyên men rạn và các dáng cổ: bình vôi, điếu, lư hương, chum rượu, bình lớn đắp nổi. "
            "Men rạn có vân nứt nhỏ phủ khắp mặt gốm, được tạo ra khi men và cốt co lại khác nhau lúc "
            "nguội lò.\n\n"
            "Nhận đơn đồ thờ, đồ trang trí đình chùa, bình lớn cho sảnh khách sạn. Có khuôn bình cao "
            "tới 2 m."),
        "family": (
            "Người sáng lập lò mất gần mười năm thử đi thử lại để tìm lại công thức men rạn mà các cụ "
            "chỉ truyền bằng miệng. Những mẻ đầu hỏng gần hết; đến khi ra được vân rạn đều, ông mới "
            "dám nhận đơn.\n\n"
            "Hiện con cháu giữ lò và ghi lại từng công thức men vào sổ để không bị thất truyền lần nữa."),
        "visitors": False,
        "hours": [],
        "certificates": [("Sản phẩm OCOP 4 sao – Bình vôi men rạn", "Hội đồng OCOP cấp thành phố (minh họa)", "2025-05-08")],
        "steps": [
            ("Làm khuôn", "Đổ khuôn thạch cao theo mẫu, khuôn lớn cho bình cao làm thành nhiều mảnh.", "C040 O264"),
            ("Đổ cốt và sửa", "Rót hồ đất vào khuôn, tháo khuôn và sửa cốt trên bàn xoay.", "C041 O274"),
            ("Đắp nổi", "Đắp rồng, mây, quai bình bằng tay rồi gắn vào thân khi cốt còn ẩm.", "O365"),
            ("Phơi cốt", "Phơi trong nhà nhiều ngày; bình lớn phơi lâu hơn để không nứt.", "C043"),
            ("Tráng men rạn và nung", "Tráng men theo công thức riêng, nung rồi để nguội chậm để men rạn đều.", ""),
        ],
        "batches": [
            {"product": "Bình vôi men rạn, quai đắp nổi", "code": "MR-BV-2026", "name": "Lô bình vôi men rạn",
             "kind": "IN_STOCK", "quantity": 60, "unit": "chiếc", "price": 1200000, "visibility": "PUBLIC",
             "supply": "Khoảng 30 chiếc mỗi tháng", "from": -20,
             "description": "Bình vôi cao 30 cm, men rạn ngà, quai đắp nổi hình rồng.",
             "partner": "Phần đắp nổi do một nghệ nhân đắp trong làng nhận làm.",
             "milestones": [("Đổ khuôn 70 cốt", -60, "Đổ cốt và sửa", None, "C041"),
                            ("Đắp quai rồng", -50, "Đắp nổi", None, "O365"),
                            ("Ra lò men rạn", -25, "Tráng men rạn và nung", "60 bình đạt, 10 bình loại.", None)]},
        ],
    },
    "xuong-am-chen": {
        "address": "Thôn Bát Tràng, xã Bát Tràng, Hà Nội",
        "lat": 20.9779, "lng": 105.9139,
        "description": (
            "Xưởng làm đồ bàn ăn và uống trà: ấm, chén, tách, cốc, bát, đĩa. Có cả dòng men truyền "
            "thống (men nâu, men lam) lẫn dòng hiện đại tối giản cho quán cà phê, nhà hàng.\n\n"
            "Nhận in logo, đổi màu men, làm bộ quà tặng có hộp. Đơn sỉ từ 100 chiếc mỗi mẫu."),
        "family": (
            "Hai vợ chồng cùng học nghề ở một công ty gốm lớn trong làng rồi mở xưởng riêng năm 2012. "
            "Chồng lo cốt và lò, vợ phụ trách vẽ và làm việc với khách.\n\n"
            "Xưởng bắt đầu từ những bộ ấm chén men nâu bán ở chợ gốm, nay giao hàng cho nhiều quán trà "
            "và chuỗi cà phê ở Hà Nội."),
        "visitors": True,
        "hours": [(d, "08:30", "17:00") for d in range(1, 7)],
        "certificates": [],
        "steps": [
            ("Đổ khuôn cốt", "Đổ hồ đất vào khuôn thạch cao cho ấm, chén, cốc có kích thước đồng đều.", ""),
            ("Hoàn thiện cốt", "Gọt miệng, gắn quai và vòi ấm, đánh giấy ráp cho mịn.", "C027 O073"),
            ("Phơi mộc", "Xếp cốt lên giá phơi cho khô đều.", "O050 O011"),
            ("Vẽ hoa văn", "Vẽ tay hoặc in chuyển nhiệt cho đơn số lượng lớn.", "C170 O076"),
            ("Tráng men và nung", "Tráng men theo màu đã chọn rồi nung lò ga.", "C029 C032"),
        ],
        "batches": [
            {"product": "Bộ tách đĩa men nâu – trắng", "code": "AC-TD-12", "name": "Lô tách đĩa men nâu cho quán cà phê",
             "kind": "IN_STOCK", "quantity": 300, "unit": "bộ", "price": 95000, "visibility": "PUBLIC",
             "supply": "Khoảng 500 bộ mỗi tháng", "from": -3,
             "description": "Tách 200 ml kèm đĩa lót, men nâu ngoài, lòng trắng. Dùng được máy rửa bát.",
             "partner": None,
             "milestones": [("Hoàn thiện cốt tách", -24, "Hoàn thiện cốt", None, "C027"),
                            ("Phơi mộc", -18, "Phơi mộc", None, "O050"),
                            ("Tráng men nâu, ra lò", -7, "Tráng men và nung", None, "C032")]},
        ],
    },
    "xuong-tuong-gom": {
        "address": "Thôn Giang Cao, xã Bát Tràng, Hà Nội",
        "lat": 20.9733, "lng": 105.9124,
        "description": (
            "Xưởng nặn và đổ khuôn tượng gốm: linh vật, con giáp, lợn tiết kiệm, chuông gió nón lá và "
            "đồ treo nhỏ. Hàng được nhiều cửa hàng lưu niệm và khu du lịch đặt làm.\n\n"
            "Nhận thiết kế tượng theo mẫu riêng (linh vật doanh nghiệp, quà tặng sự kiện). Có thể làm "
            "mẫu thử trong 7–10 ngày."),
        "family": (
            "Chủ xưởng vốn học mỹ thuật, về làng nặn tượng từ năm 2015. Những mẫu đầu tiên là lợn đất "
            "và mèo vẫy tay bán ở chợ gốm cho khách du lịch.\n\n"
            "Xưởng hiện có 6 thợ, nhiều người là sinh viên mỹ thuật làm thêm vào cuối tuần."),
        "visitors": True,
        "hours": [(6, "08:00", "17:00"), (0, "08:00", "17:00")],
        "certificates": [],
        "steps": [
            ("Nặn mẫu", "Nặn mẫu gốc bằng đất, chỉnh tỉ lệ và chi tiết.", ""),
            ("Làm khuôn và đổ cốt", "Làm khuôn thạch cao từ mẫu gốc rồi đổ cốt hàng loạt.", "C172"),
            ("Sửa tượng mộc", "Gọt bavia, sửa mắt, tai, chi tiết nhỏ bằng dao tre.", "O371"),
            ("Tráng men", "Tráng men hoặc để mộc chờ vẽ màu.", "O007 O009"),
            ("Nung và vẽ màu", "Nung rồi vẽ màu trang trí cho dòng tượng nhiều màu.", ""),
        ],
        "batches": [
            {"product": "Lợn tiết kiệm nhiều màu", "code": "TG-LON-2027", "name": "Lô lợn tiết kiệm Tết Đinh Mùi",
             "kind": "MADE_TO_ORDER", "quantity": 1000, "unit": "chiếc", "price": 65000, "visibility": "PUBLIC",
             "supply": "Nhận đơn tới 1.000 chiếc trước Tết", "from": 20,
             "description": "Lợn cao 15 cm, vẽ hoa mai đào. Nhận đổi màu và in chữ theo đơn.",
             "partner": None,
             "milestones": [("Duyệt mẫu", -10, "Nặn mẫu", None, None),
                            ("Đổ cốt đợt đầu 300 chiếc", -4, "Làm khuôn và đổ cốt", None, "C172")]},
        ],
    },
    "xuong-gom-son-mai": {
        "address": "Thôn Bát Tràng, xã Bát Tràng, Hà Nội",
        "lat": 20.9768, "lng": 105.9165,
        "description": (
            "Xưởng làm cốt gốm rồi phủ sơn mài, sơn màu: bình, hũ, khay, hộp, đĩa khảm vỏ trứng. Xưởng "
            "lớn, nhận đơn số lượng nhiều cho cửa hàng nội thất và xuất khẩu.\n\n"
            "Có thể làm theo bảng màu của khách, đóng gói bằng thùng carton hoặc sọt tre lót rơm."),
        "family": (
            "Xưởng khởi đầu là một lò gốm nhỏ của gia đình. Từ năm 2008, người con cả học thêm nghề sơn "
            "mài và kết hợp hai nghề, tạo ra dòng gốm phủ sơn mài nhẹ hơn đồ gỗ mà vẫn bền màu.\n\n"
            "Hiện xưởng có hơn 30 thợ, chia thành tổ cốt, tổ sơn và tổ đóng gói."),
        "visitors": False,
        "hours": [],
        "certificates": [("Chứng nhận hệ thống quản lý chất lượng (minh họa)", "Tổ chức chứng nhận (minh họa)", "2023-09-12")],
        "steps": [
            ("Làm cốt gốm", "Đổ khuôn và hoàn thiện cốt bình, hũ, khay.", "C269 C281"),
            ("Nung cốt", "Xếp cốt vào lò và nung chín.", "C274 C283"),
            ("Sơn lót và mài", "Phủ nhiều lớp sơn, mỗi lớp khô xong lại mài nước cho phẳng.", "O303"),
            ("Vẽ, khảm", "Vẽ hoa văn, dát bạc hoặc khảm vỏ trứng.", "O301"),
            ("Đóng gói", "Kiểm hàng, đóng sọt tre lót rơm hoặc thùng carton.", "C289 C291"),
        ],
        "batches": [
            {"product": "Bình sơn mài nhiều màu", "code": "SM-XK-2026", "name": "Lô bình sơn mài xuất khẩu",
             "kind": "IN_STOCK", "quantity": 500, "unit": "chiếc", "price": 280000, "visibility": "PUBLIC",
             "supply": "Khoảng 2.000 chiếc mỗi tháng", "from": -10,
             "description": "Bình cao 30 cm, 6 màu sơn. Đã kiểm hàng, đóng thùng sẵn.",
             "partner": None,
             "milestones": [("Nung 520 cốt bình", -45, "Nung cốt", None, "C274"),
                            ("Sơn và mài 5 lớp", -30, "Sơn lót và mài", None, "O303"),
                            ("Đóng thùng", -12, "Đóng gói", None, "C291")]},
        ],
    },
}

# Giá sỉ tham khảo (đồng/sản phẩm hoặc bộ), tag theo slug ở V5__expand_core.sql, mô tả.
PRODUCTS = {
    # Xưởng Men Lam
    "Cốc men lam": (65000, "gom-su gia-dung men-xanh", "Cốc 300 ml vẽ lam sóng nước, men trong. Hợp quán trà, cà phê và làm quà tặng."),
    "Bình men lam": (320000, "gom-su trang-tri men-xanh truyen-thong", "Bình cổ hẹp, thân tròn, vẽ tay hoa dây màu lam. Cao khoảng 30 cm."),
    "Hũ, bình có nắp men lam": (180000, "gom-su trang-tri men-xanh", "Hũ có nắp nhiều cỡ, dùng đựng trà, đựng gạo hoặc trang trí."),
    "Bình men lam nhiều dáng": (250000, "gom-su trang-tri men-xanh", "Bộ sưu tập bình dáng tỏi, dáng bầu, dáng trụ cùng tông lam trắng."),
    "Bình men lam cao vẽ hoa": (420000, "gom-su trang-tri men-xanh truyen-thong", "Bình cao 40 cm vẽ sen và chim, nét bút mảnh. Hợp sảnh, phòng khách."),
    "Chậu men lam vẽ rồng": (950000, "gom-su trang-tri men-xanh co-lon truyen-thong", "Chậu cảnh lớn vẽ rồng mây, có lỗ thoát nước, dùng trồng cây thế."),
    "Bình men lam cỡ lớn": (2500000, "gom-su trang-tri men-xanh co-lon", "Bình cao trên 1 m, vẽ tay toàn thân. Làm theo đơn, 6–8 tuần."),
    "Bình cao vẽ nhân vật": (1800000, "gom-su trang-tri men-xanh co-lon truyen-thong", "Bình cao vẽ tích cổ, nhân vật và cảnh sinh hoạt làng quê."),
    "Chậu lớn vẽ phong cảnh": (1200000, "gom-su trang-tri men-xanh co-lon", "Chậu lớn vẽ sơn thủy, đặt ở sân vườn, sảnh khách sạn."),
    "Bát, liễn men lam": (45000, "gom-su gia-dung men-xanh truyen-thong", "Bát ăn cơm và liễn có nắp vẽ lam, dùng hằng ngày."),
    "Bộ ấm chén men lam mini": (350000, "gom-su gia-dung qua-tang men-xanh", "Bộ 1 ấm 6 chén cỡ nhỏ, có hộp. In được logo dưới đáy chén."),
    "Ấm vẽ lam": (150000, "gom-su gia-dung men-xanh", "Ấm pha trà 500 ml vẽ lam, nắp khít, vòi rót không chảy ngược."),
    "Chân nến men lam": (90000, "gom-su trang-tri qua-tang men-xanh", "Chân nến vẽ lam, đặt bàn ăn hoặc bàn thờ."),
    # Xưởng Đất Nung
    "Cốc đất nung": (40000, "dat-nung gia-dung thu-cong", "Cốc mộc đất nung, mặt nhám, giữ nhiệt tốt. Hợp quán cà phê phong cách mộc."),
    "Chậu cây đất nung nhiều cỡ": (85000, "dat-nung gia-dung thu-cong", "Chậu đường kính 15–40 cm, có lỗ thoát nước, thoáng khí cho rễ cây."),
    "Lọ đất nung vẽ hoa, dáng cao": (160000, "dat-nung trang-tri thu-cong", "Lọ dáng cao vẽ hoa màu trên nền đất đỏ."),
    "Chum, vại, ống đất nung": (300000, "dat-nung gia-dung co-lon truyen-thong", "Chum, vại đựng nước, ngâm rượu, muối dưa; ống cắm ô, cắm hoa lớn."),
    "Ấm, bình men nâu": (130000, "gom-su gia-dung truyen-thong", "Ấm, bình men nâu bóng, dáng cổ."),
    "Chum, chậu đất nung chạm nổi": (450000, "dat-nung trang-tri co-lon thu-cong", "Chum, chậu chạm nổi hoa văn, đặt sân vườn và lối đi."),
    "Lọ, hũ đất nung vẽ màu": (110000, "dat-nung trang-tri thu-cong", "Lọ, hũ nhỏ vẽ màu tươi, làm quà lưu niệm."),
    "Chum sành nâu có nắp": (380000, "gom-su gia-dung truyen-thong co-lon", "Chum sành men nâu có nắp, dùng ngâm rượu, đựng gạo."),
    "Lọ đất nung khắc hoa văn": (140000, "dat-nung trang-tri thu-cong", "Lọ đất nung khắc chìm hoa văn bằng tay."),
    "Bát đất nung lòng trắng": (50000, "dat-nung gia-dung", "Bát ngoài đất nung, lòng tráng men trắng, dễ vệ sinh."),
    "Bát đất nung mộc": (35000, "dat-nung gia-dung thu-cong", "Bát đất nung không men, dùng bày món ăn phong cách quê."),
    "Nồi đất nung": (90000, "dat-nung gia-dung truyen-thong", "Nồi đất kho cá, nấu cơm. Ngâm nước trước lần đầu sử dụng."),
    "Đèn gốm đục lỗ": (220000, "dat-nung trang-tri thu-cong", "Đèn đục lỗ hoa văn, ánh sáng hắt ra tường thành họa tiết."),
    "Đồ chơi đất nung sơn đỏ": (25000, "dat-nung qua-tang thu-cong", "Còi, đồ chơi nhỏ bằng đất nung sơn đỏ cho trẻ em."),
    "Tượng rồng đất nung": (600000, "dat-nung trang-tri truyen-thong", "Tượng rồng đất nung đặt trang trí sân vườn, mái nhà."),
    # Lò Men Rạn Cổ
    "Bình điếu men lam": (550000, "gom-su trang-tri men-xanh truyen-thong", "Bình điếu dáng cổ vẽ lam, quà biếu cho người lớn tuổi."),
    "Bình vôi men rạn, quai đắp nổi": (1200000, "gom-su trang-tri truyen-thong", "Bình vôi men rạn ngà, quai đắp rồng nổi. Cao 30 cm."),
    "Bình vôi men xanh rêu, quai rồng": (1350000, "gom-su trang-tri men-xanh truyen-thong", "Bình vôi men xanh rêu kết hợp nâu, một dòng men đặc trưng của làng."),
    "Bình vôi men nâu rạn": (1100000, "gom-su trang-tri truyen-thong", "Bình vôi men nâu có vân rạn nhỏ."),
    "Bình vôi men ngọc": (1300000, "gom-su trang-tri men-xanh truyen-thong", "Bình vôi men ngọc xanh nhạt, trong."),
    "Bộ bình vôi nhiều cỡ": (2800000, "gom-su trang-tri qua-tang truyen-thong", "Bộ ba bình vôi lớn, vừa, nhỏ đồng bộ màu men."),
    "Bình lớn đắp nổi": (4500000, "gom-su trang-tri co-lon truyen-thong", "Bình lớn đắp nổi tứ linh, làm theo đơn cho đình chùa, sảnh lớn."),
    "Chum rượu vẽ lam có vòi": (650000, "gom-su gia-dung men-xanh truyen-thong", "Chum ngâm rượu có vòi rót, vẽ lam. Dung tích 5–20 lít."),
    "Bát men hỏa biến": (180000, "gom-su trang-tri hien-dai", "Men hỏa biến đổi màu trong lò, mỗi chiếc một vân khác nhau."),
    "Bình rót men ngọc": (220000, "gom-su gia-dung men-xanh", "Bình rót nước, rót rượu men ngọc."),
    "Bộ ấm chén men rạn vẽ lam": (480000, "gom-su gia-dung qua-tang truyen-thong", "Bộ ấm chén men rạn kết hợp vẽ lam."),
    "Bộ ấm chén men nâu": (380000, "gom-su gia-dung truyen-thong", "Bộ ấm chén men nâu giả cổ, dùng pha trà sen."),
    "Lư hương ba màu men": (750000, "gom-su trang-tri truyen-thong", "Lư hương phối ba màu men lam, nâu, trắng ngà."),
    "Điếu cày men lam vẽ rồng": (400000, "gom-su trang-tri men-xanh truyen-thong", "Điếu cày gốm vẽ rồng, làm quà lưu niệm."),
    # Xưởng Ấm Chén
    "Bộ tách đĩa men nâu – trắng": (95000, "gom-su gia-dung hien-dai", "Tách 200 ml kèm đĩa lót, ngoài men nâu, lòng trắng."),
    "Bộ ấm chén, đĩa vẽ hoa": (420000, "gom-su gia-dung qua-tang", "Bộ ấm chén kèm đĩa vẽ hoa màu, có hộp quà."),
    "Đĩa vẽ nhiều màu": (75000, "gom-su gia-dung trang-tri", "Đĩa 25 cm vẽ nhiều màu, dùng bày món hoặc treo tường."),
    "Ấm gốm mộc dáng tròn": (160000, "gom-su gia-dung thu-cong", "Ấm mộc không men ngoài, giữ nhiệt tốt, hợp trà mạn."),
    "Ấm gốm mộc khắc hoa văn": (190000, "gom-su gia-dung thu-cong", "Ấm mộc khắc chìm hoa văn bằng tay."),
    "Ấm trà nhiều kiểu": (140000, "gom-su gia-dung", "Nhiều dáng ấm trà để khách chọn, nhận đổi màu men."),
    "Bát, đĩa vẽ hoa": (55000, "gom-su gia-dung", "Bộ bát đĩa vẽ hoa cho gia đình và nhà hàng."),
    "Cốc sứ trắng": (35000, "gom-su gia-dung men-trang hien-dai", "Cốc sứ trắng trơn, nhận in logo số lượng lớn."),
    "Ấm chén men nâu": (300000, "gom-su gia-dung truyen-thong", "Bộ ấm chén men nâu bóng."),
    "Đĩa vuông vẽ lam thuyền buồm": (85000, "gom-su trang-tri men-xanh", "Đĩa vuông vẽ thuyền buồm trên sông, men lam."),
    "Ấm mộc màu hồng": (170000, "gom-su gia-dung hien-dai", "Ấm men hồng phấn, dáng tròn, hợp quán trà phong cách trẻ."),
    "Ấm vẽ vàng": (260000, "gom-su gia-dung qua-tang", "Ấm vẽ viền vàng, dùng làm quà biếu."),
    "Bộ tách trà trắng viền đen": (240000, "gom-su gia-dung men-trang hien-dai", "Bộ tách men trắng viền đen tối giản."),
    "Ấm trà đất nung nhỏ": (120000, "dat-nung gia-dung thu-cong", "Ấm đất nung nhỏ pha trà một người."),
    "Bộ chén đỏ vẽ hoa": (180000, "gom-su gia-dung qua-tang", "Bộ 6 chén men đỏ vẽ hoa trắng."),
    # Xưởng Tượng Gốm
    "Tượng gà, thỏ, mèo": (120000, "gom-su trang-tri qua-tang", "Bộ tượng con vật nhỏ, đặt bàn làm việc hoặc kệ sách."),
    "Tượng nghê men lam": (850000, "gom-su trang-tri men-xanh truyen-thong", "Nghê men lam, linh vật canh giữ cửa nhà theo quan niệm xưa."),
    "Lợn tiết kiệm màu vàng": (60000, "gom-su qua-tang", "Lợn tiết kiệm men vàng, cao 15 cm."),
    "Lợn tiết kiệm nhiều màu": (65000, "gom-su qua-tang", "Lợn tiết kiệm vẽ hoa mai đào nhiều màu."),
    "Heo đất mộc": (45000, "dat-nung qua-tang thu-cong", "Heo đất mộc để khách tự vẽ, hợp workshop trải nghiệm."),
    "Tượng cóc ngậm tiền": (220000, "gom-su trang-tri qua-tang", "Cóc ngậm tiền men vàng, đặt quầy thu ngân."),
    "Chuông gió hình nón lá": (90000, "gom-su trang-tri qua-tang", "Chuông gió gốm hình nón lá, âm thanh trong."),
    "Tượng thú màu": (150000, "gom-su trang-tri", "Tượng thú vẽ màu tươi cho trẻ em và trang trí."),
    "Tượng con giáp màu": (130000, "gom-su trang-tri qua-tang", "Đủ 12 con giáp vẽ màu, bán lẻ hoặc theo bộ."),
    "Mèo vẫy tay": (110000, "gom-su trang-tri qua-tang", "Mèo vẫy tay men trắng vẽ màu."),
    "Tượng người uống trà": (280000, "gom-su trang-tri truyen-thong", "Tượng ông cụ ngồi uống trà, men nâu."),
    "Tượng hươu": (320000, "gom-su trang-tri", "Tượng hươu dáng đứng, men trắng."),
    "Tượng chó, thỏ": (140000, "gom-su trang-tri", "Tượng chó, thỏ nhỏ nhiều màu."),
    "Tượng thú đất nung và men trắng": (160000, "dat-nung trang-tri", "Kết hợp phần đất nung mộc với men trắng."),
    "Tượng người và thú màu": (190000, "gom-su trang-tri", "Tượng người và con vật vẽ màu."),
    "Tượng ông lão, voi, đại bàng": (450000, "gom-su trang-tri", "Tượng cỡ vừa: ông lão, voi, đại bàng."),
    "Tượng thú và tượng người": (170000, "gom-su trang-tri", "Nhiều mẫu tượng nhỏ cho cửa hàng lưu niệm."),
    "Mặt dây chuyền gốm": (30000, "gom-su qua-tang thu-cong", "Mặt dây chuyền gốm vẽ tay, kèm dây."),
    "Đồ treo gốm hình tim, sao": (25000, "gom-su qua-tang", "Đồ treo hình tim, sao, trang trí cây thông và cửa sổ."),
    "Tượng chó": (150000, "gom-su trang-tri", "Tượng chó ngồi, men trắng vẽ màu."),
    # Xưởng Gốm Sơn Mài
    "Hũ sơn mài vẽ bướm, hoa": (260000, "gom-su trang-tri hien-dai", "Hũ cốt gốm phủ sơn mài, vẽ bướm và hoa."),
    "Bình sơn mài nhiều màu": (280000, "gom-su trang-tri hien-dai", "Bình cao 30 cm, sơn mài 6 màu, bóng sâu."),
    "Bình trụ men màu hiện đại": (210000, "gom-su trang-tri hien-dai", "Bình dáng trụ men màu đơn sắc, hợp nội thất tối giản."),
    "Bình men màu nhiều dáng": (230000, "gom-su trang-tri hien-dai", "Nhiều dáng bình men màu để phối theo bộ."),
    "Bình tròn sơn đỏ vẽ hoa": (300000, "gom-su trang-tri qua-tang", "Bình tròn sơn đỏ son, vẽ hoa vàng."),
    "Khay, ống cắm bút sơn cam – đen": (150000, "gom-su gia-dung hien-dai", "Khay và ống cắm bút phối cam – đen cho bàn làm việc."),
    "Đèn xông đục lỗ": (190000, "gom-su trang-tri", "Đèn xông tinh dầu đục lỗ hoa văn."),
    "Hộp, khay sơn mài": (240000, "gom-su gia-dung qua-tang", "Hộp, khay sơn mài đựng mứt, bánh kẹo ngày Tết."),
    "Đĩa sơn mài khảm trứng": (350000, "gom-su trang-tri qua-tang thu-cong", "Đĩa sơn mài khảm vỏ trứng, treo tường hoặc làm quà."),
}

# Tin tức: (tiêu đề, loại, mã ảnh bìa, nội dung). Tin minh họa ghi rõ ở cuối bài.
NEWS = [
    ("Bát Tràng gia nhập Mạng lưới thành phố thủ công sáng tạo thế giới", "OTHER", "C200",
     "Ngày 14/2/2025, làng gốm Bát Tràng được Hội đồng Thủ công Thế giới công nhận là thành viên của "
     "Mạng lưới các thành phố thủ công sáng tạo thế giới. Chứng nhận được trao tại Hoàng thành Thăng Long.\n\n"
     "Danh hiệu mở thêm cơ hội giới thiệu gốm Bát Tràng với khách quốc tế và các làng nghề trong mạng lưới. "
     "Các hộ trong làng có thể tận dụng dịp này để chuẩn bị hình ảnh, câu chuyện sản phẩm và thông tin truy "
     "xuất lô hàng rõ ràng hơn."),
    ("Lễ hội làng Bát Tràng là Di sản văn hóa phi vật thể quốc gia", "OTHER", "C014",
     "Lễ hội truyền thống làng Bát Tràng được công bố là Di sản văn hóa phi vật thể quốc gia trong lễ khai mạc "
     "tối 12/3/2025 tại đình làng. Trước đó, năm 2023, nghề gốm Bát Tràng đã được đưa vào danh mục di sản "
     "văn hóa phi vật thể quốc gia.\n\n"
     "Lễ hội giữ các nghi lễ như rước Long Đình, rước nước từ sông Hồng về đình, tế lễ Thành Hoàng làng và "
     "Tổ nghề. Trong những ngày hội, các hộ trưng bày sản phẩm tiêu biểu ở khu chợ gốm giữa làng."),
    ("Năm dòng men làm nên gốm Bát Tràng", "OTHER", "C009",
     "Qua nhiều thời kỳ, gốm Bát Tràng hình thành những dòng men đặc trưng:\n\n"
     "• Men lam: hoa văn vẽ bằng bút lông màu lam dưới lớp men trong, sắc từ xanh chì đến đen sẫm.\n"
     "• Men nâu: màu nâu bóng, thường dùng cho ấm chén và đồ gia dụng.\n"
     "• Men trắng ngà: lớp men mỏng, vàng ngà, hợp với trang trí tỉ mỉ; phổ biến từ thế kỷ 17 đến 19.\n"
     "• Men xanh rêu: thường phối cùng men trắng ngà và nâu, tạo nên dòng sản phẩm rất riêng.\n"
     "• Men rạn: bề mặt có vân nứt nhỏ, được các cụ ví như vết trùn bò trên cát ướt.\n\n"
     "Công thức men xưa chủ yếu truyền bằng kinh nghiệm chứ không ghi chép, vì vậy nhiều nghệ nhân đã mất "
     "nhiều năm để tìm lại những dòng men từng thất truyền."),
    ("Từ đất sét đến chiếc bình: các bước làm gốm", "OTHER", "C053",
     "Một sản phẩm gốm thường đi qua các bước:\n\n"
     "1. Xử lý đất: lọc, ngâm, ủ cho đất dẻo và sạch tạp chất.\n"
     "2. Tạo hình: chuốt trên bàn xoay, nặn tay hoặc đổ khuôn.\n"
     "3. Phơi: để cốt khô đều, tránh nứt khi nung.\n"
     "4. Trang trí: vẽ, khắc, đắp nổi.\n"
     "5. Tráng men và nung: nhiệt độ được nâng dần, giữ ở mức cao nhất rồi hạ chậm; với đồ sứ thường "
     "khoảng 1.200–1.300°C.\n\n"
     "Trên vCraft, mỗi lô hàng ghi lại các mốc thực tế theo đúng những công đoạn này, để người mua quét mã "
     "QR là xem được hành trình của lô."),
    ("Phiên chợ gốm cuối tuần cho khách sỉ", "EVENT", "O008",
     "Các xưởng trên vCraft mở gian trưng bày mẫu mới cho khách mua sỉ: bình men lam, đồ đất nung, tượng gốm "
     "và gốm sơn mài. Khách có thể xem hàng trực tiếp, trao đổi số lượng rồi gửi yêu cầu báo giá trên web.\n\n"
     "Đây là tin minh họa cho bản demo."),
    ("Giá đất sét và men nhích nhẹ cuối năm", "MATERIAL_PRICE", "C042",
     "Một số hộ phản ánh giá đất sét trắng và men màu tăng nhẹ so với quý trước do nhu cầu cao dịp cuối năm. "
     "Các xưởng nên chốt giá nguyên liệu sớm với nhà cung cấp và cập nhật giá tham khảo của lô hàng.\n\n"
     "Đây là tin minh họa cho bản demo, số liệu không phải giá thị trường thật."),
    ("Lịch tạm ngừng cấp điện để bảo trì đường dây", "POWER_CUT", None,
     "Khu vực một số thôn trong xã dự kiến tạm ngừng cấp điện từ 7:00 đến 12:00 để bảo trì đường dây. "
     "Các xưởng dùng lò điện nên sắp xếp lịch nung tránh khung giờ này.\n\n"
     "Đây là tin minh họa cho bản demo, không phải thông báo thật của ngành điện."),
]
