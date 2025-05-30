// User data
export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  wishListId?: string
  addressIds: string[]
}

export const users: User[] = [
  {
    id: "user1",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "123-456-7890",
    role: "customer",
    wishListId: "wishlist1",
    addressIds: ["address1"],
  },
  {
    id: "user2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    phone: "234-567-8901",
    role: "customer",
    wishListId: "wishlist2",
    addressIds: ["address2"],
  },
  {
    id: "user3",
    firstName: "Robert",
    lastName: "Johnson",
    email: "robert.j@example.com",
    phone: "345-678-9012",
    role: "customer",
    wishListId: "wishlist3",
    addressIds: ["address3"],
  },
  {
    id: "user4",
    firstName: "Emily",
    lastName: "Williams",
    email: "emily.w@example.com",
    phone: "456-789-0123",
    role: "admin",
    addressIds: ["address4"],
  },
  {
    id: "user5",
    firstName: "Michael",
    lastName: "Brown",
    email: "michael.b@example.com",
    phone: "567-890-1234",
    role: "customer",
    wishListId: "wishlist4",
    addressIds: ["address5"],
  },
]

// Address data
export interface Address {
  id: string
  street: string
  pincode: number
  city: string
  state: string
  country: string
}

export const addresses: Address[] = [
  {
    id: "address1",
    street: "123 Main St",
    pincode: 10001,
    city: "New York",
    state: "NY",
    country: "USA",
  },
  {
    id: "address2",
    street: "456 Elm St",
    pincode: 90001,
    city: "Los Angeles",
    state: "CA",
    country: "USA",
  },
  {
    id: "address3",
    street: "789 Oak St",
    pincode: 60601,
    city: "Chicago",
    state: "IL",
    country: "USA",
  },
  {
    id: "address4",
    street: "101 Pine St",
    pincode: 94101,
    city: "San Francisco",
    state: "CA",
    country: "USA",
  },
  {
    id: "address5",
    street: "202 Maple St",
    pincode: 33101,
    city: "Miami",
    state: "FL",
    country: "USA",
  },
]

// Product variant data
export interface Variant {
  id: string
  description: string
  price: number
  color: string
  images: string[]
  stock: number
  isGift: boolean
}

// Product data
export interface Product {
  id: string
  title: string
  description: string
  images: string[]
  variants: Variant[]
  reviewIds: string[]
  categoryId: string
  subCategoryId: string
}

export const products: Product[] = [
  {
    id: "product1",
    title: "Premium Wireless Headphones",
    description: "High-quality wireless headphones with noise cancellation",
    images: ["/placeholder.svg", "/placeholder.svg"],
    variants: [
      {
        id: "variant1",
        description: "Black Edition",
        price: 199.99,
        color: "black",
        images: ["/placeholder.svg"],
        stock: 50,
        isGift: false,
      },
      {
        id: "variant2",
        description: "White Edition",
        price: 199.99,
        color: "white",
        images: ["/placeholder.svg"],
        stock: 30,
        isGift: false,
      },
    ],
    reviewIds: ["review1", "review2"],
    categoryId: "category1",
    subCategoryId: "subcategory1",
  },
  {
    id: "product2",
    title: "Smartphone Pro Max",
    description: "Latest smartphone with advanced camera and long battery life",
    images: ["/placeholder.svg", "/placeholder.svg"],
    variants: [
      {
        id: "variant3",
        description: "128GB Storage",
        price: 999.99,
        color: "black",
        images: ["/placeholder.svg"],
        stock: 100,
        isGift: false,
      },
      {
        id: "variant4",
        description: "256GB Storage",
        price: 1099.99,
        color: "silver",
        images: ["/placeholder.svg"],
        stock: 75,
        isGift: false,
      },
    ],
    reviewIds: ["review3"],
    categoryId: "category2",
    subCategoryId: "subcategory2",
  },
  {
    id: "product3",
    title: "Ultra HD Smart TV",
    description: "4K Ultra HD Smart TV with HDR and built-in streaming apps",
    images: ["/placeholder.svg"],
    variants: [
      {
        id: "variant5",
        description: "55-inch",
        price: 699.99,
        color: "black",
        images: ["/placeholder.svg"],
        stock: 25,
        isGift: false,
      },
      {
        id: "variant6",
        description: "65-inch",
        price: 999.99,
        color: "black",
        images: ["/placeholder.svg"],
        stock: 15,
        isGift: false,
      },
    ],
    reviewIds: ["review4", "review5"],
    categoryId: "category2",
    subCategoryId: "subcategory3",
  },
  {
    id: "product4",
    title: "Ergonomic Office Chair",
    description: "Comfortable ergonomic office chair with lumbar support",
    images: ["/placeholder.svg", "/placeholder.svg"],
    variants: [
      {
        id: "variant7",
        description: "Black Mesh",
        price: 249.99,
        color: "black",
        images: ["/placeholder.svg"],
        stock: 40,
        isGift: false,
      },
      {
        id: "variant8",
        description: "Gray Fabric",
        price: 249.99,
        color: "gray",
        images: ["/placeholder.svg"],
        stock: 35,
        isGift: false,
      },
    ],
    reviewIds: [],
    categoryId: "category3",
    subCategoryId: "subcategory4",
  },
  {
    id: "product5",
    title: "Premium Coffee Maker",
    description: "Programmable coffee maker with thermal carafe",
    images: ["/placeholder.svg"],
    variants: [
      {
        id: "variant9",
        description: "Stainless Steel",
        price: 129.99,
        color: "silver",
        images: ["/placeholder.svg"],
        stock: 60,
        isGift: true,
      },
    ],
    reviewIds: ["review6"],
    categoryId: "category4",
    subCategoryId: "subcategory5",
  },
]

// Review data
export interface Review {
  id: string
  userId: string
  productId: string
  text: string
  rating: number
}

export const reviews: Review[] = [
  {
    id: "review1",
    userId: "user1",
    productId: "product1",
    text: "Great sound quality and comfortable to wear for long periods.",
    rating: 5,
  },
  {
    id: "review2",
    userId: "user2",
    productId: "product1",
    text: "Noise cancellation works well but battery life could be better.",
    rating: 4,
  },
  {
    id: "review3",
    userId: "user3",
    productId: "product2",
    text: "Amazing camera and fast performance. Worth the price!",
    rating: 5,
  },
  {
    id: "review4",
    userId: "user1",
    productId: "product3",
    text: "Picture quality is excellent and the smart features work great.",
    rating: 5,
  },
  {
    id: "review5",
    userId: "user5",
    productId: "product3",
    text: "Good TV but the remote is a bit difficult to use.",
    rating: 3,
  },
  {
    id: "review6",
    userId: "user2",
    productId: "product5",
    text: "Makes delicious coffee and keeps it hot for hours.",
    rating: 4,
  },
]

// Category data
export interface Category {
  id: string
  name: string
  description: string
  images: string
  subCategoryIds: string[]
}

export const categories: Category[] = [
  {
    id: "category1",
    name: "Audio",
    description: "Headphones, speakers, and audio accessories",
    images: "/placeholder.svg",
    subCategoryIds: ["subcategory1"],
  },
  {
    id: "category2",
    name: "Electronics",
    description: "Smartphones, TVs, and other electronic devices",
    images: "/placeholder.svg",
    subCategoryIds: ["subcategory2", "subcategory3"],
  },
  {
    id: "category3",
    name: "Furniture",
    description: "Office and home furniture",
    images: "/placeholder.svg",
    subCategoryIds: ["subcategory4"],
  },
  {
    id: "category4",
    name: "Kitchen",
    description: "Kitchen appliances and accessories",
    images: "/placeholder.svg",
    subCategoryIds: ["subcategory5"],
  },
]

// SubCategory data
export interface SubCategory {
  id: string
  name: string
  description: string
  images: string
  productIds: string[]
}

export const subCategories: SubCategory[] = [
  {
    id: "subcategory1",
    name: "Headphones",
    description: "Over-ear, in-ear, and wireless headphones",
    images: "/placeholder.svg",
    productIds: ["product1"],
  },
  {
    id: "subcategory2",
    name: "Smartphones",
    description: "Latest smartphones from top brands",
    images: "/placeholder.svg",
    productIds: ["product2"],
  },
  {
    id: "subcategory3",
    name: "Televisions",
    description: "Smart TVs, 4K TVs, and OLED TVs",
    images: "/placeholder.svg",
    productIds: ["product3"],
  },
  {
    id: "subcategory4",
    name: "Office Furniture",
    description: "Desks, chairs, and office accessories",
    images: "/placeholder.svg",
    productIds: ["product4"],
  },
  {
    id: "subcategory5",
    name: "Coffee Makers",
    description: "Drip coffee makers, espresso machines, and French presses",
    images: "/placeholder.svg",
    productIds: ["product5"],
  },
]

// WishList data
export interface WishList {
  id: string
  userId: string
  productIds: string[]
}

export const wishLists: WishList[] = [
  {
    id: "wishlist1",
    userId: "user1",
    productIds: ["product1", "product3"],
  },
  {
    id: "wishlist2",
    userId: "user2",
    productIds: ["product2", "product5"],
  },
  {
    id: "wishlist3",
    userId: "user3",
    productIds: ["product4"],
  },
  {
    id: "wishlist4",
    userId: "user5",
    productIds: ["product1", "product2", "product3"],
  },
]

// Cart data
export interface Cart {
  id: string
  userId: string
  products: { productId: string; variantId: string; quantity: number }[]
}

export const carts: Cart[] = [
  {
    id: "cart1",
    userId: "user1",
    products: [
      { productId: "product1", variantId: "variant1", quantity: 1 },
      { productId: "product3", variantId: "variant5", quantity: 1 },
    ],
  },
  {
    id: "cart2",
    userId: "user2",
    products: [{ productId: "product2", variantId: "variant3", quantity: 1 }],
  },
  {
    id: "cart3",
    userId: "user3",
    products: [{ productId: "product4", variantId: "variant7", quantity: 2 }],
  },
]

// Order data
export interface Order {
  id: string
  userId: string
  products: { productId: string; variantId: string; quantity: number; price: number }[]
  deliveryAddressId: string
  totalAmount: number
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  paymentStatus: "pending" | "paid" | "failed" | "refunded"
  razorpayOrderId: string
  createdAt: Date
}

export const orders: Order[] = [
  {
    id: "order1",
    userId: "user1",
    products: [
      { productId: "product1", variantId: "variant1", quantity: 1, price: 199.99 },
      { productId: "product3", variantId: "variant5", quantity: 1, price: 699.99 },
    ],
    deliveryAddressId: "address1",
    totalAmount: 899.98,
    status: "delivered",
    paymentStatus: "paid",
    razorpayOrderId: "rzp_order1",
    createdAt: new Date("2023-05-15"),
  },
  {
    id: "order2",
    userId: "user2",
    products: [{ productId: "product2", variantId: "variant3", quantity: 1, price: 999.99 }],
    deliveryAddressId: "address2",
    totalAmount: 999.99,
    status: "shipped",
    paymentStatus: "paid",
    razorpayOrderId: "rzp_order2",
    createdAt: new Date("2023-06-20"),
  },
  {
    id: "order3",
    userId: "user3",
    products: [{ productId: "product4", variantId: "variant7", quantity: 2, price: 499.98 }],
    deliveryAddressId: "address3",
    totalAmount: 499.98,
    status: "processing",
    paymentStatus: "paid",
    razorpayOrderId: "rzp_order3",
    createdAt: new Date("2023-07-05"),
  },
  {
    id: "order4",
    userId: "user5",
    products: [{ productId: "product5", variantId: "variant9", quantity: 1, price: 129.99 }],
    deliveryAddressId: "address5",
    totalAmount: 129.99,
    status: "pending",
    paymentStatus: "pending",
    razorpayOrderId: "rzp_order4",
    createdAt: new Date("2023-07-10"),
  },
  {
    id: "order5",
    userId: "user1",
    products: [
      { productId: "product2", variantId: "variant4", quantity: 1, price: 1099.99 },
      { productId: "product5", variantId: "variant9", quantity: 1, price: 129.99 },
    ],
    deliveryAddressId: "address1",
    totalAmount: 1229.98,
    status: "cancelled",
    paymentStatus: "refunded",
    razorpayOrderId: "rzp_order5",
    createdAt: new Date("2023-06-30"),
  },
]
