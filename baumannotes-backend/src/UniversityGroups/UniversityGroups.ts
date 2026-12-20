import { PrismaClient } from '@prisma/client';
import rawData from './groups.json';

const prisma = new PrismaClient();

interface TreeNode {
  abbr?: string;
  name?: string;
  uuid?: string;
  course?: number;
  semester?: number;
  nodeType?: string;
  children?: TreeNode[];
}

interface ParsedGroup {
  bmstuUuid: string;
  name: string;
  faculty: string | null;
  facultyName: string | null;
  department: string | null;
  course: number | null;
  semester: number | null;
}

// Рекурсивный обход дерева с передачей контекста (факультет, кафедра) сверху вниз
function extractGroups(
  node: TreeNode,
  context = { faculty: null as string | null, facultyName: null as string | null, department: null as string | null },
  result: ParsedGroup[] = []
): ParsedGroup[] {
  // Если узел — конечная группа
  if (node.nodeType === 'group' && node.uuid && node.abbr) {
    result.push({
      bmstuUuid: node.uuid,
      name: node.abbr,
      faculty: context.faculty,
      facultyName: context.facultyName,
      department: context.department,
      course: node.course ?? null,
      semester: node.semester ?? null,
    });
    return result;
  }

  // Определяем текущий уровень вложенности, чтобы обновить контекст
  const nextContext = { ...context };
  
  // Уровень факультета (обычно короткий код "АК", "ИУ" и полное имя без "МГТУ" и без цифр в конце)
  if (node.abbr && node.name && !node.abbr.includes('МГТУ') && !node.course) {
    if (!context.faculty) {
      nextContext.faculty = node.abbr;
      nextContext.facultyName = node.name;
    } else if (!context.department) {
      // Следующий уровень вложенности — кафедра (например, "АК1")
      nextContext.department = node.abbr;
    }
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      extractGroups(child, nextContext, result);
    }
  }

  return result;
}

async function main() {
  const groups = extractGroups(rawData.data);
  console.log(`Найдено групп в JSON: ${groups.length}`);

  const { count } = await prisma.universityGroups.createMany({
    data: groups,
    skipDuplicates: true, // Защитит от падения, если в филиалах совпадут названия групп
  });

  console.log(`Успешно добавлено групп: ${count}`);
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
