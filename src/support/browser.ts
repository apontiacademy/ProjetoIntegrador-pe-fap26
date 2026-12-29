import { Browser, chromium } from 'playwright';
import { configAmbiente } from '../data/usuarios';

export async function iniciarNavegador(): Promise<Browser> {
  return chromium.launch({ headless: configAmbiente.headless });
}