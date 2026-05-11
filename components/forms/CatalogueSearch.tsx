import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group"

export default function CatalogueSearch({ className }: { className?: string }) {
  return (
    <InputGroup className={className}>
      <InputGroupAddon className="mx-2">
        <Search className="block size-4" />
      </InputGroupAddon>
      <InputGroupInput
        className="text-md!"
        placeholder="Search the catalogue..."
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="default">
          Search
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
