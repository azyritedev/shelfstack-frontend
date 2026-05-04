"use client"

import { useMutation } from "@tanstack/react-query";
import { Button } from "../ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSet } from "../ui/field";
import { Input } from "../ui/input";
import { apiUrl } from "@/lib/api";
import { Spinner } from "../ui/spinner";
import { useForm } from "@tanstack/react-form";
import z from "zod";

let formSchema = z.object({
    id: z.string().min(2),
    password: z.string().min(1)
})

export default function LoginForm() {
    let loginMutation = useMutation({
        mutationFn: (creds: z.infer<typeof formSchema>) => fetch(apiUrl("/auth/login"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(creds) })
    })

    let form = useForm({
        defaultValues: {
            id: "",
            password: ""
        },
        validators: {
            onSubmit: formSchema
        },
        onSubmit: async ({ value }) => {
            await loginMutation.mutateAsync(value)
        }
    });

    return <form
        onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
        }} className="flex flex-col gap-6 p-6 border">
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
                                    You can find your library card number on the back of your library card
                                    next to the barcode
                                </FieldDescription>
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        )
                    }
                    } />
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
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        )
                    }}
                />
                <Field>
                    <Button type="submit" size="lg" disabled={loginMutation.isPending}>
                        {loginMutation.isPending && <Spinner data-icon="inline-start" />}
                        Login
                    </Button>
                </Field>
            </FieldGroup>
        </FieldSet>
    </form>
}