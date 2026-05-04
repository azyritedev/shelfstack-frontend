"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

let client = new QueryClient();

export default function QueryClientWrapper({ children }: React.PropsWithChildren) {
    return <QueryClientProvider client={client}>
        {children}
    </QueryClientProvider>
}