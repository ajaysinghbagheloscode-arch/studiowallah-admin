"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Eye, Filter, Star, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { apiClient } from "@/utils/FetchNodeServices"

export default function ReviewsPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [ratingFilter, setRatingFilter] = useState<number[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [filteredReviews, setFilteredReviews] = useState<any[]>([])

  const fetchReviews = async () => {
    const response = await apiClient("GET", `/api/review`)
    if (response.ok) {
      setReviews(response.data)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [])

  useEffect(() => {
    let updated = [...reviews]

    // Search filter
    if (searchTerm) {
      updated = updated.filter((review) =>
        review.product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.comment.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Rating filter
    if (ratingFilter.length > 0) {
      updated = updated.filter((review) => ratingFilter.includes(review.rating))
    }

    setFilteredReviews(updated)
  }, [searchTerm, ratingFilter, reviews])

  const handleDeleteReview = async (id: string) => {
    try {
      const res = await apiClient("GET", `/api/review/${id}`)
      if (res.ok) {
        alert("Review has been successfully deleted!")
        fetchReviews()
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Reviews</h2>
      </div>
      <div className="flex items-center justify-between py-4">
        <Input
          placeholder="Search reviews..."
          className="max-w-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filter by Rating
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuLabel>Filter by Rating</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {[5, 4, 3, 2, 1].map((rating) => (
              <DropdownMenuCheckboxItem
                key={rating}
                checked={ratingFilter.includes(rating)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setRatingFilter([...ratingFilter, rating])
                  } else {
                    setRatingFilter(ratingFilter.filter((r) => r !== rating))
                  }
                }}
              >
                {rating} {rating === 1 ? "Star" : "Stars"}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Product</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Review</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReviews?.map((review: any) => (
              <TableRow key={review?._id}>
                <TableCell>
                  <Image
                    src={review?.product?.images?.[0] || "/placeholder.svg"}
                    alt={review.product?.images?.[0]}
                    width={50}
                    height={50}
                    className="rounded-md object-cover"
                  />
                </TableCell>
                <TableCell className="font-medium">{review?.product?.title}</TableCell>
                <TableCell>{review?.user?.name}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? "fill-primary text-primary" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                </TableCell>
                <TableCell className="max-w-xs truncate">{review?.comment}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => router.push(`/products/${review?.product?._id}`)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteReview(review?._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
