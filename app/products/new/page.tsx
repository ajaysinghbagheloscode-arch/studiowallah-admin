"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { MultiFileUpload } from "@/components/ui/multi-file-upload"
import { apiClient } from "@/utils/FetchNodeServices"
import toast from 'react-hot-toast'

export default function NewProductPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("details")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    images: [null] as (File | null)[],
  })
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [subCategories, setSubCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedcategoryid, setSelectedCategoryId] = useState<string>("")
  const [selectedsubcategoryid, setSelectedSubCategoryId] = useState<string>("")

  const [variant, setVariant] = useState({
    title:"",
    description: "",
    price: "",
    color: "",
    images: [null] as (File | null)[],
    stock: "",
    descriptionsecond: "",
    isGift: false,
  })

  const fetchCategory = async () => {
    try {
      const response = await apiClient("GET", "/api/category", null, false)
      setCategories(response.data)
    } catch (error: any) {
      console.error(error.message);
    }
  }

  useEffect(() => {
    fetchCategory();
  }, [])

  useEffect(() => {
    if (selectedcategoryid) {
      fetchSubcategoriesByCategoryId(selectedcategoryid);
    }
  }, [selectedcategoryid]);

  const fetchSubcategoriesByCategoryId = async (categoryId: string) => {
    try {
      const response = await apiClient("GET", `/api/subcategory/${categoryId}`, null, false);
      setSubCategories(response.data);
    } catch (error: any) {
      console.error("Subcategory fetch error:", error.message);
      toast.error("No subcategory !!")
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleVariantChange = (field: string, value: any) => {
    setVariant(prev => ({ ...prev, [field]: value }))
  }

  const handleImagesChange = (files: (File | null)[]) => {
    setFormData((prev) => ({ ...prev, images: files }))
  }

  const handleVariantImagesChange = (files: (File | null)[]) => {
    setVariant(prev => ({ ...prev, images: files }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const formDataToSend = new FormData()
    formDataToSend.append("title", formData.title);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("categoryId", selectedcategoryid);
    formDataToSend.append("subCategoryId", selectedsubcategoryid);

    // Append product images
    formData.images.forEach((image) => {
      if (image) {
        formDataToSend.append(`images`, image)
      }
    })

    // Append variant data
    formDataToSend.append('titlev', variant.title);
    formDataToSend.append('vDescription', variant.description);
    formDataToSend.append('descriptionsecond', variant.descriptionsecond);
    formDataToSend.append('price', variant.price);
    formDataToSend.append('color', variant.color);
    formDataToSend.append('stock', variant.stock);
    formDataToSend.append('isGift', variant.isGift.toString());


    // Append variant images
    variant.images.forEach((image) => {
      if (image) {
        formDataToSend.append(`variantImages`, image)
      }
    })

    try {
      const response = await apiClient("POST", "/api/product", formDataToSend, true);
      if (response.ok) {
        toast.success("Product created successfully")
      }
      router.back(); // Go back after successful creation
    } catch (error: any) {
      toast.error("Failed to create product. Please try again.")
      console.error("Error creating product:", error.message);
    } finally {
      setIsLoading(false)
    }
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
            <h2 className="text-2xl font-bold tracking-tight">Add New Product</h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="details" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="details">Product Details</TabsTrigger>
            <TabsTrigger value="images">Images</TabsTrigger>
            <TabsTrigger value="variant">Variant</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Enter the basic details for the new product</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Product Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Enter product title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Enter product description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">Category</Label>
                    <Select
                      value={selectedcategoryid}
                      onValueChange={setSelectedCategoryId}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category._id} value={category._id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subCategoryId">Subcategory</Label>
                    <Select
                      value={selectedsubcategoryid}
                      onValueChange={setSelectedSubCategoryId}
                      disabled={subCategories?.length == 0}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a subcategory" />
                      </SelectTrigger>
                      <SelectContent>
                        {subCategories.map((subCategory) => (
                          <SelectItem key={subCategory._id} value={subCategory._id}>
                            {subCategory.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="button" onClick={() => setActiveTab("images")}>
                  Next: Images
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="images" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
                <CardDescription>Upload images for the product</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiFileUpload values={formData.images} onChange={handleImagesChange} />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("details")}>
                  Back
                </Button>
                <Button type="button" onClick={() => setActiveTab("variant")}>
                  Next: Variant
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="variant" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Product Variant</CardTitle>
                <CardDescription>Add variant details for the product</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="variant-title">Title <span>(Optional)</span></Label>
                      <Input
                        id="variant-title"
                        placeholder="e.g., Black, 128GB"
                        value={variant.title}
                        onChange={(e) => handleVariantChange("title", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="variant-description">Description</Label>
                      <Input
                        id="variant-description"
                        placeholder="e.g., Black, 128GB"
                        value={variant.description}
                        onChange={(e) => handleVariantChange("description", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="variant-color">Color</Label>
                      <Input
                        id="variant-color"
                        placeholder="e.g., black, red, blue"
                        value={variant.color}
                        onChange={(e) => handleVariantChange("color", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="variant-price">Price</Label>
                      <Input
                        id="variant-price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Enter price"
                        value={variant.price}
                        onChange={(e) => handleVariantChange("price", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="variant-stock">Stock</Label>
                      <Input
                        id="variant-stock"
                        type="number"
                        min="0"
                        placeholder="Enter stock quantity"
                        value={variant.stock}
                        onChange={(e) => handleVariantChange("stock", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="variant-descriptionsecond">Description second</Label>
                    <Input
                      id="variant-descriptionsecond"
                      placeholder="e.g., Designed to impress every day, A perfect gift for your loved ones, Made with care and quality"
                      value={variant.descriptionsecond}
                      onChange={(e) => handleVariantChange("descriptionsecond", e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="variant-isGift"
                      checked={variant.isGift}
                      onCheckedChange={(checked) => handleVariantChange("isGift", checked)}
                    />
                    <Label htmlFor="variant-isGift">Available as gift</Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Variant Images</Label>
                    <MultiFileUpload
                      values={variant.images}
                      onChange={handleVariantImagesChange}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("images")}>
                  Back
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating..." : "Create Product"}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  )
}