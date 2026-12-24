import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useRef, useState } from 'react';
import { ASSETS, AssetKey } from '../assets';
import {
  FREE_SHIPPING_THRESHOLD_VND,
  MAX_DISCOUNT_RATIO,
  POINT_VALUE_VND,
  SHIPPING_FEE_VND,
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  ShopCategory,
  ShopProduct,
  formatVnd,
} from '../shopData';
import { BrassCoin } from './BrassCoin';

interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  variantLabel: string;
  unitPriceVnd: number;
  quantity: number;
}

interface OrderConfirmation {
  orderCode: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cod' | 'bank';
  itemCount: number;
  subtotalVnd: number;
  discountVnd: number;
  shippingVnd: number;
  totalVnd: number;
  usedPoints: number;
}

interface HeritageShopScreenProps {
  rewardPoints: number;
  justEarnedPoints: number;
  onDismissEarnedBanner: () => void;
  onRedeemPoints: (pointsUsed: number) => void;
  onBackHome: () => void;
  onPlayAgain: () => void;
}

function ProductImage({
  assetKey,
  alt,
  className = '',
}: {
  assetKey: AssetKey;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#182A40] text-[#B8C4D4] px-4 text-center ${className}`}
      >
        <ShoppingBag className="w-8 h-8 text-[#DFB659]/70 mb-2" />
        <span className="text-xs leading-snug">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={ASSETS[assetKey]}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HeritageShopScreen({
  rewardPoints,
  justEarnedPoints,
  onDismissEarnedBanner,
  onRedeemPoints,
  onBackHome,
  onPlayAgain,
}: HeritageShopScreenProps) {
  const [category, setCategory] = useState<ShopCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [detailQty, setDetailQty] = useState(1);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [usePoints, setUsePoints] = useState(rewardPoints > 0);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'done'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [formError, setFormError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  const catalogRef = useRef<HTMLElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const visibleProducts = useMemo(
    () =>
      category === 'all'
        ? SHOP_PRODUCTS
        : SHOP_PRODUCTS.filter((p) => p.category === category),
    [category],
  );

  const totalItemsInCart = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const subtotalVnd = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceVnd * item.quantity, 0),
    [cart],
  );

  const maxRedeemablePoints = useMemo(() => {
    const maxByOrder = Math.floor((subtotalVnd * MAX_DISCOUNT_RATIO) / POINT_VALUE_VND);
    return Math.min(rewardPoints, Math.max(0, maxByOrder));
  }, [rewardPoints, subtotalVnd]);

  const appliedPoints = usePoints ? maxRedeemablePoints : 0;
  const discountVnd = appliedPoints * POINT_VALUE_VND;
  const afterDiscountVnd = Math.max(0, subtotalVnd - discountVnd);
  const shippingVnd =
    subtotalVnd === 0 || afterDiscountVnd >= FREE_SHIPPING_THRESHOLD_VND
      ? 0
      : SHIPPING_FEE_VND;
  const finalTotalVnd = afterDiscountVnd + shippingVnd;

  const showQuickFeedback = (text: string) => {
    setFeedbackText(text);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackText(null);
    }, 2400);
  };

  const openProductDetail = (product: ShopProduct) => {
    setSelectedProduct(product);
    setSelectedVariantId(product.variants[0]?.id || '');
    setDetailQty(1);
  };

  const addToCart = (product: ShopProduct, variantId: string, quantity = 1) => {
    const variant =
      product.variants.find((v) => v.id === variantId) || product.variants[0];
    const unitPriceVnd = product.priceVnd + (variant?.priceDeltaVnd || 0);
    const key = `${product.id}__${variant.id}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          variantLabel: variant.label,
          unitPriceVnd,
          quantity,
        },
      ];
    });

    setCheckoutStep('cart');
    showQuickFeedback(`Đã thêm "${product.name}" vào giỏ hàng`);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2) {
      setFormError('Vui lòng nhập họ tên người nhận.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setFormError('Vui lòng nhập số điện thoại hợp lệ.');
      return;
    }
    if (cleanAddress.length < 6) {
      setFormError('Vui lòng nhập địa chỉ giao hàng đầy đủ.');
      return;
    }

    setFormError(null);
    const orderCode = `MDS-${String(Date.now()).slice(-6)}`;
    const confirmed: OrderConfirmation = {
      orderCode,
      customerName: cleanName,
      phone: cleanPhone,
      address: cleanAddress,
      paymentMethod,
      itemCount: totalItemsInCart,
      subtotalVnd,
      discountVnd,
      shippingVnd,
      totalVnd: finalTotalVnd,
      usedPoints: appliedPoints,
    };

    if (appliedPoints > 0) {
      onRedeemPoints(appliedPoints);
    }

    setLastOrder(confirmed);
    setCart([]);
    setUsePoints(false);
    setCheckoutStep('done');
  };

  const activeVariant = selectedProduct
    ? selectedProduct.variants.find((v) => v.id === selectedVariantId) ||
      selectedProduct.variants[0]
    : null;
  const activeDetailPrice = selectedProduct
    ? selectedProduct.priceVnd + (activeVariant?.priceDeltaVnd || 0)
    : 0;
  const previewDetailDiscount = Math.min(
    rewardPoints * POINT_VALUE_VND,
    Math.floor((activeDetailPrice * detailQty * MAX_DISCOUNT_RATIO) / POINT_VALUE_VND) *
      POINT_VALUE_VND,
  );

  return (
    <div className="min-h-screen w-full bg-[#0D1827] text-[#F4EFE4] flex flex-col">
      {/* Slim dismissible reward confirmation strip (<= 40px) */}
      {justEarnedPoints > 0 && (
        <div className="w-full h-10 bg-[#1B324A] border-b border-[#DFB659]/30 px-4 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <BrassCoin size="sm" />
            <span className="text-[#F4EFE4] truncate">
              Bạn vừa nhận{' '}
              <strong className="font-mono tabular-nums text-[#F3DC99]">
                +{justEarnedPoints} Ấn Hoa Sen
              </strong>{' '}
              · Tổng tích lũy{' '}
              <strong className="font-mono tabular-nums text-[#F3DC99]">
                {rewardPoints} Ấn
              </strong>{' '}
              (giảm tối đa {formatVnd(rewardPoints * POINT_VALUE_VND)})
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissEarnedBanner}
            className="p-1 text-[#B8C4D4] hover:text-[#F4EFE4] cursor-pointer shrink-0"
            aria-label="Đóng thông báo điểm thưởng"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Clean 3-zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0D1827]/95 backdrop-blur-sm border-b border-[#DFB659]/20">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onBackHome}
            className="font-display text-lg font-bold tracking-tight text-[#F3DC99] hover:text-[#FFE89A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Miền Duy Sản
          </button>

          <nav
            aria-label="Danh mục sản phẩm"
            className="hidden md:flex items-center gap-6 text-sm"
          >
            {SHOP_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b ${
                    active
                      ? 'text-[#F4EFE4] font-semibold border-[#DFB659]'
                      : 'text-[#B8C4D4] font-medium border-transparent hover:text-[#F4EFE4]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setCartOpen(true);
              if (checkoutStep === 'done' && cart.length > 0) {
                setCheckoutStep('cart');
              }
            }}
            className="px-4 py-2 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono tabular-nums">Giỏ hàng ({totalItemsInCart})</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-16 md:space-y-20">
        {/* Quiet feedback toast when adding to cart */}
        {feedbackText && (
          <div className="fixed bottom-6 right-6 z-40 rounded-lg bg-[#142336] border border-[#DFB659]/45 px-4 py-3 text-sm text-[#F4EFE4] shadow-xl flex items-center gap-2 fade-in-up">
            <Check className="w-4 h-4 text-[#84D2AC]" />
            <span>{feedbackText}</span>
          </div>
        )}

        {/* 1. Editorial Split Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#DFB659]">
                Gian hàng làng nghề · Kết nối trực tiếp nghệ nhân
              </p>
              <h1 className="font-display text-4xl md:text-[52px] font-bold leading-[1.12] text-[#F4EFE4] text-balance">
                Mang tinh hoa thủ công Việt về không gian sống
              </h1>
              <p className="text-base leading-relaxed text-[#B8C4D4] max-w-[54ch]">
                Điểm Ấn Hoa Sen bạn vừa tích lũy trong trò chơi có thể quy đổi trực tiếp thành ưu đãi khi đặt mua các sản phẩm thủ công chính gốc từ Bát Tràng, Vạn Phúc, Đông Hồ, Phú Vinh và Tân Cương.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t border-[#DFB659]/20 text-sm text-[#B8C4D4]">
                <div className="flex items-center gap-2">
                  <BrassCoin size="sm" />
                  <span>Điểm hiện có:</span>
                  <strong className="font-mono tabular-nums text-[#F3DC99]">
                    {rewardPoints} Ấn Hoa Sen
                  </strong>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-[#DFB659]/40">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#CBD5E2]">
                  1 Ấn = {formatVnd(POINT_VALUE_VND)}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#DFB659]/40">
                  ·
                </span>
                <span>Tối đa 50% đơn hàng</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-6 py-3 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Khám phá bộ sưu tập
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-5 py-3 rounded-lg border border-[#DFB659]/30 hover:bg-[#142336] text-[#F4EFE4] text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Về trang chủ</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[280px] aspect-[4/3] lg:aspect-auto rounded-2xl overflow-hidden bg-[#142336]">
              <ProductImage
                assetKey="shopBatTrang"
                alt="Bộ ấm trà gốm Bát Tràng men lam vẽ sen"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 2. Featured Collection Grid */}
        <section ref={catalogRef} className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#DFB659]/20">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#F4EFE4]">
                Bộ sưu tập di sản tuyển chọn
              </h2>
              <p className="text-sm text-[#B8C4D4]">
                {visibleProducts.length} tác phẩm thủ công · Giao hàng toàn quốc, miễn phí từ{' '}
                <span className="font-mono tabular-nums">
                  {formatVnd(FREE_SHIPPING_THRESHOLD_VND)}
                </span>
              </p>
            </div>

            {/* Mobile category tabs */}
            <div className="flex md:hidden items-center gap-1 p-1 rounded-lg bg-[#142336] overflow-x-auto max-w-full">
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    category === cat.id
                      ? 'bg-[#DFB659] text-[#0D1827] font-semibold'
                      : 'text-[#B8C4D4] hover:text-[#F4EFE4]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-8">
            {visibleProducts.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col rounded-xl bg-[#142336] overflow-hidden border border-[#DFB659]/15 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => openProductDetail(product)}
                  className="block w-full aspect-[4/3] overflow-hidden bg-[#0E1B2B] cursor-pointer text-left"
                >
                  <ProductImage
                    assetKey={product.imageKey}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#B8C4D4]">
                    <span className="truncate">
                      {product.village} · {product.categoryLabel}
                    </span>
                    {product.note && (
                      <span className="text-[#DFB659] shrink-0">{product.note}</span>
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-base font-semibold text-[#F4EFE4] leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-sm text-[#B8C4D4] leading-relaxed line-clamp-2">
                      {product.shortDesc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DFB659]/15 flex items-baseline justify-between gap-3">
                    <span className="font-mono tabular-nums text-base font-bold text-[#F3DC99]">
                      {formatVnd(product.priceVnd)}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openProductDetail(product)}
                        className="text-xs font-medium text-[#B8C4D4] hover:text-[#F4EFE4] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Chi tiết
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(product, product.variants[0]?.id || '', 1)
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#1E334D] hover:bg-[#DFB659] hover:text-[#0D1827] text-[#F4EFE4] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Thêm vào giỏ
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Craftsmanship Story Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-6 border-t border-[#DFB659]/20">
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden bg-[#142336] aspect-[3/4]">
              <ProductImage
                assetKey="pottery"
                alt="Xưởng gốm thủ công Bát Tràng"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden bg-[#142336] aspect-[3/4]">
              <ProductImage
                assetKey="silk"
                alt="Khung cửi dệt lụa Vạn Phúc"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#DFB659]">
              Câu chuyện làng nghề
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#F4EFE4] text-balance leading-snug">
              Từ bàn cờ khám phá đến giá trị thủ công bền lâu
            </h2>
            <p className="text-sm md:text-base text-[#B8C4D4] leading-relaxed max-w-[62ch]">
              Mỗi sản phẩm trong bộ sưu tập đều được lựa chọn từ các xưởng nghề lâu đời ở miền Bắc Việt Nam. Khi bạn chơi lại Miền Duy Sản và hoàn thành thêm nhiệm vụ, điểm Ấn Hoa Sen tiếp tục cộng dồn để bạn đổi ưu đãi cho những món quà ý nghĩa.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-3">
              <div>
                <div className="font-mono tabular-nums text-lg font-bold text-[#F3DC99]">
                  100%
                </div>
                <p className="text-xs text-[#B8C4D4] mt-1">
                  Đóng gói chống sốc &amp; thiệp giới thiệu nguồn gốc làng nghề
                </p>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-bold text-[#F3DC99]">
                  7 ngày
                </div>
                <p className="text-xs text-[#B8C4D4] mt-1">
                  Đổi trả miễn phí nếu sản phẩm vỡ hoặc lỗi do vận chuyển
                </p>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-bold text-[#F3DC99]">
                  {formatVnd(POINT_VALUE_VND)}
                </div>
                <p className="text-xs text-[#B8C4D4] mt-1">
                  Giá trị quy đổi cho mỗi 1 Ấn Hoa Sen tích lũy sau ván đấu
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DFB659]/20 bg-[#0A1420]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8C4D4]">
          <span>Miền Duy Sản · Gian hàng thủ công mỹ nghệ truyền thống</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-[#F4EFE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Về trang chủ
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-1.5 text-[#DFB659] hover:text-[#FFE89A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Chơi thêm để tích điểm</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal (PDP) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/80 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#142336] border border-[#DFB659]/30 shadow-2xl grid grid-cols-1 md:grid-cols-12 fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 bg-[#0E1B2B]">
              <ProductImage
                assetKey={selectedProduct.imageKey}
                alt={selectedProduct.name}
                className="w-full h-full min-h-[260px] object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 md:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#DFB659]">
                      {selectedProduct.village}, {selectedProduct.province} ·{' '}
                      {selectedProduct.artisanName}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#F4EFE4] mt-1 leading-snug">
                      {selectedProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="p-1.5 text-[#B8C4D4] hover:text-[#F4EFE4] cursor-pointer shrink-0"
                    aria-label="Đóng chi tiết sản phẩm"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#F3DC99]">
                    {formatVnd(activeDetailPrice)}
                  </div>
                  {rewardPoints > 0 && previewDetailDiscount > 0 && (
                    <p className="text-xs text-[#84D2AC]">
                      Có thể giảm tới{' '}
                      <span className="font-mono tabular-nums font-semibold">
                        {formatVnd(previewDetailDiscount)}
                      </span>{' '}
                      bằng điểm Ấn Hoa Sen trong giỏ hàng
                    </p>
                  )}
                </div>

                <p className="text-sm text-[#CBD5E2] leading-relaxed">
                  {selectedProduct.story}
                </p>

                <ul className="space-y-1.5 text-xs text-[#B8C4D4]">
                  {selectedProduct.specs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#DFB659] mt-0.5 shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>

                {/* Variant selector */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-medium text-[#CBD5E2]">
                    Phiên bản
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.variants.map((variant) => {
                      const active = variant.id === activeVariant?.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#DFB659] text-[#0D1827] border-[#DFB659] font-semibold'
                              : 'bg-[#0E1B2B] text-[#F4EFE4] border-[#DFB659]/25 hover:border-[#DFB659]/55'
                          }`}
                        >
                          {variant.label}
                          {variant.priceDeltaVnd > 0 && (
                            <span className="ml-1 font-mono tabular-nums">
                              (+{formatVnd(variant.priceDeltaVnd)})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-[#DFB659]/20">
                <div className="inline-flex items-center rounded-lg border border-[#DFB659]/30 bg-[#0E1B2B]">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-[#F4EFE4] hover:text-[#DFB659] cursor-pointer"
                    aria-label="Giảm số lượng"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-mono tabular-nums text-sm font-semibold">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.min(20, q + 1))}
                    className="p-2.5 text-[#F4EFE4] hover:text-[#DFB659] cursor-pointer"
                    aria-label="Tăng số lượng"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedProduct, activeVariant?.id || '', detailQty);
                    setSelectedProduct(null);
                    setCartOpen(true);
                  }}
                  className="flex-1 py-3 px-5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold transition-colors cursor-pointer"
                >
                  Thêm vào giỏ ·{' '}
                  <span className="font-mono tabular-nums">
                    {formatVnd(activeDetailPrice * detailQty)}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#060C14]/70 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
          />

          <aside className="relative z-10 w-full max-w-md h-full bg-[#142336] border-l border-[#DFB659]/30 shadow-2xl flex flex-col">
            <div className="px-6 py-4 border-b border-[#DFB659]/20 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#F4EFE4]">
                {checkoutStep === 'cart' && `Giỏ hàng (${totalItemsInCart})`}
                {checkoutStep === 'form' && 'Thông tin giao hàng'}
                {checkoutStep === 'done' && 'Đã xác nhận đơn hàng'}
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 text-[#B8C4D4] hover:text-[#F4EFE4] cursor-pointer"
                aria-label="Đóng giỏ hàng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {checkoutStep === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                      <ShoppingBag className="w-10 h-10 text-[#DFB659]/50" />
                      <p className="text-sm text-[#B8C4D4]">
                        Giỏ hàng của bạn đang trống.
                      </p>
                      <button
                        type="button"
                        onClick={() => setCartOpen(false)}
                        className="px-4 py-2 rounded-lg border border-[#DFB659]/35 text-xs font-medium text-[#F4EFE4] hover:bg-[#1E334D] cursor-pointer"
                      >
                        Chọn sản phẩm
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const product = SHOP_PRODUCTS.find((p) => p.id === item.productId);
                      if (!product) return null;
                      return (
                        <div
                          key={item.key}
                          className="flex gap-3.5 pb-4 border-b border-[#DFB659]/15"
                        >
                          <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#0E1B2B] shrink-0">
                            <ProductImage
                              assetKey={product.imageKey}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-semibold text-[#F4EFE4] leading-snug truncate">
                                {product.name}
                              </h4>
                              <button
                                type="button"
                                onClick={() => removeCartItem(item.key)}
                                className="text-[#8FA0B6] hover:text-[#F498A8] cursor-pointer shrink-0"
                                aria-label="Xóa sản phẩm"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs text-[#B8C4D4]">{item.variantLabel}</p>
                            <div className="flex items-center justify-between pt-1">
                              <div className="inline-flex items-center rounded border border-[#DFB659]/25 bg-[#0E1B2B]">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.key, -1)}
                                  className="p-1 text-[#F4EFE4] hover:text-[#DFB659] cursor-pointer"
                                  aria-label="Giảm"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center font-mono tabular-nums text-xs">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.key, 1)}
                                  className="p-1 text-[#F4EFE4] hover:text-[#DFB659] cursor-pointer"
                                  aria-label="Tăng"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <span className="font-mono tabular-nums text-sm font-semibold text-[#F3DC99]">
                                {formatVnd(item.unitPriceVnd * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="px-6 py-5 border-t border-[#DFB659]/20 bg-[#101D2E] space-y-4">
                    {/* Redeem Lotus Seal points control */}
                    <label className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-[#142336] border border-[#DFB659]/25 cursor-pointer">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={usePoints && rewardPoints > 0}
                          disabled={rewardPoints <= 0}
                          onChange={(e) => setUsePoints(e.target.checked)}
                          className="accent-[#DFB659] w-4 h-4 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F4EFE4]">
                            Dùng điểm Ấn Hoa Sen
                          </div>
                          <div className="text-[11px] text-[#B8C4D4] truncate">
                            {rewardPoints > 0
                              ? `Áp dụng ${maxRedeemablePoints}/${rewardPoints} Ấn`
                              : 'Chưa có điểm tích lũy'}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-bold text-[#84D2AC] shrink-0">
                        {appliedPoints > 0 ? `-${formatVnd(discountVnd)}` : '0đ'}
                      </span>
                    </label>

                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between text-[#B8C4D4]">
                        <span>Tạm tính</span>
                        <span className="font-mono tabular-nums">
                          {formatVnd(subtotalVnd)}
                        </span>
                      </div>
                      {discountVnd > 0 && (
                        <div className="flex justify-between text-[#84D2AC]">
                          <span>Ưu đãi Ấn Hoa Sen ({appliedPoints} Ấn)</span>
                          <span className="font-mono tabular-nums">
                            -{formatVnd(discountVnd)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#B8C4D4]">
                        <span>Vận chuyển</span>
                        <span className="font-mono tabular-nums">
                          {shippingVnd === 0 ? 'Miễn phí' : formatVnd(shippingVnd)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#DFB659]/20 font-bold text-[#F4EFE4]">
                        <span>Tổng thanh toán</span>
                        <span className="font-mono tabular-nums text-[#F3DC99]">
                          {formatVnd(finalTotalVnd)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCheckoutStep('form')}
                      className="w-full py-3 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold transition-colors cursor-pointer"
                    >
                      Tiếp tục đặt hàng
                    </button>
                  </div>
                )}
              </>
            )}

            {checkoutStep === 'form' && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="flex-1 overflow-y-auto px-6 py-5 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#CBD5E2]">
                      Họ và tên người nhận
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/30 text-sm text-[#F4EFE4] placeholder:text-[#6E819A] focus:outline-none focus:border-[#DFB659]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#CBD5E2]">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/30 text-sm text-[#F4EFE4] placeholder:text-[#6E819A] focus:outline-none focus:border-[#DFB659]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#CBD5E2]">
                      Địa chỉ nhận hàng
                    </label>
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/30 text-sm text-[#F4EFE4] placeholder:text-[#6E819A] focus:outline-none focus:border-[#DFB659]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#CBD5E2]">
                      Ghi chú (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Gói quà, thời gian giao..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/30 text-sm text-[#F4EFE4] placeholder:text-[#6E819A] focus:outline-none focus:border-[#DFB659]"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-[#CBD5E2]">
                      Phương thức thanh toán
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`px-3 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          paymentMethod === 'cod'
                            ? 'bg-[#DFB659] text-[#0D1827] border-[#DFB659]'
                            : 'bg-[#0E1B2B] text-[#F4EFE4] border-[#DFB659]/25'
                        }`}
                      >
                        Thanh toán khi nhận (COD)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank')}
                        className={`px-3 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          paymentMethod === 'bank'
                            ? 'bg-[#DFB659] text-[#0D1827] border-[#DFB659]'
                            : 'bg-[#0E1B2B] text-[#F4EFE4] border-[#DFB659]/25'
                        }`}
                      >
                        Chuyển khoản ngân hàng
                      </button>
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs text-[#F498A8] font-medium">{formError}</p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#DFB659]/20 space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span>Cần thanh toán</span>
                    <span className="font-mono tabular-nums text-[#F3DC99]">
                      {formatVnd(finalTotalVnd)}
                    </span>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="px-4 py-3 rounded-lg border border-[#DFB659]/30 text-sm text-[#F4EFE4] hover:bg-[#1E334D] cursor-pointer"
                    >
                      Quay lại
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold cursor-pointer"
                    >
                      Xác nhận đặt hàng
                    </button>
                  </div>
                </div>
              </form>
            )}

            {checkoutStep === 'done' && lastOrder && (
              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="w-12 h-12 rounded-full bg-[#3A7D5C]/25 border border-[#84D2AC]/50 flex items-center justify-center">
                    <Check className="w-6 h-6 text-[#84D2AC]" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono tabular-nums text-[#DFB659]">
                      Mã đơn {lastOrder.orderCode}
                    </p>
                    <h4 className="font-display text-2xl font-bold text-[#F4EFE4]">
                      Cảm ơn bạn đã đặt hàng
                    </h4>
                    <p className="text-sm text-[#B8C4D4] leading-relaxed">
                      Đơn hàng đang được chuẩn bị tại xưởng thủ công. Chúng tôi sẽ liên hệ số{' '}
                      <span className="font-mono tabular-nums text-[#F4EFE4]">
                        {lastOrder.phone}
                      </span>{' '}
                      để xác nhận trước khi gửi.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#0E1B2B] border border-[#DFB659]/20 p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="text-[#B8C4D4]">Người nhận</span>
                      <span className="text-[#F4EFE4] font-medium text-right">
                        {lastOrder.customerName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#B8C4D4]">Địa chỉ</span>
                      <span className="text-[#F4EFE4] text-right max-w-[60%]">
                        {lastOrder.address}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#B8C4D4]">Thanh toán</span>
                      <span className="text-[#F4EFE4]">
                        {lastOrder.paymentMethod === 'cod'
                          ? 'Khi nhận hàng (COD)'
                          : 'Chuyển khoản ngân hàng'}
                      </span>
                    </div>
                    {lastOrder.usedPoints > 0 && (
                      <div className="flex justify-between gap-3 text-[#84D2AC]">
                        <span>Đã dùng điểm</span>
                        <span className="font-mono tabular-nums">
                          {lastOrder.usedPoints} Ấn (-{formatVnd(lastOrder.discountVnd)})
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-3 pt-2 border-t border-[#DFB659]/15 text-sm font-bold text-[#F3DC99]">
                      <span>Tổng cộng</span>
                      <span className="font-mono tabular-nums">
                        {formatVnd(lastOrder.totalVnd)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutStep('cart');
                    }}
                    className="w-full py-3 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold cursor-pointer"
                  >
                    Tiếp tục xem sản phẩm
                  </button>
                  <button
                    type="button"
                    onClick={onPlayAgain}
                    className="w-full py-2.5 rounded-lg border border-[#DFB659]/30 text-sm text-[#F4EFE4] hover:bg-[#1E334D] cursor-pointer"
                  >
                    Chơi ván mới để tích điểm
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
