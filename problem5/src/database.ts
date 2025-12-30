import sqlite3 from 'sqlite3';
import { Resource } from './types';

const DB_PATH = './database.db';

export class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('Connected to SQLite database');
        this.initializeTables();
      }
    });
  }

  private initializeTables(): void {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    this.db.run(createTableQuery, (err) => {
      if (err) {
        console.error('Error creating table:', err);
      } else {
        console.log('Table initialized successfully');
      }
    });
  }

  create(resource: Resource): Promise<number> {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO resources (name, description, status)
        VALUES (?, ?, ?)
      `;
      this.db.run(
        query,
        [resource.name, resource.description || null, resource.status || null],
        function (err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  findAll(filters: {
    status?: string;
    name?: string;
    limit?: number;
    offset?: number;
  }): Promise<Resource[]> {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM resources WHERE 1=1';
      const params: any[] = [];

      if (filters.status) {
        query += ' AND status = ?';
        params.push(filters.status);
      }

      if (filters.name) {
        query += ' AND name LIKE ?';
        params.push(`%${filters.name}%`);
      }

      query += ' ORDER BY id DESC';

      if (filters.limit) {
        query += ' LIMIT ?';
        params.push(filters.limit);
      }

      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }

      this.db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as Resource[]);
        }
      });
    });
  }

  findById(id: number): Promise<Resource | null> {
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM resources WHERE id = ?';
      this.db.get(query, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve((row as Resource) || null);
        }
      });
    });
  }

  update(id: number, resource: Partial<Resource>): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const fields: string[] = [];
      const values: any[] = [];

      if (resource.name !== undefined) {
        fields.push('name = ?');
        values.push(resource.name);
      }
      if (resource.description !== undefined) {
        fields.push('description = ?');
        values.push(resource.description);
      }
      if (resource.status !== undefined) {
        fields.push('status = ?');
        values.push(resource.status);
      }

      fields.push('updatedAt = CURRENT_TIMESTAMP');
      values.push(id);

      const query = `UPDATE resources SET ${fields.join(', ')} WHERE id = ?`;

      this.db.run(query, values, function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  }

  delete(id: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const query = 'DELETE FROM resources WHERE id = ?';
      this.db.run(query, [id], function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  }

  close(): void {
    this.db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed');
      }
    });
  }
}

export const database = new Database();

