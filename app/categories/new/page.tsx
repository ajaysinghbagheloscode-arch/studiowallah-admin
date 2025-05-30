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
import { FileUpload } from "@/components/ui/file-upload"
import { apiClient } from "@/utils/FetchNodeServices"
import { useSearchParams } from 'next/navigation'
import toast from "react-hot-toast"

export default function NewCategoryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CategoryForm />
    </Suspense>
  )
}

function CategoryForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryId = searchParams.get('categoryid')
  const [isLoading, setIsLoading] = useState(false)
  const [imageaupdate,setImageaUpdate] = useState<string>('')
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: null as File | null,
  })

  useEffect(() => {
    const fetchCategory = async () => {
      if (categoryId) {
        setIsLoading(true)
        try {
          const response = await apiClient("GET", `/api/category/${categoryId}`, null, false) //added null and false here remove this if any problem and then try to hit the api
          const data = response.data
          toast.success(response.message);
          setImageaUpdate(data.image)
          setFormData({
            name: data.name || "",
            description: data.description || "",
            image: null, // API se aane wale image ko directly file object nahi bana sakte
          })
          
        } catch (error: any) {
          console.error("Failed to fetch category:", error.message)
        } finally {
          setIsLoading(false)
        }
      }
    }

    fetchCategory()
  }, [categoryId])
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (file: File | null) => {
    setFormData((prev) => ({ ...prev, image: file }))
  }

  const handleSubmit = async (e: React.FormEvent,add?:string) => {
    e.preventDefault()
    setIsLoading(true)
    
    if(add == "submit"){
      const formDataToSend = new FormData()
      formDataToSend.append("name", formData.name)
      formDataToSend.append("description", formData.description)
      if (formData.image) {
        formDataToSend.append("image", formData.image)
      }
      try {
        const response = await apiClient("POST", "/api/category", formDataToSend, true);
        if(response.ok)
        {
          alert("Category created successfully!")
        }
      } catch (error: any) {
        console.error(error.message);
      } finally {
        setIsLoading(false)
        router.push("/categories")
      }
    }
    if(add == "update"){
      const formDataToSend = new FormData()
      formDataToSend.append("name", formData.name)
      formDataToSend.append("description", formData.description)
      if (formData.image) {
        formDataToSend.append("image", formData.image)
      }
      try {
        const response = await apiClient("PUT", `/api/category/${categoryId}`, formDataToSend, true);
        if(response.ok)
        {
          alert("Category updated successfully!")
        }
      } catch (error: any) {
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
            <h2 className="text-2xl font-bold tracking-tight">{(categoryId || '')?.length > 0 ? "Update" : "Add New"} Category</h2>
          </div>
        </div>
      </div>

      <form onSubmit={(e)=>handleSubmit(e,"submit")}>
        <Card>
          <CardHeader>
            <CardTitle>Category Information</CardTitle>
            <CardDescription>Enter the details for the  {(categoryId || '')?.length > 0 ? "update" : "new"} category</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Category Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Enter category name"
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
                placeholder="Enter category description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image" >Category Image</Label>
              {(categoryId || '')?.length>0?
              <><img src={imageaupdate} width={200} height={200}/>
              <FileUpload value={formData?.image} onChange={handleImageChange} /></>:
              <FileUpload value={formData?.image} onChange={handleImageChange} />}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            {categoryId ? (
              <Button type="button" disabled={isLoading} onClick={(e)=>handleSubmit(e,"update")}>
                {isLoading ? "Updating..." : "Update Category"}
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Category"}
              </Button>
            )}

          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
