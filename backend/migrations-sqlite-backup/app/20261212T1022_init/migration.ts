#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c9cf8d5b6e21e53d31fd0dbb439a694bfbe0c14d403d79264c1fb5934fdfe147/contract';
import endContract from '../../snapshots/c9cf8d5b6e21e53d31fd0dbb439a694bfbe0c14d403d79264c1fb5934fdfe147/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'PartnerRequest',
        columns: [
          col('company', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('email', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('message', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('name', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('phone', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('region', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('submittedAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        table: 'Tour',
        columns: [
          col('category', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('currency', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('description', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('difficulty', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('duration', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('endDate', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('excludes', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('externalId', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('groupMax', 'INTEGER', { codecRef: { codecId: 'sqlite/integer@1' } }),
          col('groupMin', 'INTEGER', { codecRef: { codecId: 'sqlite/integer@1' } }),
          col('guide', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('highlights', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('images', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('includes', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('isHot', 'INTEGER', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'sqlite/boolean@1' },
          }),
          col('itinerary', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('lat', 'REAL', { codecRef: { codecId: 'sqlite/real@1' } }),
          col('lng', 'REAL', { codecRef: { codecId: 'sqlite/real@1' } }),
          col('location', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('organizerName', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('organizerPhone', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('organizerTelegram', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('price', 'REAL', { codecRef: { codecId: 'sqlite/real@1' } }),
          col('rating', 'REAL', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'sqlite/real@1' },
          }),
          col('reviewCount', 'INTEGER', {
            notNull: true,
            default: lit('0'),
            codecRef: { codecId: 'sqlite/integer@1' },
          }),
          col('shortDescription', 'TEXT', {
            notNull: true,
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('slug', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('startDate', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('tags', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('title', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('updatedAt', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
        ],
        constraints: [primaryKey(['id']), unique(['externalId']), unique(['slug'])],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
