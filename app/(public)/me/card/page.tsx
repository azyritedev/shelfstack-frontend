import MyLibraryCard from "@/components/me/MyLibraryCard"

export default function MyCardPage() {
  return (
    <div>
      <div className="border-b px-6 py-4">
        <h1 className="text-lg font-bold">My Card</h1>
        <p className="text-sm leading-tight text-muted-foreground">
          View your digital library card
        </p>
      </div>
      <div className="ml-2 p-4">
        <MyLibraryCard />
      </div>
    </div>
  )
}
