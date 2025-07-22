"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Plus, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { apiClient } from "@/utils/FetchNodeServices"
import * as React from 'react';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';

interface CategoryType {
  _id: string;
  name: string;
  description: string;
  image: string;
}

export default function CategoriesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const fetchCategory = async () => {
    try {
      const response = await apiClient("GET", `/api/category?pagination=true&page=${page}&limit=${4}}`, null)
      setTotalPages(response.totalPages)
      setCategories(response.data)
    } catch (error: any) {
      console.error(error.message);
    }
  }

  useEffect(() => {
    if (searchTerm.trim() === "") {
      fetchCategory();
    } else {
      handleSearch({ target: { value: searchTerm } } as any);
    }
  }, [page]);

  useEffect(() => {
    fetchCategory().then(() => {
      setIsLoading(false);
    });
  }, [])

  const deleteCategory = async (id: string) => {
    try {
      const response = await apiClient("DELETE", `/api/category/${id}`);
      if (response.ok) {
        fetchCategory(); // Refresh category list
      } else {
        console.error("Failed to delete category:", response.statusText);
      }
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  };

  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handlePageChange = (e: any, value: number) => {
    setPage(value);
  };

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim() === "") {
      fetchCategory(); // If search is empty, fetch default list
      return;
    }

    try {
      const response = await apiClient(
        "GET",
        `/api/category/search?name=${value}&pagination=true&page=${page}&limit=4`
      );
      setCategories(response.data);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error("Search Error:", error);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
        <Link href="/categories/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </Link>
      </div>
      <div className="flex items-center py-4">
        <Input
          placeholder="Search categories..."
          className="max-w-sm"
          value={searchTerm}
          onChange={(e) => handleSearch(e)}
        />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">
                  <div className="flex justify-center items-center">
                    <svg
                      className="animate-spin h-6 w-6 text-gray-300 dark:text-gray-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      ></path>
                    </svg>
                    <span className="ml-2 text-sm text-muted-foreground">Loading Categories...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredCategories.map((category) => (
                <TableRow key={category._id}>
                  <TableCell>
                    <Image
                      src={category.image || "/placeholder.svg"}
                      alt={category.name}
                      width={50}
                      height={50}
                      className="rounded-md object-cover"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{category.description}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>
                          <Link
                            href={{
                              pathname: '/categories/new',
                              query: { categoryid: category._id },
                            }}
                            className="flex w-full">
                            Edit category
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-destructive" 
                          onClick={() => deleteCategory(category._id)}
                        >
                          Delete category
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-end">
        <Stack spacing={2}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            variant="outlined"
            shape="rounded"
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#fff',
                borderColor: '#666',
              },
              '& .Mui-selected': {
                backgroundColor: '#1976d2',
                color: '#fff',
                borderColor: '#1976d2',
              },
              '& .MuiPaginationItem-root:hover': {
                backgroundColor: '#333',
              },
            }}
          />
        </Stack>
      </div>
    </div>
  )
}