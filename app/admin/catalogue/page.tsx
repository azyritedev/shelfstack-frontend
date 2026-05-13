import BookForm from "@/components/forms/BookForm"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function CataloguePage() {
  return (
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
  )
}
