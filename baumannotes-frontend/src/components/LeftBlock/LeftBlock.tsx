import './LeftBlock.css';
import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Groups, type Group } from './Groups/Groups';

type LeftBlockProps = {
  groups: Group[];
  onAddGroup: (newGroup: Group) => void;
  onToggleGroup: (id: number) => void;
  onToggleAll: (nextValue: boolean) => void;
  selectedDate: Date | undefined;
  onSelectDate: (date: Date | undefined) => void;
};

function LeftBlock({ 
  groups, 
  onAddGroup, 
  onToggleGroup, 
  onToggleAll,
  selectedDate,
  onSelectDate
}: LeftBlockProps) {
  const [timeZone, setTimeZone] = React.useState<string | undefined>(undefined);
 
  React.useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  return (

    <div className="LeftBlock">
      <h2>Календарь</h2>
      <Card className="mx-auto w-fit p-0 card">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={onSelectDate}
            timeZone={timeZone}
            className="calendar"
            modifiersClassNames={{
              selected: "selected-day",
            }}
            fixedWeeks 
          />
        </CardContent>
      </Card>
      
      <h2>Группы</h2>
      <Groups 
        groups={groups} 
        onAddGroup={onAddGroup} 
        onToggleGroup={onToggleGroup} 
        onToggleAll={onToggleAll} 
      />
    </div>
  );
}

export default LeftBlock;
