import {
  BoardNode,
  CharacterPreset,
  CollectibleCard,
  CraftInfo,
  CraftVillageId,
  EventCard,
  MissionCard,
  PlayerState,
  QuizQuestion,
} from './types';

export const MISSIONS_TO_WIN = 5;
export const STARTING_COINS = 1;
export const JUNCTION_CARD_COST = 6;
export const QUIZ_SECONDS = 18;
export const WRONG_QUIZ_PENALTY = 4;
export const RAIN_SKIP_COST = 3;
export const DICE_TURN_SECONDS = 10;
export const CHAR_SELECT_SECONDS = 25;
export const WALK_STEP_MS = 980;
export const BOT_QUIZ_ACCURACY = 0.80;

export const CHARACTERS: CharacterPreset[] = [
  {
    id: 'tho_gom',
    name: 'Thợ Gốm',
    role: 'Bàn xoay men lam',
    heldItem: 'Bình gốm men lam',
    bio: 'Đôi tay khéo léo nhào nặn đất sét phù sa thành những chiếc bình gốm cổ truyền.',
    accentColor: '#2AA3FF',
    ringClass: 'ring-[#2AA3FF]',
    portraitPos: '0% 0%',
  },
  {
    id: 'nghe_nhan_lua',
    name: 'Nghệ Nhân Lụa',
    role: 'Dệt tơ óng ả',
    heldItem: 'Dải lụa tơ & con thoi',
    bio: 'Nâng niu từng sợi tơ tằm mềm mại, dệt nên lụa vân rực rỡ sắc nắng.',
    accentColor: '#FF4174',
    ringClass: 'ring-[#FF4174]',
    portraitPos: '100% 0%',
  },
  {
    id: 'tho_non',
    name: 'Thợ Làm Nón',
    role: 'Khâu nón lá trắng',
    heldItem: 'Nón lá ba tầm',
    bio: 'Vót từng vòng tre tròn đều, khâu nên chiếc nón lá che nắng mưa quê hương.',
    accentColor: '#00E096',
    ringClass: 'ring-[#00E096]',
    portraitPos: '0% 100%',
  },
  {
    id: 'hoa_si_tranh',
    name: 'Họa Sĩ Tranh',
    role: 'Tranh dân gian',
    heldItem: 'Cuộn tranh & bút lông',
    bio: 'Sáng tác những nét màu thiên nhiên tươi vui trên nền giấy điệp lấp lánh.',
    accentColor: '#FFD43B',
    ringClass: 'ring-[#FFD43B]',
    portraitPos: '100% 100%',
  },
  {
    id: 'tho_duc_dong',
    name: 'Thợ Đúc Đồng',
    role: 'Lò đúc truyền đời',
    heldItem: 'Lư đồng & búa rèn',
    bio: 'Thổi hồn vào sắc đồng hun trầm ấm qua lư hương, chuông cổ bền vững trăm năm.',
    accentColor: '#FF922B',
    ringClass: 'ring-[#FF922B]',
    portraitPos: '0% 0%',
  },
  {
    id: 'tho_may_tre',
    name: 'Nghệ Nhân Mây Tre',
    role: 'Đan lát mỹ nghệ',
    heldItem: 'Giỏ mây & nan tre',
    bio: 'Kết dệt những sợi mây tre dẻo dai thành giỏ hoa, khay trà đậm hồn quê Việt.',
    accentColor: '#A9E34B',
    ringClass: 'ring-[#A9E34B]',
    portraitPos: '100% 0%',
  },
  {
    id: 'tho_den_long',
    name: 'Thợ Đèn Lồng',
    role: 'Sắc màu phố hội',
    heldItem: 'Đèn lồng lụa đỏ',
    bio: 'Bọc lụa tơ lên khung tre uốn cong, thắp sáng lung linh cả dãy phố cổ ven sông.',
    accentColor: '#FF4E3D',
    ringClass: 'ring-[#FF4E3D]',
    portraitPos: '0% 100%',
  },
  {
    id: 'tho_moc',
    name: 'Thợ Mộc Mỹ Nghệ',
    role: 'Chạm khắc gỗ quý',
    heldItem: 'Đục gỗ & búa mộc',
    bio: 'Từng nhát đục sắc sảo tạo nên hoa sen, mái đình và ghe thuyền vươn sóng lớn.',
    accentColor: '#B16CFF',
    ringClass: 'ring-[#B16CFF]',
    portraitPos: '100% 100%',
  },
  {
    id: 'tho_kim_hoan',
    name: 'Thợ Kim Hoàn',
    role: 'Đậu bạc vàng Định Công',
    heldItem: 'Nhẫn vàng & viên ngọc',
    bio: 'Kéo sợi vàng bạc mỏng như tơ để chế tác trang sức cung đình tinh xảo.',
    accentColor: '#FFE047',
    ringClass: 'ring-[#FFE047]',
    portraitPos: '0% 0%',
  },
  {
    id: 'tho_tra',
    name: 'Nghệ Nhân Trà',
    role: 'Sao chè Tân Cương',
    heldItem: 'Ấm trà gốm & chén ngọc',
    bio: 'Ướp hương trà búp xanh đồi trung du tạo vị chát dịu hậu ngọt lắng sâu.',
    accentColor: '#2EE6A6',
    ringClass: 'ring-[#2EE6A6]',
    portraitPos: '100% 0%',
  },
  {
    id: 'tho_son_mai',
    name: 'Thợ Sơn Mài',
    role: 'Cẩn trứng & thếp vàng',
    heldItem: 'Hộp sơn mài thếp vàng',
    bio: 'Kiên nhẫn phủ hàng chục lớp sơn ta và mài bóng soi gương ánh xà cừ.',
    accentColor: '#FF5C8D',
    ringClass: 'ring-[#FF5C8D]',
    portraitPos: '0% 100%',
  },
  {
    id: 'tho_det_chieu',
    name: 'Thợ Dệt Chiếu',
    role: 'Sợi lát Định Yên',
    heldItem: 'Cuộn chiếu hoa đỏ vàng',
    bio: 'Nhuộm màu sợi cói lát phơi rực sân đình, dệt nên tấm chiếu bền đẹp thơm nắng.',
    accentColor: '#F59F00',
    ringClass: 'ring-[#F59F00]',
    portraitPos: '100% 100%',
  },
  {
    id: 'tho_theu',
    name: 'Nghệ Nhân Thêu',
    role: 'Thêu tay Quất Động',
    heldItem: 'Khung thêu hoa sen',
    bio: 'Đường kim mũi chỉ mềm mại vẽ nên phượng múa sen nở trên nền vải lụa.',
    accentColor: '#DA77F2',
    ringClass: 'ring-[#DA77F2]',
    portraitPos: '0% 0%',
  },
  {
    id: 'tho_banh',
    name: 'Thợ Làm Bánh',
    role: 'Ẩm thực lễ hội cổ',
    heldItem: 'Bánh truyền thống & lá dong',
    bio: 'Gói trọn hương gạo nếp dẻo thơm và đậu xanh vàng ươm cho ngày hội làng.',
    accentColor: '#69DB7C',
    ringClass: 'ring-[#69DB7C]',
    portraitPos: '100% 0%',
  },
  {
    id: 'tho_trong',
    name: 'Thợ Làm Trống',
    role: 'Trống hội Đọi Tam',
    heldItem: 'Trống hội & dùi đỏ',
    bio: 'Bịt da trâu căng trên thân gỗ mít, ngân vang nhịp trống khai hội bốn miền.',
    accentColor: '#FF6B4A',
    ringClass: 'ring-[#FF6B4A]',
    portraitPos: '0% 100%',
  },
];

export const CRAFTS: Record<CraftVillageId, CraftInfo> = {
  bat_trang: {
    id: 'bat_trang',
    name: 'Gốm Bát Tràng',
    province: 'Gia Lâm, Hà Nội',
    artisanName: 'Nghệ nhân Vũ Văn Minh',
    artisanTitle: 'Bậc thầy men lam & bàn xoay',
    artisanSceneKey: 'pottery',
    productName: 'Bình gốm men lam',
    shortDesc: 'Đất sét trắng sông Hồng hòa quyện men ngọc, men rạn và nét bút vẽ lam truyền đời.',
    color: '#1E4E78',
    cropStyle: {
      imageKey: 'pottery',
      objectPosition: '18% 42%',
    },
  },
  van_phuc: {
    id: 'van_phuc',
    name: 'Lụa Vạn Phúc',
    province: 'Hà Đông, Hà Nội',
    artisanName: 'Nghệ nhân Nguyễn Thị Hoa',
    artisanTitle: 'Thợ dệt lụa hoa văn cổ',
    artisanSceneKey: 'silk',
    productName: 'Tấm lụa vân thọ',
    shortDesc: 'Sợi tơ tằm óng ả dệt trên khung cửi gỗ tạo hoa văn nổi mềm mát quanh năm.',
    color: '#A8241C',
    cropStyle: {
      imageKey: 'silk',
      objectPosition: '94% 62%',
    },
  },
  dong_ho: {
    id: 'dong_ho',
    name: 'Tranh Đông Hồ',
    province: 'Thuận Thành, Bắc Ninh',
    artisanName: 'Nghệ nhân Trần Quốc Bảo',
    artisanTitle: 'Thợ khắc bản gỗ & giấy điệp',
    artisanSceneKey: 'courtyard',
    productName: 'Tranh giấy điệp',
    shortDesc: 'Màu sắc tự nhiên từ sò điệp, hoa hòe, lá chàm in lên giấy dó ánh lấp lánh.',
    color: '#B87D14',
    cropStyle: {
      imageKey: 'courtyard',
      objectPosition: '50% 42%',
    },
  },
  non_chuong: {
    id: 'non_chuong',
    name: 'Nón Chuông',
    province: 'Thanh Oai, Hà Nội',
    artisanName: 'Nghệ nhân Lê Thị Lành',
    artisanTitle: 'Bà trùm khâu nón lá trắng',
    artisanSceneKey: 'gate',
    productName: 'Nón lá ba tầm',
    shortDesc: 'Lá cọ non là phẳng trên lửa than, khâu cước mỏng qua 16 vòng cật tre đều tăm tắp.',
    color: '#2D5A3F',
    cropStyle: {
      imageKey: 'aerial',
      objectPosition: '44% 40%',
    },
  },
  ngu_xa: {
    id: 'ngu_xa',
    name: 'Đúc đồng Ngũ Xã',
    province: 'Ba Đình, Hà Nội',
    artisanName: 'Nghệ nhân Phạm Đức Thịnh',
    artisanTitle: 'Trưởng lò đúc tượng đồng',
    artisanSceneKey: 'pottery',
    productName: 'Lư hương đồng hun',
    shortDesc: 'Kỹ thuật đúc liền khối tinh xảo, hun khói rơm tạo sắc đồng nâu trầm bền vững.',
    color: '#7A541E',
    cropStyle: {
      imageKey: 'aerial',
      objectPosition: '32% 70%',
    },
  },
  phu_vinh: {
    id: 'phu_vinh',
    name: 'Mây tre Phú Vinh',
    province: 'Chương Mỹ, Hà Nội',
    artisanName: 'Nghệ nhân Bùi Văn Khải',
    artisanTitle: 'Thợ đan lát thủ công mỹ nghệ',
    artisanSceneKey: 'silk',
    productName: 'Giỏ mây đan mắt cáo',
    shortDesc: 'Nan tre vót mỏng mượt mà, đan tay khéo léo thành đồ gia dụng và tác phẩm nghệ thuật.',
    color: '#6A5B2A',
    cropStyle: {
      imageKey: 'aerial',
      objectPosition: '59% 70%',
    },
  },
  hang_trong: {
    id: 'hang_trong',
    name: 'Tranh Hàng Trống',
    province: 'Hoàn Kiếm, Hà Nội',
    artisanName: 'Nghệ nhân Lê Đình Nghiên',
    artisanTitle: 'Bậc thầy tô vờn màu nước',
    artisanSceneKey: 'courtyard',
    productName: 'Tranh Ngũ Hổ Hàng Trống',
    shortDesc: 'Đường nét thanh mảnh khắc gỗ, tô màu phẩm nước mềm mại đặc trưng phố cổ Hà Thành.',
    color: '#D64550',
    cropStyle: {
      imageKey: 'courtyard',
      objectPosition: '28% 46%',
    },
  },
  chu_dau: {
    id: 'chu_dau',
    name: 'Gốm Chu Đậu',
    province: 'Nam Sách, Hải Dương',
    artisanName: 'Nghệ nhân Nguyễn Hữu Thăng',
    artisanTitle: 'Người phục dựng men tro trấu',
    artisanSceneKey: 'pottery',
    productName: 'Bình tỳ bà men hoa lam',
    shortDesc: 'Dòng gốm bác học thế kỷ XIV nổi tiếng trên con đường gốm sứ biển Đông.',
    color: '#2366A8',
    cropStyle: {
      imageKey: 'pottery',
      objectPosition: '76% 42%',
    },
  },
  tan_cuong: {
    id: 'tan_cuong',
    name: 'Chè Tân Cương',
    province: 'Thái Nguyên',
    artisanName: 'Nghệ nhân Đào Thị Hằng',
    artisanTitle: 'Bàn tay sao chè búp nõn',
    artisanSceneKey: 'silk',
    productName: 'Hộp chè móc câu hương cốm',
    shortDesc: 'Búp chè xanh mướt hái sớm sương, sao chảo gang dậy hương cốm non và hậu ngọt sâu.',
    color: '#2E8B57',
    cropStyle: {
      imageKey: 'aerial',
      objectPosition: '50% 18%',
    },
  },
  dinh_cong: {
    id: 'dinh_cong',
    name: 'Kim hoàn Định Công',
    province: 'Hoàng Mai, Hà Nội',
    artisanName: 'Nghệ nhân Quách Văn Trường',
    artisanTitle: 'Nghệ nhân đậu bạc tinh xảo',
    artisanSceneKey: 'southernCraft',
    productName: 'Trâm đậu bạc hoa sen',
    shortDesc: 'Kéo chỉ bạc mảnh như tóc, uốn hàn thủ công thành trang sức hoàng gia lấp lánh.',
    color: '#B8902E',
    cropStyle: {
      imageKey: 'southernCraft',
      objectPosition: '42% 38%',
    },
  },
};

export const CRAFT_LIST: CraftVillageId[] = [
  'bat_trang',
  'van_phuc',
  'dong_ho',
  'non_chuong',
  'ngu_xa',
  'phu_vinh',
  'hang_trong',
  'chu_dau',
  'tan_cuong',
  'dinh_cong',
];

/**
 * Panoramic horizontal layout inspired by Miền Duy Sản (63x36cm wide aspect).
 * Far left: BẮT ĐẦU (Cổng Làng) → Trạm Giao Thoa Tây.
 * Upper curved outer loop: Sự Kiện → Trạm Giao Thoa Bắc → Sự Kiện.
 * Lower curved outer loop: Sự Kiện → Trạm Giao Thoa Nam → Sự Kiện.
 * Inner horizontal craft village zone: 6 Northern craft villages (2x3).
 * Far right: Trạm Giao Thoa Đông → ĐÍCH (Đình Hội).
 */
export const BOARD_NODES: BoardNode[] = [
  // Far Left Start & West Junction
  {
    id: 'START',
    label: 'Cổng Làng (BẮT ĐẦU)',
    shortLabel: 'BẮT ĐẦU',
    type: 'junction',
    isStart: true,
    x: 8.2,
    y: 52.0,
    neighbors: ['J_W'],
  },
  {
    id: 'J_W',
    label: 'Trạm Giao Thoa Tây',
    shortLabel: 'Giao Thoa',
    type: 'junction',
    x: 16.5,
    y: 52.0,
    neighbors: ['START', 'E_N1', 'E_S1', 'CRAFT_BAT_TRANG', 'CRAFT_NGU_XA'],
  },

  // Upper Arched Outer Track (Left → Right)
  {
    id: 'E_N1',
    label: 'Đường Đồi Tây Bắc',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 24.5,
    y: 26.5,
    neighbors: ['J_W', 'E_N2', 'CRAFT_HANG_TRONG'],
  },
  {
    id: 'E_N2',
    label: 'Chợ Sáng Bắc',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 37.5,
    y: 20.5,
    neighbors: ['E_N1', 'J_N'],
  },
  {
    id: 'J_N',
    label: 'Trạm Giao Thoa Bắc',
    shortLabel: 'Giao Thoa',
    type: 'junction',
    x: 50.0,
    y: 26.0,
    neighbors: ['E_N2', 'E_N3', 'CRAFT_NON_CHUONG', 'CRAFT_VAN_PHUC'],
  },
  {
    id: 'E_N3',
    label: 'Bến Sông Đông Bắc',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 63.0,
    y: 20.5,
    neighbors: ['J_N', 'E_N4'],
  },
  {
    id: 'E_N4',
    label: 'Ruộng Bậc Thang Đông',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 75.5,
    y: 26.5,
    neighbors: ['E_N3', 'J_E', 'CRAFT_CHU_DAU'],
  },

  // Lower Arched Outer Track (Left → Right)
  {
    id: 'E_S1',
    label: 'Đầm Sen Tây Nam',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 24.5,
    y: 78.5,
    neighbors: ['J_W', 'E_S2', 'CRAFT_TAN_CUONG'],
  },
  {
    id: 'E_S2',
    label: 'Cánh Đồng Lúa Nam',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 37.5,
    y: 84.5,
    neighbors: ['E_S1', 'J_S'],
  },
  {
    id: 'J_S',
    label: 'Trạm Giao Thoa Nam',
    shortLabel: 'Giao Thoa',
    type: 'junction',
    x: 50.0,
    y: 78.5,
    neighbors: ['E_S2', 'E_S3', 'CRAFT_NGU_XA', 'CRAFT_PHU_VINH'],
  },
  {
    id: 'E_S3',
    label: 'Bờ Tre Đông Nam',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 63.0,
    y: 84.5,
    neighbors: ['J_S', 'E_S4'],
  },
  {
    id: 'E_S4',
    label: 'Bến Đò Phía Đông',
    shortLabel: 'Sự kiện',
    type: 'event',
    x: 75.5,
    y: 78.5,
    neighbors: ['E_S3', 'J_E', 'CRAFT_DINH_CONG'],
  },

  // Far Right East Junction & Finish
  {
    id: 'J_E',
    label: 'Trạm Giao Thoa Đông',
    shortLabel: 'Giao Thoa',
    type: 'junction',
    x: 83.5,
    y: 52.0,
    neighbors: ['E_N4', 'E_S4', 'CRAFT_VAN_PHUC', 'CRAFT_DONG_HO', 'FINISH'],
  },
  {
    id: 'FINISH',
    label: 'Đình Hội Làng Cổ (ĐÍCH)',
    shortLabel: 'ĐÍCH',
    type: 'junction',
    isFinish: true,
    isCenter: true,
    x: 91.8,
    y: 52.0,
    neighbors: ['J_E'],
  },

  // Inner Horizontal Craft Villages (2 rows x 3 villages)
  {
    id: 'CRAFT_BAT_TRANG',
    label: 'Làng Gốm Bát Tràng',
    shortLabel: 'Bát Tràng',
    type: 'craft',
    craftId: 'bat_trang',
    x: 27.5,
    y: 42.5,
    neighbors: ['J_W', 'CRAFT_NON_CHUONG', 'CRAFT_NGU_XA'],
  },
  {
    id: 'CRAFT_NON_CHUONG',
    label: 'Làng Nón Chuông',
    shortLabel: 'Nón Chuông',
    type: 'craft',
    craftId: 'non_chuong',
    x: 42.5,
    y: 43.0,
    neighbors: ['CRAFT_BAT_TRANG', 'J_N', 'CRAFT_VAN_PHUC', 'CRAFT_PHU_VINH'],
  },
  {
    id: 'CRAFT_VAN_PHUC',
    label: 'Làng Lụa Vạn Phúc',
    shortLabel: 'Vạn Phúc',
    type: 'craft',
    craftId: 'van_phuc',
    x: 59.0,
    y: 43.0,
    neighbors: ['J_N', 'CRAFT_NON_CHUONG', 'CRAFT_DONG_HO', 'J_E'],
  },
  {
    id: 'CRAFT_NGU_XA',
    label: 'Làng Đúc đồng Ngũ Xã',
    shortLabel: 'Ngũ Xã',
    type: 'craft',
    craftId: 'ngu_xa',
    x: 34.0,
    y: 63.0,
    neighbors: ['J_W', 'CRAFT_BAT_TRANG', 'J_S', 'CRAFT_PHU_VINH'],
  },
  {
    id: 'CRAFT_PHU_VINH',
    label: 'Làng Tre Nứa Phú Vinh',
    shortLabel: 'Phú Vinh',
    type: 'craft',
    craftId: 'phu_vinh',
    x: 56.5,
    y: 63.0,
    neighbors: ['CRAFT_NGU_XA', 'CRAFT_NON_CHUONG', 'J_S', 'CRAFT_DONG_HO'],
  },
  {
    id: 'CRAFT_DONG_HO',
    label: 'Làng Tranh Đông Hồ',
    shortLabel: 'Đông Hồ',
    type: 'craft',
    craftId: 'dong_ho',
    x: 73.0,
    y: 59.5,
    neighbors: ['CRAFT_PHU_VINH', 'CRAFT_VAN_PHUC', 'J_E'],
  },
  // 4 Additional Craft Villages (10 total per region!)
  {
    id: 'CRAFT_HANG_TRONG',
    label: 'Làng Tranh Hàng Trống',
    shortLabel: 'Hàng Trống',
    type: 'craft',
    craftId: 'hang_trong',
    x: 34.0,
    y: 26.0,
    neighbors: ['E_N1', 'CRAFT_NON_CHUONG'],
  },
  {
    id: 'CRAFT_CHU_DAU',
    label: 'Làng Gốm Chu Đậu',
    shortLabel: 'Chu Đậu',
    type: 'craft',
    craftId: 'chu_dau',
    x: 69.0,
    y: 29.0,
    neighbors: ['E_N4', 'CRAFT_VAN_PHUC'],
  },
  {
    id: 'CRAFT_TAN_CUONG',
    label: 'Làng Chè Tân Cương',
    shortLabel: 'Tân Cương',
    type: 'craft',
    craftId: 'tan_cuong',
    x: 22.0,
    y: 66.0,
    neighbors: ['E_S1', 'CRAFT_NGU_XA'],
  },
  {
    id: 'CRAFT_DINH_CONG',
    label: 'Làng Kim hoàn Định Công',
    shortLabel: 'Định Công',
    type: 'craft',
    craftId: 'dinh_cong',
    x: 72.0,
    y: 74.0,
    neighbors: ['E_S4', 'CRAFT_PHU_VINH'],
  },
];

export const BOARD_NODE_MAP: Record<string, BoardNode> = Object.fromEntries(
  BOARD_NODES.map((n) => [n.id, n]),
);

/**
 * Picks a smooth forward next node for auto-walking:
 * avoids immediate backtracking and prioritizes progressing horizontally
 * toward ĐÍCH (right) or toward uncollected mission craft villages.
 */
export function pickAutoNextNode(
  currentId: string,
  prevId: string | null,
  neededCraftIds: CraftVillageId[],
  headingRight: boolean,
): string | null {
  const current = BOARD_NODE_MAP[currentId];
  if (!current) return null;
  const candidates = current.neighbors.filter((id) => id !== prevId);
  const pool = candidates.length > 0 ? candidates : current.neighbors;
  if (pool.length === 0) return null;

  const scored = pool.map((id) => {
    const n = BOARD_NODE_MAP[id];
    let score = Math.random() * 0.8;
    // Slight preference to head toward the current direction (Start→Finish or Finish→Start)
    const dx = n.x - current.x;
    if (headingRight ? dx > 0 : dx < 0) score += 2.2;
    else if (Math.abs(dx) < 2) score += 0.5;
    else score -= 1.0;

    // Bonus for inner craft villages needed for player's mission
    if (n.type === 'craft') score += 1.4;
    if (n.craftId && neededCraftIds.includes(n.craftId)) score += 2.4;

    // Avoid dead-end bouncing back into START right after leaving it
    if (n.isStart && current.id !== 'START') score -= 3.5;

    // Celebrate visiting FINISH when heading right
    if (n.isFinish && headingRight) score += 1.8;

    return { id, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].id;
}

// 15 Authentic Northern Vietnamese Craft Village Quiz Questions + Handbook Reference
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    craftId: 'bat_trang',
    villageName: 'Gốm Bát Tràng',
    question: 'Làng gốm Bát Tràng nằm bên bờ con sông nào giúp nguồn đất sét trắng dồi dào?',
    options: ['Sông Hồng', 'Sông Đáy', 'Sông Cầu', 'Sông Nhuệ'],
    correctIndex: 0,
    explanation: 'Bát Tràng nằm ở tả ngạn sông Hồng (huyện Gia Lâm, Hà Nội), thuận lợi cả về nguyên liệu lẫn đường thủy vận chuyển.',
    handbookTitle: 'Địa thế & nguyên liệu Gốm Bát Tràng',
    handbookExcerpt:
      'Làng gốm cổ Bát Tràng tọa lạc ven tả ngạn sông Hồng (Gia Lâm, Hà Nội). Nguồn đất sét trắng mịn và giao thông đường thủy sông Hồng giúp gốm Bát Tràng phát triển rực rỡ từ thế kỷ XIV.',
  },
  {
    id: 'q2',
    craftId: 'bat_trang',
    villageName: 'Gốm Bát Tràng',
    question: 'Loại men nào đặc trưng của Bát Tràng có mạng lưới đường nứt nhỏ li ti trên bề mặt?',
    options: ['Men lam', 'Men rạn', 'Men ngọc', 'Men nâu'],
    correctIndex: 1,
    explanation: 'Men rạn hình thành nhờ độ co giãn khác nhau giữa cốt đất và lớp men khi nung, tạo nên vẻ cổ kính độc đáo.',
    handbookTitle: 'Bí quyết dòng men rạn cổ',
    handbookExcerpt:
      'Men rạn xuất hiện từ cuối thế kỷ XVI, có các vết nứt chân chim li ti màu ngà xám do sự chênh lệch hệ số giãn nở nhiệt giữa xương gốm và men. Nghệ nhân còn xoa mực hoặc nước chè để làm nổi vân rạn.',
  },
  {
    id: 'q3',
    craftId: 'bat_trang',
    villageName: 'Gốm Bát Tràng',
    question: 'Công đoạn nào thường được thực hiện ngay sau khi nặn xong sản phẩm mộc để tăng độ bóng mịn?',
    options: ['Vẽ lam trực tiếp khi còn ướt nhão', 'Phơi gió/sấy khô rồi chuốt lại & tráng men', 'Đập vỡ rồi nung lại', 'Ngâm nước vôi ba ngày'],
    correctIndex: 1,
    explanation: 'Sản phẩm mộc phải hong khô bớt nước, sửa lại bề mặt cho láng mịn trước khi vẽ họa tiết và nhúng men đưa vào lò nung.',
    handbookTitle: 'Quy trình làm gốm cơ bản',
    handbookExcerpt:
      'Sau khi tạo hình trên bàn xoay hoặc đổ khuôn, sản phẩm mộc được phơi trong râm cho se mặt, sửa nguội thật kỹ rồi mới vẽ hoa văn, tráng men và xếp vào lò nung ở nhiệt độ trên 1.200°C.',
  },
  {
    id: 'q4',
    craftId: 'van_phuc',
    villageName: 'Lụa Vạn Phúc',
    question: 'Lụa Vạn Phúc nổi tiếng với dòng lụa dệt hoa văn chìm óng ánh mang tên gì?',
    options: ['Lụa Vân', 'Lụa Lãnh Mỹ A', 'Lụa Đũi Bến Tre', 'Lụa Thổ cẩm'],
    correctIndex: 0,
    explanation: 'Lụa Vân (gồm Vân Thọ, Vân Quế…) là đỉnh cao nghề dệt Vạn Phúc: mặt vải mịn mát, đưa ra nắng ánh lên hoa văn nổi.',
    handbookTitle: 'Danh tiếng Lụa Vân Vạn Phúc',
    handbookExcerpt:
      'Làng lụa Vạn Phúc (Hà Đông, Hà Nội) có lịch sử hơn 1.000 năm. Đặc sản trứ danh nhất là Lụa Vân — dệt bằng 100% tơ tằm tự nhiên với hoa văn chìm như mây, chữ thọ, hoa cúc nổi rõ dưới ánh sáng.',
  },
  {
    id: 'q5',
    craftId: 'van_phuc',
    villageName: 'Lụa Vạn Phúc',
    question: 'Vì sao lụa Vạn Phúc mặc vào mùa hè rất mát còn mùa đông lại ấm?',
    options: ['Do tẩm hóa chất lạnh', 'Nhờ cấu trúc rỗng tự nhiên của sợi tơ tằm', 'Vì dệt bằng sợi nilon mỏng', 'Do nhuộm bằng bùn ao'],
    correctIndex: 1,
    explanation: 'Sợi tơ tằm protein tự nhiên có độ thoáng khí và giữ nhiệt tốt, mềm nhẹ thân thiện với làn da.',
    handbookTitle: 'Đặc tính quý của tơ tằm tự nhiên',
    handbookExcerpt:
      'Sợi tơ tằm có tiết diện hình tam giác giúp phản xạ ánh sáng tạo độ bóng nhẹ, đồng thời hút ẩm tốt nên mùa hè thoáng mát, mùa đông giữ hơi ấm cơ thể dịu nhẹ.',
  },
  {
    id: 'q6',
    craftId: 'van_phuc',
    villageName: 'Lụa Vạn Phúc',
    question: 'Mặt phố chính rực rỡ của làng Lụa Vạn Phúc hiện nay thường được trang trí nổi bật bằng vật gì?',
    options: ['Đèn lồng tre đen', 'Con đường ô sắc màu treo trên cao', 'Cổng hoa giấy trắng', 'Quạt giấy khổng lồ'],
    correctIndex: 1,
    explanation: 'Con đường ô sắc màu tại Vạn Phúc là biểu tượng check-in đón du khách từ khắp nơi đến tham quan nghề dệt.',
    handbookTitle: 'Không gian du lịch làng Lụa',
    handbookExcerpt:
      'Bên cạnh đình chùa cổ và khu khung cửi truyền thống, làng Vạn Phúc nổi tiếng với con phố rợp bóng ô nhiều màu dẫn lối vào hàng chục cửa hiệu lụa tơ tằm.',
  },
  {
    id: 'q7',
    craftId: 'dong_ho',
    villageName: 'Tranh Đông Hồ',
    question: 'Giấy in tranh Đông Hồ được quét một lớp óng ánh làm từ vỏ của loài nào?',
    options: ['Vỏ sò điệp biển', 'Vỏ ốc bươu', 'Vỏ trứng gà', 'Vỏ cây quế'],
    correctIndex: 0,
    explanation: 'Vỏ sò điệp được giã nhỏ trộn với hồ nếp, quét lên giấy dó bằng chổi lá thông tạo bề mặt ánh trắng ngà lấp lánh.',
    handbookTitle: 'Bí mật giấy điệp Đông Hồ',
    handbookExcerpt:
      'Tranh Đông Hồ (Bắc Ninh) in trên giấy dó phết bột vỏ sò điệp nghiền mịn trộn hồ gạo nếp. Lớp điệp này giúp giấy bền chắc, không thấm nhòe và ánh lên vẻ xà cừ tự nhiên.',
  },
  {
    id: 'q8',
    craftId: 'dong_ho',
    villageName: 'Tranh Đông Hồ',
    question: 'Màu đen truyền thống trong tranh dân gian Đông Hồ thường được chế biến từ đâu?',
    options: ['Than lá tre khô đốt ủ', 'Mực máy in công nghiệp', 'Hạt tiêu đen xay', 'Nhựa cao su'],
    correctIndex: 0,
    explanation: 'Màu đen sâu bền của Đông Hồ làm từ tro lá tre khô hoặc rơm nếp đốt ủ kỹ, hòa cùng hồ nếp.',
    handbookTitle: 'Bảng màu thiên nhiên của nghệ nhân',
    handbookExcerpt:
      'Tất cả màu in Đông Hồ đều lấy từ tự nhiên: màu đen từ than lá tre ủ, màu vàng từ hoa hòe, màu đỏ son từ sỏi son, màu xanh từ lá chàm và màu trắng lấp lánh từ bột vỏ điệp.',
  },
  {
    id: 'q9',
    craftId: 'dong_ho',
    villageName: 'Tranh Đông Hồ',
    question: 'Bức tranh dân gian Đông Hồ nào miêu tả lễ rước hóm hỉnh nhằm châm biếm nhẹ nhàng thói đời?',
    options: ['Đám cưới chuột', 'Tố nữ', 'Hứng dừa', 'Lý ngư vọng nguyệt'],
    correctIndex: 0,
    explanation: 'Bức "Đám cưới chuột" với mèo ngồi nhận lễ vật cá và chim là tác phẩm nổi tiếng giàu tính nhân văn và hài hước.',
    handbookTitle: 'Đề tài quen thuộc trên ván khắc',
    handbookExcerpt:
      'Tranh Đông Hồ phản ánh sinh động đời sống làng quê Việt xưa: "Đám cưới chuột", "Gà đàn", "Lợn đàn", "Chăn trâu thổi sáo" mang ước vọng sung túc, bình an mỗi dịp Tết đến.',
  },
  {
    id: 'q10',
    craftId: 'non_chuong',
    villageName: 'Nón Chuông',
    question: 'Thứ tự nào đúng khi chuẩn bị lá làm nón tại làng Chuông (Thanh Oai)?',
    options: ['Ngâm muối – nhuộm đỏ – cắt vụn', 'Phơi sương/nắng cho trắng – vò mềm – là phẳng', 'Luộc chín – đông lạnh – phơi', 'Đốt lửa – tán bột – ép khuôn'],
    correctIndex: 1,
    explanation: 'Lá cọ/lá lụi non được phơi đủ nắng sương để ngả trắng đẹp rồi là phẳng bằng lưỡi cày/chảo gang trên bếp trấu.',
    handbookTitle: 'Nghệ thuật chọn và là lá nón Chuông',
    handbookExcerpt:
      'Để chiếc nón Chuông bền trắng và thanh thoát, người thợ phơi lá cẩn thận cho dịu xanh rồi chuyển trắng ngà, sau đó là từng tàu lá trên than hồng vừa lửa để không cháy xém.',
  },
  {
    id: 'q11',
    craftId: 'non_chuong',
    villageName: 'Nón Chuông',
    question: 'Một chiếc nón lá làng Chuông chuẩn thường có bao nhiêu vòng khung tre?',
    options: ['8 vòng', '12 vòng', '16 vòng', '24 vòng'],
    correctIndex: 2,
    explanation: 'Khung nón truyền thống gồm 16 vòng cật tre vót tròn đều từ chóp xuống vành nón.',
    handbookTitle: 'Kết cấu khung nón 16 vòng',
    handbookExcerpt:
      'Chiếc nón Chuông có 16 vòng tre uốn tròn khéo léo, được ghim đều trên khuôn gỗ. Người thợ khâu từng đường cước mảnh nhỏ xuyên qua lớp mo nang và hai lớp lá lồng vào nhau.',
  },
  {
    id: 'q12',
    craftId: 'ngu_xa',
    villageName: 'Đúc đồng Ngũ Xã',
    question: 'Làng nghề đúc đồng Ngũ Xã truyền thống tọa lạc bên hồ nổi tiếng nào ở Hà Nội?',
    options: ['Hồ Trúc Bạch', 'Hồ Hoàn Kiếm', 'Hồ Bảy Mẫu', 'Hồ Văn Quán'],
    correctIndex: 0,
    explanation: 'Phường Ngũ Xã nằm trên bán đảo nhỏ thuộc hồ Trúc Bạch (quận Ba Đình, Hà Nội).',
    handbookTitle: 'Vị trí làng đúc đồng Ngũ Xã',
    handbookExcerpt:
      'Ngũ Xã nằm trên bán đảo ven hồ Trúc Bạch, Ba Đình, Hà Nội — nơi hội tụ các thợ đúc đồng giỏi từ 5 làng xưa quy về kinh thành Thăng Long từ thời Lê.',
  },
  {
    id: 'q13',
    craftId: 'ngu_xa',
    villageName: 'Đúc đồng Ngũ Xã',
    question: 'Kỹ thuật đặc sắc giúp sản phẩm đồng Ngũ Xã có sắc nâu trầm cổ kính được gọi là gì?',
    options: ['Hun khói rơm (đồng hun)', 'Phun sơn dầu bóng', 'Nhúng vôi tôi', 'Ngâm giấm ăn'],
    correctIndex: 0,
    explanation: 'Hun đồng bằng khói rơm và vật liệu tự nhiên tạo lớp màu nâu đen trầm ấm, bóng sâu theo thời gian.',
    handbookTitle: 'Sắc đồng hun bền đẹp',
    handbookExcerpt:
      'Nghệ nhân Ngũ Xã nổi tiếng với kỹ thuật đúc liền khối tượng Phật lớn và bí quyết hun đồng thủ công bằng khói rơm, mang đến nước màu nâu trầm sang trọng khó phai.',
  },
  {
    id: 'q14',
    craftId: 'phu_vinh',
    villageName: 'Mây tre Phú Vinh',
    question: 'Mây tre Phú Vinh (Chương Mỹ, Hà Nội) nổi tiếng với lối đan nào tinh xảo bậc nhất?',
    options: ['Đan mắt cáo, đan xương cá và đan chân dung', 'Hàn điện nan sắt', 'Tạc khối đá hoa cương', 'Kéo sợi thủy tinh'],
    correctIndex: 0,
    explanation: 'Người thợ Phú Vinh không chỉ đan đồ dùng gia dụng mà còn sáng tạo tranh chân dung, bình hoa, đèn lồng nghệ thuật.',
    handbookTitle: 'Kỹ thuật đan lát Phú Vinh',
    handbookExcerpt:
      'Với hơn 400 năm tuổi nghề, Phú Vinh có hàng chục kiểu đan tinh vi như đan nong mốt, nong đôi, mắt cáo, xương cá. Nan mây tre được chẻ mỏng, phơi nắng và xử lý chống mối mọt kỹ lưỡng.',
  },
  {
    id: 'q15',
    craftId: 'phu_vinh',
    villageName: 'Mây tre Phú Vinh',
    question: 'Trước khi đan lát tinh xảo, người thợ Phú Vinh thường làm gì để sợi mây mềm dẻo không gãy?',
    options: ['Chần hoặc ngâm nước sạch đúng độ', 'Đem rang với cát nóng', 'Sơn kín hai mặt trước', 'Ướp đá lạnh'],
    correctIndex: 0,
    explanation: 'Làm ẩm nan mây đúng mức giúp sợi dẻo dai, dễ uốn lượn các đường cong phức tạp mà không bị nứt.',
    handbookTitle: 'Bí quyết xử lý sợi mây tre',
    handbookExcerpt:
      'Mây tre sau khi tuốt vỏ, phơi khô được phân loại kích thước. Trước khi vào khuôn đan, nghệ nhân phun ẩm hoặc ngâm nước ngắn để từng nan mềm dẻo, ôm khít từng góc cạnh sản phẩm.',
  },
  {
    id: 'q16',
    craftId: 'hang_trong',
    villageName: 'Tranh Hàng Trống',
    question: 'Kỹ thuật tô màu đặc sắc nhất của dòng tranh dân gian Hàng Trống là gì?',
    options: ['Tô vờn chuyển sắc bằng màu nước', 'Phun sơn tĩnh điện', 'In lưới nhựa', 'Cắt dán giấy màu'],
    correctIndex: 0,
    explanation: 'Khác tranh Đông Hồ in nhiều ván màu, tranh Hàng Trống chỉ in nét đen rồi tô vờn chuyển đậm nhạt bằng bút lông.',
    handbookTitle: 'Nét tài hoa tranh Hàng Trống',
    handbookExcerpt:
      'Nghệ nhân Hàng Trống dùng bản khắc gỗ tạo nét viền đen thanh thoát, sau đó vờn màu phẩm nước tinh tế để tạo chiều sâu mềm mại trên các bức Tố Nữ, Ngũ Hổ.',
  },
  {
    id: 'q17',
    craftId: 'chu_dau',
    villageName: 'Gốm Chu Đậu',
    question: 'Sắc men vàng ngà quý hiếm của gốm cổ Chu Đậu được chế biến từ nguồn tự nhiên nào?',
    options: ['Tro trấu nếp cái hoa vàng', 'Bột đá vôi lạnh', 'Nhựa cây thông', 'Cát sông khô'],
    correctIndex: 0,
    explanation: 'Men tro trấu tự nhiên tạo độ ánh ấm độc nhất vô nhị cho những chiếc bình Chu Đậu xuất khẩu từ thế kỷ XIV.',
    handbookTitle: 'Bí quyết men tro trấu Chu Đậu',
    handbookExcerpt:
      'Gốm Chu Đậu (Hải Dương) nổi danh khắp thế giới nhờ dáng thanh cao và lớp men ngà bóng pha từ tro trấu nếp cái hoa vàng cùng nét vẽ hoa cúc mềm mại.',
  },
  {
    id: 'q18',
    craftId: 'tan_cuong',
    villageName: 'Chè Tân Cương',
    question: 'Hương thơm đặc trưng dễ nhận ra nhất của ấm chè búp nõn Tân Cương ngon là gì?',
    options: ['Hương cốm non dịu nhẹ', 'Hương gừng cay nồng', 'Hương bạc hà mát lạnh', 'Hương quế hồi'],
    correctIndex: 0,
    explanation: 'Chè Tân Cương khi pha cho nước xanh vàng ong ánh, tỏa hương cốm non và vị chát dịu rồi ngọt hậu sâu.',
    handbookTitle: 'Nghệ thuật sao chè Tân Cương',
    handbookExcerpt:
      'Búp chè “một tôm hai lá” được hái lúc sáng sớm rồi sao đảo tay trên chảo gang lửa vừa giúp giữ trọn hương cốm non đặc sản xứ Thái Nguyên.',
  },
  {
    id: 'q19',
    craftId: 'dinh_cong',
    villageName: 'Kim hoàn Định Công',
    question: 'Ba kỹ thuật thủ công đỉnh cao của làng kim hoàn cổ Định Công gồm những gì?',
    options: ['Đậu bạc, chạm bạc và trơn', 'Hàn điện, đúc gang và cán thép', 'Nung đất, tráng men và vẽ lam', 'Khâu cước, là lá và vót tre'],
    correctIndex: 0,
    explanation: 'Nghệ nhân Định Công nổi tiếng với kỹ thuật kéo chỉ bạc thật mảnh rồi đậu (uốn ghép) thành hoa văn tinh xảo.',
    handbookTitle: 'Tinh hoa nghề đậu bạc Định Công',
    handbookExcerpt:
      'Từ thời Lý, Định Công đã nổi danh với nghề đậu bạc — rút bạc thành sợi mảnh như tóc rồi uốn lượn ghép thành hình rồng, phượng, hoa sen sống động.',
  },
];

// 12 Event Cards (3 cards per each of the 4 event types)
export const EVENT_CARDS: EventCard[] = [
  {
    id: 'ev1',
    title: 'Mùa lễ hội làng cổ',
    effect: 'festival',
    description: 'Tất cả người chơi nhận ngay +1 Ấn Hoa Sen.',
    flavorText: 'Tiếng trống hội đình vang rộn, cả làng tưng bừng phát lộc đầu xuân cho du khách.',
  },
  {
    id: 'ev2',
    title: 'Hội rước đèn đêm rằm',
    effect: 'festival',
    description: 'Tất cả người chơi nhận ngay +1 Ấn Hoa Sen.',
    flavorText: 'Ánh đèn lồng đỏ soi sáng sân đình, ban tổ chức tặng kỷ niệm ấn cho mọi người.',
  },
  {
    id: 'ev3',
    title: 'Đêm hát quan họ giao duyên',
    effect: 'festival',
    description: 'Tất cả người chơi nhận ngay +1 Ấn Hoa Sen.',
    flavorText: 'Câu hát bên bờ ao sen khiến ai nấy đều vui tươi, nhận thêm 1 Ấn Hoa Sen may mắn.',
  },
  {
    id: 'ev4',
    title: 'Đoàn khách tham quan',
    effect: 'tour_group',
    description: 'Đi thêm 3 ô theo hướng tự chọn và giải quyết ô mới dừng.',
    flavorText: 'Bạn hòa nhịp cùng đoàn khách du lịch văn hóa, di chuyển nhanh qua thêm 3 ngõ làng!',
  },
  {
    id: 'ev5',
    title: 'Chuyến xe điện dạo làng',
    effect: 'tour_group',
    description: 'Đi thêm 3 ô theo hướng tự chọn và giải quyết ô mới dừng.',
    flavorText: 'Bác tài xe điện nhiệt tình mời bạn quá giang qua 3 chặng đường gạch đỏ.',
  },
  {
    id: 'ev6',
    title: 'Theo chân hướng dẫn viên',
    effect: 'tour_group',
    description: 'Đi thêm 3 ô theo hướng tự chọn và giải quyết ô mới dừng.',
    flavorText: 'Một lối tắt râm mát dưới hàng tre mở ra, giúp bạn tiến nhanh 3 bước về phía xưởng nghề.',
  },
  {
    id: 'ev7',
    title: 'Mưa rừng đèo cao',
    effect: 'mountain_rain',
    description: `Mất lượt tiếp theo, trừ khi trả ${RAIN_SKIP_COST} Ấn Hoa Sen để thuê xe vượt đèo.`,
    flavorText: 'Cơn mưa rào bất chợt làm đường làng trơn ướt, bạn phải trú mưa hoặc gọi xe đón.',
  },
  {
    id: 'ev8',
    title: 'Sương mù phủ kín lối về',
    effect: 'mountain_rain',
    description: `Mất lượt tiếp theo, trừ khi trả ${RAIN_SKIP_COST} Ấn Hoa Sen để thuê xe vượt đèo.`,
    flavorText: 'Đường ven sông ngập trong màn sương dày, cần tạm dừng nghỉ chân hoặc thuê xe dẫn đường.',
  },
  {
    id: 'ev9',
    title: 'Mưa giông đầu hạ',
    effect: 'mountain_rain',
    description: `Mất lượt tiếp theo, trừ khi trả ${RAIN_SKIP_COST} Ấn Hoa Sen để thuê xe vượt đèo.`,
    flavorText: `Mái ngói rêu đổ mưa tí tách. Bạn có thể trả ${RAIN_SKIP_COST} Ấn Hoa Sen để đi tiếp bình thường lượt sau.`,
  },
  {
    id: 'ev10',
    title: 'Gặp nghệ nhân truyền nghề',
    effect: 'artisan_gift',
    description: 'Lấy miễn phí 1 Thẻ Bộ Sưu Tập đang mở ở Chợ Di Sản.',
    flavorText: 'Cảm mến tinh thần ham học hỏi, bác nghệ nhân tặng bạn một sản phẩm thủ công quý!',
  },
  {
    id: 'ev11',
    title: 'Quà lưu niệm từ chủ lò',
    effect: 'artisan_gift',
    description: 'Lấy miễn phí 1 Thẻ Bộ Sưu Tập đang mở ở Chợ Di Sản.',
    flavorText: 'Bạn được chọn miễn phí 1 món đồ thủ công tinh xảo đang bày tại Chợ Di Sản.',
  },
  {
    id: 'ev12',
    title: 'Lộc tay nghề đầu phiên',
    effect: 'artisan_gift',
    description: 'Lấy miễn phí 1 Thẻ Bộ Sưu Tập đang mở ở Chợ Di Sản.',
    flavorText: 'Phiên chợ làng nhộn nhịp mở hàng, bạn may mắn được tặng ngay 1 Thẻ Bộ Sưu Tập.',
  },
];

// Build 30 Collectible Cards (5 per craft village)
export function createCollectibleDeck(): CollectibleCard[] {
  const deck: CollectibleCard[] = [];
  CRAFT_LIST.forEach((craftId) => {
    const info = CRAFTS[craftId];
    for (let i = 1; i <= 5; i++) {
      deck.push({
        uid: `${craftId}_${i}`,
        craftId,
        name: info.productName,
        villageName: info.name,
        originNote: info.province,
      });
    }
  });
  return shuffle(deck);
}

// 24 Secret Mission Cards (Challenging mix of 3-card, 4-card, and 5-card grand heritage sets!)
export const MISSION_CARDS: MissionCard[] = [
  {
    id: 'm1',
    title: 'Trà chiều bên hiên cổ',
    story: 'Hoàn thiện bộ sản phẩm từ đất nung, tơ tằm và nan mây.',
    requirements: [
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm2',
    title: 'Góc trưng bày văn hóa cổ',
    story: 'Sưu tầm tranh dân gian, đồ đồng và bình gốm men.',
    requirements: [
      { craftId: 'dong_ho', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'bat_trang', count: 1 },
    ],
  },
  {
    id: 'm3',
    title: 'Hương sắc du xuân',
    story: 'Kết hợp nón lá trắng, lụa hoa văn và bức tranh dân gian.',
    requirements: [
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'dong_ho', count: 1 },
    ],
  },
  {
    id: 'm4',
    title: 'Gian thờ truyền thống',
    story: 'Đủ bộ gốm men rạn, đồ đồng và sản phẩm mây tre.',
    requirements: [
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm5',
    title: 'Phiên chợ ven sông quê',
    story: 'Mang về nón lá, giỏ mây đan và tranh dân gian.',
    requirements: [
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
      { craftId: 'dong_ho', count: 1 },
    ],
  },
  {
    id: 'm6',
    title: 'Tinh hoa dệt & nón',
    story: 'Gom lụa tơ tằm cùng nón lá và một sản phẩm đồng.',
    requirements: [
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
    ],
  },
  {
    id: 'm7',
    title: 'Bộ sưu tập Gốm di sản',
    story: 'Tập trung 2 sản phẩm gốm và 1 tấm lụa quý.',
    requirements: [
      { craftId: 'bat_trang', count: 2 },
      { craftId: 'van_phuc', count: 1 },
    ],
  },
  {
    id: 'm8',
    title: 'Đôi bàn tay khéo léo',
    story: 'Đủ 2 món mây tre và 1 chiếc nón lá trắng.',
    requirements: [
      { craftId: 'phu_vinh', count: 2 },
      { craftId: 'non_chuong', count: 1 },
    ],
  },
  // Tier 2: Challenging 4-card heritage sets
  {
    id: 'm9',
    title: 'Đại sảnh nghệ nhân',
    story: 'Thử thách 4 món: 2 bức tranh dân gian, 1 đồ đồng và 1 gốm.',
    requirements: [
      { craftId: 'dong_ho', count: 2 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'bat_trang', count: 1 },
    ],
  },
  {
    id: 'm10',
    title: 'Kinh kỳ thanh lịch',
    story: 'Hoàn thiện 2 tấm lụa, 1 bình gốm và 1 nón lá.',
    requirements: [
      { craftId: 'van_phuc', count: 2 },
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'non_chuong', count: 1 },
    ],
  },
  {
    id: 'm11',
    title: 'Bốn mùa lễ hội',
    story: 'Quy tụ đủ 4 tinh hoa: gốm, lụa, tranh và đồ đồng.',
    requirements: [
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'dong_ho', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
    ],
  },
  {
    id: 'm12',
    title: 'Chuyến đò bến cổ',
    story: 'Sưu tầm 4 sản phẩm từ mây tre, nón lá, gốm và lụa.',
    requirements: [
      { craftId: 'phu_vinh', count: 1 },
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'van_phuc', count: 1 },
    ],
  },
  {
    id: 'm13',
    title: 'Dạ tiệc ánh trăng',
    story: 'Kết hợp 2 lụa tơ, 1 mây tre và 1 bức tranh dân gian.',
    requirements: [
      { craftId: 'van_phuc', count: 2 },
      { craftId: 'phu_vinh', count: 1 },
      { craftId: 'dong_ho', count: 1 },
    ],
  },
  {
    id: 'm14',
    title: 'Thương nhân đường dài',
    story: 'Chuẩn bị 2 đồ đồng, 1 gốm và 1 mây tre giao thương.',
    requirements: [
      { craftId: 'ngu_xa', count: 2 },
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm15',
    title: 'Mái hiên nắng sớm',
    story: 'Đủ 2 nón lá, 1 mây tre và 1 tấm lụa mịn.',
    requirements: [
      { craftId: 'non_chuong', count: 2 },
      { craftId: 'phu_vinh', count: 1 },
      { craftId: 'van_phuc', count: 1 },
    ],
  },
  {
    id: 'm16',
    title: 'Triển lãm làng nghề',
    story: 'Chọn lọc 4 tác phẩm khác biệt: đồng, tranh, mây tre và nón.',
    requirements: [
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'dong_ho', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
      { craftId: 'non_chuong', count: 1 },
    ],
  },
  {
    id: 'm17',
    title: 'Báu vật lò nung',
    story: 'Gom 2 sản phẩm gốm cùng 1 đồ đồng và 1 nón lá.',
    requirements: [
      { craftId: 'bat_trang', count: 2 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'non_chuong', count: 1 },
    ],
  },
  {
    id: 'm18',
    title: 'Sắc màu dân gian',
    story: 'Thử thách 2 tranh, 1 nón lá và 1 mây tre.',
    requirements: [
      { craftId: 'dong_ho', count: 2 },
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  // Tier 3: Grand Master 5-card sets!
  {
    id: 'm19',
    title: 'Tuyệt tác Ngũ Nghệ',
    story: 'Hội tụ 5 làng nghề khác nhau để khẳng định bậc thầy di sản.',
    requirements: [
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'dong_ho', count: 1 },
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm20',
    title: 'Đại hội Kim Khí & Gốm',
    story: 'Thử thách cao cấp: 2 gốm, 2 đồng và 1 lụa quý.',
    requirements: [
      { craftId: 'bat_trang', count: 2 },
      { craftId: 'ngu_xa', count: 2 },
      { craftId: 'van_phuc', count: 1 },
    ],
  },
  {
    id: 'm21',
    title: 'Tơ lụa & Tranh quý',
    story: 'Hoàn thiện 2 lụa, 2 tranh và 1 mây tre.',
    requirements: [
      { craftId: 'van_phuc', count: 2 },
      { craftId: 'dong_ho', count: 2 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm22',
    title: 'Đoàn rước cung đình',
    story: 'Đòi hỏi 5 món: 2 đồng, 1 nón, 1 lụa và 1 tranh.',
    requirements: [
      { craftId: 'ngu_xa', count: 2 },
      { craftId: 'non_chuong', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'dong_ho', count: 1 },
    ],
  },
  {
    id: 'm23',
    title: 'Đan lát & Che chở',
    story: 'Kiên nhẫn sưu tầm 2 mây tre, 2 nón lá và 1 gốm.',
    requirements: [
      { craftId: 'phu_vinh', count: 2 },
      { craftId: 'non_chuong', count: 2 },
      { craftId: 'bat_trang', count: 1 },
    ],
  },
  {
    id: 'm24',
    title: 'Bảo tàng Di sản sống',
    story: 'Đỉnh cao du khảo: gốm, lụa, tranh, đồng và mây tre.',
    requirements: [
      { craftId: 'bat_trang', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'dong_ho', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
  {
    id: 'm25',
    title: 'Đỉnh cao Nghệ thuật Cổ truyền',
    story: 'Thử thách mới: 2 tranh Hàng Trống, 1 gốm Chu Đậu và 1 gốm Bát Tràng.',
    requirements: [
      { craftId: 'hang_trong', count: 2 },
      { craftId: 'chu_dau', count: 1 },
      { craftId: 'bat_trang', count: 1 },
    ],
  },
  {
    id: 'm26',
    title: 'Hương Trà & Vàng Bạc Kinh Kỳ',
    story: 'Phối hợp tinh tế: 2 chè Tân Cương, 2 kim hoàn Định Công.',
    requirements: [
      { craftId: 'tan_cuong', count: 2 },
      { craftId: 'dinh_cong', count: 2 },
    ],
  },
  {
    id: 'm27',
    title: 'Tuyệt phẩm Ngũ Hành Làng Nghề',
    story: 'Bộ 5 món cực khó: gốm Chu Đậu, tranh Hàng Trống, đồng Ngũ Xã, lụa Vạn Phúc và chè Tân Cương.',
    requirements: [
      { craftId: 'chu_dau', count: 1 },
      { craftId: 'hang_trong', count: 1 },
      { craftId: 'ngu_xa', count: 1 },
      { craftId: 'van_phuc', count: 1 },
      { craftId: 'tan_cuong', count: 1 },
    ],
  },
  {
    id: 'm28',
    title: 'Báu vật Tứ Phương Di Sản',
    story: 'Khảo nghiệm tối thượng: 2 kim hoàn Định Công, 1 tranh Hàng Trống, 1 gốm Chu Đậu và 1 mây tre Phú Vinh.',
    requirements: [
      { craftId: 'dinh_cong', count: 2 },
      { craftId: 'hang_trong', count: 1 },
      { craftId: 'chu_dau', count: 1 },
      { craftId: 'phu_vinh', count: 1 },
    ],
  },
];

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function countCardsByCraft(hand: CollectibleCard[]): Record<CraftVillageId, number> {
  const counts: Record<CraftVillageId, number> = {
    bat_trang: 0,
    van_phuc: 0,
    dong_ho: 0,
    non_chuong: 0,
    ngu_xa: 0,
    phu_vinh: 0,
    hang_trong: 0,
    chu_dau: 0,
    tan_cuong: 0,
    dinh_cong: 0,
  };
  for (const c of hand) {
    counts[c.craftId] = (counts[c.craftId] || 0) + 1;
  }
  return counts;
}

export function canFulfillMission(hand: CollectibleCard[], mission: MissionCard): boolean {
  const counts = countCardsByCraft(hand);
  return mission.requirements.every((req) => counts[req.craftId] >= req.count);
}

export function consumeMissionCards(
  hand: CollectibleCard[],
  mission: MissionCard,
): { remaining: CollectibleCard[]; spent: CollectibleCard[] } {
  const remaining = [...hand];
  const spent: CollectibleCard[] = [];
  for (const req of mission.requirements) {
    for (let i = 0; i < req.count; i++) {
      const idx = remaining.findIndex((c) => c.craftId === req.craftId);
      if (idx !== -1) {
        spent.push(remaining.splice(idx, 1)[0]);
      }
    }
  }
  return { remaining, spent };
}

export function getCharacterById(id: string): CharacterPreset {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

export function getWinner(players: PlayerState[]): PlayerState {
  return [...players].sort((a, b) => {
    if (b.coins !== a.coins) return b.coins - a.coins;
    if (b.completedMissions.length !== a.completedMissions.length) {
      return b.completedMissions.length - a.completedMissions.length;
    }
    return b.hand.length - a.hand.length;
  })[0];
}
