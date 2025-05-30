"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function MainNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const pathname = usePathname()

  const routes = [
    {
      href: "/dashboard",
      label: "Dashboard",
      active: pathname === "/dashboard",
    },
    {
      href: "/products",
      label: "Products",
      active: pathname === "/products" || pathname.startsWith("/products/"),
    },
    {
      href: "/categories",
      label: "Categories",
      active: pathname === "/categories" || pathname.startsWith("/categories/"),
    },
    {
      href: "/banners",
      label: "Banners",
      active: pathname === "/banners" || pathname.startsWith("/banners/"),
    },
    {
      href: "/orders",
      label: "Orders",
      active: pathname === "/orders" || pathname.startsWith("/orders/"),
    },
    {
      href: "/users",
      label: "Users",
      active: pathname === "/users" || pathname.startsWith("/users/"),
    },
    {
      href: "/reviews",
      label: "Reviews",
      active: pathname === "/reviews" || pathname.startsWith("/reviews/"),
    },
    {
      href: "/coupons",
      label: "Coupons",
      active: pathname === "/coupons" || pathname.startsWith("/coupons/"),
    },
  ]

  return (
    <nav className={cn("flex items-center space-x-4 lg:space-x-6", className)} {...props}>
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            route.active ? "text-black dark:text-white" : "text-muted-foreground",
          )}
        >
          {route.label}
        </Link>
      ))}
    </nav>
  )
}
