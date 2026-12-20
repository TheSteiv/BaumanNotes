import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const generateInviteCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const router = Router();

const generateToken = (userId: number): string => {
  const secret = process.env.JWT_SECRET as string;
  return jwt.sign({ userId }, secret, { expiresIn: '30d' });
};

// Регистрация
router.post('/register', async (req, res: Response): Promise<void> => {
  try {
    const { login, password, bmstuGroupId } = req.body;

    if (!login || !password || password.length < 4) {
      res.status(400).json({ message: 'Логин обязателен, пароль минимум 4 символа' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { login } });
    if (existingUser) {
      res.status(409).json({ message: 'Пользователь с таким логином уже существует' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (bmstuGroupId) {
      const groupExists = await prisma.universityGroups.findUnique({
        where: { bmstuUuid: bmstuGroupId },
      });
      if (!groupExists) {
        res.status(400).json({ message: 'Выбранная учебная группа не найдена' });
        return;
      }
    }

    const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        login,
        passwordHash,
        bmstuGroupId: bmstuGroupId || null,
      },
      select: { id: true, login: true, bmstuGroupId: true },
    });

    await tx.taskGroup.create({
      data: {
        name: 'Мои задачи',
        isDefault: true,
        inviteCode: generateInviteCode(),
        ownerId: newUser.id,
        members: {
          create: { userId: newUser.id, canEdit: true },
        },
      },
    });

    return newUser;
  });


    const token = generateToken(user.id);
    res.status(201).json({ token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации' });
  }
});

// Вход
router.post('/login', async (req, res: Response): Promise<void> => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      res.status(400).json({ message: 'Введите логин и пароль' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { login } });
    if (!user) {
      res.status(401).json({ message: 'Неверный логин или пароль' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ message: 'Неверный логин или пароль' });
      return;
    }

    const token = generateToken(user.id);
    res.json({
      token,
      user: {
        id: user.id,
        login: user.login,
        bmstuGroupId: user.bmstuGroupId,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера при входе' });
  }
});

// Проверка текущего пользователя по токену
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        login: true,
        bmstuGroupId: true,
      },
    });

    if (!user) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
