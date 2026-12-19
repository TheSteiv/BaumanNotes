import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

const generateInviteCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const formatGroup = (group: any, currentUserId: number) => {
  const myMembership = group.members?.find((m: any) => m.userId === currentUserId);
  return {
    id: group.id,
    name: group.name,
    isDefault: group.isDefault,
    inviteCode: group.inviteCode,
    ownerId: group.ownerId,
    isOwner: group.ownerId === currentUserId,
    canEdit: group.ownerId === currentUserId || Boolean(myMembership?.canEdit),
    members: (group.members || []).map((m: any) => ({
      userId: m.userId,
      login: m.user?.login || '',
      canEdit: group.ownerId === m.userId || m.canEdit,
      isOwner: group.ownerId === m.userId,
    })),
  };
};

// Получить все группы пользователя
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const groups = await prisma.taskGroup.findMany({
      where: { members: { some: { userId: req.userId } } },
      include: {
        members: {
          include: { user: { select: { login: true } } },
          orderBy: { id: 'asc' },
        },
      },
      orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
    });
    res.json(groups.map((g) => formatGroup(g, req.userId!)));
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
        inviteCode: generateInviteCode(),
        ownerId: req.userId!,
        members: {
          create: { userId: req.userId!, canEdit: true },
        },
      },
      include: {
        members: { include: { user: { select: { login: true } } } },
      },
    });
    res.status(201).json(formatGroup(group, req.userId!));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка создания группы' });
  }
});

router.post('/join', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    if (!code) {
      res.status(400).json({ message: 'Введите код приглашения' });
      return;
    }

    const group = await prisma.taskGroup.findUnique({
      where: { inviteCode: code },
    });

    if (!group) {
      res.status(404).json({ message: 'Группа с таким кодом не найдена' });
      return;
    }

    await prisma.groupMember.upsert({
      where: { userId_groupId: { userId: req.userId!, groupId: group.id } },
      update: {},
      create: { userId: req.userId!, groupId: group.id, canEdit: false },
    });

    const fullGroup = await prisma.taskGroup.findUnique({
      where: { id: group.id },
      include: {
        members: { include: { user: { select: { login: true } } } },
      },
    });

    res.json(formatGroup(fullGroup, req.userId!));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка присоединения к группе' });
  }
});

router.patch('/:id/members/:targetUserId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const groupId = Number(req.params.id);
    const targetUserId = Number(req.params.targetUserId);
    const { canEdit } = req.body;

    const group = await prisma.taskGroup.findUnique({ where: { id: groupId } });
    if (!group || group.ownerId !== req.userId) {
      res.status(403).json({ message: 'Только владелец группы может менять права участников' });
      return;
    }

    if (targetUserId === group.ownerId) {
      res.status(400).json({ message: 'Нельзя изменить права владельца' });
      return;
    }

    await prisma.groupMember.update({
      where: { userId_groupId: { userId: targetUserId, groupId } },
      data: { canEdit: Boolean(canEdit) },
    });

    res.json({ groupId, userId: targetUserId, canEdit: Boolean(canEdit) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка изменения прав' });
  }
});

// Удалить группу (кроме дефолтной)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const group = await prisma.taskGroup.findUnique({ where: { id } });

    if (!group) {
      res.status(404).json({ message: 'Группа не найдена' });
      return;
    }
    if (group.isDefault) {
      res.status(400).json({ message: 'Нельзя удалить основную группу' });
      return;
    }

  if (group.ownerId === req.userId) {
      // Владелец удаляет группу полностью
      await prisma.taskGroup.delete({ where: { id } });
      res.json({ message: 'Группа удалена', id });
    } else {
      // Участник удаляет группу только у себя (выходит)
      await prisma.groupMember.deleteMany({
        where: { groupId: id, userId: req.userId! },
      });
      res.json({ message: 'Вы вышли из группы', id });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка удаления группы' });
  }
});

export default router;
