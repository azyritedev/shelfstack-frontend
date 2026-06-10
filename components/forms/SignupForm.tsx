"use client"

import { AuthStatus, useAuth } from "@/hooks/auth"
import { apiJsonBody, apiResponse, apiUrl } from "@/lib/api"
import { zSignup } from "@/lib/domain/library"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { redirect, useRouter } from "next/navigation"
import { toast } from "sonner"
import z from "zod"
import { Skeleton } from "../ui/skeleton"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "../ui/field"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Spinner } from "../ui/spinner"
import Link from "next/link"

const formSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  password: z.string().min(8, "Minimum password length is 8 characters"),
})

export default function SignupForm() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const auth = useAuth()

  interface SignupProps {
    firstName: string
    lastName: string
    password: string
  }

  const signupMutation = useMutation({
    mutationFn: (body: SignupProps) =>
      fetch(apiUrl("/auth/signup"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiJsonBody(body),
      }).then(apiResponse<z.infer<typeof zSignup>>),
    onSuccess: (data) => {
      router.push(`/login?q=${data.id}`)
    },
  })

  const form = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      password: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: ({ value }) => {
      const toastId = toast.loading("Logging in...")
      signupMutation.mutate(value, {
        onError: () => {
          toast.error("Failed to sign up", {
            id: toastId,
            description: "Please try again.",
          })
          form.setFieldValue("password", "")
        },
        onSuccess: () => {
          toast.success("Thank you for signing up!", {
            id: toastId,
            description:
              "Please log in with your password. Your library card number has been prefilled for you. Please remember this (this is also available in your dashboard as a virtual card).",
          })
        },
      })
    },
  })

  if (auth.state.status === AuthStatus.Loading) {
    return <Skeleton className="h-96 w-full border" />
  }

  if (auth.state.status === AuthStatus.Authenticated) {
    redirect("/me")
  }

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
            <h1 className="text-xl font-bold">Sign up for a Library Account</h1>
            <p className="text-sm text-balance text-muted-foreground">
              Fill out the form below to sign up for a new library account.
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Log in instead
              </Link>
              .
            </p>
          </div>
          <form.Field
            name="firstName"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    type="text"
                    placeholder=""
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />{" "}
          <form.Field
            name="lastName"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    type="text"
                    placeholder=""
                  />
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
                  <FieldDescription>
                    Your password must be at least 8 characters long.
                  </FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />
          <Field>
            <Button
              type="submit"
              size="lg"
              disabled={signupMutation.isPending || signupMutation.isSuccess}
            >
              {signupMutation.isPending && <Spinner data-icon="inline-start" />}
              Sign Up
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
