import { Button } from "@/components/ui/button";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemTitle,
} from "@/components/ui/item"
import './LessonItem.css'

type LessonItemProps = {
    startTime: string
    endTime: string
    room: string
    type: string
    teacher: string
    subject: string
    onAddTask?: () => void
}

function LessonItem({
    startTime,
    endTime,
    room,
    type,
    teacher,
    subject,
    onAddTask,
}: LessonItemProps) {
    return (
        <div>
            <Item className="lessonItem item flex-1 items-center rounded-3xl border border-zinc-800 bg-zinc-900 p-5 transition-colors hover:border-zinc-500">
                <ItemContent className="gap-0">
                    <div className="flex flex-col gap-1">
                        {room && (
                            <span className="room text-sm font-semibold ">
                                {room}
                            </span>
                        )}

                        {type && (
                            <ItemDescription className="text-sm font-medium text-zinc-400">
                                {type} {startTime} - {endTime}
                            </ItemDescription>
                        )}

                        {teacher && (
                            <ItemDescription className="text-sm font-medium text-zinc-400">
                                {teacher}
                            </ItemDescription>
                        )}
                    </div>
                    <ItemTitle className="mt-4 text-lg font-semibold leading-snug text-zinc-100">
                        {subject}
                    </ItemTitle>
                </ItemContent>
                <ItemActions>
                    <Button
                        size="icon"
                        onClick={onAddTask}
                        className="size-8 rounded-full border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-white"
                    >
                        +
                    </Button>
                </ItemActions>
            </Item>
        </div>
    )
}

export default LessonItem