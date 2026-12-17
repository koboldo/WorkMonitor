import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UsersLeaveCancellationComponent } from './users-leave-cancellation.component';
import { AlertService, TimesheetService, ToolsService, UserService } from '../_services/index';
import { Timesheet } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createMockUser,
  createTimesheetServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UsersLeaveCancellationComponent', () => {
  let component: UsersLeaveCancellationComponent;
  let fixture: ComponentFixture<UsersLeaveCancellationComponent>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    timesheetServiceSpy = createTimesheetServiceSpy();
    userServiceSpy = createUserServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UsersLeaveCancellationComponent],
      providers: [
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsersLeaveCancellationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and fetch leave records', () => {
    expect(component).toBeTruthy();
    expect(timesheetServiceSpy.getIsLeavByDates).toHaveBeenCalled();
    expect(component.cols.length).toBeGreaterThan(0);
  });

  it('should combine active staff with leave sheets when opening table and cancel leave', () => {
    const staff = [createMockUser({ id: 4, firstName: 'Ewa', lastName: 'Kowal', roleCode: ['EN'] })];
    const leaveSheet = new Timesheet(4, '2026-12-20 08:00:00', '2026-12-20 16:00:00');
    userServiceSpy.getActiveStaff.and.returnValue(of(staff));
    timesheetServiceSpy.getIsLeavByDates.and.returnValue(of([leaveSheet]));

    component.showIsLeaveTable();
    expect(component.displayIsLeaveTable).toBeTrue();
    expect(component.usersWithSheets.length).toBe(1);

    component.callRemoveIsLeave(component.usersWithSheets[0]);
    expect(timesheetServiceSpy.upsert).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
  });
});
