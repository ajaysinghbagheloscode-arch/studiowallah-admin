// components/AddAddressModal.tsx
"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface AddAddressModalProps {
  open: boolean
  onClose: () => void
  onSave: (address: any) => void
}

export const AddAddressModal = ({ open, onClose, onSave }: AddAddressModalProps) => {
  const [form, setForm] = useState({
    street: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = () => {
    onSave(form)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Address</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Input placeholder="Street" name="street" value={form.street} onChange={handleChange} />
          <Input placeholder="City" name="city" value={form.city} onChange={handleChange} />
          <Input placeholder="State" name="state" value={form.state} onChange={handleChange} />
          <Input placeholder="Country" name="country" value={form.country} onChange={handleChange} />
          <Input placeholder="Zip Code" name="zipCode" value={form.zipCode} onChange={handleChange} />
          <Button className="mt-2 w-full" onClick={handleSubmit}>
            Save Address
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
