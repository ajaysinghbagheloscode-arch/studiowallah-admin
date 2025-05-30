"use client"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FileUpload } from "@/components/ui/file-upload"

interface MultiFileUploadProps {
  onChange: (files: (File | null)[]) => void
  values: (File | string | null)[]
  max?: number
}

export function MultiFileUpload({ onChange, values, max = 10 }: MultiFileUploadProps) {
  const handleFileChange = (index: number, file: File | null) => {
    const newFiles = [...values]
    newFiles[index] = file
    onChange(newFiles)
  }

  const addFileUpload = () => {
    if (values.length < max) {
      onChange([...values, null])
    }
  }

  const removeFileUpload = (index: number) => {
    const newFiles = [...values]
    newFiles.splice(index, 1)
    onChange(newFiles)
  }

  return (
    <div className="space-y-4">
      {values.map((value, index) => (
        <div key={index} className="flex items-start gap-2">
          <FileUpload value={value} onChange={(file) => handleFileChange(index, file)} className="flex-1" />
          {values.length > 1 && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => removeFileUpload(index)}
              className="mt-2"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}

      {values.length < max && (
        <Button type="button" variant="outline" onClick={addFileUpload}>
          <Plus className="mr-2 h-4 w-4" />
          Add Image
        </Button>
      )}
    </div>
  )
}
