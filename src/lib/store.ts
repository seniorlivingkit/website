// Keeps inquiries and website settings in an Amazon DynamoDB table (see infra/inquiries.yaml).
import { ConditionalCheckFailedException, DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, paginateScan } from '@aws-sdk/lib-dynamodb';
import type { Inquiry } from './inquiries.ts';

export interface Store {
  add(inquiry: Inquiry): Promise<void>;
  all(): Promise<Inquiry[]>;
  get(id: string): Promise<Inquiry | undefined>;
  /** Saves a changed inquiry. False if someone else changed or deleted it first. */
  update(inquiry: Inquiry): Promise<boolean>;
  remove(id: string): Promise<void>;
  getSettings(): Promise<Record<string, unknown> | undefined>;
  saveSettings(settings: Record<string, boolean>): Promise<void>;
}

/** The website's settings are one more item in the same table. Inquiries have random ids. */
const SETTINGS = 'website-settings';

let client: DynamoDBDocumentClient | undefined;

function dynamo(TableName: string): Store {
  const db = (client ??= DynamoDBDocumentClient.from(new DynamoDBClient()));
  return {
    async add(Item) {
      await db.send(new PutCommand({ TableName, Item, ConditionExpression: 'attribute_not_exists(id)' }));
    },
    // Reads the whole table. At a few thousand inquiries that costs a small fraction of a cent.
    async all() {
      const items: Inquiry[] = [];
      for await (const page of paginateScan({ client: db }, { TableName, ConsistentRead: true }))
        items.push(...((page.Items ?? []) as Inquiry[]));
      return items.filter((item) => item.id !== SETTINGS);
    },
    async get(id) {
      if (id === SETTINGS) return undefined;
      const { Item } = await db.send(new GetCommand({ TableName, Key: { id }, ConsistentRead: true }));
      return Item as Inquiry | undefined;
    },
    async update(Item) {
      try {
        await db.send(
          new PutCommand({
            TableName,
            Item,
            ConditionExpression: 'version = :before',
            ExpressionAttributeValues: { ':before': Item.version - 1 },
          }),
        );
        return true;
      } catch (error) {
        if (error instanceof ConditionalCheckFailedException) return false;
        throw error;
      }
    },
    async remove(id) {
      await db.send(new DeleteCommand({ TableName, Key: { id } }));
    },
    async getSettings() {
      const { Item } = await db.send(new GetCommand({ TableName, Key: { id: SETTINGS }, ConsistentRead: true }));
      return Item;
    },
    async saveSettings(settings) {
      await db.send(new PutCommand({ TableName, Item: { ...settings, id: SETTINGS } }));
    },
  };
}

/** Undefined until INQUIRIES_TABLE is set. */
export async function openStore(): Promise<Store | undefined> {
  const table = process.env.INQUIRIES_TABLE;
  if (table) return dynamo(table);
  // `npm run dev` uses made-up people. This is left out of the real build.
  if (import.meta.env.DEV) return (await import('./sample-store.ts')).sampleStore;
}
