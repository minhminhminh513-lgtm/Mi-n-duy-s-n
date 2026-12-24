import { AssetKey } from './assets';

export type ShopCategory = 'all' | 'ceramic_tea' | 'silk_fashion' | 'handicraft';

export interface ShopProductVariant {
  id: string;
  label: string;
  priceDeltaVnd: number;
}

export interface ShopProduct {
  id: string;
  name: string;
  village: string;
  province: string;
  category: Exclude<ShopCategory, 'all'>;
  categoryLabel: string;
  imageKey: AssetKey;
  priceVnd: number;
  note?: string;
  shortDesc: string;
  story: string;
  specs: string[];
  variants: ShopProductVariant[];
  artisanName: string;
}

export const POINT_VALUE_VND = 5000;
export const MAX_DISCOUNT_RATIO = 0.5;
export const FREE_SHIPPING_THRESHOLD_VND = 1000000;
export const SHIPPING_FEE_VND = 30000;
export const SHOP_POINTS_STORAGE_KEY = 'mien_duy_san_reward_points_v1';

export const SHOP_CATEGORIES: { id: ShopCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ceramic_tea', label: 'Gốm & Trà' },
  { id: 'silk_fashion', label: 'Lụa & Phụ kiện' },
  { id: 'handicraft', label: 'Mỹ nghệ' },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'bat-trang-teapot',
    name: 'Bộ ấm trà men lam Sen Cổ',
    village: 'Bát Tràng',
    province: 'Hà Nội',
    category: 'ceramic_tea',
    categoryLabel: 'Gốm & Trà',
    imageKey: 'shopBatTrang',
    priceVnd: 890000,
    note: 'Chế tác tay',
    shortDesc: 'Ấm và hai chén trà vẽ hoa sen thủ công trên nền men lam truyền thống.',
    story:
      'Mỗi bộ ấm được vuốt bàn xoay thủ công tại lò gia truyền ven sông Hồng, vẽ bút lông nét lam cô-ban rồi nung khử ở nhiệt độ 1.280°C để giữ nước trà nóng lâu và thơm dịu.',
    specs: [
      'Gồm 1 ấm 320ml và 2 chén trà đồng bộ',
      'Men lam khử chì, an toàn cho nước sôi 100°C',
      'Đóng hộp giấy bồi lót lụa sẵn làm quà biếu',
    ],
    variants: [
      { id: 'set-2', label: 'Bộ 1 ấm 2 chén', priceDeltaVnd: 0 },
      { id: 'set-6', label: 'Bộ 1 ấm 6 chén', priceDeltaVnd: 360000 },
      { id: 'gift-box', label: 'Kèm hộp gỗ sơn mài', priceDeltaVnd: 220000 },
    ],
    artisanName: 'Nghệ nhân Vũ Đức Minh',
  },
  {
    id: 'van-phuc-silk-scarf',
    name: 'Khăn lụa tơ tằm gấm Sen Vàng',
    village: 'Vạn Phúc',
    province: 'Hà Nội',
    category: 'silk_fashion',
    categoryLabel: 'Lụa & Phụ kiện',
    imageKey: 'shopVanPhuc',
    priceVnd: 680000,
    note: 'Số lượng giới hạn',
    shortDesc: 'Khăn lụa tơ tằm dệt nổi họa tiết sen vàng trên nền xanh cốm trầm.',
    story:
      'Sợi tơ tằm tự nhiên được dệt trên khung cửi truyền thống làng Vạn Phúc, tạo bề mặt ánh mờ mềm mại, thoáng nhẹ bốn mùa và giữ màu nhuộm trầm thanh lịch.',
    specs: [
      '100% lụa tơ tằm tự nhiên dệt hoa văn nổi',
      'Kích thước tiêu chuẩn 55 × 180 cm',
      'Kèm túi gấm bảo quản và hướng dẫn giặt tay',
    ],
    variants: [
      { id: 'sage', label: 'Xanh cốm trầm', priceDeltaVnd: 0 },
      { id: 'indigo', label: 'Xanh lam chàm', priceDeltaVnd: 0 },
      { id: 'lotus-muted', label: 'Hồng sen trầm', priceDeltaVnd: 40000 },
    ],
    artisanName: 'Nghệ nhân Nguyễn Thị Lan',
  },
  {
    id: 'dong-ho-painting',
    name: 'Tranh Đông Hồ Cá Chép Vượt Sen',
    village: 'Đông Hồ',
    province: 'Bắc Ninh',
    category: 'handicraft',
    categoryLabel: 'Mỹ nghệ',
    imageKey: 'shopDongHo',
    priceVnd: 540000,
    note: 'In mộc bản',
    shortDesc: 'Tranh in khắc gỗ thủ công trên giấy dó phủ điệp, đóng khung gỗ óc chó.',
    story:
      'Từng lớp màu tự nhiên từ sỏi son, hoa hòe và than lá tre được in tuần tự lên giấy dó phơi điệp lấp lánh, mang ý nghĩa sung túc và bình an cho không gian phòng khách.',
    specs: [
      'Giấy dó truyền thống quét điệp óng ánh',
      'Khung gỗ óc chó kính hai mặt kèm chân đế',
      'Kích thước hoàn thiện 38 × 48 cm',
    ],
    variants: [
      { id: 'framed-sm', label: 'Khung 38 × 48 cm', priceDeltaVnd: 0 },
      { id: 'framed-lg', label: 'Khung 52 × 68 cm', priceDeltaVnd: 320000 },
    ],
    artisanName: 'Nghệ nhân Trần Quốc Hưng',
  },
  {
    id: 'non-chuong-hat',
    name: 'Nón lá làng Chuông vẽ Sen',
    village: 'Làng Chuông',
    province: 'Hà Nội',
    category: 'silk_fashion',
    categoryLabel: 'Lụa & Phụ kiện',
    imageKey: 'shopNonChuong',
    priceVnd: 320000,
    note: 'Vẽ tay',
    shortDesc: 'Nón lá 16 vành tre vót mảnh, vành nón vẽ hoa sen thủ công phủ bảo vệ ẩm.',
    story:
      'Lá lụa được tuyển từng tàu trắng ngà, sấy khô phơi sương và khâu đều tay với 16 vòng cạp tre mảnh. Phần viền được họa sĩ vẽ tay họa tiết sen dịu nhẹ, bền màu khi đi nắng nhẹ.',
    specs: [
      'Đường kính 41 cm, nhẹ và chắc dáng',
      'Quai lụa Vạn Phúc dệt mềm hai tông màu',
      'Phủ lớp chống ẩm nhẹ, dễ trưng bày hoặc đội',
    ],
    variants: [
      { id: 'strap-brown', label: 'Quai lụa nâu trầm', priceDeltaVnd: 0 },
      { id: 'strap-rose', label: 'Quai lụa hồng sen', priceDeltaVnd: 0 },
      { id: 'wall-hook', label: 'Kèm móc treo trưng bày', priceDeltaVnd: 50000 },
    ],
    artisanName: 'Nghệ nhân Phạm Thu Hà',
  },
  {
    id: 'phu-vinh-bamboo-bag',
    name: 'Túi mây tre đan Phú Vinh khóa đồng',
    village: 'Phú Vinh',
    province: 'Hà Nội',
    category: 'handicraft',
    categoryLabel: 'Mỹ nghệ',
    imageKey: 'shopPhuVinh',
    priceVnd: 760000,
    note: 'Đan xương cá',
    shortDesc: 'Túi cầm tay đan sợi mây rừng tuyển chọn, phối khóa đồng thau cổ điển.',
    story:
      'Hoàn thiện trong gần 24 giờ đan chéo mắt xương cá tại làng Phú Vinh, từng nan mây được xử lý hun khói tự nhiên cho sắc vàng mật trầm ấm và độ dẻo dai bền bỉ nhiều năm.',
    specs: [
      'Kích thước 24 × 17 × 10 cm, lót vải linen dày',
      'Khóa gài và khoen cầm bằng đồng thau phay mờ',
      'Kèm dây đeo da lộn tháo rời linh hoạt',
    ],
    variants: [
      { id: 'honey', label: 'Sắc mây mật ong', priceDeltaVnd: 0 },
      { id: 'smoked', label: 'Sắc hun khói trầm', priceDeltaVnd: 60000 },
    ],
    artisanName: 'Nghệ nhân Nguyễn Văn Tài',
  },
  {
    id: 'tan-cuong-tea-box',
    name: 'Hộp trà xanh Tân Cương sơn mài',
    village: 'Tân Cương',
    province: 'Thái Nguyên',
    category: 'ceramic_tea',
    categoryLabel: 'Gốm & Trà',
    imageKey: 'shopTanCuong',
    priceVnd: 450000,
    note: 'Thu hoạch sớm',
    shortDesc: 'Trà móc câu sao tay đựng trong hũ sơn mài xanh lam vẽ nhũ vàng hoa sen.',
    story:
      'Búp trà một tôm hai lá hái sáng sớm tại đồi Tân Cương, sao bằng chảo gang giữ hương cốm non thanh khiết. Hũ sơn mài kín khí giúp bảo quản trọn hương thơm suốt nhiều tháng.',
    specs: [
      'Khối lượng trà 150g hút chân không bên trong',
      'Hũ sơn mài tái sử dụng lâu dài, nắp khít',
      'Kèm muỗng tre xúc trà thủ công',
    ],
    variants: [
      { id: 'can-150', label: 'Hũ đơn 150g', priceDeltaVnd: 0 },
      { id: 'can-300', label: 'Cặp 2 hũ 300g', priceDeltaVnd: 390000 },
    ],
    artisanName: 'Nghệ nhân Đỗ Quang Thắng',
  },
];

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export function loadRewardPoints(): number {
  try {
    const raw = window.localStorage.getItem(SHOP_POINTS_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveRewardPoints(points: number): void {
  try {
    const safe = Math.max(0, Math.floor(points));
    window.localStorage.setItem(SHOP_POINTS_STORAGE_KEY, String(safe));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}
