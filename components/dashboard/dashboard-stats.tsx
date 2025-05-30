"use client"
import { useEffect, useState } from "react";
import { apiClient } from "@/utils/FetchNodeServices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Users, CreditCard, Package } from "lucide-react"

export function DashboardStats() {
  const [totalProducts,setTotalProducts] = useState(null);
  const [totalUsers,setTotalUsers] = useState(null)
  const [totalOrders,setTotalOrders] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0);
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await apiClient("GET","/api/product",null);
        const data = res?.data || []
        setTotalProducts(res?.data?.length);
      } catch (error) {
        console.error("Failed to fetch products", error)
      }
    }
    const fetchUser = async () => {
      const res = await apiClient("GET", "/api/user",null)
      setTotalUsers(res.data.length)
    }
    const fetchOrders = async () => {
      try {
        const res = await apiClient("GET", "/api/order",null)
        // console.log("Fetched orders data:", res.orders);
        if (Array.isArray(res.orders)) {
          setTotalOrders(res.orders.length);
          // Calculate total revenue from paid orders
          const paidOrders = res.orders.filter((order: { paymentStatus?: string, totalAmount?: number }) => order.paymentStatus?.toLowerCase() === "paid");
          // console.log("Paid orders data:", paidOrders);
          const revenue = paidOrders.reduce((sum: number, order: { totalAmount?: number }) => sum + (order.totalAmount || 0), 0);
          setTotalRevenue(revenue);
        } else {
          console.error("API response does not contain an orders array:", res);
          setTotalOrders(0);
          setTotalRevenue(0);
        }
      } catch (error) {
        console.error("Failed to fetch orders", error)
      }
    }
    fetchUser();
    fetchProducts();
    fetchOrders();
  }, [])
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">From paid orders</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalUsers}</div>
          <p className="text-xs text-muted-foreground">+180.1% from last month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sales</CardTitle>
          <ShoppingBag className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalOrders}</div>
          <p className="text-xs text-muted-foreground">Total number of orders</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Products</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalProducts}</div>
          <p className="text-xs text-muted-foreground">+2 since last week</p>
        </CardContent>
      </Card>
    </div>
  )
}
