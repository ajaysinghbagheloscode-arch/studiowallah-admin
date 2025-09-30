"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Plus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MultiFileUpload } from "@/components/ui/multi-file-upload"
import { apiClient } from "@/utils/FetchNodeServices"
import toast from 'react-hot-toast'
import dynamic from "next/dynamic";
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });


export default function NewProductPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("details")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    stock: "",
    images: [null] as (File | null)[],
    faqs: [{ question: "", answer: "" }] as Array<{ question: string; answer: string }>,
    pdf: null as File | null,
  })
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([])
  const [selectedcategoryid, setSelectedCategoryId] = useState<string | null>(null)
  const maxFaqs = 10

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImagesChange = (files: (File | null)[]) => {
    setFormData((prev) => ({ ...prev, images: files }))
  }

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFormData((prev) => ({ ...prev, pdf: file }))
  }

  const handleClearPdf = () => {
    setFormData((prev) => ({ ...prev, pdf: null }))
  }

  const handleAddFaq = () => {
    setFormData((prev) => ({ ...prev, faqs: [...prev.faqs, { question: "", answer: "" }] }))
  }

  const handleRemoveFaq = (index: number) => {
    setFormData((prev) => ({ ...prev, faqs: prev.faqs.filter((_, i) => i !== index) }))
  }

  const handleFaqChange = (
    index: number,
    field: "question" | "answer",
    value: string
  ) => {
    setFormData((prev) => {
      const nextFaqs = [...prev.faqs]
      nextFaqs[index] = { ...nextFaqs[index], [field]: value }
      return { ...prev, faqs: nextFaqs }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const formDataToSend = new FormData()
    formDataToSend.append("title", formData.title);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("price", formData.price);
    formDataToSend.append("stock", formData.stock);
    const faqsFiltered = formData.faqs.filter(f => (f.question?.trim() || f.answer?.trim()))
    formDataToSend.append("faqs", JSON.stringify(faqsFiltered));

    if (selectedcategoryid) {
      formDataToSend.append("categoryId", selectedcategoryid);
    }

    if (formData.pdf) {
      formDataToSend.append("pdf", formData.pdf)
    }

    formData.images.forEach((image) => {
      if (image) {
        formDataToSend.append(`images`, image)
      }
    })

    try {
      const response = await apiClient("POST", "/api/product", formDataToSend, true);
      if (response.ok) {
        toast.success("Product created successfully")
      }
      router.back();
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
                  <div className="border rounded-md p-2" data-color-mode="dark">
                    <MDEditor
                      value={formData.description}
                      onChange={(val) =>
                        setFormData((prev) => ({ ...prev, description: val || "" }))
                      }
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Tip: You can use markdown to format the description.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">Category</Label>
                    <Select
                      value={selectedcategoryid ?? ""}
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
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Enter price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity</Label>
                    <Input
                      id="stock"
                      name="stock"
                      type="number"
                      min="0"
                      placeholder="Enter stock quantity"
                      value={formData.stock}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>FAQs</Label>
                      <p className="text-xs text-muted-foreground">Add common questions and answers about this product.</p>
                    </div>
                    <Button
                      title={formData.faqs.length >= maxFaqs ? "Maximum FAQs reached" : "Add another FAQ"}
                      type="button" variant="outline" size="sm" onClick={handleAddFaq}
                      disabled={formData.faqs.length >= maxFaqs}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add FAQ
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {formData.faqs.map((faq, index) => (
                      <div
                        key={index}
                        className="border rounded-md p-4 bg-muted/30"
                      >
                        <div className="flex items-center justify-between -mt-2 -mb-1">
                          <span className="inline-flex items-center justify-center text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                            FAQ #{index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveFaq(index)}
                            disabled={formData.faqs.length <= 1}
                            title={formData.faqs.length <= 1 ? "At least one FAQ required" : "Remove this FAQ"}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="space-y-2 mt-2">
                          <div>
                            <Label htmlFor={`faq-question-${index}`}>Question</Label>
                            <Input
                              id={`faq-question-${index}`}
                              placeholder="Enter a common question"
                              value={faq.question}
                              onChange={(e) => handleFaqChange(index, "question", e.target.value)}
                              required
                            />
                          </div>

                          <div className=" mt-2">
                            <Label htmlFor={`faq-answer-${index}`}>Answer</Label>
                            <Textarea
                              id={`faq-answer-${index}`}
                              placeholder="Provide a helpful answer"
                              value={faq.answer}
                              onChange={(e) => handleFaqChange(index, "answer", e.target.value)}
                              rows={4}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground">{formData.faqs.length}/{maxFaqs} FAQs</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pdf">Attach PDF (optional)</Label>
                  <Input
                    id="pdf"
                    name="pdf"
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdfChange}
                  />
                  {formData.pdf && (
                    <div className="flex items-center justify-between rounded-md border p-2 bg-muted/30">
                      <p className="text-sm text-muted-foreground truncate mr-2">{formData.pdf.name}</p>
                      <Button type="button" size="icon" variant="ghost" onClick={handleClearPdf} title="Remove PDF">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">Only PDF files are allowed. Max size 10MB (recommended).</p>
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
                <CardDescription>Upload images for the product (maximum 10 images)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <MultiFileUpload values={formData.images} onChange={handleImagesChange} />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("details")}>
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