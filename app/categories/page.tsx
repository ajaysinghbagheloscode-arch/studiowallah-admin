"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Plus, Edit, Trash2 } from "lucide-react"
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
// import { subCategories } from "@/lib/data"
import { apiClient } from "@/utils/FetchNodeServices"


interface CategoryType {
  id: string;
  name: string;
  description: string;
  image: string;
  subCategories: string[];
}

interface SubCategoryType {
  id: string;
  name: string;
  description: string;
  images: string;
  productIds: string[];
}

import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import * as React from 'react';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';


interface CategoryType {
  _id: string;
  name: string;
  description: string;
  image: string;
  subCategories: string[];
}

interface SubCategoryType {
  _id: string;
  name: string;
  description: string;
  image: string;
  productIds: string[];
  products:string[];
}

type LoadingState = {
  categorystatus: boolean;
  subcategorystatus: boolean;
};

export default function CategoriesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [isLoading, setIsLoading] = useState<LoadingState>({ categorystatus: true, subcategorystatus: false });
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [categorieswithoutpagination ,setCategoriesWithoutPage]=useState<CategoryType[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryType[]>([]);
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

  const fetchCategoryWithoutPagination = async () => {
    try {
      const response = await apiClient("GET", `/api/category`)
      setCategoriesWithoutPage(response.data)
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
    if (selectedCategoryId) {
      fetchSubcategoriesByCategoryId(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  const fetchSubcategoriesByCategoryId = async (categoryId: string) => {
    try {
      setIsLoading((prev) => ({ ...prev, subcategorystatus: true, }));

      const response = await apiClient("GET", `/api/subcategory/${categoryId}`);
      setSubCategories(response.data);
      
    } catch (error: any) {
      if (error.response.status == 404) {
        alert("There is no sub category")
      }
      console.error("Subcategory fetch error:", error.message);
    } finally {
      setIsLoading((prev) => ({ ...prev, subcategorystatus: false }));
    }
  };
  useEffect(() => {
    fetchCategoryWithoutPagination()
    fetchCategory().then(() => {
      setIsLoading((prev) => ({ ...prev, categorystatus: false }));
    });
  }, [])
  const deleteCategoryAndSubCategory = async (id: string, route: string) => {
    try {
      const response = await apiClient("DELETE", `/api/${route}/${id}`);
      if (response.ok) {
        if (route == "category") {
          fetchCategory(); // Refresh category list
        } else {
          fetchSubcategoriesByCategoryId(selectedCategoryId)
          fetchCategory();
        }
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

  const handlePageChange = (e:any,value:number) => {
    setPage(value);
  };

const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setSearchTerm(value);

  if (value.trim() === "") {
    fetchCategory(); // अगर search खाली है तो फिर से default लिस्ट लाओ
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
              <TableHead>Subcategories</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading.categorystatus ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10">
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
            ) :
              (filteredCategories.map((category) => (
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
                  <TableCell>{category.subCategories.length}</TableCell>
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
                        {/* <DropdownMenuItem>
                          <Link href={`/categories/${category.id}`} className="flex w-full">
                            View details
                          </Link>
                        </DropdownMenuItem> */}
                        <DropdownMenuItem>
                          <Link
                            // href={`/categories/new/${category._id}`} 
                            href={{
                              pathname: '/categories/new',
                              query: { categoryid: category._id },
                            }}
                            className="flex w-full">
                            Edit category
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Link href={`/categories/${category._id}/subcategories`} className="flex w-full">
                            Manage subcategories
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteCategoryAndSubCategory(category._id, "category")}>Delete category</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
              )
            }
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

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight mb-5">Subcategories</h2>
            <div className="space-y-2">
              {/* <Label htmlFor="categoryId">Parent Category</Label> */}
              <Select
                value={selectedCategoryId}
                onValueChange={(value) => setSelectedCategoryId(value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a parent category" />
                </SelectTrigger>
                <SelectContent>
                  {categorieswithoutpagination.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>

                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Link href="/subcategories/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Subcategory
            </Button>
          </Link>
        </div>
        <div className="rounded-md border mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Name</TableHead>
                {/* <TableHead>Parent Category</TableHead> */}
                <TableHead>Description</TableHead>
                <TableHead>Products</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading.subcategorystatus ?
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10">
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
                :
                (subCategories.map((subCategory) => {
                  const parentCategory = categories.find((c) => c.subCategories.includes(subCategory.id))

                  return (
                    <>

                      <TableRow key={subCategory._id}>
                        <TableCell>
                          <Image
                            src={subCategory.image || "/placeholder.svg"}
                            alt={subCategory.name}
                            width={50}
                            height={50}
                            className="rounded-md object-cover"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{subCategory.name}</TableCell>
                        {/* <TableCell>{parentCategory?.name || "Unknown"}</TableCell> */}
                        <TableCell>{subCategory.description}</TableCell>
                        <TableCell>{subCategory?.products?.length}</TableCell>
                        <TableCell className="text-right">
                          <Link
                            href={{
                              pathname: '/subcategories/new',
                              query: { subcategoryid: subCategory._id,categoryid:selectedCategoryId },
                            }}
                          >
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => deleteCategoryAndSubCategory(subCategory._id, "subCategory")}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    </>
                  )
                }))
              }
            </TableBody>

          </Table>

        </div>
        <div className="mt-10 mb-5 flex justify-end">
          {/* <Stack spacing={2}>
            <Pagination
              count={8}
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
          </Stack> */}
        </div>
      </div>
    </div>
  )
}
