import LoanList from "@/components/admin/loans/LoanList"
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
      <div className="grid grid-cols-2 border-b">
        <div className="border-r p-4">
          <Card>
            <CardHeader>
              <CardTitle>Issue a new Loan</CardTitle>
              <CardDescription>
                Issue a loan to a member of the library
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoanForm />
            </CardContent>
          </Card>
        </div>
        <div>
          <LoanList/>
        </div>
      </div>
    </div>
  )
}
