"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "../ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "../ui/field"
import { Input } from "../ui/input"
import { apiResponse, apiUrl } from "@/lib/api"
import { Spinner } from "../ui/spinner"
import { useForm } from "@tanstack/react-form"
import z from "zod"
import { Member, MemberRole } from "@/lib/domain/auth"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

let formSchema = z.object({
  id: z.string().min(2),
  password: z.string().min(1),
})

export default function LoginForm() {
  const queryClient = useQueryClient()
  const router = useRouter()

  const loginMutation = useMutation({
    onSettled: () => queryClient.refetchQueries({ queryKey: ["whoami"] }),
    mutationFn: (creds: z.infer<typeof formSchema>) =>
      fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(creds),
      }).then(apiResponse),
  })

  const whoamiQuery = useQuery({
    queryKey: ["whoami"],
    queryFn: () => fetch(apiUrl("/auth/whoami")).then(apiResponse<Member>),
    retry: loginMutation.status === "success",
  })

  const form = useForm({
    defaultValues: {
      id: "",
      password: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: ({ value }) => {
      const toastId = toast.loading("Logging in...")
      loginMutation.mutate(value, {
        onError: () => {
          toast.error("Incorrect username or password", {
            id: toastId,
            description: "Please try again.",
          })
          form.setFieldValue("password", "")
        },
        onSuccess: async (data: any) => {
          toast.success(`Logged in as ${data.firstName}!`, { id: toastId })
          console.log(await data)
          // setTimeout(() => {
            // delay to avoid firefox popup
            switch (data.role) {
              case MemberRole.Librarian:
              case MemberRole.Administrator:
                router.replace("/admin")

              default:
                router.replace("/me")
            }
        },
      })
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="flex flex-col gap-6 border p-6"
    >
      <FieldSet>
        <FieldGroup>
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-xl font-bold">Login to your library account</h1>
            <p className="text-sm text-balance text-muted-foreground">
              Enter your library card number below
            </p>
          </div>
          <form.Field
            name="id"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="id">Library Card</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    type="text"
                    placeholder="LX..."
                  />
                  <FieldDescription>
                    You can find your library card number on the back of your
                    library card next to the barcode
                  </FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          <form.Field
            name="password"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    type="password"
                    placeholder="********"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          <Field>
            <Button
              type="submit"
              size="lg"
              disabled={loginMutation.isPending || loginMutation.isSuccess}
            >
              {loginMutation.isPending && <Spinner data-icon="inline-start" />}
              Login
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
