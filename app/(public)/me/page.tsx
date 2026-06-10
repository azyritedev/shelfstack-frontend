"use client"

import { PanelLeftIcon } from "lucide-react"

export default function MePage() {
  return (
    <div>
      <div className="border-b px-6 py-4">
        <h1 className="text-lg font-bold">My Library</h1>
      </div>
      <div className="mx-6 mt-4">
        <p className="text-sm">
          Welcome to the Shelfstack Library system. Here you can load a digital
          version of your library cards, view your current loans, request
          renewals and browse the catalogue.{" "}
          <b>
            To get started, use the links on the sidebar to view the specific
            pages.
          </b>{" "}
          Mobile users may have to click the{" "}
          <PanelLeftIcon className="inline size-4" /> icon to open the sidebar.
        </p>
        <p className="text-sm leading-loose">
          <i>Thank you</i> for being a patron of the library!
        </p>
      </div>
    </div>
  )
}
