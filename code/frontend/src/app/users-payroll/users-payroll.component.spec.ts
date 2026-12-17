import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { UsersPayrollComponent } from './users-payroll.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  PayrollService,
  ToolsService,
  UserService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { CompletedOrderService } from '../_services/completedOrders.service';
import { UserPayroll } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { UsersPayrollReportStubComponent, WoListStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createCompletedOrderServiceSpy,
  createDictServiceSpy,
  createExportServiceSpy,
  createMockUser,
  createPayrollServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UsersPayrollComponent', () => {
  let component: UsersPayrollComponent;
  let fixture: ComponentFixture<UsersPayrollComponent>;
  let payrollServiceSpy: jasmine.SpyObj<PayrollService>;
  let completedOrderServiceSpy: jasmine.SpyObj<CompletedOrderService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    payrollServiceSpy = createPayrollServiceSpy();
    completedOrderServiceSpy = createCompletedOrderServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        UsersPayrollComponent,
        UsersPayrollReportStubComponent,
        WoListStubComponent
      ],
      providers: [
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: PayrollService, useValue: payrollServiceSpy },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy },
        { provide: ExportService, useValue: createExportServiceSpy() },
        { provide: CompletedOrderService, useValue: completedOrderServiceSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(UsersPayrollComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize payroll tables', () => {
    expect(component).toBeTruthy();
    expect(component.cols.length).toBeGreaterThan(0);
    expect(component.colsHistorical.length).toBeGreaterThan(0);
  });

  it('should load current and historical payrolls on tab open and calculate total cost', () => {
    const user = createMockUser({ id: 1 });
    const p1 = Object.assign(new UserPayroll(), {
      periodDate: '2026-12-01',
      formattedPeriodDate: '2026-12',
      user,
      totalDue: 1500,
      workTime: 160,
      overTimeFactor: 1.5,
      completedWo: '101:200::0.5:::Y'
    });
    const p2 = Object.assign(new UserPayroll(), {
      periodDate: '2026-12-01',
      formattedPeriodDate: '2026-12',
      user,
      totalDue: 2500,
      workTime: 160,
      overTimeFactor: 1.5
    });
    payrollServiceSpy.getCurrent.and.returnValue(of([p1, p2]));
    payrollServiceSpy.getHistorical.and.returnValue(of([]));

    component.onTabOpen({ index: 0 });

    expect(component.calculatePayrollCost('2026-12-01')).toBe(4000);
    expect(component.getRightPayrollRecord('2026-12-01')).toEqual(p1);

    component.showAllOrders('2026-12-01');
    expect(completedOrderServiceSpy.showOrdersByIds).toHaveBeenCalled();

    component.showApproveDialog('2026-12-01');
    expect(component.displayApproveDialog).toBeTrue();
    expect(component.overTimeFactor).toBe(150);
  });

  it('should navigate to workMonitor', () => {
    component.routeToWorkMonitor();
    expect(router.navigate).toHaveBeenCalledWith(['/workMonitor']);
  });
});
