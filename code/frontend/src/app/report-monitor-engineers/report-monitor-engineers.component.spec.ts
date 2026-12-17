import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReportMonitorEngineersComponent } from './report-monitor-engineers.component';
import { WOService, UserService, WorkTypeService, DictService, AlertService, ToolsService, TimesheetService } from '../_services/index';
import { ExportService } from 'app/_services/export.service';
import { ReportService } from 'app/_services/report.service';
import { of } from 'rxjs';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoDetailsStubComponent } from '../_testing/child-stubs';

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

  beforeEach(waitForAsync(() => {
    woServiceSpy = jasmine.createSpyObj('WOService', ['getOrderById', 'getOrdersByWorkNo']);
    userServiceSpy = jasmine.createSpyObj('UserService', ['getAllStaff', 'getUtilizationReportData']);
    workTypeServiceSpy = jasmine.createSpyObj('WorkTypeService', ['init', 'getAllWorkTypes', 'getWorkTypeColor', 'getWorkTypeDescription']);
    dictServiceSpy = jasmine.createSpyObj('DictService', ['init', 'getOffice', 'getRole', 'getWorkStatus']);
    alertServiceSpy = jasmine.createSpyObj('AlertService', ['warn', 'info', 'error']);
    toolsServiceSpy = jasmine.createSpyObj('ToolsService', ['formatDate', 'getCurrentDateDayOperation', 'parseDate', 'getUserById', 'getStatusIcon']);
    timesheetServiceSpy = jasmine.createSpyObj('TimesheetService', ['getByDates']);
    exportServiceSpy = jasmine.createSpyObj('ExportService', ['exportCsvWithPipe']);
    reportServiceSpy = jasmine.createSpyObj('ReportService', ['getRatingCollectionForDropDown', 'getIconAndColorForUserUtilization']);

    // Mock returns
    userServiceSpy.getAllStaff.and.returnValue(of([]));
    userServiceSpy.getUtilizationReportData.and.returnValue(of([])); // Add this line
    timesheetServiceSpy.getByDates.and.returnValue(of([]));
    workTypeServiceSpy.getAllWorkTypes.and.returnValue(of([]));
    reportServiceSpy.getRatingCollectionForDropDown.and.returnValue([]);
    toolsServiceSpy.getCurrentDateDayOperation.and.returnValue(new Date());
    toolsServiceSpy.parseDate.and.callFake((s: string) => new Date(s.replace(/-/g, '/')));
    toolsServiceSpy.formatDate.and.callFake((d: Date) => {
      if (!d) return '';
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    });
    workTypeServiceSpy.getWorkTypeColor.and.returnValue('#3366ff');
    workTypeServiceSpy.getWorkTypeDescription.and.returnValue('Typ 1.1');
    toolsServiceSpy.getStatusIcon.and.returnValue('fa fa-user');

    TestBed.configureTestingModule({
      imports: [ SharedTestModule ],
      declarations: [ ReportMonitorEngineersComponent, WoDetailsStubComponent ],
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
      ]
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

  it('should render FullCalendar v6 with events and Polish locale inside dialog', async () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const mockReport = {
      id: 1,
      firstName: 'Jan',
      lastName: 'Kowalski',
      timeUtilizationPercentage: 95,
      workOrders: [
        {
          id: 101,
          workNo: 'WO-DONE',
          assignedDate: `${yyyy}-${mm}-05 08:00:00`,
          doneDate: `${yyyy}-${mm}-07 16:00:00`
        },
        {
          id: 102,
          workNo: 'WO-OPEN',
          assignedDate: `${yyyy}-${mm}-10 08:00:00`,
          doneDate: null
        }
      ]
    } as any;

    component.prepareAndShowCalendar(mockReport);
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 20));
    fixture.detectChanges();

    expect(component.schedulerDisplay).toBeTrue();
    expect(component.schedulerEvents.length).toBe(2);
    expect(component.schedulerEvents[0].id).toBe('101');
    expect(component.schedulerEvents[0].title).toBe('WO-DONE');
    expect(component.schedulerEvents[0].borderColor).toBe('green');
    expect(component.schedulerEvents[1].title).toBe('WO-OPEN...');
    expect(component.schedulerEvents[1].borderColor).toBe('orange');

    const el: HTMLElement = fixture.nativeElement;
    const fcRoot = el.querySelector('full-calendar.fc') as HTMLElement;
    const fcDayCell = el.querySelector('full-calendar .fc-daygrid-day') as HTMLElement;
    const fcEvent = el.querySelector('full-calendar .fc-event') as HTMLElement;

    expect(fcRoot).toBeTruthy();
    expect(el.querySelector('full-calendar .fc-daygrid')).toBeTruthy();
    expect(el.querySelector('.fc-toolbar-title')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(fcDayCell.getBoundingClientRect().width).toBeGreaterThan(50);
    expect(fcEvent.getBoundingClientRect().width).toBeGreaterThan(20);
    expect(getComputedStyle(fcDayCell).overflow).toBe('visible');
    expect(el.textContent).toContain('WO-DONE');
    expect(el.textContent).toContain('WO-OPEN...');
  });

  it('should alert info instead of opening calendar when report has no work orders', () => {
    component.prepareAndShowCalendar({ id: 2, firstName: 'Anna', lastName: 'Nowak', workOrders: [] } as any);

    expect(component.schedulerDisplay).toBeFalsy();
    expect(alertServiceSpy.info).toHaveBeenCalled();
  });
});
