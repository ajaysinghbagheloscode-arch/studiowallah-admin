"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

// Mock coupon data
const mockCoupons = [
  {
    id: "coupon1",
    code: "SUMMER25",
    discount: 25,
    discountType: "percentage",
    minPurchase: 100,
    maxDiscount: 50,
    validFrom: new Date("2023-06-01"),
    validTo: new Date("2023-08-31"),
    isActive: true,
    usageLimit: 1000,
    usageCount: 342,
    description: "Summer sale discount",
  },
  {
    id: "coupon2",
    code: "WELCOME10",
    discount: 10,
    discountType: "percentage",
    minPurchase: 50,
    maxDiscount: 20,
    validFrom: new Date("2023-01-01"),
    validTo: new Date("2023-12-31"),
    isActive: true,
    usageLimit: 500,
    usageCount: 215,
    description: "New customer welcome discount",
  },
]

export default function EditCouponPage({ params }: { params: { couponId: string } }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage",
    discount: "",
    minPurchase: "",
    maxDiscount: "",
    validFrom: new Date(),
    validTo: new Date(),
    isActive: true,
    usageLimit: "",
    description: "",
    usageCount: 0,
  })

  useEffect(() => {
    // In a real app, this would be an API call to get coupon details
    const coupon = mockCoupons.find((c) => c.id === params.couponId)

    if (coupon) {
      setFormData({
        code: coupon.code,
        discountType: coupon.discountType,
        discount: coupon.discount.toString(),
        minPurchase: coupon.minPurchase.toString(),
        maxDiscount: coupon.maxDiscount.toString(),
        validFrom: coupon.validFrom,
        validTo: coupon.validTo,
        isActive: coupon.isActive,
        usageLimit: coupon.usageLimit.toString(),
        description: coupon.description,
        usageCount: coupon.usageCount,
      })
    } else {
      // Coupon not found, redirect to coupons list
      router.push("/coupons")
    }

    setIsLoading(false)
  }, [params.couponId, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }))
  }

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setFormData((prev) => ({ ...prev, [name]: date }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // In a real app, this would send data to your API
    setTimeout(() => {
      setIsLoading(false)
      alert("Coupon updated successfully!")
      router.push("/coupons")
    }, 1000)
  }

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <h2 className="ml-2 text-2xl font-bold tracking-tight">Loading coupon...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            <h2 className="text-2xl font-bold tracking-tight">Edit Coupon</h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Coupon Information</CardTitle>
            <CardDescription>Edit your discount coupon</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Coupon Code</Label>
              <Input
                id="code"
                name="code"
                placeholder="e.g., SUMMER25"
                value={formData.code}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Discount Type</Label>
              <RadioGroup
                value={formData.discountType}
                onValueChange={(value) => handleSelectChange("discountType", value)}
                className="flex flex-col space-y-1"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="percentage" id="percentage" />
                  <Label htmlFor="percentage">Percentage discount</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="fixed" />
                  <Label htmlFor="fixed">Fixed amount discount</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="discount">
                  {formData.discountType === "percentage" ? "Discount Percentage" : "Discount Amount"}
                </Label>
                <div className="relative">
                  {formData.discountType === "percentage" ? (
                    <Input
                      id="discount"
                      name="discount"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="e.g., 25"
                      value={formData.discount}
                      onChange={handleChange}
                      className="pr-8"
                      required
                    />
                  ) : (
                    <Input
                      id="discount"
                      name="discount"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g., 10.00"
                      value={formData.discount}
                      onChange={handleChange}
                      className="pl-6"
                      required
                    />
                  )}
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    {formData.discountType === "percentage" ? "%" : ""}
                  </div>
                  {formData.discountType === "fixed" && (
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">$</div>
                  )}
                </div>
              </div>

              {formData.discountType === "percentage" && (
                <div className="space-y-2">
                  <Label htmlFor="maxDiscount">Maximum Discount Amount</Label>
                  <div className="relative">
                    <Input
                      id="maxDiscount"
                      name="maxDiscount"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g., 50.00"
                      value={formData.maxDiscount}
                      onChange={handleChange}
                      className="pl-6"
                    />
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">$</div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="minPurchase">Minimum Purchase Amount</Label>
              <div className="relative">
                <Input
                  id="minPurchase"
                  name="minPurchase"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 50.00"
                  value={formData.minPurchase}
                  onChange={handleChange}
                  className="pl-6"
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">$</div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(formData.validFrom, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.validFrom}
                      onSelect={(date) => handleDateChange("validFrom", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Valid To</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(formData.validTo, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.validTo}
                      onSelect={(date) => handleDateChange("validTo", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input
                  id="usageLimit"
                  name="usageLimit"
                  type="number"
                  min={formData.usageCount}
                  placeholder="e.g., 100"
                  value={formData.usageLimit}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-muted-foreground">Current usage: {formData.usageCount}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => handleSwitchChange("isActive", checked)}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
