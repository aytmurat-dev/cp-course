"use client";

import { useRouter } from "next/navigation";
import { useActionState, useOptimistic } from "react";
import { Credentials } from "@/components/credentials";
import { SubmitButton } from "@/components/submit-button";
import { Button, Field, FormError, FormSuccess } from "@/components/ui";
import { adminSyncStudent, renameStudent, resetPassword, setManualSolve, type AdminState } from "../../actions";

export function ResetPassword({ id }: { id: number }) {
  const [state, action] = useActionState<AdminState, FormData>(resetPassword, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="secondary" confirm="Yangi parol yaratilsinmi? Eski parol ishlamay qoladi va o'quvchi barcha qurilmalardan chiqariladi.">
        Parolni tiklash
      </SubmitButton>
      <FormError message={state.error} />
      {state.credentials && <Credentials {...state.credentials} />}
    </form>
  );
}

export function RenameStudent({ id, name }: { id: number; name: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(renameStudent, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Ism familiya" name="name" defaultValue={name} required maxLength={100} className="min-w-0 flex-1" autoComplete="off" />
        <Button variant="secondary" type="submit" pending={pending}>
          Saqlash
        </Button>
      </div>
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
    </form>
  );
}

/** AtCoder masalasini qo'lda belgilash; solved — hozir qo'lda belgilangan. */
export function ManualSolve({ id, problemKey, title, solved }: { id: number; problemKey: string; title: string; solved: boolean }) {
  const router = useRouter();
  const [marked, setMarked] = useOptimistic(solved);
  const [state, action, pending] = useActionState<AdminState, FormData>(async (prev, form) => {
    setMarked(!solved);
    const result = await setManualSolve(prev, form);
    router.refresh();
    return result;
  }, {});
  const label = marked ? "Belgini olish" : "Yechildi deb belgilash";
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="problem" value={problemKey} />
      <input type="hidden" name="solved" value={solved ? "0" : "1"} />
      <Button type="submit" pending={pending} variant={marked ? "ghost" : "secondary"} className="px-2 py-1 text-xs" aria-label={`${label}: ${title}`}>
        {label}
      </Button>
      <FormError message={state.error} />
    </form>
  );
}

export function SyncStudent({ id, lastSynced }: { id: number; lastSynced: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(adminSyncStudent, {});
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" type="submit" pending={pending}>
          Hozir sinxronlash
        </Button>
        <span className="text-xs text-muted">Oxirgi: {lastSynced}</span>
      </div>
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
    </form>
  );
}
