import { eq, asc, and, inArray, type SQL } from 'drizzle-orm';
import type { Database } from './db';
import { games, categories, publishers } from '../../db/schema';
import type { Game, Category, Publisher } from '../types/game';

const gameSelection = {
    id: games.id,
    title: games.title,
    description: games.description,
    starRating: games.starRating,
    categoryId: categories.id,
    categoryName: categories.name,
    publisherId: publishers.id,
    publisherName: publishers.name,
};

type GameSelectionRow = {
    id: number;
    title: string;
    description: string;
    starRating: number | null;
    categoryId: number | null;
    categoryName: string | null;
    publisherId: number | null;
    publisherName: string | null;
};

export interface GameFilters {
    categoryIds?: number[];
    publisherId?: number | null;
}

function mapGame(row: GameSelectionRow): Game {
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        starRating: row.starRating,
        category:
            row.categoryId !== null && row.categoryName !== null
                ? { id: row.categoryId, name: row.categoryName }
                : null,
        publisher:
            row.publisherId !== null && row.publisherName !== null
                ? { id: row.publisherId, name: row.publisherName }
                : null,
    };
}

function mapCategory(row: { id: number; name: string }): Category {
    return {
        id: row.id,
        name: row.name,
    };
}

function mapPublisher(row: { id: number; name: string }): Publisher {
    return {
        id: row.id,
        name: row.name,
    };
}

function normalizeCategoryIds(categoryIds: number[] | undefined): number[] {
    if (!categoryIds) {
        return [];
    }

    const parsedIds = categoryIds.filter((id) => Number.isInteger(id) && id > 0);
    return [...new Set(parsedIds)];
}

function normalizePublisherId(publisherId: number | null | undefined): number | null {
    if (publisherId === null || publisherId === undefined) {
        return null;
    }

    return Number.isInteger(publisherId) && publisherId > 0 ? publisherId : null;
}

function baseGamesQuery(db: Database) {
    return db
        .select(gameSelection)
        .from(games)
        .leftJoin(categories, eq(games.categoryId, categories.id))
        .leftJoin(publishers, eq(games.publisherId, publishers.id));
}

/** All games ordered by title. */
export async function getAllGames(db: Database): Promise<Game[]> {
    const rows = await baseGamesQuery(db).orderBy(asc(games.title));
    return rows.map(mapGame);
}

/** Games filtered by one or more categories and an optional publisher, ordered by title. */
export async function getGamesByFilters(db: Database, filters: GameFilters): Promise<Game[]> {
    const normalizedCategoryIds = normalizeCategoryIds(filters.categoryIds);
    const normalizedPublisherId = normalizePublisherId(filters.publisherId);
    const conditions: SQL[] = [];

    if (normalizedCategoryIds.length > 0) {
        conditions.push(inArray(games.categoryId, normalizedCategoryIds));
    }

    if (normalizedPublisherId !== null) {
        conditions.push(eq(games.publisherId, normalizedPublisherId));
    }

    const query = baseGamesQuery(db);
    if (conditions.length === 1) {
        query.where(conditions[0]);
    }
    if (conditions.length > 1) {
        query.where(and(...conditions));
    }

    const rows = await query.orderBy(asc(games.title));
    return rows.map(mapGame);
}

/** All game ids ordered by title. */
export async function getAllGameIds(db: Database): Promise<number[]> {
    const rows = await db.select({ id: games.id }).from(games).orderBy(asc(games.title));
    return rows.map((row) => row.id);
}

/** A single game by id, or null when it does not exist. */
export async function getGameById(db: Database, id: number): Promise<Game | null> {
    const rows = await baseGamesQuery(db).where(eq(games.id, id)).limit(1);
    return rows.length > 0 ? mapGame(rows[0]) : null;
}

/** All categories ordered by name. */
export async function getAllCategories(db: Database): Promise<Category[]> {
    const rows = await db
        .select({ id: categories.id, name: categories.name })
        .from(categories)
        .orderBy(asc(categories.name));
    return rows.map(mapCategory);
}

/** All publishers ordered by name. */
export async function getAllPublishers(db: Database): Promise<Publisher[]> {
    const rows = await db
        .select({ id: publishers.id, name: publishers.name })
        .from(publishers)
        .orderBy(asc(publishers.name));
    return rows.map(mapPublisher);
}
