import { Injectable, Output } from '@angular/core';
import {Table} from 'primeng/table';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

constructor() 
  { }
     /**
   * @description Zapisuje dane w csv , zamieniala kropkę na przecinek (wydaje sie zbedne w tym momencie)
   * @param table Tabela do eksportu
   * @param columnsToFormat Kolumny jakie mają być zmienione 
   * @param options Paramet opcjonalny, określa dodakowe opcje eksportu do csv z obiektu @type Table
   * 
   */
    exportCsvWithPipe (table: Table, columnsToFormat: string [], options?:any) {
      let isOptions = options ? true: false;
      /* if (table.value && columnsToFormat){
        table.value.forEach(record=> {
          columnsToFormat.forEach(col => {
            if (record[col] ) {
              record[col] = record[col].toString().replace('.',',');
            }            
          });     
      }); */
      if (options) {
        table.exportCSV(options);
      } else {
        table.exportCSV();
      } 
       /*  table.value.forEach(record=> {
          columnsToFormat.forEach(col => {
            if (record[col]) {
              record[col] = Number(record[col].toString().replace(',','.'));
            }               
          });     
      }); */
    }

}
