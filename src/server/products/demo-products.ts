import "server-only";

export type DemoProduct = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  features: readonly string[];
};

export const demoProducts: readonly DemoProduct[] = [
  {
    slug: "gia-do-gap-gon",
    name: "Giá đỡ gấp gọn",
    summary: "Gấp phẳng khi cất, chỉnh góc nghiêng khi sử dụng.",
    description:
      "Giá đỡ để bàn màu đen than, phù hợp để gọi video hoặc xem công thức khi nấu ăn. Hai khớp gập giúp bạn chỉnh góc nhìn và xếp gọn vào túi.",
    price: 149_000,
    image: "/images/products/gia-do-gap-gon.png",
    imageAlt: "Điện thoại đặt trên giá đỡ gấp gọn màu đen than",
    features: [
      "Hai khớp gập để điều chỉnh góc nhìn",
      "Đệm silicon giữ điện thoại ổn định",
      "Đặt điện thoại theo chiều dọc hoặc chiều ngang",
    ],
  },
  {
    slug: "gia-do-nhom-nang-cao",
    name: "Giá đỡ nhôm nâng cao",
    summary: "Chân đế tròn chắc chắn, thay đổi độ cao theo góc nhìn.",
    description:
      "Giá đỡ nhôm màu bạc cho bàn làm việc. Trụ điều chỉnh độ cao và khay nghiêng giúp đặt màn hình lên cao khi gọi video hoặc dùng điện thoại cạnh máy tính.",
    price: 239_000,
    image: "/images/products/gia-do-nhom-nang-cao.png",
    imageAlt: "Điện thoại nằm ngang trên giá đỡ nhôm bạc có chân đế tròn",
    features: [
      "Trụ nhôm điều chỉnh độ cao",
      "Khay giữ có thể chỉnh góc nghiêng",
      "Chân đế tròn có đệm chống trượt",
    ],
  },
];

export function findDemoProduct(slug: string) {
  return demoProducts.find((product) => product.slug === slug);
}
