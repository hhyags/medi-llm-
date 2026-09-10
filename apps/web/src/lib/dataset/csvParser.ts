// MedFlow AI CRM — Streaming CSV Parser & Validator
import fs from 'fs';
import readline from 'readline';

/**
 * Parses a single CSV line according to RFC 4180 rules (handles quoted commas and escapes).
 */
export function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Streams a CSV file line-by-line and processes records in batches.
 * Avoids loading multi-gigabyte/hundred-thousand line datasets into RAM all at once.
 */
export async function streamCSV<T = Record<string, string>>(
  filePath: string,
  onRecord: (record: T, index: number) => void | Promise<void>,
  options: {
    maxRecords?: number;
    filter?: (row: Record<string, string>) => boolean;
  } = {}
): Promise<{ totalLines: number; processedRecords: number; headers: string[] }> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`CSV file not found: ${filePath}`);
  }

  const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let headers: string[] = [];
  let lineCount = 0;
  let processedCount = 0;

  for await (const line of rl) {
    lineCount++;
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (lineCount === 1) {
      headers = parseCSVLine(trimmed);
      continue;
    }

    const values = parseCSVLine(trimmed);
    const row: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      row[headers[i]] = values[i] !== undefined ? values[i] : '';
    }

    if (options.filter && !options.filter(row)) {
      continue;
    }

    await onRecord(row as unknown as T, processedCount);
    processedCount++;

    if (options.maxRecords && processedCount >= options.maxRecords) {
      break;
    }
  }

  return {
    totalLines: lineCount,
    processedRecords: processedCount,
    headers
  };
}
