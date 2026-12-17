import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { UsersTimeStatsComponent } from './users-time-stats.component';
import { Router } from '@angular/router';
import { UserService, AlertService, DictService, AuthenticationService, ToolsService, UserTimeStatsService } from '../_services/index';
import { ExportService } from 'app/_services/export.service';
import { of } from 'rxjs';
import { SharedTestModule } from '../_testing/shared-test.module';

describe('UsersTimeStatsComponent', () => {
  let component: UsersTimeStatsComponent;
  let fixture: ComponentFixture<UsersTimeStatsComponent>;

  let routerSpy: jasmine.SpyObj<Router>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let dictServiceSpy: jasmine.SpyObj<DictService>;
  let authServiceSpy: jasmine.SpyObj<AuthenticationService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;
  let userTimeStatsServiceSpy: jasmine.SpyObj<UserTimeStatsService>;
  let exportServiceSpy: jasmine.SpyObj<ExportService>;

  beforeEach(waitForAsync(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    userServiceSpy = jasmine.createSpyObj('UserService', ['getAllStaff', 'getManagedUsers', 'getStaff']);
    alertServiceSpy = jasmine.createSpyObj('AlertService', ['success', 'error', 'info', 'warn']);
    dictServiceSpy = jasmine.createSpyObj('DictService', ['init', 'getOffice', 'getRole', 'getRank']);
    authServiceSpy = jasmine.createSpyObj('AuthenticationService', ['userAsObs']);
    toolsServiceSpy = jasmine.createSpyObj('ToolsService', ['formatDate', 'parseDate']);
    userTimeStatsServiceSpy = jasmine.createSpyObj('UserTimeStatsService', ['getByDateAndUserIds', 'getWeeklyByDateAndUserIds', 'getWeeklyByWeekListAndUserIds']);
    exportServiceSpy = jasmine.createSpyObj('ExportService', ['exportCsvWithPipe']);

    // Mock observable return checks
    // authServiceSpy.userAsObs is a property, not a method, so we define it on the spy object
    Object.defineProperty(authServiceSpy, 'userAsObs', { get: () => of({ roleCode: ['OP'] } as any) });
    userServiceSpy.getManagedUsers.and.returnValue(of([]));
    userServiceSpy.getStaff.and.returnValue(of([]));

    TestBed.configureTestingModule({
      imports: [ SharedTestModule ],
      declarations: [ UsersTimeStatsComponent ],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: DictService, useValue: dictServiceSpy },
        { provide: AuthenticationService, useValue: authServiceSpy },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: UserTimeStatsService, useValue: userTimeStatsServiceSpy },
        { provide: ExportService, useValue: exportServiceSpy }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsersTimeStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize possible dates', () => {
    // initMonths is called in constructor
    expect(component.possibleDates.length).toBeGreaterThan(0);
  });

  it('should initialize possible weeks', () => {
    // initWeeks is called in constructor
    expect(component.possibleWeeks.length).toBeGreaterThan(0);
  });

  it('should call getTimestatReport and process results', () => {
    component.selectedUsers = [{ id: 1 } as any];
    component.selectedDate = '2023-10-01';
    userTimeStatsServiceSpy.getByDateAndUserIds.and.returnValue(of([]));

    component.getTimestatReport();

    expect(userTimeStatsServiceSpy.getByDateAndUserIds).toHaveBeenCalledWith(component.users, component.selectedDate, [1]);
    expect(component.displayReportResultDialog).toBeTrue();
  });

  it('should call getWeeklyTimestatReport and process results', () => {
    component.selectedUsers = [{ id: 1 } as any];
    component.selectedDate = '2023-10-01';
    userTimeStatsServiceSpy.getWeeklyByDateAndUserIds.and.returnValue(of([]));

    component.getWeeklyTimestatReport();

    expect(userTimeStatsServiceSpy.getWeeklyByDateAndUserIds).toHaveBeenCalledWith(component.users, component.selectedDate, [1]);
    expect(component.displayReportResultDialog).toBeTrue();
  });

  it('should call getManualWeeklyTimestatReport and process results', () => {
    component.selectedUsers = [{ id: 1 } as any];
    component.selectedWeeks = ['2023-10-01'];
    userTimeStatsServiceSpy.getWeeklyByWeekListAndUserIds.and.returnValue(of([]));

    component.getManualWeeklyTimestatReport();

    expect(userTimeStatsServiceSpy.getWeeklyByWeekListAndUserIds).toHaveBeenCalledWith(component.users, component.selectedWeeks, [1]);
    expect(component.displayReportResultDialog).toBeTrue();
  });

  it('should show date chooser dialog with manual week mode checkbox label', () => {
    component.showDateChooser();
    fixture.detectChanges();
    expect(component.displayDateChooserDialog).toBeTrue();
    expect(component.displayReportResultDialog).toBeFalse();
    const label = fixture.nativeElement.querySelector('label[for="manualWeekMode"]');
    expect(label).toBeTruthy();
    expect(label.textContent).toContain('Wybór ręczny tygodni');
  });

});
