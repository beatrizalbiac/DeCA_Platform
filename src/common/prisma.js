// Cliente de Prisma compartido por todos los módulos.
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
