import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserAttendanceRegisterComponent } from './user-attendance-register.component';
import { AlertService, TimesheetService, ToolsService } from '../_services/index';
import { Timesheet } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createMockUser,
  createTimesheetServiceSpy,
  createToolsServiceSpy
} from '../_testing/service-mocks';

describe('UserAttendanceRegisterComponent', () => {
  let component: UserAttendanceRegisterComponent;
  let fixture: ComponentFixture<UserAttendanceRegisterComponent>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    timesheetServiceSpy = createTimesheetServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserAttendanceRegisterComponent],
      providers: [
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AlertService, useValue: alertServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserAttendanceRegisterComponent);
    component = fixture.componentInstance;
    component.user = createMockUser({ id: 7 });
    fixture.detectChanges();
  });

  it('should create and query user timesheets', () => {
    expect(component).toBeTruthy();
    expect(timesheetServiceSpy.getByIdAndDates).toHaveBeenCalled();
    expect(component.totalBreakInMinutes).toBe(15);
  });

  it('should register entry, break, and exit', () => {
    const ts = new Timesheet(7, '2026-12-17 08:00:00', '2026-12-17 16:00:00');
    timesheetServiceSpy.upsertAttendanceFrom.and.returnValue(of({ created: 1, timesheet: ts }));
    component.registerFrom();
    expect(component.timesheet).toEqual(ts);
    expect(component.isSetFrom()).toBeTrue();

    component.addBreak();
    expect(component.displayBreakDialog).toBeTrue();

    timesheetServiceSpy.upsertAttendanceBreak.and.returnValue(of({ updated: 1, timesheet: ts }));
    component.registerBreak();
    expect(timesheetServiceSpy.upsertAttendanceBreak).toHaveBeenCalledWith(7, 15);
  });
});
