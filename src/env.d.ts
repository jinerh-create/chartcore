/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user: import('./lib/types').User;
    db: D1Database;
    secret: string;
    env: any;
  }
}
