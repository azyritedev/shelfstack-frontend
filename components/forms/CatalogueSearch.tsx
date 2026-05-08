import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group"

export default function CatalogueSearch() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search the catalogue..." />

      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="default">Search</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
