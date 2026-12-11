import { Button } from "./button";
import { Input } from "./input";

interface SearchFormProps {
  action: string;
  defaultValue?: string;
  placeholderLabel: string;
  id: string;
  /** 保留当前筛选/排序参数，避免提交搜索时丢失状态。 */
  preserve?: Record<string, string | undefined>;
}

/** 单一下边框搜索框（宽 240px），无侧栏、无下拉（6.3）。 */
export function SearchForm({
  action,
  defaultValue,
  placeholderLabel,
  id,
  preserve,
}: SearchFormProps) {
  return (
    <form action={action} method="get" role="search" className="flex shrink-0 items-end gap-3">
      {preserve
        ? Object.entries(preserve)
            .filter(([, value]) => Boolean(value))
            .map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))
        : null}
      <label htmlFor={id} className="sr-only">
        {placeholderLabel}
      </label>
      <div className="w-60 shrink-0">
        <Input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          autoComplete="off"
          aria-label={placeholderLabel}
        />
      </div>
      <Button type="submit" variant="text" className="whitespace-nowrap">
        搜索
      </Button>
    </form>
  );
}
