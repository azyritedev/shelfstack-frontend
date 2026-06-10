import BookList from "@/components/admin/sidebar/catalogue/BookList"
import BookForm from "@/components/forms/BookForm"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Suspense } from "react"

export default function CataloguePage() {
  return (
    <div className="flex w-full flex-col">
      <div className="border-b p-4 lg:px-6">
        <h1 className="text-lg font-bold">Book Catalogue</h1>
        <p className="text-sm leading-tight text-muted-foreground">
          Browse and manage the library&apos;s collection of books.
        </p>
      </div>
      <div className="border-b p-4">
        <Suspense>
          <BookList />
        </Suspense>
      </div>
      <div className="grid grid-cols-3 p-6">
        <Card>
          <CardHeader>
            <CardTitle>Add a new Book</CardTitle>
            <CardDescription>
              Add a new book to the library&apos;s catalogue. To add a new copy,
              use the New Copy form.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BookForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
