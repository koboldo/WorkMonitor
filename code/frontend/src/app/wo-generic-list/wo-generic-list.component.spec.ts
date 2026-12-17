import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { WoGenericListComponent } from './wo-generic-list.component';
import { ToolsService, WorkTypeService } from '../_services/index';
import { ExportService } from '../_services/export.service';
import { TableSummary } from '../_models/tableSummary';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoDetailsStubComponent } from '../_testing/child-stubs';
import {
  createExportServiceSpy,
  createMockOrder,
  createToolsServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WoGenericListComponent', () => {
  let component: WoGenericListComponent;
  let fixture: ComponentFixture<WoGenericListComponent>;
  let exportServiceSpy: jasmine.SpyObj<ExportService>;

  beforeEach(waitForAsync(() => {
    exportServiceSpy = createExportServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoGenericListComponent, WoDetailsStubComponent],
      providers: [
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: ExportService, useValue: exportServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoGenericListComponent);
    component = fixture.componentInstance;
    component.exportFileName = 'orders.csv';
    component.columns = [{ field: 'workNo', header: 'Zlecenie' }];
    component.columnsToPipe = ['price'];
    component.list = [createMockOrder({ id: 1, workNo: 'WO-1' })];
    const summary = new TableSummary();
    summary.summaryPrice = 100;
    component.summaryForTable = summary;
    fixture.detectChanges();
  });

  it('should create and bind inputs', () => {
    expect(component).toBeTruthy();
    expect(component.exportFileName).toBe('orders.csv');
    expect(component.list.length).toBe(1);
    expect(component.summaryForTable.summaryPrice).toBe(100);
  });

  it('should open details dialog and delegate csv export', () => {
    const order = component.list[0];
    component.showWoDetails(order);
    expect(component.displayDetailsDialog).toBeTrue();
    expect(component.selectedOrder).toEqual(order);

    component.customExportCsv({} as any);
    expect(exportServiceSpy.exportCsvWithPipe).toHaveBeenCalledWith({} as any, ['price']);
  });
});
