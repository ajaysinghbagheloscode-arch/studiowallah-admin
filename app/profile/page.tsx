"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Mail, Phone, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AdminUser {
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  avatar?: string
  joinedDate: string
  lastLogin: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem("isAuthenticated") === "true"
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    // In a real app, this would be an API call to get user profile
    // For demo purposes, we'll just use mock data
    setTimeout(() => {
      setUser({
        firstName: "Admin",
        lastName: "User",
        email: "admin@gmil.com",
        phone: "+1 (555) 123-4567",
        role: "admin",
        joinedDate: "January 15, 2023",
        lastLogin: "Today at 9:30 AM",
      })
      setIsLoading(false)
    }, 500)
  }, [router])

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <h2 className="ml-2 text-2xl font-bold tracking-tight">Loading profile...</h2>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <h2 className="ml-2 text-2xl font-bold tracking-tight">My Profile</h2>
        </div>
        <Button onClick={() => router.push("/settings")}>Edit Profile</Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your personal information and settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={`${user.firstName} ${user.lastName}`} />
                    <AvatarFallback className="text-2xl">
                      {user.firstName.charAt(0)}
                      {user.lastName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <h3 className="text-xl font-medium">
                      {user.firstName} {user.lastName}
                    </h3>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Mail className="mr-1 h-4 w-4" />
                      {user.email}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="mr-1 h-4 w-4" />
                      {user.phone}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="default" className="capitalize">
                        <Shield className="mr-1 h-3 w-3" />
                        {user.role}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-muted-foreground">Joined Date</h4>
                    <p>{user.joinedDate}</p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-muted-foreground">Last Login</h4>
                    <p>{user.lastLogin}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Security</CardTitle>
                <CardDescription>Manage your account security settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-medium">Password</h4>
                      <p className="text-xs text-muted-foreground">Last changed 30 days ago</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push("/settings")}>
                      Change
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-medium">Two-Factor Authentication</h4>
                      <p className="text-xs text-muted-foreground">Not enabled</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push("/settings")}>
                      Setup
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="activity" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your recent actions and login history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-l-2 border-muted pl-4 py-2">
                  <p className="text-sm font-medium">Logged in</p>
                  <p className="text-xs text-muted-foreground">Today at 9:30 AM • IP: 192.168.1.1</p>
                </div>
                <div className="border-l-2 border-muted pl-4 py-2">
                  <p className="text-sm font-medium">Updated product inventory</p>
                  <p className="text-xs text-muted-foreground">Yesterday at 3:45 PM</p>
                </div>
                <div className="border-l-2 border-muted pl-4 py-2">
                  <p className="text-sm font-medium">Added new category</p>
                  <p className="text-xs text-muted-foreground">May 2, 2023 at 11:20 AM</p>
                </div>
                <div className="border-l-2 border-muted pl-4 py-2">
                  <p className="text-sm font-medium">Logged in</p>
                  <p className="text-xs text-muted-foreground">May 2, 2023 at 11:15 AM • IP: 192.168.1.1</p>
                </div>
                <div className="border-l-2 border-muted pl-4 py-2">
                  <p className="text-sm font-medium">Password changed</p>
                  <p className="text-xs text-muted-foreground">April 15, 2023 at 2:30 PM</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
