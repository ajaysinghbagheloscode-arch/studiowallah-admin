"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { ChevronLeft, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiClient } from "@/utils/FetchNodeServices"
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type ProductItem = {
  _id: string;
  title: string;
  description?: string;
  quantity: number;
  price: number;
  product?: {
    price?: number;
  };
  images: string[];
  variants?: {
    _id: string;
  };
};

type Address = {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  pincode?:string
};

type User = {
  name: string;
  email: string;
  phone: string;
};

type Order = {
  _id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  discount?: number;
  priceToPay: number;
  razorpayOrderId: string;
  products: ProductItem[];
  address: Address;
  user: User;
};

type OrderType = {
  _id: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  address: {
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  products: {
    title: string;
    description?: string;
    quantity: number;
    price?: number;
    product?: {
      price: number;
    };
  }[];
  totalAmount: number;
  discount?: number;
  priceToPay: number;
  paymentStatus: string;
  status: string;
};




export default function OrderPage({}) {
  const params =useParams()
  const id = params.orderId
  const router = useRouter()
  const [orderStatus, setOrderStatus] = useState<string>("")
  const [paymentStatus, setPaymentStatus] = useState<string>("")
  const [order, setOrder] = useState<Order | null>(null);
  const [user, setUser] = useState<User[]>([]);
  const [address, setAddress] = useState<Address | null>(null);
  const [disablestatus, setDisableStatus] = useState(false)
  const fetchOrderById = async () => {
      try {
        const res = await apiClient("POST", `/api/order/admin`, {"id":id})
        if (res.ok) {
          setOrder(res.order)
          setPaymentStatus(res.order.paymentStatus)
          setOrderStatus(res.order.status)
        }
      } catch (error) {
        console.error("Failed to fetch products", error)
      } finally {
      }
    }
    useEffect(() => {
      fetchOrderById()
    }, [])

  const handleUpdateStatus = async() => {
    setDisableStatus(true)
    try {
      const res = await apiClient("PUT", `/api/order/${order?._id}`, {"status":orderStatus,"paymentStatus":paymentStatus})
      if(res.ok)
      {
        fetchOrderById()
      }
    } catch (error) {
      console.error(error)
    }finally{
      setDisableStatus(false)
    }

  }

// OrderType ko yahan type karo agar zarurat ho
const handleDownloadInvoice = (): void => {
  if (!order) return; // safety check agar order null/undefined ho sakta hai

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("StudioWallah", 14, 15);

  doc.setFontSize(16);
  doc.text("Invoice", 14, 25);

  doc.setFontSize(12);
  doc.text(`Customer: ${order.user.name}`, 14, 35);
  doc.text(`Email: ${order.user.email}`, 14, 41);
  doc.text(`Phone: ${order.user.phone}`, 14, 47);

  const addr = order.address;
  doc.text("Shipping Address:", 14, 55);
  doc.text(
    `${addr.fullName}, ${addr.addressLine1}, ${addr.addressLine2}, ${addr.city}, ${addr.state}, ${addr.zipCode}, ${addr.country}`,
    14,
    61
  );

  doc.text(`Order ID: ${order._id}`, 14, 71);
  doc.text(`Order Date: ${new Date(order.createdAt).toLocaleString()}`, 14, 77);
  doc.text(`Payment Status: ${order.paymentStatus}`, 14, 83);
  doc.text(`Order Status: ${order.status}`, 14, 89);

  const productRows = order.products.map((item, index) => [
    index + 1,
    item.title,
    item.description || "-",
    item.quantity,
    item.price || item.product?.price || 0,
    (item.quantity * (item.price || item.product?.price || 0)).toFixed(2),
  ]);

  autoTable(doc, {
    startY: 95,
    head: [["#", "Title", "Description", "Qty", "Price", "Total"]],
    body: productRows,
  });

const finalY = (doc as any).lastAutoTable?.finalY || 100;
  doc.setFontSize(12);
  doc.setFont("helvetica");
  doc.text(`Subtotal: Rs. ${order.totalAmount}`, 14, finalY + 10);
  doc.text(`Discount: Rs. ${order.discount || 0}`, 14, finalY + 16);
  doc.text(`Price to Pay: Rs. ${order.priceToPay}`, 14, finalY + 22);

  doc.save(`Invoice_${order._id}.pdf`);
};

  

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            <h2 className="text-2xl font-bold tracking-tight">Order {order?._id}</h2>
          </div>
          <p className="text-muted-foreground">Placed on&nbsp;&nbsp;&nbsp;
          {new Date(order?.createdAt  ?? '').toLocaleString()}             </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleDownloadInvoice}>
            <Download className="mr-2 h-4 w-4" />
            Download Invoice
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
            <CardDescription>
              {order?.products?.length} item{order?.products?.length !== 1 ? "s" : ""} in this order
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order?.products.map((item:any, index) => {
                  return (
                    <TableRow key={index}>
                      <TableCell>
                        <Image
                          src={item.images[0] || "/placeholder.svg"}
                          alt={item.images[0] || "/placeholder.svg"}
                          width={50}
                          height={50}
                          className="rounded-md object-cover"
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {item?.title}
                      
                        </TableCell>
                      <TableCell>
                        {item?.product?.variants?.map((item:any)=>(item?.color+", "+item?.description+"("+item?._id+")"))}
                        </TableCell>
                      <TableCell>₹{item.price.toFixed(2)}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                    </TableRow>
                  )
                })}
                <TableRow>
                  <TableCell colSpan={5} className="text-right font-medium">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-bold">₹{order?.totalAmount?.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Name</h3>
                  <p>{user ? `${order?.user?.name}` : "Unknown User"}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Email</h3>
                  <p>{order?.user?.email || "N/A"}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Phone</h3>
                  <p>{order?.user?.phone || "N/A"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              {order?.address ? (
                <div className="space-y-1">
                  <p>{order?.address?.addressLine1}</p><span>{order?.address?.addressLine2}</span>
                  <span>
                    {order?.address?.city}, {order?.address?.state} {address?.pincode}
                  </span>
                  <span>{order?.address?.country}</span>,
                  <span>zipcode &nbsp;{order?.address?.zipCode}</span>

                </div>
              ) : (
                <p>Address not found</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Payment ID</h3>
                  <p>{order?.razorpayOrderId}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Amount</h3>
                  <p>₹{order?.totalAmount.toFixed(2)}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground">Payment Status</h3>
                  {/* <Badge variant={getPaymentStatusBadgeVariant(order?.paymentStatus)}>
                    {order?.paymentStatus.charAt(0).toUpperCase() + order?.paymentStatus.slice(1)}
                  </Badge> */}
                  {order?.paymentStatus}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Update Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Order Status</label>
                  <Select value={orderStatus} onValueChange={setOrderStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="placed">placed</SelectItem>
                      <SelectItem value="Shipped">Shipped</SelectItem>
                      <SelectItem value="Delivered">Delivered</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Payment Status</label>
                  <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                      {/* <SelectItem value="refunded">Refunded</SelectItem> */}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={handleUpdateStatus} disabled={disablestatus}>
                  {disablestatus?"Changing...":"Update Status"} 
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
