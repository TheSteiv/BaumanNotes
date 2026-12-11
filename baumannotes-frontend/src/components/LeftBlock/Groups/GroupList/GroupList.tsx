import { Button } from "@/components/ui/button"
import "./GroupList.css"

type Group = {
  id: number;
  title: string;
  selected: boolean;
};

type GroupListProps = {
  groups: Group[];
  onToggle: (id: number) => void;
};

export function GroupList({ groups, onToggle }: GroupListProps) {
  if (groups.length === 0) {
    return <p>Список групп пуст</p>;
  }

  return (
    <ul>
      {groups.map((group) => (
        <li key={group.id}>
            <div className="group_div">
                <Button
                    size="icon"
                    className="size-5 rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-white group-data-[completed=true]/item:bg-zinc-800/50 group-data-[completed=true]/item:text-zinc-400"
                    onClick={() => onToggle(group.id)}>
                    {group.selected ? "✓" : ""}
                </Button>
                <span>{group.title}</span>
            </div>
        </li>
      ))}
    </ul>
  );
}
