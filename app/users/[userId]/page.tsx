"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import Image from "next/image"
// import Link from "next/link"
import { ChevronLeft, Edit, ShoppingCart, Heart, MapPin, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { wishLists, products, orders } from "@/lib/data"
import { apiClient } from "@/utils/FetchNodeServices"
// import { AddAddressModal } from "@/components/ui/AddAddressModal"


interface UserType {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  addresses: string[];
  wishlist: string[];
  orders: string[];
}
export interface AddressType {
  _id: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface Product {
  productId: string;
  quantity: number;
  price: number;
  // agar aur bhi fields hain to wo bhi add karo
}

interface Order {
  _id: string;
  createdAt: string;
  totalAmount: number;
  status: string;
  products: Product[];
}


export default function UserPage({ params }: { params: { userId: string } }) {
  const router = useRouter()
  const { userId } = useParams();
  const [user, setUser] = useState<UserType | null>(null);
  const [userorders, setUserOrders] = useState<Order[]>([]);
  const [userAddresses, setUserAddresses] = useState<AddressType[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)


  const handleSaveNewAddress = async (newAddress: any) => {
    try {
      const response = await apiClient("POST", `/api/user/${userId}/addresses`, false, newAddress)
    } catch (error) {
      console.error("Error saving address", error)
    }
  }

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await apiClient("GET", `/api/user/${userId}`, false)
        setUser(response?.data)
        setUserOrders(response?.orders)
        setUserAddresses(response?.data?.addresses)
      } catch (err: any) {
        setError("Failed to fetch user")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])
  if (!user) {
    return (
      <div className="flex-1 space-y-4 p-8">
        <h2 className="text-3xl font-bold tracking-tight">User not found</h2>
        <Button variant="outline" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Go back
        </Button>
      </div>
    )
  }

  // const userAddresses = user?.addresses;
  const wishlist = wishLists.find((w) => w.userId === user.id)
  const wishlistProducts = wishlist ? products.filter((product) => wishlist.productIds.includes(product.id)) : []
  const userOrders = orders.filter((order) => order.userId === user.id)

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date)
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "pending":
        return "outline"
      case "processing":
        return "secondary"
      case "shipped":
        return "default"
      case "delivered":
        return "success"
      case "cancelled":
        return "destructive"
      default:
        return "outline"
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
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="orders">Orders ({userorders.length})</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist ({wishlistProducts.length})</TabsTrigger>
          <TabsTrigger value="addresses">Addresses ({userAddresses?.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">First Name</h3>
                  <p>{user.name}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Email</h3>
                  <p>{user.email}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Phone</h3>
                  <p>{user.phone}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Role</h3>
                  <Badge variant={user.role === "admin" ? "default" : "outline"}>{user.role}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userorders?.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Wishlist Items</CardTitle>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{wishlistProducts.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Saved Addresses</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userAddresses?.length}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
              <CardDescription>Showing all orders placed by this user</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userorders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">{order._id}</TableCell>
                      <TableCell>
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </TableCell>

                      <TableCell>₹{order.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{order?.products?.length}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/orders/${order._id}`)}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {userorders.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">
                        No orders found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wishlist" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Wishlist</CardTitle>
              <CardDescription>Products saved to this user's wishlist</CardDescription>
            </CardHeader>
            <CardContent>
              {wishlistProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlistProducts.map((product) => (
                    <div key={product.id} className="border rounded-lg overflow-hidden">
                      <div className="relative aspect-video">
                        <Image
                          src={product.images[0] || "/placeholder.svg"}
                          alt={product.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium">{product.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
                        <div className="flex justify-between items-center mt-4">
                          <span className="font-bold">
                            ${Math.min(...product.variants.map((v) => v.price)).toFixed(2)}
                          </span>
                          <Button variant="outline" size="sm" onClick={() => router.push(`/products/${product.id}`)}>
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No items in wishlist</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Saved Addresses</CardTitle>
              {/* <Button size="sm"  onClick={() => setIsModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Address
              </Button> */}
            </CardHeader>
            <CardContent>
              {(userAddresses ?? []).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(userAddresses ?? []).map((address: any) => (
                    <div key={address?._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{address?.street}</p>
                          <p>
                            {address?.city}, {address?.state} {address?.pincode}
                          </p>
                          <p>{address?.country}, {address?.zipCode}</p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No addresses saved</p>
                </div>
              )}
            </CardContent>
          </Card>
          {/* <AddAddressModal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveNewAddress}
            /> */}
        </TabsContent>
      </Tabs>
    </div>
  )
}
