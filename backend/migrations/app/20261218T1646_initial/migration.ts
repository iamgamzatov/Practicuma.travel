#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c13a60c1da94ea940806410080161f9555da6383d4bca8bfb8bceeb0a71a9eed/contract';
import endContract from '../../snapshots/c13a60c1da94ea940806410080161f9555da6383d4bca8bfb8bceeb0a71a9eed/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'PartnerRequest',
        columns: [
          col('company', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('region', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('submittedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Tour',
        columns: [
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('currency', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('difficulty', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('duration', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('endDate', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('excludes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('externalId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('groupMax', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('groupMin', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('guide', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('highlights', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('images', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('includes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('isHot', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('itinerary', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('lat', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('lng', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organizerName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('organizerPhone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('organizerTelegram', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('price', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('rating', 'float8', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/float8@1' },
          }),
          col('reviewCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('shortDescription', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startDate', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('tags', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Tour',
        constraint: 'Tour_externalId_key',
        columns: ['externalId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Tour',
        constraint: 'Tour_slug_key',
        columns: ['slug'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
