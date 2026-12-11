"use client";

import { useState } from "react";
import { AdminInput } from "@/components/primitives/admin-input";
import { Button } from "@/components/primitives/button";
import { Field } from "@/components/primitives/field";

interface ConfirmSubmitProps {
  target: string;
  label: string;
  inputId: string;
}

/**
 * 危险操作确认（9.2.3）：输入目标名称完全匹配前保持 disabled；
 * 不匹配时不报错，只显示 helper。服务端会再次校验 confirm。
 */
export function ConfirmSubmit({ target, label, inputId }: ConfirmSubmitProps) {
  const [value, setValue] = useState("");
  const matches = value === target;

  return (
    <div className="flex flex-col gap-3">
      <Field id={inputId} label="输入名称确认" hint={matches ? undefined : "输入的名称不匹配"}>
        <AdminInput
          id={inputId}
          name="confirm"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          aria-describedby={matches ? undefined : `${inputId}-hint`}
        />
      </Field>
      <input type="hidden" name="target" value={target} />
      <Button type="submit" disabled={!matches} variant="text" className="self-start">
        {label}
      </Button>
    </div>
  );
}
