/**
 * Remembers the last countries the user sent between (`lastCountries.ts`)
 * Owner: Member 2 (Local Persistence). AsyncStorage key: `worldsend:last-countries`.
 * Every read is safe: nothing stored, or damaged data, simply returns null.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReceiveCountry, SendCountry } from "../types/models";

const KEY = "worldsend:last-countries";
const FROM: string[] = ["CA", "US", "GB"];
const TO: string[] = ["PH", "NG", "IN", "KE", "MX"];

export type LastCountries = { from: SendCountry; to: ReceiveCountry };

export async function loadLastCountries(): Promise<LastCountries | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<LastCountries>;
    if (v.from && v.to && FROM.includes(v.from) && TO.includes(v.to)) {
      return { from: v.from, to: v.to };
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveLastCountries(value: LastCountries): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // not critical: the next open just uses the default countries
  }
}
