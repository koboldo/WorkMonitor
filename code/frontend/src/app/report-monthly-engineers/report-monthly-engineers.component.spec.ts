import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReportMonthlyEngineersComponent } from './report-monthly-engineers.component';
import {
  AlertService,
  DictService,
  TimesheetService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { MonthlyUserReport, Timesheet } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createDictServiceSpy,
  createExportServiceSpy,
  createMockUser,
  createTimesheetServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('ReportMonthlyEngineersComponent', () => {
  let component: ReportMonthlyEngineersComponent;
  let fixture: ComponentFixture<ReportMonthlyEngineersComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    timesheetServiceSpy = createTimesheetServiceSpy();
    toolsServiceSpy = createToolsServiceSpy();

    const mockStaff = createMockUser({ id: 1, firstName: 'Jan', lastName: 'Kowalski', roleCode: ['EN'] });
    userServiceSpy.getAllStaff.and.returnValue(of([mockStaff]));
    toolsServiceSpy.getUserById.and.returnValue(mockStaff);

    userServiceSpy.getUtilizationReportData.and.callFake(() => of([
      Object.assign(new MonthlyUserReport(), {
        id: 1,
        firstName: 'Jan',
        lastName: 'Kowalski',
        officeCode: 'CEN',
        roleCode: ['EN'],
        workOrders: []
      })
    ]));

    const ts = new Timesheet(1, '2026-10-01 08:00:00', '2026-10-01 16:00:00');
    ts.usedTime = 8;
    ts.isLeave = 'N';
    timesheetServiceSpy.getByDates.and.returnValue(of([ts]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [ReportMonthlyEngineersComponent],
      providers: [
        { provide: WOService, useValue: createWOServiceSpy() },
        { provide: UserService, useValue: userServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: ExportService, useValue: createExportServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportMonthlyEngineersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create, aggregate monthly reports, and build chart datasets', () => {
    expect(component).toBeTruthy();
    expect(component.possibleNoMonths.length).toBe(6);
    expect(component.reports.length).toBe(6);
    expect(component.chartsReady).toBeTrue();
    expect(component.summary).toBeTruthy();
    expect(component.lineUtilizationData.labels.length).toBe(6);
  });

  it('should filter line charts when reports selection changes', () => {
    component.selectedReports = [component.reports[0]];
    component.filterReports({ type: 'checkbox' });

    expect(component.chartsReady).toBeTrue();
    expect(component.lineUtilizationData.datasets.length).toBe(1);
  });
});
