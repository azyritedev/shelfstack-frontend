import LoanCollapsible from "@/components/admin/loans/LoanCollapsible"
import LoanTable from "@/components/admin/loans/LoanTable"
import LoanForm from "@/components/forms/LoanForm"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function LoansPage() {
  return (
    <div className="flex w-full flex-col">
      <div className="border-b p-4 lg:px-6">
        <h1 className="text-lg font-bold">Loans</h1>
        <p className="text-sm leading-tight text-muted-foreground">
          Manage and issue loans.
        </p>
      </div>
      <div className="grid grid-cols-1 border-b">
        <LoanCollapsible />
        <div className="p-4">
          <LoanTable />
        </div>
      </div>
    </div>
  )
}
