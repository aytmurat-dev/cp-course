"use client";

import { useRouter } from "next/navigation";
import { useActionState, useOptimistic } from "react";
import { Button, FormError } from "./ui";

type State = { error?: string };

/**
 * AtCoder masalasini qo'lda "yechildi" deb belgilash yoki belgini olish; solved — hozir qo'lda belgilangan.
 * Sahifani shu yerda yangilaymiz: server action ichida yangilansa, javob butun sahifani kutib qoladi.
 */
export function ManualSolve(props: {
  action: (prev: State, form: FormData) => Promise<State>;
  /** Admin uchun: o'quvchi id'si. */
  id?: number;
  problemKey: string;
  title: string;
  solved: boolean;
}) {
  const { id, problemKey, title, solved } = props;
  const router = useRouter();
  const [marked, setMarked] = useOptimistic(solved);
  const [state, action, pending] = useActionState<State, FormData>(async (prev, form) => {
    setMarked(!solved);
    const result = await props.action(prev, form);
    router.refresh();
    return result;
  }, {});
  const label = marked ? "Belgini olish" : "Yechildi deb belgilash";
  return (
    <form action={action}>
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="problem" value={problemKey} />
      <input type="hidden" name="solved" value={solved ? "0" : "1"} />
      <Button type="submit" pending={pending} variant={marked ? "ghost" : "secondary"} className="px-2 py-1 text-xs" aria-label={`${label}: ${title}`}>
        {label}
      </Button>
      <FormError message={state.error} />
    </form>
  );
}
