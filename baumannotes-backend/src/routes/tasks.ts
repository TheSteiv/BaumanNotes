import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Получить все задачи пользователя
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.userId },
      orderBy: { id: 'asc' },
    });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения задач' });
  }
});

// Создать задачу
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, groupId, year, month, day, time } = req.body;

    if (!title || !groupId) {
      res.status(400).json({ message: 'Название задачи и groupId обязательны' });
      return;
    }

    const group = await prisma.taskGroup.findFirst({
      where: { id: Number(groupId), userId: req.userId },
    });
    if (!group) {
      res.status(404).json({ message: 'Группа не найдена' });
      return;
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        groupId: Number(groupId),
        userId: req.userId!,
        year: year ? Number(year) : null,
        month: month ? Number(month) : null,
        day: day ? Number(day) : null,
        time: time ? String(time) : null,
      },
    });
    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка создания задачи' });
  }
});

// Обновить задачу (чекбокс выполнения, текст, дату)
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ message: 'Задача не найдена' });
      return;
    }

    const { title, isCompleted, year, month, day, time, groupId } = req.body;

    const updated = await prisma.task.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(isCompleted !== undefined && { isCompleted: Boolean(isCompleted) }),
        ...(year !== undefined && { year: year ? Number(year) : null }),
        ...(month !== undefined && { month: month ? Number(month) : null }),
        ...(day !== undefined && { day: day ? Number(day) : null }),
        ...(time !== undefined && { time: time ? String(time) : null }),
        ...(groupId !== undefined && { groupId: Number(groupId) }),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка обновления задачи' });
  }
});

// Удалить задачу
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ message: 'Задача не найдена' });
      return;
    }

    await prisma.task.delete({ where: { id } });
    res.json({ message: 'Задача удалена', id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка удаления задачи' });
  }
});

export default router;
