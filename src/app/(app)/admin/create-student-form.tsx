"use client";

import { useActionState } from "react";
import { Credentials } from "@/components/credentials";
import { Button, Field, FormError } from "@/components/ui";
import { createStudent, type AdminState } from "./actions";

export function CreateStudentForm({ minPassword }: { minPassword: number }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(createStudent, {});
  return (
    <form action={action} className="card p-5">
      <h2 className="font-extrabold">Yangi o&apos;quvchi</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label="Login" name="username" placeholder="ali_valiyev" defaultValue={state.values?.username} required autoComplete="off" />
        <Field label="Ism familiya" name="name" placeholder="Ali Valiyev" defaultValue={state.values?.name} required maxLength={100} autoComplete="off" />
        <Field
          label="Parol"
          name="password"
          placeholder="bo'sh qolsa — avtomatik"
          hint={`O'zingiz yozsangiz, kamida ${minPassword} belgi`}
          autoComplete="new-password"
        />
      </div>
      <div className="mt-4 space-y-3">
        <FormError message={state.error} />
        {state.credentials && <Credentials {...state.credentials} />}
        <Button type="submit" pending={pending}>
          Qo&apos;shish
        </Button>
      </div>
    </form>
  );
}
