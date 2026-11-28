import './LeftBlock.css';
import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent } from "@/components/ui/card"
import { Groups } from './Groups/Groups';
import { type Group } from '../LeftBlock/Groups/Groups';

type LeftBlockProps = {
  groups: Group[];
  onAddGroup: (newGroup: Group) => void;
  onToggleGroup: (id: number) => void;
  onToggleAll: (nextValue: boolean) => void;
};

function LeftBlock({ groups, onAddGroup, onToggleGroup, onToggleAll }: LeftBlockProps) {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const [timeZone, setTimeZone] = React.useState<string | undefined>(undefined)
 
  React.useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  }, [])

  return (
    <>
      <div className="LeftBlock">
        <h2>Календарь </h2>
        <Card className="mx-auto w-fit p-0 card">
          <CardContent className="p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              timeZone={timeZone}
              className="calendar"
              modifiersClassNames={{
                selected: "selected-day",
              }}
              fixedWeeks 
            />
          </CardContent>
        </Card>
        <h1>{date?.toDateString()}</h1>
        
        <h2>Группы {}</h2>
        <Groups 
          groups={groups} 
          onAddGroup={onAddGroup} 
          onToggleGroup={onToggleGroup} 
          onToggleAll={onToggleAll} 
        />
      </div>

    </>
  );
}

export default LeftBlock