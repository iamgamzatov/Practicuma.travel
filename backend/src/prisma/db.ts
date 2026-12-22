import 'dotenv/config';
import 'temporal-polyfill/full/global'
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json';



export const contract = contractFromJson<Contract>(contractJson);

const databaseUrl = process.env['DATABASE_URL']
if (!databaseUrl) throw new Error('Переменная DATABASE_URL пуста!')
export const db = postgres({  
  contract,
  url: databaseUrl,
});
