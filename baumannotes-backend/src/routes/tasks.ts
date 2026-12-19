import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Получить все задачи из всех групп пользователя с его личным статусом выполнения
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        group: { members: { some: { userId: req.userId } } },
      },
      include: {
        completions: {
          where: { userId: req.userId },
          select: { id: true },
        },
      },
      orderBy: { id: 'asc' },
    });

    res.json(
      tasks.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        isCompleted: t.completions.length > 0,
        year: t.year,
        month: t.month,
        day: t.day,
        time: t.time,
        groupId: t.groupId,
      }))
    );

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения задач' });
  }
});

// Создать задачу (только владелец или админ группы)
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, groupId, year, month, day, time } = req.body;

    if (!title || !groupId) {
      res.status(400).json({ message: 'Название задачи и groupId обязательны' });
      return;
    }

    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId!, groupId: Number(groupId) } },
      include: { group: true },
    });

    if (!membership || (!membership.canEdit && membership.group.ownerId !== req.userId)) {
      res.status(403).json({ message: 'У вас нет прав добавлять задачи в эту группу' });
      return;
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description ? String(description).trim() : null, // <-- добавить
        groupId: Number(groupId),
        creatorId: req.userId!,
        year: year ? Number(year) : null,
        month: month ? Number(month) : null,
        day: day ? Number(day) : null,
        time: time ? String(time) : null,
      },
    });

    res.status(201).json({ ...task, isCompleted: false });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка создания задачи' });
  }
});

// Обновить задачу (чекбокс — для любого участника, текст/дату — только для админов)
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const task = await prisma.task.findUnique({
      where: { id },
      include: { group: true },
    });

    if (!task) {
      res.status(404).json({ message: 'Задача не найдена' });
      return;
    }

    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId!, groupId: task.groupId } },
    });

    if (!membership) {
      res.status(403).json({ message: 'Нет доступа к этой группе' });
      return;
    }

    const { title, description, isCompleted, year, month, day, time } = req.body;

    // 1. Личный прогресс (чекбокс) может менять любой участник группы
    if (isCompleted !== undefined) {
      if (Boolean(isCompleted)) {
        await prisma.taskCompletion.upsert({
          where: { userId_taskId: { userId: req.userId!, taskId: id } },
          update: {},
          create: { userId: req.userId!, taskId: id },
        });
      } else {
        await prisma.taskCompletion.deleteMany({
          where: { userId: req.userId!, taskId: id },
        });
      }
    }

    // 2. Редактировать саму задачу могут только админы/владелец
    const hasEditFields = [title, description, year, month, day, time].some((v) => v !== undefined);
    let updatedTask = task;

    if (hasEditFields) {
      if (!membership.canEdit && task.group.ownerId !== req.userId) {
        res.status(403).json({ message: 'Нет прав редактировать задачи в этой группе' });
        return;
      }

      updatedTask = await prisma.task.update({
        where: { id },
        data: {
          ...(title !== undefined && { title: title.trim() }),
          ...(description !== undefined && { description: description ? String(description).trim() : null }),
          ...(year !== undefined && { year: year ? Number(year) : null }),
          ...(month !== undefined && { month: month ? Number(month) : null }),
          ...(day !== undefined && { day: day ? Number(day) : null }),
          ...(time !== undefined && { time: time ? String(time) : null }),
        },
        include: { group: true },
      });
    }

    const completion = await prisma.taskCompletion.findUnique({
      where: { userId_taskId: { userId: req.userId!, taskId: id } },
    });

    res.json({
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description,
      isCompleted: Boolean(completion),
      year: updatedTask.year,
      month: updatedTask.month,
      day: updatedTask.day,
      time: updatedTask.time,
      groupId: updatedTask.groupId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка обновления задачи' });
  }
});

// Удалить задачу (только владелец или админ группы)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const task = await prisma.task.findUnique({
      where: { id },
      include: { group: true },
    });

    if (!task) {
      res.status(404).json({ message: 'Задача не найдена' });
      return;
    }

    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId!, groupId: task.groupId } },
    });

    if (!membership || (!membership.canEdit && task.group.ownerId !== req.userId)) {
      res.status(403).json({ message: 'У вас нет прав удалять задачи в этой группу' });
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
