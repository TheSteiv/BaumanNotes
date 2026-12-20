import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';

const router = Router();

router.get('/:groupUuid', async (req: Request, res: Response): Promise<void> => {
  const groupUuid = String(req.params.groupUuid);
  const forceRefresh = req.query.refresh === 'true';

  try {
    // 1. Ищем расписание в нашей базе
    const cached = await prisma.cachedSchedule.findUnique({
      where: { groupUuid },
    });

    // Если есть в БД и не передан ?refresh=true — сразу отдаём из базы
    if (cached && !forceRefresh) {
      res.json({
        title: cached.title,
        schedule: cached.schedule,
        updatedAt: cached.updatedAt,
      });
      return;
    }

    // 2. Если в базе нет (или нажали кнопку обновления) — идём на сервер МГТУ
    const bmstuHost = 'lks.bmstu.ru';
    const response = await fetch(
      `https://${bmstuHost}/lks-back/api/v1/schedules/groups/${groupUuid}/public`
    );

    if (!response.ok) {
      // Если сервер МГТУ недоступен, но в базе осталась старая версия — отдаём её
      if (cached) {
        res.json({
          title: cached.title,
          schedule: cached.schedule,
          updatedAt: cached.updatedAt,
        });
        return;
      }
      res.status(response.status).json({ message: 'Ошибка загрузки с сервера МГТУ' });
      return;
    }

    const json = await response.json();

    // 3. Сохраняем или обновляем расписание в PostgreSQL
    const saved = await prisma.cachedSchedule.upsert({
      where: { groupUuid },
      update: { title: json.data.title, schedule: json.data.schedule },
      create: { groupUuid, title: json.data.title, schedule: json.data.schedule },
    });

    res.json({
      title: saved.title,
      schedule: saved.schedule,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error('Ошибка расписания:', error);
    res.status(500).json({ message: 'Не удалось получить расписание' });
  }
});

export default router;
