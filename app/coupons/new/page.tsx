"use client"

import type React from "react"

import { useState } from "react"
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
import { apiClient } from "@/utils/FetchNodeServices"

export default function NewCouponPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage",
    discount: "",
    minPurchase: "",
    maxDiscount: "",
    validFrom: new Date(),
    validTo: new Date(new Date().setMonth(new Date().getMonth() + 1)),
    isActive: true,
    usageLimit: "",
    description: "",
  })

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
  
    const payload = {
      code: formData.code.toUpperCase().trim(),
      discountType: formData.discountType,
      discountValue: Number(formData.discount),
      minimumPurchase: Number(formData.minPurchase),
      maxDiscountAmount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
      validFrom: new Date(formData.validFrom),
      validTo: new Date(formData.validTo),
      isActive: formData.isActive,
      usageLimit: Number(formData.usageLimit),
      description: formData.description || ""
    };
  
    try {
      const response = await apiClient("POST", "/api/coupons", payload);
      if (response.ok) {
        alert("Coupon created successfully!");
        router.push("/coupons")
      } else {
        alert("Error: " + response.error);
      }
    } catch (error: any) {
      console.error("Submission error:", error.message);
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            <h2 className="text-2xl font-bold tracking-tight">Add New Coupon</h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Coupon Information</CardTitle>
            <CardDescription>Create a new discount coupon for your customers</CardDescription>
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
              <p className="text-sm text-muted-foreground">
                Enter a unique code for this coupon. Customers will use this code at checkout.
              </p>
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
                  <p className="text-xs text-muted-foreground">Optional. Leave empty for no maximum.</p>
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
              <p className="text-xs text-muted-foreground">
                Optional. Minimum order amount required to use this coupon.
              </p>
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

            <div className="space-y-2">
              <Label htmlFor="usageLimit">Usage Limit</Label>
              <Input
                id="usageLimit"
                name="usageLimit"
                type="number"
                min="1"
                placeholder="e.g., 100"
                value={formData.usageLimit}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-muted-foreground">Maximum number of times this coupon can be used.</p>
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
              {isLoading ? "Creating..." : "Create Coupon"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
