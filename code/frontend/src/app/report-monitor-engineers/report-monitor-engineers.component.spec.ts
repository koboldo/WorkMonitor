import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportMonitorEngineersComponent } from './report-monitor-engineers.component';
import { WOService, UserService, WorkTypeService, DictService, AlertService, ToolsService, TimesheetService } from '../_services/index';
import { ExportService } from 'app/_services/export.service';
import { ReportService } from 'app/_services/report.service';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { FieldsetModule } from 'primeng/fieldset';
import { FullCalendarModule } from 'primeng/fullcalendar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ReportMonitorEngineersComponent', () => {
  let component: ReportMonitorEngineersComponent;
  let fixture: ComponentFixture<ReportMonitorEngineersComponent>;

  let woServiceSpy: jasmine.SpyObj<WOService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let workTypeServiceSpy: jasmine.SpyObj<WorkTypeService>;
  let dictServiceSpy: jasmine.SpyObj<DictService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let exportServiceSpy: jasmine.SpyObj<ExportService>;
  let reportServiceSpy: jasmine.SpyObj<ReportService>;

  beforeEach(async(() => {
    woServiceSpy = jasmine.createSpyObj('WOService', ['getOrderById', 'getOrdersByWorkNo']);
    userServiceSpy = jasmine.createSpyObj('UserService', ['getAllStaff', 'getUtilizationReportData']);
    workTypeServiceSpy = jasmine.createSpyObj('WorkTypeService', ['init', 'getAllWorkTypes', 'getWorkTypeColor']);
    dictServiceSpy = jasmine.createSpyObj('DictService', ['init', 'getOffice', 'getRole', 'getWorkStatus']);
    alertServiceSpy = jasmine.createSpyObj('AlertService', ['warn', 'info', 'error']);
    toolsServiceSpy = jasmine.createSpyObj('ToolsService', ['formatDate', 'getCurrentDateDayOperation', 'parseDate', 'getUserById']);
    timesheetServiceSpy = jasmine.createSpyObj('TimesheetService', ['getByDates']);
    exportServiceSpy = jasmine.createSpyObj('ExportService', ['exportCsvWithPipe']);
    reportServiceSpy = jasmine.createSpyObj('ReportService', ['getRatingCollectionForDropDown', 'getIconAndColorForUserUtilization']);

    // Mock returns
    userServiceSpy.getAllStaff.and.returnValue(of([]));
    userServiceSpy.getUtilizationReportData.and.returnValue(of([])); // Add this line
    workTypeServiceSpy.getAllWorkTypes.and.returnValue(of([]));
    reportServiceSpy.getRatingCollectionForDropDown.and.returnValue([]);
    toolsServiceSpy.getCurrentDateDayOperation.and.returnValue(new Date());

    TestBed.configureTestingModule({
      imports: [ 
        FormsModule,
        PanelModule,
        CalendarModule,
        ButtonModule,
        TableModule,
        InputTextModule,
        DropdownModule,
        ChartModule,
        DialogModule,
        FieldsetModule,
        FullCalendarModule,
        NoopAnimationsModule
      ],
      declarations: [ ReportMonitorEngineersComponent ],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: WorkTypeService, useValue: workTypeServiceSpy },
        { provide: DictService, useValue: dictServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: ExportService, useValue: exportServiceSpy },
        { provide: ReportService, useValue: reportServiceSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportMonitorEngineersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should search and process report data', () => {
    const mockReportData = [{ id: 1, firstName: 'John', lastName: 'Doe', roleCode: ['DEV'] }] as any;
    userServiceSpy.getUtilizationReportData.and.returnValue(of(mockReportData));
    timesheetServiceSpy.getByDates.and.returnValue(of([]));
    reportServiceSpy.getIconAndColorForUserUtilization.and.returnValue({ icon: 'fa-check', color: 'green' });
    dictServiceSpy.getRole.and.returnValue('Developer');

    component.search();

    expect(userServiceSpy.getUtilizationReportData).toHaveBeenCalled();
    expect(timesheetServiceSpy.getByDates).toHaveBeenCalled();
    // Verify that reports are populated
    expect(component.reports).toEqual(mockReportData);
  });

  it('should handle order click event', () => {
    const mockEvent = { event: { id: 123, title: 'WO-123' } };
    const mockOrder = { id: 123, workNo: 'WO-123' };
    component.selectedReport = { workOrders: [mockOrder] } as any;

    woServiceSpy.getOrderById.and.returnValue(of(mockOrder as any));

    component.handleOrderClick(mockEvent);

    expect(woServiceSpy.getOrderById).toHaveBeenCalledWith(123);
    // Expect selectedOrder to be set and dialog to open (indirectly via showOrder)
    expect(component.orderDialogDisplay).toBeTrue();
  });

  it('should calculate averages correctly', () => {
    component.chartsReady = true;
    component.chartEarnedData = {
        datasets: [{ data: [100] }, { data: [200] }]
    };
    expect(component.getAvgMoney()).toBe(150);

    component.chartUtilizationData = {
        datasets: [{ data: [50] }, { data: [70] }]
    };
    expect(component.getAvgUtilization()).toBe(60);
  });
});
