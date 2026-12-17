import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { TimesheetsComponent } from './timesheets.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  TimesheetService,
  ToolsService,
  UserService,
  WorkTypeService
} from '../_services/index';
import { Timesheet } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { UserLeaveStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockUser,
  createTimesheetServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('TimesheetsComponent', () => {
  let component: TimesheetsComponent;
  let fixture: ComponentFixture<TimesheetsComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    timesheetServiceSpy = createTimesheetServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [TimesheetsComponent, UserLeaveStubComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ roleCode: ['OP', 'TS'] })).spy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TimesheetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and perform initial search', () => {
    expect(component).toBeTruthy();
    expect(userServiceSpy.getStaff).toHaveBeenCalled();
    expect(timesheetServiceSpy.getByDates).toHaveBeenCalled();
    expect(component.cols.length).toBeGreaterThan(0);
  });

  it('should combine active staff with timesheets on search', () => {
    const active = createMockUser({ id: 2, isActive: 'Y', roleCode: ['EN'] });
    const inactive = createMockUser({ id: 3, isActive: 'N', roleCode: ['EN'] });
    const ts = new Timesheet(2, '2026-12-17 08:00:00', '2026-12-17 16:00:00');
    ts.usedTime = 8;
    ts.isLeave = 'N';
    ts.break = '15';
    ts.training = '0';

    userServiceSpy.getStaff.and.returnValue(of([active, inactive]));
    timesheetServiceSpy.getByDates.and.returnValue(of([ts]));

    component.refreshTable(true);

    expect(component.users.length).toBe(1);
    expect(component.usersWithSheets.length).toBe(1);
    expect(component.usersWithSheets[0].timesheetFrom).toBe('08:00');
  });

  it('should clear BRAK placeholders on edit init', () => {
    const rowData: any = {
      timesheetFrom: component.sEmptySheet,
      timesheetTo: component.sEmptySheet,
      timesheetBreakInMinutes: component.sEmptySheet,
      timesheetTrainingInGMM: component.sEmptySheet
    };
    component.onEditInit({ data: rowData });
    expect(rowData.timesheetFrom).toBe('');
    expect(rowData.timesheetBreakInMinutes).toBe(15);
  });

  it('should expand row details when clicking the row toggler', () => {
    const active = createMockUser({ id: 2, isActive: 'Y', roleCode: ['EN'], email: 'expand@example.com' });
    const ts = new Timesheet(2, '2026-12-17 08:00:00', '2026-12-17 16:00:00');
    ts.createdBy = 'Admin';
    userServiceSpy.getStaff.and.returnValue(of([active]));
    timesheetServiceSpy.getByDates.and.returnValue(of([ts]));

    component.refreshTable(true);
    fixture.detectChanges();

    const toggler: HTMLAnchorElement = fixture.nativeElement.querySelector('tbody a');
    expect(toggler).toBeTruthy();
    toggler.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Utworzony dla:');
    expect(fixture.nativeElement.textContent).toContain('expand@example.com');
  });
});
