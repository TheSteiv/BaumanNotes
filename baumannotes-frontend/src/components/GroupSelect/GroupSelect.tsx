import { useEffect, useRef, useState } from 'react';
import "./GroupSelect.css"

type GroupOption = {
  id: string;
  bmstuUuid: string;
  name: string;
};

export function GroupSelect({
  onSelect,
}: {
  onSelect: (bmstuUuid: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<GroupOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // 1. Создаём ref для корневого контейнера компонента
  const containerRef = useRef<HTMLDivElement>(null);

  // 2. Закрываем список при клике вне контейнера (или при переходе Tab-ом в другое поле)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/university-groups?search=${encodeURIComponent(query)}`);
        if (!res.ok) return;
        const data = await res.json();
        setOptions(data);
      } catch (e) {
        console.error(e);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleChoose = (group: GroupOption) => {
    setQuery(group.name);
    setIsOpen(false);
    onSelect(group.bmstuUuid);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <input
        className='groupRegisterInput'
        type="text"
        placeholder="Начните вводить группу"
        value={query}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          onSelect('');
        }}
      />

      {isOpen && options.length > 0 && (
        <ul
        className='groupReglist'
        >
          {options.map((group) => (
            <li
              key={group.id}
              onClick={() => handleChoose(group)}
            >
              {group.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
