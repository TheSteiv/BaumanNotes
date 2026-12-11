import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Получить все группы пользователя
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const groups = await prisma.taskGroup.findMany({
      where: { userId: req.userId },
      orderBy: { id: 'asc' },
    });
    res.json(groups);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения групп' });
  }
});

// Создать новую группу
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      res.status(400).json({ message: 'Название группы обязательно' });
      return;
    }

    const group = await prisma.taskGroup.create({
      data: {
        name: name.trim(),
        userId: req.userId!,
      },
    });
    res.status(201).json(group);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка создания группы' });
  }
});

// Удалить группу (кроме дефолтной)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const group = await prisma.taskGroup.findFirst({
      where: { id, userId: req.userId },
    });

    if (!group) {
      res.status(404).json({ message: 'Группа не найдена' });
      return;
    }
    if (group.isDefault) {
      res.status(400).json({ message: 'Нельзя удалить основную группу' });
      return;
    }

    await prisma.taskGroup.delete({ where: { id } });
    res.json({ message: 'Группа удалена', id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка удаления группы' });
  }
});

export default router;
