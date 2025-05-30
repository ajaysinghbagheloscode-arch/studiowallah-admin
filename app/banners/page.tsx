"use client"

import { useEffect, useState } from "react"
import { Plus, Trash2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { apiClient } from "@/utils/FetchNodeServices"
import Image from "next/image"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

export default function BannersPage() {
  const [banners, setBanners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const fetchBanners = async () => {
    try {
      const res = await apiClient("GET", "/api/banner", null)
      console.log("Banner API Response:", res)
      if (res && res.data) {
        setBanners(res.data)
      } else {
        console.error("Invalid API response structure:", res)
        toast.error("Failed to fetch banners: Invalid response")
        setBanners([])
      }
    } catch (error) {
      console.error("Failed to fetch banners", error)
      toast.error("Failed to fetch banners")
      setBanners([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBanners()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Create preview URL
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleAddBanner = async () => {
    if (!selectedFile) {
      toast.error("Please select an image")
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('image', selectedFile)

      const res = await apiClient("POST", "/api/banner", formData, true)
      if (res.ok) {
        toast.success("Banner added successfully")
        // Clean up
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl)
        }
        setSelectedFile(null)
        setPreviewUrl(null)
        setIsDialogOpen(false)
        fetchBanners()
      }
    } catch (error) {
      console.error("Failed to add banner", error)
      toast.error("Failed to add banner")
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteBanner = async (id: string) => {
    try {
      const res = await apiClient("DELETE", `/api/banner/${id}`)
      if (res.ok) {
        toast.success("Banner deleted successfully")
        fetchBanners()
      }
    } catch (error) {
      console.error("Failed to delete banner", error)
      toast.error("Failed to delete banner")
    }
  }

  // Cleanup preview URL when dialog closes
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      setSelectedFile(null)
      setPreviewUrl(null)
    }
    setIsDialogOpen(open)
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Banners</h2>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Banner</DialogTitle>
              <DialogDescription>
                Upload an image for the new banner.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="image">Banner Image</Label>
                <div className="flex flex-col items-center justify-center w-full">
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-4 text-gray-500" />
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Click to upload</span>
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG or JPEG</p>
                    </div>
                    <input
                      id="image-upload"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>

              {previewUrl && (
                <div className="mt-4">
                  <Label>Preview</Label>
                  <div className="relative h-40 w-full mt-2">
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      fill
                      className="object-contain rounded-md"
                    />
                  </div>
                </div>
              )}

              <Button 
                onClick={handleAddBanner} 
                className="w-full"
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? "Uploading..." : "Upload Banner"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : banners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center">
                  No banners found
                </TableCell>
              </TableRow>
            ) : (
              banners.map((banner) => (
                <TableRow key={banner._id}>
                  <TableCell>
                    <div className="relative h-20 w-40">
                      <Image
                        src={banner.image}
                        alt="Banner"
                        fill
                        className="object-cover rounded-md"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(banner.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteBanner(banner._id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
} 
