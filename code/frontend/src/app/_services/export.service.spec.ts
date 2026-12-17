import { Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Table, TableModule } from 'primeng/table';
import { SharedTestModule } from '../_testing/shared-test.module';
import { ExportService } from './export.service';

@Component({
  template: `
    <p-table #dt [columns]="cols" [value]="rows" csvSeparator=";" exportFilename="test-export">
      <ng-template pTemplate="header" let-columns>
        <tr>
          @for (col of columns; track col.field) {
            <th>{{ col.header }}</th>
          }
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-rowData let-columns="columns">
        <tr>
          @for (col of columns; track col.field) {
            <td>{{ rowData[col.field] }}</td>
          }
        </tr>
      </ng-template>
    </p-table>
  `,
  standalone: false
})
class TestCsvTableHostComponent {
  @ViewChild('dt') table: Table;
  cols = [
    { field: 'name', header: 'Nazwa' },
    { field: 'price', header: 'Cena' },
    { field: 'complexity', header: 'Wycena' },
    { field: 'date', header: 'Data' }
  ];
  rows = [
    { name: 'Zażółć "gęślą" jaźń', price: 1250.5, complexity: '1.25', date: '2026.12.17' },
    { name: 'Zero', price: 0, complexity: null, date: '2026-12-17' }
  ];
}

describe('ExportService', () => {
  let service: ExportService;
  let fixture: ComponentFixture<TestCsvTableHostComponent>;
  let host: TestCsvTableHostComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTestModule, TableModule],
      declarations: [TestCsvTableHostComponent],
      providers: [ExportService]
    }).compileComponents();
  }));

  beforeEach(() => {
    service = TestBed.inject(ExportService);
    fixture = TestBed.createComponent(TestCsvTableHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function captureExportedCsv(locale: string, columnsToFormat: string[]): Promise<string> {
    let capturedBlob: Blob | null = null;
    spyOn(URL, 'createObjectURL').and.callFake((obj: Blob) => {
      capturedBlob = obj;
      return 'blob:mock';
    });
    spyOn(HTMLAnchorElement.prototype, 'click').and.stub();

    service.exportCsvWithPipe(host.table, columnsToFormat, undefined, locale);

    expect(capturedBlob).withContext('expected PrimeNG exportCSV to build a Blob').not.toBeNull();
    return capturedBlob!.text();
  }

  it('detects semicolon + comma decimals for Polish locale', () => {
    expect(service.getLocaleCsvConfig('pl-PL')).toEqual({
      csvSeparator: ';',
      decimalSeparator: ','
    });
  });

  it('detects comma + dot decimals for English US locale', () => {
    expect(service.getLocaleCsvConfig('en-US')).toEqual({
      csvSeparator: ',',
      decimalSeparator: '.'
    });
  });

  it('exports semicolon-delimited CSV with comma decimals for pl-PL without mutating table rows', async () => {
    const csv = await captureExportedCsv('pl-PL', ['price', 'complexity']);
    const lines = csv.replace(/^\uFEFF/, '').split('\n');

    expect(lines[0]).toBe('"Nazwa";"Cena";"Wycena";"Data"');
    expect(lines[1]).toBe('"Zażółć ""gęślą"" jaźń";"1250,5";"1,25";"2026.12.17"');
    expect(lines[2]).toBe('"Zero";"0";"";"2026-12-17"');

    // Original row data and table settings remain untouched
    expect(host.rows[0].price).toBe(1250.5);
    expect(host.rows[0].complexity).toBe('1.25');
    expect(host.table.csvSeparator).toBe(';');
    expect(host.table.exportFunction).toBeUndefined();
  });

  it('exports comma-delimited CSV with dot decimals for en-US and restores previous table settings', async () => {
    const csv = await captureExportedCsv('en-US', ['price', 'complexity']);
    const lines = csv.replace(/^\uFEFF/, '').split('\n');

    expect(lines[0]).toBe('"Nazwa","Cena","Wycena","Data"');
    expect(lines[1]).toBe('"Zażółć ""gęślą"" jaźń","1250.5","1.25","2026.12.17"');
    expect(lines[2]).toBe('"Zero","0","","2026-12-17"');

    expect(host.table.csvSeparator).toBe(';');
    expect(host.table.exportFunction).toBeUndefined();
  });
});
