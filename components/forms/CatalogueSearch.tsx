"use client"

import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group"
import { useState } from "react"
import Link from "next/link"

export default function CatalogueSearch({ className }: { className?: string }) {
  const [search, setSearch] = useState("")

  return (
    <InputGroup className={className}>
      <InputGroupAddon className="mx-2">
        <Search className="block size-4" />
      </InputGroupAddon>
      <InputGroupInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="text-md!"
        placeholder="Search the catalogue..."
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="default" asChild>
          <Link href={`/catalogue?q=${search}`}>Search</Link>
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
