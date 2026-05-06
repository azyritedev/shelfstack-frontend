import Navigation from "@/components/global/Navigation"

export default function PublicLayout({ children }: React.PropsWithChildren) {
  return (
    <>
      <Navigation />
      {children}
    </>
  )
}
