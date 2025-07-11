"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, Edit, Star, Trash2, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { reviews, users } from "@/lib/data"
import { apiClient } from "@/utils/FetchNodeServices"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"

interface Product {
  _id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string;
  category?: { name: string, _id: string };
  subCategory?: { name: string, _id: string };
  images: string[];
  stock: number;
}

export default function ProductPage({ params }: { params: { productId: string } }) {
  const router = useRouter()
  const { productId } = useParams();
  const [activeTab, setActiveTab] = useState("details")
  const [products, setProducts] = useState<Product | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isEditProductOpen, setIsEditProductOpen] = useState(false)
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")
  const [subCategories, setSubCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedsubcategoryid, setSelectedSubCategoryId] = useState<string>("")
  const [producttitle, setProductTitle] = useState('')
  const [productdescription, setProductDescription] = useState('')
  const [productStock, setProductStock] = useState('')
  const [productimages, setProductImages] = useState<File[]>([]);
  const [isproductupdatingmessage, setisProductUpdatingMessage] = useState(false)
  
  // Image management states
  const [isAddImagesDialogOpen, setIsAddImagesDialogOpen] = useState(false)
  const [isRemoveImagesDialogOpen, setIsRemoveImagesDialogOpen] = useState(false)
  const [newImages, setNewImages] = useState<File[]>([])
  const [selectedImageUrls, setSelectedImageUrls] = useState<string[]>([])
  const [isAddingImages, setIsAddingImages] = useState(false)
  const [isRemovingImages, setIsRemovingImages] = useState(false)

  const fetchProduct = async () => {
    try {
      const response = await apiClient("GET", `/api/Product/${productId}`, false);
      setProducts(response?.data)
      toast.success(response?.message)
    } catch (err: any) {
      toast.error(err.message)
      console.error(err.message)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Convert FileList to Array
    const selectedFiles = Array.from(files);
    setProductImages(selectedFiles);
  };

  const handleNewImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const selectedFiles = Array.from(files);
    if (selectedFiles.length > 10) {
      toast.error("Cannot upload more than 10 images at once");
      return;
    }
    setNewImages(selectedFiles);
  };

  const handleAddImages = async () => {
    if (newImages.length === 0) {
      toast.error("Please select images to add");
      return;
    }

    if (products && products.images.length + newImages.length > 10) {
      toast.error(`Cannot add ${newImages.length} images. Product already has ${products.images.length} images. Maximum limit is 10.`);
      return;
    }

    setIsAddingImages(true);
    try {
      const formData = new FormData();
      newImages.forEach((image) => {
        formData.append("images", image);
      });

      const response = await apiClient("PUT", `/api/product/${productId}/images/add`, formData, true);
      toast.success(response.message || "Images added successfully");
      fetchProduct();
      setIsAddImagesDialogOpen(false);
      setNewImages([]);
    } catch (error: any) {
      toast.error(error.message || "Failed to add images");
      console.error("Add images error:", error);
    } finally {
      setIsAddingImages(false);
    }
  };

  const handleRemoveImages = async () => {
    if (selectedImageUrls.length === 0) {
      toast.error("Please select images to remove");
      return;
    }

    setIsRemovingImages(true);
    try {
      const response = await apiClient("DELETE", `/api/product/${productId}/images/remove`, {
        imageUrls: selectedImageUrls
      }, true);
      toast.success(response.message || "Images removed successfully");
      fetchProduct();
      setIsRemoveImagesDialogOpen(false);
      setSelectedImageUrls([]);
    } catch (error: any) {
      toast.error(error.message || "Failed to remove images");
      console.error("Remove images error:", error);
    } finally {
      setIsRemovingImages(false);
    }
  };

  const handleImageSelection = (imageUrl: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedImageUrls([...selectedImageUrls, imageUrl]);
    } else {
      setSelectedImageUrls(selectedImageUrls.filter(url => url !== imageUrl));
    }
  };

  useEffect(() => {
    fetchProduct()
  }, [productId])

  const handleSelectedCategory = (value: string) => {
    setSelectedCategoryId(value)
    setSelectedSubCategoryId("")
    fetchSubcategoriesByCategoryId(value)
  }

  const handleDelete = async () => {
    if (!products?._id) return;
    toast.loading("Deleting product...")
    try {
      const res = await apiClient("DELETE", `/api/product/${products._id}`, null, true);
      toast.dismiss()
      toast.success(res.message || "Product deleted")
      router.push("/products");
    } catch (error: any) {
      toast.dismiss()
      toast.error("Failed to delete product")
      console.error("Delete failed:", error.message);
    }
  };

  if (!products) {
    return (
      <div className="flex-1 space-y-4 p-8">
        <h2 className="text-3xl font-bold tracking-tight">Product not found</h2>
        <Button variant="outline" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Go back
        </Button>
      </div>
    )
  }

  const productReviews = reviews.filter((review) => review.productId === products?._id)

  const averageRating =
    productReviews.length > 0
      ? productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length
      : 0

  const getUserName = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    return user ? `${user.firstName} ${user.lastName}` : "Unknown User"
  }

  const fetchSubcategoriesByCategoryId = async (categoryId: string) => {
    try {
      const response = await apiClient("GET", `/api/subcategory/${categoryId}`, null, false);
      setSubCategories(response.data);
    } catch (error: any) {
      console.error("Subcategory fetch error:", error.message);
      toast.error("No subcategory !!")
    }
  };

  const fetchCategory = async () => {
    try {
      const response = await apiClient("GET", "/api/category", null, false)
      setCategories(response.data)
    } catch (error: any) {
      console.error(error.message);
    }
  }

  const handleEditProduct = () => {
    setProductTitle(products.title);
    setProductDescription(products.description);
    setProductStock(products.stock.toString());

    if (products.category?._id) {
      setSelectedCategoryId(products.category._id);
      fetchSubcategoriesByCategoryId(products.category._id);
    }

    if (products.subCategory?._id) {
      setSelectedSubCategoryId(products.subCategory._id);
    }

    fetchCategory();
    setIsEditProductOpen(true);
  };

  const handleChangeSubCategory = (value: string) => {
    setSelectedSubCategoryId(value)
  }

  const handleProductEditSubmit = async () => {
    setisProductUpdatingMessage(true)
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", producttitle);
      formDataToSend.append("description", productdescription);
      formDataToSend.append("category", selectedCategoryId);
      formDataToSend.append("stock", productStock);
      if (selectedsubcategoryid) {
        formDataToSend.append("subCategory", selectedsubcategoryid);
      }

      productimages.forEach((image) => {
        formDataToSend.append("images", image);
      });

      const res = await apiClient("PUT", `/api/product/${productId}`, formDataToSend, true);
      if (res.ok) {
        toast.success("Product Updated successfully !")
        fetchProduct()
      } else {
        console.error(res)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsEditProductOpen(false)
      setisProductUpdatingMessage(false)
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
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEditProduct()}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setIsDeleteDialogOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-muted-foreground">
            Are you sure you want to delete <strong>{products?.title}</strong>? This action cannot be undone.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setIsDeleteDialogOpen(false)
                handleDelete()
              }}
            >
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="details" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="images">Images ({products?.images.length || 0})</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({productReviews.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Title</h3>
                  <p className="font-semibold">{products?.title}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Description</h3>
                  <p>{products?.description}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Category</h3>
                  <p>{products?.category?.name || "Unknown"}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Subcategory</h3>
                  <p>{products?.subCategory?.name || "Unknown"}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Stock</h3>
                  <p>{products?.stock}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Total Reviews</h3>
                  <p>{productReviews.length}</p>
                </div>
                {averageRating > 0 && (
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Average Rating</h3>
                    <div className="flex items-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-5 w-5 ${i < Math.floor(averageRating) ? "fill-primary text-primary" : "text-muted-foreground"
                            }`}
                        />
                      ))}
                      <span className="ml-2">{averageRating.toFixed(1)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {products?.images.map((image, index) => (
                    <div key={index} className="relative aspect-square overflow-hidden rounded-md border">
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${products?.title} - Image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                  {products?.images.length === 0 && (
                    <div className="col-span-2 flex items-center justify-center h-40 border rounded-md">
                      <p className="text-muted-foreground">No images available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Manage Product Images</h3>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsAddImagesDialogOpen(true)}
                disabled={products?.images.length >= 10}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Images
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsRemoveImagesDialogOpen(true)}
                disabled={products?.images.length === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Remove Images
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Current Images ({products?.images.length || 0}/10)</CardTitle>
              <CardDescription>
                Maximum 10 images allowed per product
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products?.images.map((image, index) => (
                  <div key={index} className="relative aspect-square overflow-hidden rounded-md border">
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${products?.title} - Image ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
                {products?.images.length === 0 && (
                  <div className="col-span-full flex items-center justify-center h-40 border rounded-md">
                    <p className="text-muted-foreground">No images available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Reviews</CardTitle>
              {averageRating > 0 && (
                <CardDescription>
                  Average Rating: {averageRating.toFixed(1)} / 5
                  <div className="flex items-center mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < Math.floor(averageRating) ? "fill-primary text-primary" : "text-muted-foreground"
                          }`}
                      />
                    ))}
                  </div>
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {productReviews.map((review) => (
                  <div key={review.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{getUserName(review.userId)}</h3>
                        <div className="flex items-center mt-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < review.rating ? "fill-primary text-primary" : "text-muted-foreground"
                                }`}
                            />
                          ))}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="mt-2 text-sm">{review.text}</p>
                  </div>
                ))}
                {productReviews.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No reviews yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Product Dialog */}
      <Dialog open={isEditProductOpen} onOpenChange={setIsEditProductOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Product</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                placeholder="Enter Title"
                value={producttitle}
                onChange={(e) => setProductTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                placeholder="Description"
                value={productdescription}
                onChange={(e) => setProductDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Stock</Label>
              <Input
                type="number"
                placeholder="Enter stock quantity"
                value={productStock}
                onChange={(e) => setProductStock(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <Select
                value={selectedCategoryId}
                onValueChange={handleSelectedCategory}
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
                onValueChange={handleChangeSubCategory}
                disabled={subCategories?.length == 0}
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
            <div className="space-y-2">
              <Label htmlFor="productImages">Update Product Images</Label>
              <Input id="productImages" type="file" multiple onChange={handleFileChange} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditProductOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleProductEditSubmit}>
              {isproductupdatingmessage ? "Updating..." : "Update Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Images Dialog */}
      <Dialog open={isAddImagesDialogOpen} onOpenChange={setIsAddImagesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product Images</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Images: {products?.images.length || 0}/10</Label>
              <p className="text-sm text-muted-foreground">
                You can add up to {10 - (products?.images.length || 0)} more images
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="newImages">Select Images to Add</Label>
              <Input 
                id="newImages" 
                type="file" 
                multiple 
                accept="image/*"
                onChange={handleNewImagesChange}
              />
            </div>
            {newImages.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Images ({newImages.length})</Label>
                <div className="grid grid-cols-3 gap-2">
                  {newImages.map((file, index) => (
                    <div key={index} className="relative aspect-square overflow-hidden rounded-md border">
                      <Image
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddImagesDialogOpen(false);
              setNewImages([]);
            }}>
              Cancel
            </Button>
            <Button onClick={handleAddImages} disabled={isAddingImages || newImages.length === 0}>
              {isAddingImages ? "Adding..." : "Add Images"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Images Dialog */}
      <Dialog open={isRemoveImagesDialogOpen} onOpenChange={setIsRemoveImagesDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Remove Product Images</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select images to remove</Label>
              <p className="text-sm text-muted-foreground">
                Check the images you want to remove from this product
              </p>
            </div>
            {products?.images && products.images.length > 0 ? (
              <div className="grid grid-cols-3 gap-4 max-h-80 overflow-y-auto">
                {products.images.map((image, index) => (
                  <div key={index} className="relative">
                    <div className="relative aspect-square overflow-hidden rounded-md border">
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`Image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="absolute top-2 right-2">
                      <Checkbox
                        checked={selectedImageUrls.includes(image)}
                        onCheckedChange={(checked) => handleImageSelection(image, checked as boolean)}
                        className="bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No images to remove</p>
            )}
            {selectedImageUrls.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {selectedImageUrls.length} image(s) selected for removal
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsRemoveImagesDialogOpen(false);
              setSelectedImageUrls([]);
            }}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleRemoveImages} 
              disabled={isRemovingImages || selectedImageUrls.length === 0}
            >
              {isRemovingImages ? "Removing..." : `Remove ${selectedImageUrls.length} Image(s)`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}