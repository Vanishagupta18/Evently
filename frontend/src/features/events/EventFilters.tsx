import type { SearchFilters } from '../../api/types';
import { button } from '../../components/ui/styles';
import { CATEGORIES } from '../../lib/events';

interface Props {
  filters: SearchFilters;
  onChange: (change: SearchFilters) => void;
  onReset: () => void;
}

const input = 'w-full min-w-0 rounded border border-border bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary tabular-nums';
const caption = 'font-label text-label-sm text-text-secondary';

export function EventFilters({ filters, onChange, onReset }: Props) {
  const bind = (key: keyof SearchFilters) => ({
    value: filters[key] ?? '',
    onChange: (e: { target: { value: string } }) => onChange({ [key]: e.target.value }),
  });
  return (
    <div className="rounded-lg border border-border bg-surface p-md md:p-lg">
      <div className="grid grid-cols-1 items-end gap-md sm:grid-cols-2 lg:grid-cols-5">
        <label className="flex flex-col gap-xs">
          <span className={caption}>Category</span>
          <select className={input} {...bind('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-xs"><span className={caption}>From date</span><input type="date" className={input} {...bind('from')} /></label>
        <label className="flex flex-col gap-xs"><span className={caption}>To date</span><input type="date" className={input} {...bind('to')} /></label>
        <div className="grid grid-cols-2 gap-sm">
          <label className="flex flex-col gap-xs"><span className={caption}>Min price</span><input type="number" min={0} placeholder="$0" className={`${input} !px-sm`} {...bind('minPrice')} /></label>
          <label className="flex flex-col gap-xs"><span className={caption}>Max price</span><input type="number" min={0} placeholder="$150" className={`${input} !px-sm`} {...bind('maxPrice')} /></label>
        </div>
        <button type="button" onClick={onReset} className={button('secondary', 'md', 'min-h-[42px] w-full')}>Reset Filters</button>
      </div>
    </div>
  );
}
