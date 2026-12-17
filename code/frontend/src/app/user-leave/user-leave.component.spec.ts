import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserLeaveComponent } from './user-leave.component';
import { AlertService, TimesheetService, ToolsService } from '../_services/index';
import { SearchUser } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { UsersLeaveCancellationStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createMockUser,
  createTimesheetServiceSpy,
  createToolsServiceSpy
} from '../_testing/service-mocks';

describe('UserLeaveComponent', () => {
  let component: UserLeaveComponent;
  let fixture: ComponentFixture<UserLeaveComponent>;
  let timesheetServiceSpy: jasmine.SpyObj<TimesheetService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    timesheetServiceSpy = createTimesheetServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserLeaveComponent, UsersLeaveCancellationStubComponent],
      providers: [
        { provide: TimesheetService, useValue: timesheetServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: ToolsService, useValue: createToolsServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserLeaveComponent);
    component = fixture.componentInstance;
    component.users = [createMockUser({ id: 3, firstName: 'Jan', lastName: 'Nowak' })];
    fixture.detectChanges();
  });

  it('should create and initialize calendar locale', () => {
    expect(component).toBeTruthy();
    expect(component.pl).toBeTruthy();
  });

  it('should validate leave form and emit refresh on confirmLeave()', () => {
    component.showEdit();
    expect(component.displayEditDialog).toBeTrue();
    expect(component.isFormValid()).toBeFalsy();

    component.suggestUser({ query: 'nowak' });
    expect(component.suggestedUsers.length).toBe(1);

    component.selectedUser = new SearchUser('Jan Nowak', component.users[0]);
    component.afterDate = new Date(2026, 5, 1);
    component.beforeDate = new Date(2026, 5, 5);
    expect(component.isFormValid()).toBeTrue();

    spyOn(component.refreshtTimesheetTable, 'emit');
    timesheetServiceSpy.addLeave.and.returnValue(of({ created: 1 }));
    component.confirmLeave();

    expect(timesheetServiceSpy.addLeave).toHaveBeenCalled();
    expect(alertServiceSpy.info).toHaveBeenCalled();
    expect(component.refreshtTimesheetTable.emit).toHaveBeenCalledWith(true);
  });

  it('should render displayName instead of [object Object] in the user autocomplete dropdown', () => {
    component.showEdit();
    fixture.detectChanges();

    const dropdownBtn: HTMLButtonElement = fixture.nativeElement.querySelector('p-autoComplete button');
    expect(dropdownBtn).toBeTruthy();
    dropdownBtn.click();
    fixture.detectChanges();

    const option: HTMLElement = document.querySelector('.p-autocomplete-option');
    expect(option).toBeTruthy();
    expect(option.textContent).toContain('Jan Nowak');
    expect(option.textContent).not.toContain('[object Object]');
  });
});
