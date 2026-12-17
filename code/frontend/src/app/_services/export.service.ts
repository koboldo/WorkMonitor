import { Injectable } from '@angular/core';
import { Table } from 'primeng/table';

export interface CsvLocaleConfig {
  csvSeparator: ';' | ',';
  decimalSeparator: ',' | '.';
}

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  constructor() { }

  /**
   * Detects the browser locale's decimal separator (',' vs '.') and pairs it with the
   * matching Excel CSV cell separator (';' for ','-decimal locales, ',' for '.'-decimal locales).
   */
  public getLocaleCsvConfig(locale?: string): CsvLocaleConfig {
    const decimalPart = new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find(part => part.type === 'decimal')?.value;
    const decimalSeparator: ',' | '.' = decimalPart === ',' ? ',' : '.';
    return {
      csvSeparator: decimalSeparator === ',' ? ';' : ',',
      decimalSeparator
    };
  }

  /**
   * @description Zapisuje dane w CSV z separatorem kolumn i dziesiętnym dopasowanym do ustawień przeglądarki
   * @param table Tabela do eksportu
   * @param columnsToFormat Kolumny liczbowe, których separator dziesiętny ma być dopasowany
   * @param options Parametr opcjonalny, określa dodatkowe opcje eksportu do CSV z obiektu @type Table
   * @param locale Opcjonalny kod locale (domyślnie z przeglądarki)
   */
  exportCsvWithPipe(table: Table, columnsToFormat: string[] = [], options?: any, locale?: string): void {
    const { csvSeparator, decimalSeparator } = this.getLocaleCsvConfig(locale);
    const columnsSet = new Set(columnsToFormat || []);

    const prevSeparator = table.csvSeparator;
    const prevExportFunction = table.exportFunction;

    table.csvSeparator = csvSeparator;
    table.exportFunction = (event: { data: any; field: string }) => {
      if (event.data == null) {
        return '';
      }
      let str = String(event.data);
      if (columnsSet.has(event.field)) {
        if (decimalSeparator === ',' && /^-?\d+\.\d+$/.test(str)) {
          str = str.replace('.', ',');
        } else if (decimalSeparator === '.' && /^-?\d+,\d+$/.test(str)) {
          str = str.replace(',', '.');
        }
      }
      return str.replace(/"/g, '""');
    };

    try {
      if (options) {
        table.exportCSV(options);
      } else {
        table.exportCSV();
      }
    } finally {
      table.csvSeparator = prevSeparator;
      table.exportFunction = prevExportFunction;
    }
  }
}
