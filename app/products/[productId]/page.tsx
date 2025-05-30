"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, Edit, Star, Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { reviews, users, categories, subCategories } from "@/lib/data"
import { apiClient } from "@/utils/FetchNodeServices"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { set } from "date-fns"


interface ProductVariant {
  _id: string;
  description: string;
  color: string;
  price: number;
  stock: number;
  isGift: boolean;
  images: string[];
}

interface Product {
  _id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string;
  category?: { name: string,_id:string };
  subCategory?: { name: string,_id:string};
  images: string[];
  variants: ProductVariant[];
}

export default function ProductPage({ params }: { params: { productId: string } }) {
  const router = useRouter()
  const { productId } = useParams();
  const [activeTab, setActiveTab] = useState("details")
  const [products, setProducts] = useState<Product | null>(null)
  const [isAddVariantOpen, setIsAddVariantOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [updatevariantstatus, setUpdateVariantStatus] = useState(false)
  const [updatevariantid, setUpdateVariantId] = useState('')
  const [isEditProductOpen, setIsEditProductOpen] = useState(false)
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")
  const [subCategories, setSubCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedsubcategoryid, setSelectedSubCategoryId] = useState<string>("")
  const [producttitle, setProductTitle] = useState('')
  const [productdescription, setProductDescription] = useState('')
  const [productimages, setProductImages] = useState<File[]>([]);
  const [isproductupdatingmessage,setisProductUpdatingMessage] = useState(false)

  const [newVariant, setNewVariant] = useState({
    description: "",
    color: "",
    price: "",
    stock: "",
    isGift: false,
    images: [] as string[]
  })

  const [isUploading, setIsUploading] = useState(false)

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
  const handleAddVariant = (): void => {
    setUpdateVariantId("")
    setNewVariant({
      description: "",
      color: "",
      price: "",
      stock: "",
      isGift: false,
      images: []
    });
    setUpdateVariantStatus(false)
    setIsAddVariantOpen(true)
  }

  const handleVariantSubmit = async () => {
    if (!products?._id) return;
    try {
      const formData = new FormData();
      formData.append("description", newVariant.description);
      formData.append("color", newVariant.color);
      formData.append("price", newVariant.price);
      formData.append("stock", newVariant.stock);
      formData.append("isGift", String(newVariant.isGift));

      // Append images as file paths (not URLs from Cloudinary)
      const inputFiles = (document.getElementById("variantImages") as HTMLInputElement)?.files;
      if (inputFiles) {
        for (let i = 0; i < inputFiles.length; i++) {
          formData.append("variantImages", inputFiles[i]);
        }
      }

      await apiClient("PUT", `/api/product/variant/${products._id}`, formData, true);

      setIsAddVariantOpen(false);

      const response = await apiClient("GET", `/api/Product/${productId}`, false);
      toast.success("Variant Added succesfully !")
      setProducts(response?.data);

      setNewVariant({
        description: "",
        color: "",
        price: "",
        stock: "",
        isGift: false,
        images: []
      });
    } catch (error: any) {
      console.error("Failed to add variant:", error);
      toast.error(error.message || " failed to add variant !")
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

  const handleDeleteVariant = async (varientId: string) => {
    try {
      const response = await apiClient("DELETE", `/api/product/variant/${products?._id}/${varientId}`);

      if (response.ok) {
        toast.success("Variant deleted successfully !")
        fetchProduct()
      } else {
        toast.error("Something went wrong")
      }
    } catch (error) {
      toast.error("Serve Error")

    }
  }

  const handleEditVariant = (variant: any) => {
    console.log("DDDDDDDDDDDDDDDDDDDDDDD:", variant)
    setUpdateVariantStatus(true)
    setNewVariant({
      description: variant.description,
      color: variant.color,
      price: variant.price,
      stock: variant.stock,
      isGift: variant.isGift,
      images: []
    });
    setUpdateVariantId(variant._id)
    setIsAddVariantOpen(true)
  }

  const handleUpdateVariantSubmit = async () => {
    const formData = new FormData();
    formData.append("description", newVariant.description);
    formData.append("color", newVariant.color);
    formData.append("price", newVariant.price);
    formData.append("stock", newVariant.stock);
    formData.append("isGift", String(newVariant.isGift));

    // Append images as file paths (not URLs from Cloudinary)
    const inputFiles = (document.getElementById("variantImages") as HTMLInputElement)?.files;
    if (inputFiles) {
      for (let i = 0; i < inputFiles.length; i++) {
        formData.append("variantImages", inputFiles[i]);
      }
    }
    try {
      const res = await apiClient("PUT", `/api/product/variant/${productId}/${updatevariantid}`, formData, true);
      if (res.ok) {
        toast.success("Variant Updated successfully !")
        fetchProduct()
      }
      else {
        console.error(res)
      }
    } catch (e) {

    } finally {
      setIsAddVariantOpen(false)
    }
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

  const handleProductEditSubmit = async() => {
    setisProductUpdatingMessage(true)
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", producttitle);
      formDataToSend.append("description", productdescription);
      formDataToSend.append("category", selectedCategoryId);
      formDataToSend.append("subCategory", selectedsubcategoryid);

      productimages.forEach((image) => {
        formDataToSend.append("images", image);
      });
    const res = await apiClient("PUT", `/api/product/${productId}`, formDataToSend, true);
    if(res.ok)
    {
     toast.success("Product Updated successfully !")
     fetchProduct()
    }else{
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
          <TabsTrigger value="variants">Variants ({products?.variants?.length})</TabsTrigger>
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
                  <h3 className="font-medium text-sm text-muted-foreground">Total Variants</h3>
                  <p>{products?.variants.length}</p>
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

        <TabsContent value="variants" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Product Variants</CardTitle>
              <Button size="sm" onClick={handleAddVariant}>
                <Plus className="mr-2 h-4 w-4" />
                Add Variant
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Image</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Gift</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products?.variants.map((variant: any) => (
                    <TableRow key={variant._id}>
                      <TableCell>
                        <Image
                          src={variant.images[0] || "/placeholder.svg"}
                          alt={variant.description}
                          width={40}
                          height={40}
                          className="rounded-md object-cover"
                          priority
                        />

                      </TableCell>
                      <TableCell className="font-medium">{variant.description}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full border" style={{ backgroundColor: variant.color }} />
                          {variant.color}
                        </div>
                      </TableCell>
                      <TableCell>₹{variant.price.toFixed(2)}</TableCell>
                      <TableCell>{variant.stock}</TableCell>
                      <TableCell>{variant.isGift ? "Yes" : "No"}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleEditVariant(variant)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteVariant(variant._id,)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {products?.variants.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">
                        No variants available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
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

      <Dialog open={isAddVariantOpen} onOpenChange={setIsAddVariantOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{updatevariantstatus ? "Update Variant" : "Add New Variant"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                placeholder="Enter variant description"
                value={newVariant.description}
                onChange={(e) => setNewVariant({ ...newVariant, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <Input
                placeholder="Enter color"
                value={newVariant.color}
                onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                type="number"
                placeholder="Enter price"
                value={newVariant.price}
                onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Stock</Label>
              <Input
                type="number"
                placeholder="Enter stock quantity"
                value={newVariant.stock}
                onChange={(e) => setNewVariant({ ...newVariant, stock: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variantImages">Upload Variant Images</Label>
              <Input id="variantImages" type="file" multiple />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="gift-mode"
                checked={newVariant.isGift}
                onCheckedChange={(checked) => setNewVariant({ ...newVariant, isGift: checked })}
              />
              <Label htmlFor="gift-mode">Mark as Gift</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddVariantOpen(false)}>
              Cancel
            </Button>
            {updatevariantstatus ?
              <Button onClick={handleUpdateVariantSubmit}>
                Update Variant
              </Button>
              :
              <Button onClick={handleVariantSubmit}>
                Add Variant
              </Button>
            }

          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* this dialog for edit product */}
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
             {isproductupdatingmessage?"Updating...":"Update Product"}
            </Button>


          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
