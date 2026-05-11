import CatalogueSearch from "@/components/forms/CatalogueSearch"

export default function Page() {
  return (
    <div>
      <div
        className="justify-left flex flex-row"
        style={{
          backgroundImage: "url('/background.jpg')",
          backgroundSize: "cover",
        }}
      >
        <div className="flex-1 py-28 pl-16 backdrop-brightness-50 dark:backdrop-brightness-25">
          <h1 className="text-5xl leading-tight font-bold text-white">
            Welcome to your
            <br />
            Online Library
          </h1>
          <div className="mr-32 mt-8">
            <CatalogueSearch className="py-6" />
          </div>
        </div>
      </div>
      {/* <div className="flex justify-center bg-sidebar px-32 py-8 text-lg"></div> */}
      <div className="px-16 py-8">
        <h2 className="text-2xl font-bold">New Arrivals</h2>
      </div>
    </div>
  )
}
