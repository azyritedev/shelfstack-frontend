import CatalogueSearch from "@/components/forms/CatalogueSearch"

export default function Page() {
  return (
    <div>
      <div className="justify-left flex flex-row border-b py-32 pl-16">
        <h1 className="text-5xl leading-tight font-bold">
          Welcome to your
          <br />
          Online Library
        </h1>
      </div>
      <div className="flex justify-center bg-secondary py-8 px-32">
        <CatalogueSearch />
      </div>
      <div className="px-16 py-8">
        <h2 className="font-bold text-2xl">New Arrivals</h2>
      </div>
    </div>
  )
}
