import { chromium, Browser } from 'playwright';

export async function iniciarNavegador(): Promise<Browser> {
  return await chromium.launch({ headless: false });
}