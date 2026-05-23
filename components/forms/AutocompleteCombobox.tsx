"use client"

import { useQuery } from "@tanstack/react-query"
import { Combobox } from "../ui/combobox"
import { useState } from "react"
import useDebounce from "@/hooks/useDebounce"
import { apiResponse, apiUrl } from "@/lib/api"
import z from "zod"
import { deepEqual } from "fast-equals"
import { Dialog } from "../ui/dialog"

interface AutocompleteResponse {
  id: string
  label: string
}

export interface AutocompleteComboboxProps<S extends z.ZodObject> {
  endpoint: string
  // The schema used to validate created data
  createDataSchema: S
}

interface AutocompleteRegistryProps {
  label: string
  description?: string
}
export const zAutocompleteRegistry = z.registry<AutocompleteRegistryProps>()

export default function useAutocompleteCombobox<S extends z.ZodObject>(
  props: AutocompleteComboboxProps<S>
) {
  const zItem = z.discriminatedUnion("action", [
    z.object({
      action: z.literal("Connect"),
      id: z.string(),
    }),
    z.object({
      action: z.literal("Create"),
      data: props.createDataSchema,
    }),
  ])

  // z.infer<typeof zItem> does not work here for unknown reasons
  type ZItem =
    | { action: "Connect"; id: string }
    | { action: "Create"; data: z.infer<typeof props.createDataSchema> }

  function AutocompleteCombobox() {
    const [search, setSearch] = useState("")
    const debouncedSearch = useDebounce(search, 250)

    const [dialogOpen, setDialogOpen] = useState(false)

    const autocompleteQuery = useQuery({
      queryKey: ["autocomplete", props.endpoint, debouncedSearch],
      queryFn: async () => {
        const queryString = new URLSearchParams({
          search: debouncedSearch,
        }).toString()
        const res = await fetch(
          apiUrl(`/autocomplete/${props.endpoint}?${queryString}`)
        )
        return apiResponse<AutocompleteResponse[]>(res)
      },
      enabled: search.length !== 0,
    })

    const items: ZItem[] = []

    return (
      <>
        <Combobox
          multiple
          autoHighlight
          filter={null}
          items={items}
          isItemEqualToValue={(a: ZItem, b: ZItem) => {
            if (a.action === "Create") {
              a.data
            }
            if (a.action === "Connect" && b.action === "Connect") {
              return a.id === b.id
            }
            if (a.action === "Create" && b.action === "Create") {
              return deepEqual(a.data, b.data)
            }

            return false
          }}
        ></Combobox>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}></Dialog>
      </>
    )
  }

  return {
    AutocompleteCombobox,
  }
}
