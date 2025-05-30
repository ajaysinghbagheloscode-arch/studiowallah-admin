"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { Plus, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { products, categories, subCategories } from "@/lib/data"
import { apiClient } from "@/utils/FetchNodeServices"
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';

type Variant = {
  price: number
  stock: number
}

// Define the shape of category and subcategory objects
type Category = {
  _id: string
  name: string
}

type SubCategory = {
  _id: string
  name: string
}

// Define the main Product type
type Product = {
  _id: string
  title: string
  description: string
  images: string[]
  category?: Category
  subCategory?: SubCategory
  variants: Variant[]
}
export default function ProductsPage() {
  const searchParams = useSearchParams()
  const searchQuery = searchParams.get("search") || ""

  const [productsData, setProductsData] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState(searchQuery)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [page, setPage] = useState<number>(1)

  const handlePageChange = (e: any, value: number) => {
    setPage(value);
  };

  const fetchProducts = async () => {
    try {
      const res = await apiClient("GET", `/api/product?pagination=true&page=${page}&limit=${4}}`, null);
      if (res.ok) {
        const data = res?.data || []
        setTotalPages(res.totalPages)
        setProductsData(data)
        setFilteredProducts(data)
      }
    } catch (error) {
      console.error("Failed to fetch products", error)
    }
  }
  
   useEffect(() => {
    if (searchTerm.trim() === "") {
      fetchProducts();
    } else {
      handleSearch({ target: { value: searchTerm } } as any);
    }
  }, [page]);

  useEffect(() => {
    const filtered = productsData.filter(
      (product) =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredProducts(filtered)
  }, [searchTerm, productsData])
  // Update search term when URL parameter changes
  useEffect(() => {
    setSearchTerm(searchQuery)
  }, [searchQuery])


    const getLowestPrice = (product: Product): string => {
    if (product.variants.length === 0) return "N/A"
    const lowestPrice = Math.min(...product.variants.map((v) => v.price))
    return `₹ ${lowestPrice}`
  }

    const getTotalStock = (product: Product): number => {
    return product.variants.reduce((total, variant) => total + variant.stock, 0)
  }

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim() === "") {
      fetchProducts();
      return;
    }
    try {
      const response = await apiClient("GET", `/api/product/search?query=${e.target.value}&pagination=true&page=${page}&limit=5`);
      setProductsData(response.data);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error("Search Error:", error);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Products</h2>
        <Link href="/products/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>
      <div className="flex items-center py-4">
        <Input
          placeholder="Search products..."
          className="max-w-sm"
          value={searchTerm}
          onChange={(e) => handleSearch(e)}
        />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Subcategory</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Variants</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product._id}>
                <TableCell>
                  <Image
                    src={product.images[0] || "/placeholder.svg"}
                    alt={product.title}
                    width={50}
                    height={50}
                    className="rounded-md object-cover"
                  />
                </TableCell>
                <TableCell className="font-medium">{product.title}</TableCell>
                <TableCell>{product?.category?.name}</TableCell>
                <TableCell>{product.subCategory?.name}</TableCell>
                <TableCell>{getLowestPrice(product)}</TableCell>
                <TableCell>{getTotalStock(product)}</TableCell>
                <TableCell>{product.variants.length}</TableCell>
                <TableCell className="text-right place-items-center">
                  <Link href={`/products/${product._id}`} className="flex "><Edit className="h-4 w-4" /></Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-end">
        <Stack spacing={2}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            variant="outlined"
            shape="rounded"
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#fff',
                borderColor: '#666',
              },
              '& .Mui-selected': {
                backgroundColor: '#1976d2',
                color: '#fff',
                borderColor: '#1976d2',
              },
              '& .MuiPaginationItem-root:hover': {
                backgroundColor: '#333',
              },
            }}
          />
        </Stack>
      </div>
    </div>
  )
}
