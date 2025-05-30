"use client"

import type React from "react"
import { Suspense } from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "@/components/ui/file-upload"
import { apiClient } from "@/utils/FetchNodeServices"
import { useSearchParams } from 'next/navigation'
import toast from "react-hot-toast"

function SubcategoryForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const subcategoryId = searchParams.get('subcategoryid')
  const categoryId = searchParams.get("categoryid")
  const [isLoading, setIsLoading] = useState(false)
  const [updatedimage, setImageaUpdate] = useState('')
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: null as File | null,
    categoryId: "",
  })


  useEffect(() => {
    const fetchSubCategory = async () => {
      if (subcategoryId) {
        setIsLoading(true)
        try {
          const response = await apiClient("GET", `/api/subCategory/single/${subcategoryId}`, null, false) // added null and false
          toast.success(response.message || "fetched Subcategories successfully")
          const data = response.data
          setImageaUpdate(data.image)
          setFormData({
            name: data.name || "",
            description: data.description || "",
            categoryId: categoryId || '',
            image: null, // API se aane wale image ko directly file object nahi bana sakte
          })

        } catch (error: any) {
          toast.error(error.message ||"error getting sub category")
          console.error("Failed to fetch sub category:", error.message)
        } finally {
          setIsLoading(false)
        }
      }
    }

    fetchSubCategory()
  }, [subcategoryId])

  const fetchCategory = async () => {
    try {
      const response = await apiClient("GET", "/api/category", null, false) // added null and false here if not work remove this
      toast.success(response.message ||" Fetched Category")
      setCategories(response.data)
    } catch (error: any) {
      toast.error(error.message || "error getting category")
      console.error(error.message);
    }
  }
  useEffect(() => {
    fetchCategory();
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (file: File | null) => {
    setFormData((prev) => ({ ...prev, image: file }))
  }

  const handleSubmit = async (e: React.FormEvent,add?:string) => {
    e.preventDefault()
    setIsLoading(true)

    // In a real app, this would send data to your API including the file upload
    
    const formDataToSend = new FormData()
    formDataToSend.append("name", formData.name)
    formDataToSend.append("description", formData.description)
    formDataToSend.append("categoryId", formData.categoryId)
    if (formData.image) {
      formDataToSend.append("image", formData.image)
    }
    if(add == "update")
    {
      try {
        const response = await apiClient("PUT", `/api/subCategory/${subcategoryId}`, formDataToSend, true);
        toast.success(response.message||"created Successfully")

      } catch (error: any) {
        toast.error(error.message || "couldn't post")
        console.error(error.message);
      } finally {
        setIsLoading(false)
        router.push("/categories")
      }
    }else{
      try {
        const response = await apiClient("POST", "/api/subCategory", formDataToSend, true);
        toast.success(response.message||"post sucess")
  
      } catch (error: any) {
        toast.error(error.message ||"error")
        console.error(error.message);
      } finally {
        setIsLoading(false)
        router.push("/categories")
      }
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
            <h2 className="text-2xl font-bold tracking-tight">
              {(subcategoryId || '').length > 0 ? "Update" : "Add New"} Subcategory
            </h2>          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Subcategory Information</CardTitle>
            <CardDescription>Enter the details for the {(subcategoryId || '').length > 0 ? "Update" : "new"}  subcategory</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
          {(subcategoryId || '').length>0?"":
            <div className="space-y-2">
              <Label htmlFor="categoryId">Parent Category</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => handleSelectChange("categoryId", value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a parent category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>}
            <div className="space-y-2">
              <Label htmlFor="name">Subcategory Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Enter subcategory name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Enter subcategory description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Subcategory Image</Label>
              {(subcategoryId || '').length > 0 ? <img src={updatedimage} width={200} height={200} />
               : ""} Subcategory 
              <FileUpload value={formData.image} onChange={handleImageChange} />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            

            {(subcategoryId || '').length > 0 ? 
            
            <Button type="submit" disabled={isLoading} onClick={(e)=>handleSubmit(e,"update")}>
              {isLoading ? "Updating..." : "Update Subcategory"}
            </Button> : 
            
            <Button type="submit" disabled={isLoading} >
              {isLoading ? "Creating..." : "Create Subcategory"}
            </Button>} 
            
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}

export default function NewSubcategoryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SubcategoryForm />
    </Suspense>
  )
}
