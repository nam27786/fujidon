export interface MenuItem {
  id: string;
  name: string;
  nameJP: string;
  category: string;
  price: number;
  description: string;
  image: string;
  isPopular?: boolean;
  isNew?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  nameJP: string;
  description: string;
}

export const categories: MenuCategory[] = [
  { id: "all", name: "Tất Cả", nameJP: "全て", description: "Toàn bộ thực đơn" },
  { id: "donburi", name: "Cơm Thố", nameJP: "丼物", description: "Cơm thố Nhật truyền thống" },
  { id: "combo", name: "Combo", nameJP: "セット", description: "Combo tiết kiệm" },
  { id: "side", name: "Món Phụ", nameJP: "副菜", description: "Khai vị và món phụ" },
  { id: "dessert", name: "Tráng Miệng", nameJP: "デザート", description: "Tráng miệng ngọt ngào" },
  { id: "drink", name: "Đồ Uống", nameJP: "飲み物", description: "Nước uống tươi mát" },
];

export const menuItems: MenuItem[] = [
  // Donburi
  {
    id: "gyudon-classic",
    name: "Gyudon Bò Truyền Thống",
    nameJP: "牛丼",
    category: "donburi",
    price: 65000,
    description: "Thịt bò Mỹ thái mỏng, hành tây caramel, sốt dashi ngọt mặn đặc trưng, trứng onsen mềm mại",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80",
    isPopular: true,
  },
  {
    id: "oyakodon",
    name: "Oyakodon Gà Trứng",
    nameJP: "親子丼",
    category: "donburi",
    price: 60000,
    description: "Ức gà Nhật mềm mọng, trứng gà tươi xốt chín vừa, hành lá thơm ngát trên nền cơm Nhật dẻo",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80",
    isPopular: true,
  },
  {
    id: "katsudon",
    name: "Katsudon Tonkatsu",
    nameJP: "カツ丼",
    category: "donburi",
    price: 75000,
    description: "Thịt heo cốt lết tẩm breadcrumb chiên giòn tan, phủ trứng xốt dashi thơm lừng",
    image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600&q=80",
    isPopular: false,
  },
  {
    id: "negitorodon",
    name: "Negitoro Cá Ngừ",
    nameJP: "ネギトロ丼",
    category: "donburi",
    price: 95000,
    description: "Cá ngừ bluefin tươi xắt nhỏ, hành lá xanh, wasabi nhẹ, sốt ponzu chanh yuzu",
    image: "https://images.unsplash.com/photo-1617196034096-fd8bf3d0e4e8?w=600&q=80",
    isNew: true,
  },
  {
    id: "ebi-don",
    name: "Ebidon Tôm Tempura",
    nameJP: "海老丼",
    category: "donburi",
    price: 85000,
    description: "Tôm sú to tươi chiên tempura giòn rụm, sốt tentsuyu vàng óng, củ cải bào trắng",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80",
    isNew: true,
  },
  {
    id: "butadon",
    name: "Butadon Heo Nướng",
    nameJP: "豚丼",
    category: "donburi",
    price: 68000,
    description: "Thịt heo ba chỉ nướng xốt tare ngọt khói, gừng tươi bào, mè rang thơm",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80",
  },
  {
    id: "sake-don",
    name: "Cá Hồi Lát Tươi",
    nameJP: "鮭丼",
    category: "donburi",
    price: 99000,
    description: "Cá hồi Na Uy nhập khẩu lát dày, ikura đỏ tươi, cơm sushi giấm, sốt shoyu đặc biệt",
    image: "https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&q=80",
    isPopular: true,
  },

  // Combo
  {
    id: "combo-gyudon",
    name: "Combo Gyudon Đầy Đủ",
    nameJP: "牛丼セット",
    category: "combo",
    price: 89000,
    description: "Gyudon bò + súp miso trắng + kim chi nhà làm + dưa cải + trà xanh lạnh",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80",
    isPopular: true,
  },
  {
    id: "combo-katsu",
    name: "Combo Katsu Premium",
    nameJP: "カツセット",
    category: "combo",
    price: 99000,
    description: "Katsudon + súp miso đỏ + salad rong biển + bánh gạo chiên + nước ngọt tự chọn",
    image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600&q=80",
  },

  // Side dishes
  {
    id: "miso-soup",
    name: "Súp Miso Truyền Thống",
    nameJP: "味噌汁",
    category: "side",
    price: 20000,
    description: "Dashi kombu và bonito, miso trắng Kyoto, đậu phụ non, rong biển wakame, hành lá",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80",
  },
  {
    id: "gyoza",
    name: "Gyoza Chiên Giòn",
    nameJP: "餃子",
    category: "side",
    price: 45000,
    description: "6 chiếc há cảo Nhật bì mỏng giòn, nhân thịt heo và cải bắp, chấm ponzu",
    image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&q=80",
    isPopular: true,
  },
  {
    id: "karaage",
    name: "Karaage Gà Chiên",
    nameJP: "唐揚げ",
    category: "side",
    price: 55000,
    description: "Gà đùi ướp gừng tỏi shoyu chiên phồng, sốt kewpie mayo, chanh tươi",
    image: "https://images.unsplash.com/photo-1567608285969-48e4bbe0d399?w=600&q=80",
    isPopular: true,
  },
  {
    id: "edamame",
    name: "Edamame Muối Biển",
    nameJP: "枝豆",
    category: "side",
    price: 30000,
    description: "Đậu nành tươi luộc muối biển Okinawa, nhấm nháp nhẹ nhàng",
    image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80",
  },

  // Drinks
  {
    id: "matcha-latte",
    name: "Matcha Latte Nóng",
    nameJP: "抹茶ラテ",
    category: "drink",
    price: 45000,
    description: "Matcha Uji thượng hạng, sữa tươi nguyên kem đánh bông, ít đường",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=600&q=80",
  },
  {
    id: "mugicha",
    name: "Trà Lúa Mạch Lạnh",
    nameJP: "麦茶",
    category: "drink",
    price: 30000,
    description: "Trà mugicha rang thủ công, phục vụ đá lạnh kiểu Nhật, thanh mát và bổ dưỡng",
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80",
  },
  {
    id: "calpis",
    name: "Calpis Soda",
    nameJP: "カルピスソーダ",
    category: "drink",
    price: 35000,
    description: "Nước uống sữa lên men Nhật Bản, thơm nhẹ vị sữa chua, sủi bọt sảng khoái",
    image: "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=600&q=80",
  },
  {
    id: "hojicha-latte",
    name: "Hojicha Latte",
    nameJP: "ほうじ茶ラテ",
    category: "drink",
    price: 48000,
    description: "Trà hojicha rang khói thơm lừng, sữa oat đánh bọt mịn, vị caramel nhẹ",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80",
    isNew: true,
  },
  {
    id: "yuzu-soda",
    name: "Yuzu Soda Tươi",
    nameJP: "柚子ソーダ",
    category: "drink",
    price: 40000,
    description: "Chanh yuzu Nhật vắt tươi, soda lạnh, mật ong thảo mộc, thơm mát thanh khiết",
    image: "https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&q=80",
  },

  // More Donburi
  {
    id: "unaju",
    name: "Unaju Lươn Nướng",
    nameJP: "鰻重",
    category: "donburi",
    price: 120000,
    description: "Lươn nước ngọt nướng kabayaki phủ sốt tare ngọt đậm, cơm nóng hổi, mè đen rắc",
    image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=600&q=80",
    isNew: true,
  },
  {
    id: "soboro-don",
    name: "Soboro Don Gà Bằm",
    nameJP: "そぼろ丼",
    category: "donburi",
    price: 62000,
    description: "Gà bằm xào ngọt mặn kiểu Nhật, trứng bác vàng, đậu Hà Lan xanh, trình bày 3 màu",
    image: "https://images.unsplash.com/photo-1604908177453-7462950a6a3b?w=600&q=80",
  },
  {
    id: "kaisendon",
    name: "Kaisendon Hải Sản",
    nameJP: "海鮮丼",
    category: "donburi",
    price: 135000,
    description: "Thập cẩm hải sản tươi: cá hồi, bạch tuộc, cá ngừ, tôm, ikura trên cơm sushi giấm",
    image: "https://images.unsplash.com/photo-1617196034096-fd8bf3d0e4e8?w=600&q=80",
    isPopular: true,
  },
  {
    id: "tamago-don",
    name: "Tamagodon Trứng Nhật",
    nameJP: "玉子丼",
    category: "donburi",
    price: 52000,
    description: "Trứng gà ta đánh bông nấu dashi nhẹ, hành tây mềm ngọt, nước chấm shoyu tinh tế",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80",
  },

  // More Combos
  {
    id: "combo-salmon",
    name: "Combo Cá Hồi Đặc Biệt",
    nameJP: "鮭定食",
    category: "combo",
    price: 125000,
    description: "Cá hồi lát tươi + súp miso đỏ + kim chi + salad rong biển + trà hojicha nóng",
    image: "https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&q=80",
    isPopular: true,
  },
  {
    id: "combo-kaisen",
    name: "Combo Hải Sản Thượng Hạng",
    nameJP: "海鮮定食",
    category: "combo",
    price: 159000,
    description: "Kaisendon hải sản + chawanmushi + súp miso trắng + dưa cải + yuzu soda",
    image: "https://images.unsplash.com/photo-1617196034096-fd8bf3d0e4e8?w=600&q=80",
    isNew: true,
  },
  {
    id: "combo-unaju",
    name: "Combo Lươn Nướng Cao Cấp",
    nameJP: "鰻定食",
    category: "combo",
    price: 145000,
    description: "Unaju lươn + chawanmushi trứng hấp + súp miso trắng + dưa cải sansai + trà xanh",
    image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=600&q=80",
  },

  // More Side Dishes
  {
    id: "chawanmushi",
    name: "Chawanmushi Trứng Hấp",
    nameJP: "茶碗蒸し",
    category: "side",
    price: 40000,
    description: "Trứng gà hấp cùng dashi kombu mềm mịn như tofu, tôm, nấm shiitake, mitsuba",
    image: "https://images.unsplash.com/photo-1576867757603-05b134ebc379?w=600&q=80",
    isPopular: true,
  },
  {
    id: "agedashi-tofu",
    name: "Agedashi Đậu Phụ Chiên",
    nameJP: "揚げ出し豆腐",
    category: "side",
    price: 38000,
    description: "Đậu phụ lụa chiên bột nhẹ, ngâm sốt dashi nóng, củ cải bào, gừng tươi, hành lá",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80",
  },
  {
    id: "takoyaki",
    name: "Takoyaki Bạch Tuộc",
    nameJP: "たこ焼き",
    category: "side",
    price: 55000,
    description: "6 viên bánh bạch tuộc Osaka truyền thống, sốt takoyaki, mayo Kewpie, bonito khô múa",
    image: "https://images.unsplash.com/photo-1535007813606-7f35d72e9b8f?w=600&q=80",
    isPopular: true,
  },
  {
    id: "onigiri",
    name: "Onigiri Cơm Nắm",
    nameJP: "おにぎり",
    category: "side",
    price: 25000,
    description: "Cơm Nhật nắm hình tam giác gói rong biển nori, nhân cá hồi hoặc cá ngừ mayo",
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c8?w=600&q=80",
  },
  {
    id: "wakame-salad",
    name: "Salad Rong Biển",
    nameJP: "わかめサラダ",
    category: "side",
    price: 32000,
    description: "Rong biển wakame nhập khẩu, mè rang thơm, sốt goma sesame chua ngọt đặc trưng",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
  },

  // Desserts
  {
    id: "matcha-ice",
    name: "Kem Matcha Soft Serve",
    nameJP: "抹茶ソフト",
    category: "dessert",
    price: 40000,
    description: "Kem xoắn matcha Uji đặc biệt, cone waffle giòn, bột matcha phủ nhẹ trên đỉnh",
    image: "https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600&q=80",
    isNew: true,
  },
  {
    id: "dorayaki",
    name: "Dorayaki Nhân Đậu Đỏ",
    nameJP: "どら焼き",
    category: "dessert",
    price: 35000,
    description: "Bánh pancake Nhật mềm xốp kẹp nhân anko đậu đỏ ngọt nhẹ, thơm mùi mật ong",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80",
    isPopular: true,
  },
  {
    id: "mochi-ice",
    name: "Mochi Kem 3 Viên",
    nameJP: "アイス大福",
    category: "dessert",
    price: 48000,
    description: "3 viên mochi bọc kem: matcha, vị dâu, vanilla — vỏ nếp mềm dẻo bọc kem lạnh tan chảy",
    image: "https://images.unsplash.com/photo-1582716401301-b2407dc7563d?w=600&q=80",
    isPopular: true,
  },];

export const formatPrice = (price: number): string => {
  return price.toLocaleString("vi-VN") + "đ";
};
