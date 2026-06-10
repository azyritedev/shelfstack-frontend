import MyLoansTable from "@/components/me/MyLoansTable"

export default function MyLoansPage() {
  return (
    <div>
      <div className="border-b px-6 py-4">
        <h1 className="text-lg font-bold">My Loans</h1>
        <p className="text-sm leading-tight text-muted-foreground">
          View your current loans with the library and renew eligible titles.
        </p>
      </div>
      <div className="p-4 ml-2">
        <MyLoansTable />
      </div>
    </div>
  )
}
