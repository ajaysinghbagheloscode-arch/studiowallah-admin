"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Edit, Copy } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { apiClient } from "@/utils/FetchNodeServices"

export default function CouponsPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [coupons, setCoupons] = useState<any[]>([])
  const [couponToDelete, setCouponToDelete] = useState<string | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const fetchCoupons = async () => {
    try {
      const response = await apiClient("GET", "/api/coupons")
      if (response.ok) {
        const couponsArray = Object.values(response).filter((item: any) => typeof item === "object" && item.code)
        setCoupons(couponsArray)
      }
    } catch (error: any) {
      console.error(error.message)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date))
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard
      .writeText(code)
      .then(() => alert(`Coupon code ${code} copied to clipboard!`))
      .catch((err) => console.error("Failed to copy code: ", err))
  }

  const handleCopyCodeSerial = (code: string) => {
    navigator.clipboard
      .writeText(code)
      .then(() => alert(`Serial No ${code} copied to clipboard!`))
      .catch((err) => console.error("Failed to copy code: ", err))
  }

  const handleDeleteCoupon = (id: string) => {
    setCouponToDelete(id)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (couponToDelete) {
      try {
        const response = await apiClient("DELETE", `/api/coupons/${couponToDelete}`, {})
        if (response.ok) {
          fetchCoupons()
        }
      } catch (error: any) {
        console.error(error.message)
      } finally {
        setIsDeleteDialogOpen(false)
      }

    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Coupons</h2>
        <Link href="/coupons/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Coupon
          </Button>
        </Link>
      </div>

      <div className="flex items-center py-4">
        <Input
          placeholder="Search coupons..."
          className="max-w-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Serial No.</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min Purchase</TableHead>
              <TableHead>Valid Period</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCoupons.length > 0 ? (
              filteredCoupons.map((coupon) => (
                <TableRow key={coupon._id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {coupon.code}
                      <Button variant="ghost" size="icon" onClick={() => handleCopyCode(coupon.code)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {coupon?._id}
                      <Button variant="ghost" size="icon" onClick={() => handleCopyCodeSerial(coupon?._id)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    {coupon.discountType === "percentage"
                      ? `${coupon.discountValue}% (Max $${coupon.maxDiscountAmount})`
                      : `₹${coupon.discountValue.toFixed(2)}`}
                  </TableCell>
                  <TableCell>₹{coupon.minimumPurchase.toFixed(2)}</TableCell>
                  <TableCell>
                    {formatDate(coupon.validFrom)} - {formatDate(coupon.validTo)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={coupon.isActive ? "default" : "secondary"}>
                      {coupon.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {coupon.currentUsage} / {coupon.usageLimit}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => router.push(`/coupons/${coupon._id}/edit`)}>
                          Edit coupon
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleCopyCode(coupon.code)}>
                          Copy code
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDeleteCoupon(coupon._id)}
                        >
                          Delete coupon
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6">
                  No coupons found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the coupon.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
