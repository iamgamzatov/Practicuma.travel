import 'dotenv/config';
import { defineConfig as ormConfig, postgres18, postgresDriver } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

const directUrl = process.env['DIRECT_URL']
if (!directUrl) throw new Error('Переменная DIRECT_URL пуста!')
export default definePrismaConfig({
  orm: ormConfig({
    contract: { path : "./src/prisma/contract.prisma", requiredCapabilities: [...postgres18, ...postgresDriver] },
    db: {
      connection: directUrl,
    },
  }),
});
