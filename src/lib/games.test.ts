import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDatabase } from '../../db/test-helpers';
import { categories, publishers, games } from '../../db/schema';
import type { Database } from './db';
import {
    getAllGames,
    getAllCategories,
    getAllGameIds,
    getAllPublishers,
    getGameById,
    getGamesByFilters,
} from './games';

async function seedGames(db: Database, count: number): Promise<void> {
    const [category] = await db
        .insert(categories)
        .values({ name: 'Strategy', description: 'cat' })
        .returning({ id: categories.id });
    const [publisher] = await db
        .insert(publishers)
        .values({ name: 'Pub One', description: 'pub' })
        .returning({ id: publishers.id });

    // Insert titles in reverse-alphabetical order to prove ordering is applied.
    for (let i = count; i >= 1; i--) {
        await db.insert(games).values({
            title: `Game ${String(i).padStart(2, '0')}`,
            description: `Description ${i}`,
            starRating: 4.2,
            categoryId: category.id,
            publisherId: publisher.id,
        });
    }
}

describe('games data-access helpers', () => {
    let db: Database;

    beforeEach(async () => {
        db = await createTestDatabase();
    });

    it('returns all games ordered by title', async () => {
        await seedGames(db, 3);
        const all = await getAllGames(db);
        expect(all.map((g) => g.title)).toEqual(['Game 01', 'Game 02', 'Game 03']);
        expect(all[0].category).toEqual({ id: expect.any(Number), name: 'Strategy' });
        expect(all[0].publisher).toEqual({ id: expect.any(Number), name: 'Pub One' });
    });

    it('returns all game ids ordered by title', async () => {
        await seedGames(db, 3);
        const ids = await getAllGameIds(db);
        const all = await getAllGames(db);
        expect(ids).toEqual(all.map((g) => g.id));
    });

    it('fetches a single game by id', async () => {
        await seedGames(db, 2);
        const ids = await getAllGameIds(db);
        const game = await getGameById(db, ids[0]);
        expect(game?.title).toBe('Game 01');
    });

    it('returns null for a non-existent game', async () => {
        await seedGames(db, 2);
        expect(await getGameById(db, 99999)).toBeNull();
    });

    it('filters by one or more category ids', async () => {
        const [adventureCategory] = await db
            .insert(categories)
            .values({ name: 'Adventure', description: 'adventure games' })
            .returning({ id: categories.id });
        const [strategyCategory] = await db
            .insert(categories)
            .values({ name: 'Strategy', description: 'strategy games' })
            .returning({ id: categories.id });
        const [publisherOne] = await db
            .insert(publishers)
            .values({ name: 'Publisher One', description: 'pub1' })
            .returning({ id: publishers.id });
        const [publisherTwo] = await db
            .insert(publishers)
            .values({ name: 'Publisher Two', description: 'pub2' })
            .returning({ id: publishers.id });

        await db.insert(games).values([
            {
                title: 'Code Atlas',
                description: 'd1',
                starRating: 4.0,
                categoryId: adventureCategory.id,
                publisherId: publisherOne.id,
            },
            {
                title: 'Binary Tactics',
                description: 'd2',
                starRating: 4.4,
                categoryId: strategyCategory.id,
                publisherId: publisherOne.id,
            },
            {
                title: 'Terminal Frontier',
                description: 'd3',
                starRating: 4.8,
                categoryId: strategyCategory.id,
                publisherId: publisherTwo.id,
            },
        ]);

        const bySingleCategory = await getGamesByFilters(db, { categoryIds: [strategyCategory.id] });
        expect(bySingleCategory.map((game) => game.title)).toEqual(['Binary Tactics', 'Terminal Frontier']);

        const byMultipleCategories = await getGamesByFilters(db, {
            categoryIds: [adventureCategory.id, strategyCategory.id],
        });
        expect(byMultipleCategories.map((game) => game.title)).toEqual([
            'Binary Tactics',
            'Code Atlas',
            'Terminal Frontier',
        ]);
    });

    it('combines category and publisher filters', async () => {
        const [adventureCategory] = await db
            .insert(categories)
            .values({ name: 'Adventure', description: 'adventure games' })
            .returning({ id: categories.id });
        const [strategyCategory] = await db
            .insert(categories)
            .values({ name: 'Strategy', description: 'strategy games' })
            .returning({ id: categories.id });
        const [publisherOne] = await db
            .insert(publishers)
            .values({ name: 'Publisher One', description: 'pub1' })
            .returning({ id: publishers.id });
        const [publisherTwo] = await db
            .insert(publishers)
            .values({ name: 'Publisher Two', description: 'pub2' })
            .returning({ id: publishers.id });

        await db.insert(games).values([
            {
                title: 'Code Atlas',
                description: 'd1',
                starRating: 4.0,
                categoryId: adventureCategory.id,
                publisherId: publisherOne.id,
            },
            {
                title: 'Binary Tactics',
                description: 'd2',
                starRating: 4.4,
                categoryId: strategyCategory.id,
                publisherId: publisherOne.id,
            },
            {
                title: 'Terminal Frontier',
                description: 'd3',
                starRating: 4.8,
                categoryId: strategyCategory.id,
                publisherId: publisherTwo.id,
            },
        ]);

        const filteredGames = await getGamesByFilters(db, {
            categoryIds: [strategyCategory.id],
            publisherId: publisherOne.id,
        });

        expect(filteredGames.map((game) => game.title)).toEqual(['Binary Tactics']);
    });

    it('ignores invalid filter ids', async () => {
        await seedGames(db, 2);
        const allGames = await getAllGames(db);

        const filteredGames = await getGamesByFilters(db, {
            categoryIds: [0, -10, 4.5],
            publisherId: 0,
        });

        expect(filteredGames.map((game) => game.id)).toEqual(allGames.map((game) => game.id));
    });

    it('returns categories and publishers ordered by name', async () => {
        await db.insert(categories).values([
            { name: 'Strategy', description: 'c2' },
            { name: 'Adventure', description: 'c1' },
        ]);
        await db.insert(publishers).values([
            { name: 'Zen Labs', description: 'p2' },
            { name: 'Arcade Foundry', description: 'p1' },
        ]);

        const allCategories = await getAllCategories(db);
        const allPublishers = await getAllPublishers(db);

        expect(allCategories.map((category) => category.name)).toEqual(['Adventure', 'Strategy']);
        expect(allPublishers.map((publisher) => publisher.name)).toEqual(['Arcade Foundry', 'Zen Labs']);
    });
});
