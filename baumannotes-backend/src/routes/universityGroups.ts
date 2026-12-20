import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';

const router = Router();

// Получить список групп (с поиском ?search=ИУ5)
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const groups = await prisma.universityGroups.findMany({
      where: search
        ? {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          }
        : undefined,
      select: {
        id: true,
        bmstuUuid: true,
        name: true,
      },
      orderBy: { name: 'asc' },
      take: 30,
    });

    res.json(groups);
  } catch (error) {
    console.error('Ошибка при получении учебных групп:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении групп' });
  }
});

export default router;
